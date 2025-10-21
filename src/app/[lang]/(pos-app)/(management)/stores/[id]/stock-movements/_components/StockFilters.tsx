"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconSearch } from "@tabler/icons-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DateRange } from "react-day-picker";
interface StockFiltersProps {
  storeId: string;
  initialType?: string;
  initialStart?: string;
  initialEnd?: string;
  initialProductId?: string;
}

export default function StockFilters({
  initialType = "",
  initialStart,
  initialEnd,
  initialProductId = "",
}: StockFiltersProps) {
  const router = useRouter();
  const today = new Date();
  const defaultEnd = new Date(today);
  const defaultStart = new Date(today);
  defaultStart.setDate(today.getDate() - 7);

  const [date, setDate] = useState<DateRange | undefined>({
    from: initialStart ? new Date(initialStart) : defaultStart,
    to: initialEnd ? new Date(initialEnd) : defaultEnd,
  });
  const [type, setType] = useState(initialType);
  const [productId, setProductId] = useState(initialProductId);
  const [minQty, setMinQty] = useState("");
  const [maxQty, setMaxQty] = useState("");

  function applyFilters() {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (productId) params.set("productId", productId);
    if (date?.from) params.set("start", date.from.toISOString());
    if (date?.to) params.set("end", date.to.toISOString());
    if (minQty) params.set("minQty", minQty);
    if (maxQty) params.set("maxQty", maxQty);
    router.push(`?${params.toString()}`);
  }

  function resetFilters() {
    setType("");
    setProductId("");
    setMinQty("");
    setMaxQty("");
    const now = new Date();
    const past = new Date();
    past.setDate(now.getDate() - 7);
    setDate({ from: past, to: now });
  }

  const formattedRange = date?.from
    ? date.to
      ? `${format(date.from, "dd MMM", { locale: es })} - ${format(date.to, "dd MMM", { locale: es })}`
      : `${format(date.from, "dd MMM", { locale: es })}`
    : "Selecciona rango";

  return (
    <div className="flex justify-between items-end">
      <div className="flex gap-4 items-end">
        {/* 🔍 Producto */}
        <div className="flex flex-col gap-2">
          <Label>Producto ID</Label>
          <InputGroup>
            <InputGroupInput
              placeholder="ID del producto"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>
        </div>

        {/* 🗓 Rango de fechas */}
        <div className="flex flex-col gap-2">
          <Label className="text-sm font-medium">Rango de Fechas</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[200px] justify-start shadow-none"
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

        {/* 🔁 Tipo */}
        <div className="flex flex-col gap-2">
          <Label>Tipo</Label>
          <Select
            value={type}
            onValueChange={(v) => (v === "null" ? setType("") : setType(v))}
          >
            <SelectTrigger className="w-[150px] shadow-none">
              <SelectValue placeholder="Selecciona tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="null">Todos</SelectItem>
              <SelectItem value="in">Entrada</SelectItem>
              <SelectItem value="out">Salida</SelectItem>
              <SelectItem value="adjust">Ajuste</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Cantidad</Label>
          <ButtonGroup>
            <Input
              className="max-w-[70px] shadow-none"
              placeholder="Min"
              value={minQty}
              onChange={(e) => setMinQty(e.target.value)}
            />
            <Input
              placeholder="Max"
              className="max-w-[70px] shadow-none"
              value={maxQty}
              onChange={(e) => setMaxQty(e.target.value)}
            />
          </ButtonGroup>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={resetFilters}>
          Limpiar
        </Button>
        <Button onClick={applyFilters}>Filtrar</Button>
      </div>
    </div>
  );
}
