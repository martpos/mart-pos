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
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("store-stock-history", {
    keyPrefix: "filters",
  });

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
    : t("date_range_placeholder");

  return (
    <div className="flex gap-4 items-end">
      <div className="flex w-full gap-4 items-end">
        {/* SEARCH PRODUCT */}
        <div className="flex w-full flex-col gap-2">
          <InputGroup>
            <InputGroupInput
              className="w-full shadow-none"
              placeholder={t("placeholder_product")}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>
        </div>

        {/* DATE RANGE */}
        <div className="flex flex-col gap-2">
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

        {/* TYPE SELECT */}
        <div className="flex flex-col gap-2">
          <Select
            value={type}
            onValueChange={(v) => (v === "null" ? setType("") : setType(v))}
          >
            <SelectTrigger className="w-[150px] shadow-none">
              <SelectValue placeholder={t("select_type_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="null">{t("type_all")}</SelectItem>
              <SelectItem value="in">{t("type_in")}</SelectItem>
              <SelectItem value="out">{t("type_out")}</SelectItem>
              <SelectItem value="adjust">{t("type_adjust")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* QUANTITY FILTERS */}
        <div className="flex flex-col gap-2">
          <ButtonGroup>
            <Input
              className="w-[70px] shadow-none"
              placeholder={t("qty_min_placeholder")}
              value={minQty}
              onChange={(e) => setMinQty(e.target.value)}
            />
            <Input
              placeholder={t("qty_max_placeholder")}
              className="w-[70px] shadow-none"
              value={maxQty}
              onChange={(e) => setMaxQty(e.target.value)}
            />
          </ButtonGroup>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex w-fit justify-end gap-2">
        <Button variant="secondary" onClick={resetFilters}>
          {t("button_clear")}
        </Button>
        <Button onClick={applyFilters}>{t("button_filter")}</Button>
      </div>
    </div>
  );
}
