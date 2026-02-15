import { get, set } from "idb-keyval";

const DEVICE_PIN_USAGE_KEY = "pos_device_pin_usage";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;

type DevicePinUsage = {
  users: Record<string, number>;
};

function cleanup(users: Record<string, number>, now: number) {
  const next: Record<string, number> = {};

  Object.entries(users).forEach(([employeeId, ts]) => {
    if (!employeeId) return;
    if (!Number.isFinite(ts)) return;
    if (now - ts > MAX_AGE_MS) return;
    next[employeeId] = ts;
  });

  return next;
}

export async function getDevicePinUniqueUsersCount() {
  if (typeof window === "undefined") return 999;

  const now = Date.now();
  const usage = await get<DevicePinUsage>(DEVICE_PIN_USAGE_KEY);
  const cleaned = cleanup(usage?.users || {}, now);

  if (!usage || Object.keys(cleaned).length !== Object.keys(usage.users || {}).length) {
    await set(DEVICE_PIN_USAGE_KEY, { users: cleaned });
  }

  return Object.keys(cleaned).length;
}

export async function registerDevicePinUnlock(employeeId: string) {
  if (typeof window === "undefined") return 999;
  if (!employeeId) return getDevicePinUniqueUsersCount();

  const now = Date.now();
  const usage = await get<DevicePinUsage>(DEVICE_PIN_USAGE_KEY);
  const users = cleanup(usage?.users || {}, now);
  users[employeeId] = now;

  await set(DEVICE_PIN_USAGE_KEY, { users });
  return Object.keys(users).length;
}
