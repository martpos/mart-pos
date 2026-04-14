"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIdleTimer } from "react-idle-timer";
import { create } from "zustand";
import { useStore } from "@features/stores";
import { get } from "idb-keyval";
import { useEmployees } from "@features/employees";
import {
  clearEmployeeSession,
  readEmployeeSession,
  saveEmployeeSession,
} from "@features/pos";
import {
  POS_DEVICE_CONFIG_CHANGED_EVENT,
  readPOSDeviceConfig,
  resolvePOSSecurityPolicy,
} from "../lib/device-mode";

export type POSSessionEmployee = {
  id: string;
  store_id: string;
  full_name: string;
  role: "owner" | "admin" | "cashier" | string;
  pin_hash: string | null;
  is_active: boolean;
  is_fired: boolean;
  requieres_pin_cash_register?: boolean;
};

function isSameSessionEmployee(
  left: POSSessionEmployee | null,
  right: POSSessionEmployee | null,
) {
  if (left === right) return true;
  if (!left || !right) return false;

  return (
    left.id === right.id &&
    left.store_id === right.store_id &&
    left.full_name === right.full_name &&
    left.role === right.role &&
    left.pin_hash === right.pin_hash &&
    left.is_active === right.is_active &&
    left.is_fired === right.is_fired &&
    !!left.requieres_pin_cash_register === !!right.requieres_pin_cash_register
  );
}

interface POSSessionState {
  currentEmployee: POSSessionEmployee | null;
  isLocked: boolean;
  lastActiveAt: number | null;
  lastValidatedAt: number | null;
  isReady: boolean;
  _hasHydrated: boolean;
  setEmployee: (employee: POSSessionEmployee | null) => void;
  setLocked: (locked: boolean) => void;
  touch: () => void;
  setValidated: (ts: number) => void;
  setReady: (ready: boolean) => void;
  setHasHydrated: (value: boolean) => void;
  reset: () => void;
}

const usePOSSessionStore = create<POSSessionState>((set) => ({
  currentEmployee: null,
  isLocked: true,
  lastActiveAt: null,
  lastValidatedAt: null,
  isReady: false,
  _hasHydrated: false,
  setEmployee: (employee) => set({ currentEmployee: employee }),
  setLocked: (locked) => set({ isLocked: locked }),
  touch: () => set({ lastActiveAt: Date.now() }),
  setValidated: (ts) => set({ lastValidatedAt: ts }),
  setReady: (ready) => set({ isReady: ready }),
  setHasHydrated: (value) => set({ _hasHydrated: value }),
  reset: () =>
    set({
      currentEmployee: null,
      isLocked: true,
      lastActiveAt: null,
      lastValidatedAt: null,
      isReady: false,
    }),
}));

export function resetPOSCurrentEmployeeState() {
  usePOSSessionStore.setState({
    currentEmployee: null,
    isLocked: true,
    lastActiveAt: null,
    lastValidatedAt: null,
    isReady: false,
  });
}

async function hashPin(pin: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(digest));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

let storeBootstrapPromise: Promise<void> | null = null;
const EMPLOYEES_REFRESH_TTL_MS = 30 * 60 * 1000;
const employeesRefreshAtByStore = new Map<string, number>();
const employeesRefreshPromiseByStore = new Map<string, Promise<any[] | null>>();

