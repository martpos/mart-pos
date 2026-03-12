"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { IconSearch } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";

interface SaleSearchFormProps {
  initialValue?: string;
}

export function SaleSearchForm({ initialValue = "" }: SaleSearchFormProps) {
  const { t } = useTranslation("app-sale");
  const router = useRouter();
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const [query, setQuery] = useState(initialValue);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = query.trim();
    if (!normalized) return;
    router.push(`/${lang}/sale/${encodeURIComponent(normalized)}`);
  };

  return (
    <form onSubmit={onSubmit}>
      <InputGroup className="h-10">
        <InputGroupAddon align="inline-start">
          <InputGroupText>
            <IconSearch className="size-4" />
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("search.inputPlaceholder")}
          className="h-10"
        />
        <InputGroupAddon align="inline-end">
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="h-8 cursor-pointer"
          >
            {t("actions.search")}
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
