"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import * as Icons from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as React from "react";

export type NavRegion = "left" | "center" | "right";
export type NavItemType = "button" | "slot" | "select";

export interface NavBaseItem {
  id: string;
  region: NavRegion;
  order: number;
  type: NavItemType;
}

export interface NavButtonItem extends NavBaseItem {
  type: "button";
  title: string;
  icon: keyof typeof Icons;
  href?: string;
  onClick?: () => void;
}

export interface NavSlotItem extends NavBaseItem {
  type: "slot";
  component: React.ReactNode;
  grow?: boolean;
}

export interface NavSelectItem extends NavBaseItem {
  type: "select";
  defaultValue: string;
  options: { value: string; label: string }[];
}

export type POSNavItem = NavButtonItem | NavSlotItem | NavSelectItem;

interface POSNavProps {
  items?: POSNavItem[];
}

export default function POSNav({ items = [] }: POSNavProps) {
  const { lang } = useParams<{ lang: string }>();

  const renderIcon = (iconName: keyof typeof Icons) => {
    const IconComponent = Icons[iconName] as any;
    return <IconComponent className="size-5 opacity-70" />;
  };

  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => a.order - b.order);
  }, [items]);

  const gridConfig =
    {
      1: "md:grid-cols-1",
      2: "md:grid-cols-2",
      3: "md:grid-cols-3",
      4: "md:grid-cols-4",
      5: "md:grid-cols-5",
      6: "md:grid-cols-6",
    }[sortedItems.length] || "md:grid-cols-4";

  return (
    <nav className="sticky top-0 z-20 border-b bg-background px-4 py-3 md:py-0 md:h-16 flex items-center">
      <div
        className={`grid grid-cols-1 ${gridConfig} gap-3 w-full items-center`}
      >
        {sortedItems.map((item) => (
          <div key={`${item.id}-${item.order}`} className="w-full">
            {renderItem(item)}
          </div>
        ))}
      </div>
    </nav>
  );

  function renderItem(item: POSNavItem) {
    if (item.type === "slot") {
      return (
        <div className="w-full h-10! flex items-center justify-center">
          {item.component}
        </div>
      );
    }

    if (item.type === "select") {
      return <SafeSelect item={item} />;
    }

    const buttonItem = item as NavButtonItem;
    return (
      <Button
        variant="secondary"
        size="lg"
        className="h-10 border w-full justify-center"
        onClick={buttonItem.onClick}
        asChild={!!buttonItem.href}
      >
        {buttonItem.href ? (
          <Link
            href={`/${lang}${buttonItem.href}`}
            className="flex items-center gap-2"
          >
            {renderIcon(buttonItem.icon)}
            <span className="whitespace-nowrap truncate">
              {buttonItem.title}
            </span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            {renderIcon(buttonItem.icon)}
            <span className="whitespace-nowrap truncate">
              {buttonItem.title}
            </span>
          </div>
        )}
      </Button>
    );
  }
}

function SafeSelect({ item }: { item: NavSelectItem }) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <InputGroup>
        <InputGroupInput
          disabled
          className="placeholder:capitalize"
          placeholder={item.defaultValue.replaceAll("_", " ")}
        />
        <InputGroupAddon align={"inline-end"}>
          <Icons.IconChevronDown />
        </InputGroupAddon>
      </InputGroup>
    );
  }

  return (
    <Select defaultValue={item.defaultValue}>
      <SelectTrigger className="h-10! w-full">
        <SelectValue placeholder="Select..." />
      </SelectTrigger>
      <SelectContent>
        {item.options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
