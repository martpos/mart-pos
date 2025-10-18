"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FiltersProps {
  initialStart?: string;
  initialEnd?: string;
  initialStatus?: string;
  initialEmployeeId?: string;
}

export default function Filters({
  initialStart,
  initialEnd,
  initialStatus = "",
  initialEmployeeId = "",
}: FiltersProps) {
  const router = useRouter();

  const today = new Date();
  const defaultEnd = new Date(today);
  const defaultStart = new Date(today);
  defaultStart.setDate(today.getDate() - 7);

  const [date, setDate] = useState<DateRange | undefined>({
    from: initialStart ? new Date(initialStart) : defaultStart,
    to: initialEnd ? new Date(initialEnd) : defaultEnd,
  });

  const [status, setStatus] = useState(initialStatus);

  const [searchType, setSearchType] = useState<"employee" | "sale">("employee");
  const [employeeId, setEmployeeId] = useState(initialEmployeeId);
  const [saleId, setSaleId] = useState("");

  function applyFilters() {
    const params = new URLSearchParams();

    if (searchType === "employee" && employeeId) {
      params.set("employeeId", employeeId);
    }

    if (searchType === "sale" && saleId) {
      params.set("saleId", saleId);
    }

    if (date?.from) params.set("start", date.from.toISOString());
    if (date?.to) params.set("end", date.to.toISOString());
    if (status) params.set("status", status);

    router.push(`?${params.toString()}`);
  }

  function resetFilters() {
    router.push("?");
    const now = new Date();
    const past = new Date();
    past.setDate(now.getDate() - 7);
    setDate({ from: past, to: now });
    setStatus("");
    setEmployeeId("");
    setSaleId("");
    setSearchType("employee");
  }

  const formattedRange = date?.from
    ? date.to
      ? `${format(date.from, "dd MMM yyyy", { locale: es })} - ${format(date.to, "dd MMM yyyy", { locale: es })}`
      : `${format(date.from, "dd MMM yyyy", { locale: es })}`
    : "Selecciona rango";

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        {/* 🗓 Rango de fechas */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">
            Rango de Fechas
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal")}
              >
                {formattedRange}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={date}
                onSelect={setDate}
                numberOfMonths={1}
                locale={es}
                disabled={{ after: today }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* 📋 Estado */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">Estado</label>
          <Select
            value={status}
            onValueChange={(v) => (v === "null" ? setStatus("") : setStatus(v))}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="null">Todas</SelectItem>
              <SelectItem value="completed">Completadas</SelectItem>
              <SelectItem value="canceled">Canceladas</SelectItem>
              <SelectItem value="draft">Borradores</SelectItem>
              <SelectItem value="returned">Revoluviones</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 🔍 Tipo de búsqueda + Input dinámico */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">Buscar por</label>
          <Select
            value={searchType}
            onValueChange={(value) =>
              setSearchType(value as "employee" | "sale")
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="employee">ID de Empleado</SelectItem>
              <SelectItem value="sale">ID de Factura</SelectItem>
            </SelectContent>
          </Select>

          <div className="mt-2">
            {searchType === "employee" ? (
              <Input
                placeholder="Buscar por ID de empleado"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              />
            ) : (
              <Input
                placeholder="Buscar por ID de factura"
                value={saleId}
                onChange={(e) => setSaleId(e.target.value)}
              />
            )}
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-2 justify-end mt-4 md:mt-0">
          <Button onClick={applyFilters}>Filtrar</Button>
          <Button variant="secondary" onClick={resetFilters}>
            Limpiar
          </Button>
        </div>
      </div>
    </div>
  );
}