export function usePOSSession() {
  const activeStore = useStore((s) => s.activeStore);
  const storesHydrated = useStore((s) => s._hasHydrated);
  const storesLoaded = useStore((s) => s.isLoaded);
  const hydrateStoreFromCookie = useStore((s) => s.hydrateFromCookie);
  const fetchStores = useStore((s) => s.fetchStores);
  const {
    data: employees = [],
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
    refetch: refetchEmployees,
  } = useEmployees(activeStore?.id);
  const {
    currentEmployee,
    isLocked,
    lastActiveAt,
    lastValidatedAt,
    isReady,
    _hasHydrated,
    setEmployee,
    setLocked,
    touch,
    setValidated,
    setReady,
    setHasHydrated,
  } = usePOSSessionStore();

  const syncingRef = useRef(false);
  const idleLogRef = useRef<number | null>(null);
  const didBootstrapStoreRef = useRef(false);
  const [, setDeviceConfigTick] = useState(0);
  const syncEmployeeRef = useRef<((force?: boolean) => Promise<void>) | null>(
    null,
  );
  const isMissingStore = !activeStore?.id;
  const areEmployeesPending = !!activeStore?.id && (isEmployeesLoading || isEmployeesFetching);
  const hasEmployeesLoaded = employees.length > 0;
  const activeEmployees = useMemo(
    () => employees.filter((emp) => !!emp?.is_active && !emp?.is_fired),
    [employees],
  );
  const activeEmployeesCount = activeEmployees.length;
  const singleActiveEmployee =
    activeEmployeesCount === 1 ? activeEmployees[0] : null;
  const deviceConfig = readPOSDeviceConfig();
  const securityPolicy = useMemo(
    () => resolvePOSSecurityPolicy(deviceConfig, activeEmployeesCount),
    [activeEmployeesCount, deviceConfig],
  );
  const requiresPinLock = securityPolicy.requireEmployeePin;
  const autoLockTimeoutMs = securityPolicy.autoLockTimeoutSeconds * 1000;

  const findEmployeeByPinHash = useCallback(
    (list: any[], hashedLower: string) =>
      list.find((emp) => {
        if (!emp?.pin_hash) return false;
        if (!emp?.is_active || emp?.is_fired) return false;
        return String(emp.pin_hash).toLowerCase() === hashedLower;
      }),
    [],
  );

  useEffect(() => {
    if (didBootstrapStoreRef.current) return;
    if (!storesHydrated || activeStore?.id) return;

    let cancelled = false;
    if (!storeBootstrapPromise) {
      storeBootstrapPromise = (async () => {
        const hasStore = await hydrateStoreFromCookie();
        if (!hasStore && !storesLoaded) {
          await fetchStores();
        }
      })().finally(() => {
        storeBootstrapPromise = null;
      });
    }

    void storeBootstrapPromise.then(() => {
      if (cancelled) return;
    });

    didBootstrapStoreRef.current = true;
    return () => {
      cancelled = true;
    };
  }, [
    activeStore?.id,
    fetchStores,
    hydrateStoreFromCookie,
    storesHydrated,
    storesLoaded,
  ]);

  const syncEmployee = useCallback(
    async (force = false) => {
      if (syncingRef.current) return;

      const now = Date.now();
      if (!force && lastValidatedAt && now - lastValidatedAt < 1000 * 60 * 5) {
        return;
      }

      syncingRef.current = true;
      try {
        if (!currentEmployee) {
          const { data } = await readEmployeeSession();
          if (data) {
            if (activeStore?.id && data.store_id !== activeStore.id) {
              await clearEmployeeSession();
              setValidated(Date.now());
              return;
            }

            if (!employees.length) {
              return;
            }

            const storedEmployee = employees.find(
              (employee) => employee.id === data.employee_id,
            );

            if (
              !storedEmployee ||
              !storedEmployee.is_active ||
              storedEmployee.is_fired
            ) {
              await clearEmployeeSession();
              setValidated(Date.now());
              return;
            }

            const nextEmployee: POSSessionEmployee = {
              id: storedEmployee.id,
              store_id: data.store_id,
              full_name: storedEmployee.full_name,
              role: storedEmployee.role,
              pin_hash: storedEmployee.pin_hash || null,
              is_active: !!storedEmployee.is_active,
              is_fired: !!storedEmployee.is_fired,
              requieres_pin_cash_register:
                !!storedEmployee.requieres_pin_cash_register,
            };

            if (!isSameSessionEmployee(currentEmployee, nextEmployee)) {
              setEmployee(nextEmployee);
            }
            setValidated(Date.now());
            return;
          }
        }

        if (!currentEmployee) {
          setValidated(Date.now());
          return;
        }

        if (!employees.length) {
          // No data yet; avoid forcing a lock/reset loop.
          setValidated(Date.now());
          return;
        }

        const found = employees.find((emp) => emp.id === currentEmployee.id);
        if (!found) {
          setValidated(Date.now());
          return;
        }

        const nextEmployee: POSSessionEmployee = {
          id: found.id,
          store_id: activeStore?.id || currentEmployee.store_id,
          full_name: found.full_name,
          role: found.role,
          pin_hash: found.pin_hash || null,
          is_active: !!found.is_active,
          is_fired: !!found.is_fired,
          requieres_pin_cash_register: !!found.requieres_pin_cash_register,
        };

        if (!nextEmployee.is_active || nextEmployee.is_fired) {
          setValidated(Date.now());
          return;
        }

        if (!isSameSessionEmployee(currentEmployee, nextEmployee)) {
          setEmployee(nextEmployee);
        }
        setValidated(Date.now());
      } finally {
        syncingRef.current = false;
      }
    },
    [
      activeStore?.id,
      currentEmployee,
      employees,
      lastValidatedAt,
      setEmployee,
      setValidated,
    ],
  );

  useEffect(() => {
    const onDeviceConfigChange = () => setDeviceConfigTick((prev) => prev + 1);
    window.addEventListener(POS_DEVICE_CONFIG_CHANGED_EVENT, onDeviceConfigChange);
    window.addEventListener("storage", onDeviceConfigChange);
    return () => {
      window.removeEventListener(
        POS_DEVICE_CONFIG_CHANGED_EVENT,
        onDeviceConfigChange,
      );
      window.removeEventListener("storage", onDeviceConfigChange);
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    if (!requiresPinLock) {
      if (isLocked) {
        setLocked(false);
      }
      return;
    }
    if (!currentEmployee) {
      setLocked(true);
    }
  }, [currentEmployee, isLocked, isReady, requiresPinLock, setLocked]);

  useEffect(() => {
    if (!isReady) return;
    if (requiresPinLock) return;
    if (!activeStore?.id) return;
    if (activeStore.employee_id && activeStore.employee_role) return;
    if (!singleActiveEmployee) return;

    const nextEmployee: POSSessionEmployee = {
      id: singleActiveEmployee.id,
      store_id: activeStore.id,
      full_name: singleActiveEmployee.full_name,
      role: singleActiveEmployee.role,
      pin_hash: singleActiveEmployee.pin_hash || null,
      is_active: !!singleActiveEmployee.is_active,
      is_fired: !!singleActiveEmployee.is_fired,
      requieres_pin_cash_register:
        !!singleActiveEmployee.requieres_pin_cash_register,
    };

    if (!isSameSessionEmployee(currentEmployee, nextEmployee)) {
      setEmployee(nextEmployee);
    }
    if (isLocked) {
      setLocked(false);
    }
  }, [
    activeStore?.employee_id,
    activeStore?.employee_role,
    activeStore?.id,
    currentEmployee,
    isLocked,
    isReady,
    requiresPinLock,
    singleActiveEmployee,
    setEmployee,
    setLocked,
  ]);

  useEffect(() => {
    if (!isReady) return;
    if (!activeStore?.id) return;
    if (requiresPinLock) return;

    const storeEmployeeId = activeStore.employee_id;
    const storeEmployeeRole = activeStore.employee_role;
    if (!storeEmployeeId || !storeEmployeeRole) return;

    const nextEmployee: POSSessionEmployee = {
      id: storeEmployeeId,
      store_id: activeStore.id,
      full_name: activeStore.name_employee || "Owner",
      role: storeEmployeeRole,
      pin_hash: currentEmployee?.pin_hash ?? null,
      is_active: true,
      is_fired: false,
      requieres_pin_cash_register: false,
    };

    if (!isSameSessionEmployee(currentEmployee, nextEmployee)) {
      setEmployee(nextEmployee);
    }

    if (isLocked) {
      setLocked(false);
    }
  }, [
    activeStore?.employee_id,
    activeStore?.employee_role,
    activeStore?.id,
    activeStore?.name_employee,
    currentEmployee,
    isLocked,
    isReady,
    requiresPinLock,
    setEmployee,
    setLocked,
  ]);

  useEffect(() => {
    syncEmployeeRef.current = syncEmployee;
  }, [syncEmployee]);

  const unlockWithPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; reason?: string }> => {
      if (!activeStore?.id) return { ok: false, reason: "NO_STORE" };
      const cleanedPin = pin.trim();
      if (!cleanedPin) return { ok: false, reason: "PIN_EMPTY" };
      const hashed = await hashPin(cleanedPin);

      const storeId = activeStore.id;
      const cacheKey = `pos-employees:${storeId}`;
      let cached = await get<{ data: any[] }>(cacheKey);
      const memoryEmployees = Array.isArray(employees) ? employees : [];
      let cachedEmployees = Array.isArray(cached?.data) ? cached.data : [];
      let sourceEmployees =
        memoryEmployees.length > 0 ? memoryEmployees : cachedEmployees;

      const knownLastRefreshAt = employeesRefreshAtByStore.get(storeId) ?? null;
      if (!knownLastRefreshAt && sourceEmployees.length > 0) {
        employeesRefreshAtByStore.set(storeId, Date.now());
      }

      const currentLastRefreshAt = employeesRefreshAtByStore.get(storeId) ?? 0;
      const mustRefreshBecauseEmpty = sourceEmployees.length === 0;
      const shouldRefreshByTtl =
        sourceEmployees.length > 0 &&
        Date.now() - currentLastRefreshAt >= EMPLOYEES_REFRESH_TTL_MS;
      const canRefreshOnline =
        typeof navigator !== "undefined" ? navigator.onLine : true;

      if ((mustRefreshBecauseEmpty || shouldRefreshByTtl) && canRefreshOnline) {
        let refreshPromise = employeesRefreshPromiseByStore.get(storeId);

        if (!refreshPromise) {
          refreshPromise = (async () => {
            try {
              const { data } = await refetchEmployees();
              const list = Array.isArray(data) ? data : null;
              if (list && list.length > 0) {
                employeesRefreshAtByStore.set(storeId, Date.now());
              }
              return list;
            } catch {
              return null;
            } finally {
              employeesRefreshPromiseByStore.delete(storeId);
            }
          })();
          employeesRefreshPromiseByStore.set(storeId, refreshPromise);
        }

        const refreshedEmployees = await refreshPromise;
        if (Array.isArray(refreshedEmployees) && refreshedEmployees.length > 0) {
          sourceEmployees = refreshedEmployees;
        } else if (mustRefreshBecauseEmpty) {
          // Re-read cache after refetch attempt as optimistic fallback.
          cached = await get<{ data: any[] }>(cacheKey);
          cachedEmployees = Array.isArray(cached?.data) ? cached.data : [];
          sourceEmployees = cachedEmployees;
        }
      }

      if (!sourceEmployees.length) {
        return { ok: false, reason: "NO_LOCAL_EMPLOYEES" };
      }

      const hashedLower = hashed.toLowerCase();
      const found = findEmployeeByPinHash(sourceEmployees, hashedLower);

      if (!found) return { ok: false, reason: "PIN_INVALID" };

      const { error } = await saveEmployeeSession({
        employee_id: found.id,
        store_id: activeStore.id,
      });

      if (error) {
        return { ok: false, reason: error || "SESSION_FAIL" };
      }

      const nextEmployee: POSSessionEmployee = {
        id: found.id,
        store_id: activeStore.id,
        full_name: found.full_name,
        role: found.role,
        pin_hash: found.pin_hash || null,
        is_active: true,
        is_fired: false,
        requieres_pin_cash_register: !!found.requieres_pin_cash_register,
      };

      setEmployee(nextEmployee);
      setLocked(false);
      touch();
      return { ok: true };
    },
    [
      activeStore?.id,
      employees,
      findEmployeeByPinHash,
      refetchEmployees,
      setEmployee,
      setLocked,
      touch,
    ],
  );

  useEffect(() => {
    setHasHydrated(true);
  }, [setHasHydrated]);

  useEffect(() => {
    if (!activeStore?.id) return;
    let cancelled = false;
    (async () => {
      await syncEmployeeRef.current?.(true);
      if (!cancelled) {
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeStore?.id, setReady]);

  useEffect(() => {
    if (!activeStore?.id) return;
    if (currentEmployee) return;
    if (!employees.length) return;
    void syncEmployeeRef.current?.(true);
  }, [activeStore?.id, currentEmployee, employees.length]);

  useEffect(() => {
    const onFocus = () => syncEmployee(true);
    window.addEventListener("focus", onFocus);

    const interval = window.setInterval(
      () => {
        syncEmployee();
      },
      1000 * 60 * 5,
    );

    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(interval);
    };
  }, [syncEmployee]);

  const clearEmployee = useCallback(async () => {
    if (!requiresPinLock) {
      setLocked(false);
      return;
    }
    setEmployee(null);
    setLocked(true);
    await clearEmployeeSession();
  }, [requiresPinLock, setEmployee, setLocked]);

  const { getRemainingTime } = useIdleTimer({
    timeout: autoLockTimeoutMs,
    events: ["mousemove", "keydown", "touchstart", "mousedown"],
    onIdle: () => {
      const store = usePOSSessionStore.getState();
      if (!store.isLocked && requiresPinLock) {
        console.info("[POS] idle timeout reached, locking");
        clearEmployee();
      }
    },
  });

  useEffect(() => {
    if (isLocked) {
      if (idleLogRef.current) {
        window.clearInterval(idleLogRef.current);
        idleLogRef.current = null;
      }
      return;
    }
    return () => {
      if (idleLogRef.current) {
        window.clearInterval(idleLogRef.current);
        idleLogRef.current = null;
      }
    };
  }, [getRemainingTime, isLocked]);

  const lock = useCallback(() => {
    if (!requiresPinLock) {
      setLocked(false);
      return;
    }
    setLocked(true);
  }, [requiresPinLock, setLocked]);

  const hydrateEmployee = useCallback(
    (employee: POSSessionEmployee | null) => {
      if (!employee) return;
      if (!isSameSessionEmployee(usePOSSessionStore.getState().currentEmployee, employee)) {
        setEmployee(employee);
      }
      setLocked(false);
      touch();
    },
    [setEmployee, setLocked, touch],
  );

  return {
    currentEmployee,
    isLocked,
    isReady,
    isMissingStore,
    areEmployeesPending,
    hasEmployeesLoaded,
    requiresPinLock,
    hasHydrated: _hasHydrated,
    securityPolicy,
    lock,
    clearEmployee,
    unlockWithPin,
    syncEmployee,
    hydrateEmployee,
  };
}
