"use client";

import React from "react";
import {
  CircleXIcon,
  CreditCardIcon,
  FeatherIcon,
  LayoutGridIcon,
  LifeBuoyIcon,
  PowerIcon,
  SearchIcon,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

export type FaqCategoryId =
  | "getting-started"
  | "features"
  | "billing"
  | "support";

export type FaqItem = {
  id: string;
  category: FaqCategoryId;
  title: string;
  content: string;
};

export type FaqLabels = {
  title: string;
  description: string;
  supportPrefix: string;
  supportCta: string;
  searchPlaceholder: string;
  categories: {
    all: string;
    "getting-started": string;
    features: string;
    billing: string;
    support: string;
  };
};

function normalizeSearchValue(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

function getCategories(labels: FaqLabels) {
  return [
    {
      icon: <LayoutGridIcon className="size-4" />,
      id: "all",
      label: labels.categories.all,
    },
    {
      icon: <PowerIcon className="size-4" />,
      id: "getting-started",
      label: labels.categories["getting-started"],
    },
    {
      icon: <FeatherIcon className="size-4" />,
      id: "features",
      label: labels.categories.features,
    },
    {
      icon: <CreditCardIcon className="size-4" />,
      id: "billing",
      label: labels.categories.billing,
    },
    {
      icon: <LifeBuoyIcon className="size-4" />,
      id: "support",
      label: labels.categories.support,
    },
  ] as const;
}

export function FaqsSection({
  faqs,
  labels,
  compact = false,
}: {
  faqs: FaqItem[];
  labels: FaqLabels;
  compact?: boolean;
}) {
  const [activeCategory, setActiveCategory] = React.useState<
    "all" | FaqCategoryId
  >("all");
  const [query, setQuery] = React.useState("");

  const categories = React.useMemo(() => getCategories(labels), [labels]);

  const filtered = React.useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);

    return faqs.filter((faq) => {
      const matchesCategory =
        normalizedQuery.length > 0 ||
        activeCategory === "all" ||
        faq.category === activeCategory;
      const searchableTitle = normalizeSearchValue(faq.title);
      const searchableContent = normalizeSearchValue(faq.content);
      const matchesQuery =
        !normalizedQuery ||
        searchableTitle.includes(normalizedQuery) ||
        searchableContent.includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, faqs, query]);

  const currentCategory = React.useMemo(
    () => categories.find((cat) => cat.id === activeCategory),
    [activeCategory, categories],
  );

  if (compact) {
    return (
      <div className="mx-auto w-full max-w-2xl pb-30! space-y-7 px-4">
        <div className="space-y-2 text-center">
          <h2 className="text-3xl font-semibold md:text-4xl">{labels.title}</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            {labels.description}
          </p>
        </div>

        <Accordion className="rounded-lg border" collapsible type="single">
          {faqs.map((item) => (
            <AccordionItem className="px-4" key={item.id} value={item.id}>
              <AccordionTrigger className="py-4 hover:no-underline focus-visible:underline focus-visible:ring-0">
                {item.title}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-muted-foreground">
                {item.content}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="text-center text-muted-foreground">
          {labels.supportPrefix}{" "}
          <a className="text-primary hover:underline" href="#cta">
            {labels.supportCta}
          </a>
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto min-h-screen w-full max-w-5xl">
      <div className="flex flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <h2 className="text-balance text-4xl font-semibold">{labels.title}</h2>
        <p className="text-muted-foreground">{labels.description}</p>
      </div>

      <div className="px-4 pb-6">
        <InputGroup className="mx-auto h-10 max-w-xl bg-background">
          <InputGroupAddon align="inline-start">
            <InputGroupText>
              <SearchIcon />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            placeholder={labels.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                aria-label="Clear search"
                onClick={() => setQuery("")}
                size="icon-xs"
                variant="ghost"
              >
                <CircleXIcon />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </div>

      <div className="relative grid min-h-full grid-cols-1 py-12 md:grid-cols-3">
        <div className="flex h-full items-start justify-center border-b pb-4 md:border-b-0">
          <div className="flex w-max flex-wrap items-start justify-start gap-2 md:flex-col md:justify-center">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                variant={activeCategory === cat.id ? "outline" : "ghost"}
              >
                {cat.icon}
                {cat.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="col-span-2 space-y-5 px-4 py-5">
          {currentCategory ? (
            <div className="flex items-center gap-2">
              {currentCategory.icon}
              <span className="font-medium">{currentCategory.label}</span>
            </div>
          ) : null}

          <Accordion className="space-y-2" collapsible type="single">
            {filtered.map((item) => (
              <AccordionItem
                className="border-b-0"
                key={item.id}
                value={item.id}
              >
                <AccordionTrigger className="bg-muted px-4 hover:no-underline dark:bg-muted/50">
                  {item.title}
                </AccordionTrigger>
                <AccordionContent className="p-4">
                  {item.content}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
