"use client";

import type React from "react";
import { useMemo, useState } from "react";
import { CheckIcon, ChevronDownIcon, PhoneIcon } from "lucide-react";
import type { Country, FlagProps } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import { useStore } from "@features/stores";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type CountryConfig = {
  country: Country;
  dialCode: string;
  maxDigits: number;
  format: (digits: string) => string;
};

const COUNTRY_CONFIGS: CountryConfig[] = [
  {
    country: "AR",
    dialCode: "54",
    maxDigits: 10,
    format: (v) => formatByGroups(v, [2, 4, 4]),
  },
  { country: "BS", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  { country: "BB", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "BZ",
    dialCode: "501",
    maxDigits: 7,
    format: (v) => formatByGroups(v, [3, 4]),
  },
  {
    country: "BO",
    dialCode: "591",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "BR",
    dialCode: "55",
    maxDigits: 11,
    format: (v) => formatBrazil(v),
  },
  { country: "CA", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "CL",
    dialCode: "56",
    maxDigits: 9,
    format: (v) => formatByGroups(v, [1, 4, 4]),
  },
  {
    country: "CO",
    dialCode: "57",
    maxDigits: 10,
    format: (v) => formatByGroups(v, [3, 3, 4]),
  },
  {
    country: "CR",
    dialCode: "506",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "CU",
    dialCode: "53",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  { country: "DM", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  { country: "DO", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "EC",
    dialCode: "593",
    maxDigits: 9,
    format: (v) => formatByGroups(v, [2, 3, 4]),
  },
  { country: "GD", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "GY",
    dialCode: "592",
    maxDigits: 7,
    format: (v) => formatByGroups(v, [3, 4]),
  },
  {
    country: "GT",
    dialCode: "502",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "HT",
    dialCode: "509",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "HN",
    dialCode: "504",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  { country: "JM", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "MX",
    dialCode: "52",
    maxDigits: 10,
    format: (v) => formatByGroups(v, [2, 4, 4]),
  },
  {
    country: "NI",
    dialCode: "505",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "PA",
    dialCode: "507",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "PE",
    dialCode: "51",
    maxDigits: 9,
    format: (v) => formatByGroups(v, [3, 3, 3]),
  },
  { country: "PR", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "PY",
    dialCode: "595",
    maxDigits: 9,
    format: (v) => formatByGroups(v, [3, 3, 3]),
  },
  { country: "KN", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  { country: "LC", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  { country: "VC", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "SV",
    dialCode: "503",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "SR",
    dialCode: "597",
    maxDigits: 7,
    format: (v) => formatByGroups(v, [3, 4]),
  },
  { country: "TT", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  { country: "US", dialCode: "1", maxDigits: 10, format: (v) => formatNanp(v) },
  {
    country: "UY",
    dialCode: "598",
    maxDigits: 8,
    format: (v) => formatByGroups(v, [4, 4]),
  },
  {
    country: "VE",
    dialCode: "58",
    maxDigits: 10,
    format: (v) => formatByGroups(v, [3, 3, 4]),
  },
];

const COUNTRY_MAP = Object.fromEntries(
  COUNTRY_CONFIGS.map((config) => [config.country, config]),
) as Record<Country, CountryConfig>;

function formatByGroups(digits: string, groups: number[]) {
  const parts: string[] = [];
  let cursor = 0;

  for (const size of groups) {
    const chunk = digits.slice(cursor, cursor + size);
    if (!chunk) break;
    parts.push(chunk);
    cursor += size;
  }

  return parts.join(" ");
}

function formatNanp(digits: string) {
  const area = digits.slice(0, 3);
  const prefix = digits.slice(3, 6);
  const line = digits.slice(6, 10);

  if (!area) return "";
  if (!prefix) return `(${area}`;
  if (!line) return `(${area}) ${prefix}`;
  return `(${area}) ${prefix}-${line}`;
}

function formatBrazil(digits: string) {
  const area = digits.slice(0, 2);
  const first = digits.slice(2, digits.length > 10 ? 7 : 6);
  const last = digits.slice(digits.length > 10 ? 7 : 6, 11);

  if (!area) return "";
  if (!first) return `(${area}`;
  if (!last) return `(${area}) ${first}`;
  return `(${area}) ${first}-${last}`;
}

function resolveDefaultCountry(country: string | null | undefined): Country {
  const normalized = String(country || "").toUpperCase() as Country;
  return COUNTRY_MAP[normalized] ? normalized : "CO";
}

function getLocalDigits(value: string | undefined, config: CountryConfig) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";

  if (raw.startsWith("+") && digits.startsWith(config.dialCode)) {
    return digits.slice(
      config.dialCode.length,
      config.dialCode.length + config.maxDigits,
    );
  }

  return digits.slice(0, config.maxDigits);
}

function toStoredValue(localDigits: string, config: CountryConfig) {
  if (!localDigits) return "";
  return `+${config.dialCode}${localDigits}`;
}

const PhoneInputBase = ({
  className,
  ...props
}: React.ComponentProps<"input">) => {
  return (
    <Input
      className={cn(
        "-ms-px h-10 rounded-s-none shadow-none focus-visible:z-10",
        className,
      )}
      data-slot="phone-input"
      inputMode="numeric"
      {...props}
    />
  );
};

PhoneInputBase.displayName = "PhoneInputBase";

type CountrySelectProps = {
  disabled?: boolean;
  value: Country;
  onChange: (value: Country) => void;
};

function CountrySelect({ disabled, value, onChange }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const selected = COUNTRY_MAP[value];
  const regionNames = new Intl.DisplayNames(["es"], { type: "region" });
  const storeCountry = useStore(
    (state) =>
      (state.activeStore as { country?: string | null } | null)?.country ??
      null,
  );
  const recommendedCountry = resolveDefaultCountry(storeCountry);
  const orderedCountries = useMemo(() => {
    const recommended = COUNTRY_CONFIGS.find(
      (option) => option.country === recommendedCountry,
    );
    const rest = COUNTRY_CONFIGS.filter(
      (option) => option.country !== recommendedCountry,
    );

    return recommended ? [recommended, ...rest] : COUNTRY_CONFIGS;
  }, [recommendedCountry]);

  return (
    <Popover modal={false} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 rounded-e-none border-r-0 px-3 font-normal shadow-none"
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            <FlagComponent
              aria-hidden="true"
              country={value}
              countryName={regionNames.of(value) ?? value}
            />
            <span className="text-sm text-foreground">
              +{selected.dialCode}
            </span>
            <ChevronDownIcon
              aria-hidden="true"
              size={16}
              className="text-muted-foreground"
            />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-72 overflow-hidden p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <Command className="max-h-72">
          <CommandInput placeholder="Buscar país..." />
          <CommandList
            className="max-h-72 overscroll-contain overflow-y-auto"
            onWheelCapture={(event) => event.stopPropagation()}
          >
            <CommandEmpty>No se encontraron países.</CommandEmpty>
            <CommandGroup heading="Países">
              {orderedCountries.map((option) => {
                const countryName =
                  regionNames.of(option.country) ?? option.country;

                return (
                  <CommandItem
                    key={option.country}
                    value={`${countryName} ${option.country} ${option.dialCode}`}
                    onSelect={() => {
                      onChange(option.country);
                      setOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <FlagComponent
                        aria-hidden="true"
                        country={option.country}
                        countryName={countryName}
                      />
                      <span>{countryName}</span>
                      <span className="text-muted-foreground">
                        +{option.dialCode}
                      </span>
                      {option.country === recommendedCountry ? (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                          Recomendado
                        </span>
                      ) : null}
                    </div>
                    <CheckIcon
                      className={cn(
                        "ml-auto size-4",
                        option.country === value ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function FlagComponent({ country, countryName }: FlagProps) {
  const Flag = country ? flags[country] : null;

  return (
    <span className="w-5 overflow-hidden rounded-sm">
      {Flag ? (
        <Flag title={countryName} />
      ) : (
        <PhoneIcon aria-hidden="true" size={16} />
      )}
    </span>
  );
}

interface PhoneNumberInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
}

export function PhoneNumberInput({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  id,
  name,
}: PhoneNumberInputProps) {
  const storeCountry = useStore(
    (state) =>
      (state.activeStore as { country?: string | null } | null)?.country ??
      null,
  );
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    resolveDefaultCountry(storeCountry),
  );

  const countryConfig = COUNTRY_MAP[selectedCountry];
  const localDigits = useMemo(
    () => getLocalDigits(value, countryConfig),
    [countryConfig, value],
  );
  const displayValue = useMemo(
    () => countryConfig.format(localDigits),
    [countryConfig, localDigits],
  );

  return (
    <div className={cn("flex rounded-md", className)}>
      <CountrySelect
        disabled={disabled}
        onChange={setSelectedCountry}
        value={selectedCountry}
      />
      <PhoneInputBase
        disabled={disabled}
        id={id}
        autoComplete="tel"
        name={name}
        onChange={(event) => {
          const digits = event.target.value
            .replace(/\D/g, "")
            .slice(0, countryConfig.maxDigits);
          onChange?.(toStoredValue(digits, countryConfig));
        }}
        placeholder={placeholder}
        value={displayValue}
      />
    </div>
  );
}
