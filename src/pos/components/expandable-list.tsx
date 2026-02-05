"use client";

import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  IconCheck,
  IconChevronRight,
  IconCopy,
  IconDots,
  IconTag,
} from "@tabler/icons-react";
import Image from "next/image";
import { ReactNode, useState } from "react";

interface ActionOption<T> {
  label: (item: T) => string | string;
  icon?: (item: T) => ReactNode | ReactNode;
  onClick: (item: T) => void;
  variant?: "default" | "destructive";
}

interface ColumnConfig<T> {
  label: string;
  render: (item: T) => ReactNode;
}

interface DetailGroup<T> {
  items: {
    label: string;
    render: (item: T) => ReactNode;
  }[];
}

interface GenericExpandableListProps<T> {
  items: T[];
  identifier: (item: T) => string;
  mainInfo: {
    title: (item: T) => string;
    subtitle: (item: T) => string;
    mobileSubtitle: (item: T) => string;
    image?: (item: T) => string | null | undefined;
    showImageContainer?: boolean;
    fallbackIcon?: ReactNode;
  };
  columns: ColumnConfig<T>[];
  detailGroups: DetailGroup<T>[];
  statusBadge: (item: T) => ReactNode;
  actions?: ActionOption<T>[];
  actionsLabel?: string;
}

export default function GenericExpandableList<T>({
  items,
  identifier,
  mainInfo,
  columns,
  detailGroups,
  statusBadge,
  actions = undefined,
  actionsLabel = "Acciones",
}: GenericExpandableListProps<T>) {
  const [expandedId, setExpandedId] = useState<string | null>(
    items.length <= 2 && items.length > 0 ? identifier(items[0]) : null,
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const ActionsDropdown = ({ item }: { item: T }) => {
    return actions !== undefined ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 lg:h-10 lg:w-10"
            onClick={(e) => e.stopPropagation()}
          >
            <IconDots className="size-4!" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>{actionsLabel}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {actions?.map((action, idx) => (
            <DropdownMenuItem
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                action.onClick(item);
              }}
              className={cn(
                "flex items-center gap-2 cursor-pointer h-8",
                action.variant === "destructive" &&
                  "text-destructive focus:bg-destructive/10 focus:text-destructive",
              )}
            >
              {action.icon && <span>{action.icon(item)}</span>}
              {action.label(item)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;
  };

  return (
    <TooltipProvider>
      <div className="border bg-card rounded-md overflow-hidden">
        {items.map((item) => {
          const id = identifier(item);
          const isExpanded = expandedId === id;

          return (
            <ContextMenu key={id}>
              <ContextMenuTrigger asChild>
                <div className="border-b group last:border-0">
                  <div
                    onClick={() => toggleExpand(id)}
                    className={cn(
                      "flex flex-col gap-4 p-4 cursor-pointer transition-colors hover:bg-muted/50",
                      "lg:grid lg:grid-cols-[minmax(200px,2fr)_repeat(4,minmax(100px,1fr))_max-content_40px] lg:items-center lg:gap-4 lg:p-2",
                      isExpanded && "bg-muted hover:bg-muted!",
                    )}
                  >
                    <div className="flex h-10 md:h-12 justify-between w-full">
                      <div className="flex items-center gap-3 min-w-0 w-full overflow-hidden">
                        <span className="text-muted-foreground/50 shrink-0">
                          <IconChevronRight
                            className={cn(
                              "size-4! transition-all group-hover:text-primary",
                              isExpanded && "rotate-90 text-muted-foreground",
                            )}
                          />
                        </span>
                        {mainInfo.showImageContainer !== false && (
                          <div className="w-10 h-10 shrink-0 flex items-center justify-center bg-secondary border rounded-md overflow-hidden">
                            {mainInfo.image?.(item) ? (
                              <Image
                                src={mainInfo.image(item)!}
                                alt={mainInfo.title(item)}
                                width={40}
                                height={40}
                                className="object-cover"
                              />
                            ) : (
                              mainInfo.fallbackIcon || (
                                <IconTag className="size-4 text-muted-foreground/50" />
                              )
                            )}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0 truncate">
                          <span className="text-sm text-primary truncate">
                            {mainInfo.title(item)}
                          </span>
                          <span className="text-[11px] text-muted-foreground truncate">
                            {mainInfo.subtitle(item)}
                          </span>
                        </div>
                      </div>

                      {actions && (
                        <div className="md:hidden flex items-center">
                          <ActionsDropdown item={item} />
                        </div>
                      )}
                    </div>

                    {columns.map((col, idx) => {
                      const content = col.render(item);
                      const textToCopy =
                        typeof content === "string" ? content : "";
                      return (
                        <div
                          key={idx}
                          className="flex max-md:hidden justify-between group/col w-full! lg:w-auto lg:flex-col shrink-0"
                        >
                          <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                            {col.label}
                            {textToCopy && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 opacity-0 group-hover/col:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopy(textToCopy);
                                }}
                              >
                                {copiedText === textToCopy ? (
                                  <IconCheck className="size-3! text-green-500" />
                                ) : (
                                  <IconCopy className="size-3!" />
                                )}
                              </Button>
                            )}
                          </span>
                          <span className="text-sm line-clamp-1">
                            {content}
                          </span>
                        </div>
                      );
                    })}

                    <div className="hidden lg:flex justify-start px-2">
                      {statusBadge(item)}
                    </div>

                    {/* Botón Dots Desktop */}
                    <div className="hidden md:flex justify-self-end">
                      <ActionsDropdown item={item} />
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-muted/50 px-4 py-6 border-t animate-in fade-in slide-in-from-top-1">
                      <div
                        className={cn(
                          "grid gap-6",
                          "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
                        )}
                      >
                        {detailGroups.map((group, gIdx) => (
                          <Details
                            key={gIdx}
                            data={group.items.map((i) => ({
                              label: i.label,
                              value: i.render(item),
                            }))}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ContextMenuTrigger>
              {/* 3. Contenido del Context Menu (Clic derecho) */}
              {actions && (
                <ContextMenuContent className="w-48">
                  {actions.map((action, idx) => (
                    <ContextMenuItem
                      key={idx}
                      onClick={() => action.onClick(item)}
                      className={cn(
                        "flex items-center gap-2 cursor-pointer h-8",
                        action.variant === "destructive" &&
                          "text-destructive focus:bg-destructive/10 focus:text-destructive",
                      )}
                    >
                      {action.icon && <span>{action.icon(item)}</span>}
                      {action.label(item)}
                    </ContextMenuItem>
                  ))}
                </ContextMenuContent>
              )}
            </ContextMenu>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

function Details({ data }: { data: { label: string; value: ReactNode }[] }) {
  return (
    <div className="space-y-4">
      <div className="text-sm">
        {data.map((item, index) => (
          <div key={index}>
            <div className="flex justify-between items-center py-1">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="text-foreground">{item.value}</span>
            </div>
            {index < data.length - 1 && (
              <Separator className="my-1 opacity-50" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
