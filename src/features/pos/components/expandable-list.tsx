"use client";

import { Text } from "@/components/common/typography";
import { Button } from "@/components/ui/button";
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
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { cn } from "@/lib/utils";
import {
  IconCheck,
  IconChevronRight,
  IconCopy,
  IconDots,
  IconTag,
} from "@tabler/icons-react";
import Image from "next/image";
import { ReactNode, useState, type HTMLAttributes } from "react";

const isPrimitiveTextNode = (value: ReactNode) =>
  typeof value === "string" || typeof value === "number";

type ExpandableListItemProps = HTMLAttributes<HTMLDivElement> & {
  [key: `data-${string}`]: string | undefined;
};

interface ActionOption<T> {
  label: (item: T) => string | string;
  icon?: (item: T) => ReactNode | ReactNode;
  onClick: (item: T) => void;
  variant?:
    | "default"
    | "destructive"
    | ((item: T) => "default" | "destructive");
  hidden?: (item: T) => boolean;
}

interface ColumnConfig<T> {
  label: string;
  render: (item: T) => ReactNode;
}

interface DetailGroup<T> {
  items: {
    label: string;
    render: (item: T) => ReactNode;
    hidden?: (item: T) => boolean;
  }[];
}

interface GenericExpandableListProps<T> {
  items: T[];
  identifier: (item: T) => string;
  initialExpandedId?: string | null;
  expandedId?: string | null;
  onExpandedIdChange?: (id: string | null) => void;
  isStatic?: boolean;
  isStactic?: boolean;
  mainInfo: {
    title: (item: T) => string;
    subtitle: (item: T) => string;
    mobileSubtitle: (item: T) => string;
    image?: (item: T) => string | null | undefined;
    imageContainerClassName?: string;
    showImageContainer?: boolean;
    fallbackIcon?: ReactNode;
  };
  columns: ColumnConfig<T>[];
  detailGroups: DetailGroup<T>[];
  statusBadge: (item: T) => ReactNode;
  actions?: ActionOption<T>[];
  actionsLabel?: string;
  getItemProps?: (item: T) => ExpandableListItemProps;
  disableExpand?: boolean;
  renderExpandedChildren?: (item: T) => ReactNode;
}

export default function GenericExpandableList<T>({
  items,
  identifier,
  initialExpandedId,
  expandedId,
  onExpandedIdChange,
  isStatic,
  isStactic,
  mainInfo,
  columns,
  detailGroups,
  statusBadge,
  actions = undefined,
  actionsLabel = "Acciones",
  getItemProps,
  disableExpand = false,
  renderExpandedChildren,
}: GenericExpandableListProps<T>) {
  const [internalExpandedId, setInternalExpandedId] = useState<string | null>(
    initialExpandedId ??
      (items.length <= 2 && items.length > 0 ? identifier(items[0]) : null),
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const resolvedExpandedId =
    expandedId !== undefined ? expandedId : internalExpandedId;
  const isStaticMode = isStatic ?? isStactic ?? false;
  const visibleActionsCount =
    actions?.filter((action) => items.some((item) => !action.hidden?.(item)))
      .length ?? 0;
  const gridTemplateColumns = [
    "minmax(200px,2fr)",
    ...columns.map(() => "minmax(100px,1fr)"),
    "max-content",
    ...(visibleActionsCount > 0 ? ["40px"] : []),
  ].join(" ");

  const toggleExpand = (id: string) => {
    if (disableExpand) return;
    const nextValue = resolvedExpandedId === id ? null : id;
    if (expandedId !== undefined) {
      onExpandedIdChange?.(nextValue);
      return;
    }
    setInternalExpandedId(nextValue);
    onExpandedIdChange?.(nextValue);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const ActionsDropdown = ({ item }: { item: T }) => {
    const visibleActions =
      actions?.filter((action) => !action.hidden?.(item)) ?? [];

    if (visibleActions.length === 0) return null;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-pointer lg:h-10 lg:w-10"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <IconDots className="size-4!" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuLabel>{actionsLabel}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {visibleActions.map((action, idx) => {
            const variant =
              typeof action.variant === "function"
                ? action.variant(item)
                : action.variant;
            return (
              <DropdownMenuItem
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  action.onClick(item);
                }}
                className={cn(
                  "flex items-center gap-2 cursor-pointer h-8",
                  variant === "destructive" &&
                    "text-destructive focus:bg-destructive/10 focus:text-destructive",
                )}
              >
                {action.icon && <span>{action.icon(item)}</span>}
                {action.label(item)}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <div className="border bg-card rounded-md">
      {items.map((item) => {
        const id = identifier(item);
        const isExpanded = resolvedExpandedId === id;
        const itemProps = getItemProps?.(item);

        return (
          <div key={id} className="border-b group last:border-0">
            <div
              {...itemProps}
              onClick={() => toggleExpand(id)}
              style={{ gridTemplateColumns }}
              className={cn(
                itemProps?.className,
                "flex w-full flex-col gap-4 p-4 transition-colors hover:bg-muted/50 data-[demo-hovered=true]:bg-muted/50",
                disableExpand
                  ? "**:cursor-default"
                  : "cursor-pointer **:cursor-pointer",
                isStaticMode
                  ? "grid items-center gap-4 p-2"
                  : "lg:grid lg:w-full lg:items-center lg:gap-4 lg:p-2",
                isExpanded && "bg-muted hover:bg-muted!",
              )}
            >
              <div
                className={cn(
                  "flex justify-between w-full",
                  isStaticMode ? "h-12" : "h-10 md:h-12",
                )}
              >
                {(() => {
                  const visibleActionsCount =
                    actions?.filter((action) => !action.hidden?.(item))
                      .length ?? 0;
                  return (
                    <>
                      <div className="flex items-center gap-3 min-w-0 w-full overflow-hidden">
                        <span className="text-muted-foreground/50 shrink-0">
                          {!disableExpand ? (
                            <IconChevronRight
                              className={cn(
                                "size-3! ml-2 transition-all group-hover:text-primary",
                                isExpanded && "rotate-90 text-muted-foreground",
                              )}
                            />
                          ) : (
                            <span className="block size-4" />
                          )}
                        </span>
                        {mainInfo.showImageContainer !== false && (
                          <div
                            className={cn(
                              "w-10 h-10 shrink-0 flex items-center justify-center bg-secondary rounded-md overflow-hidden",
                              mainInfo.imageContainerClassName,
                            )}
                          >
                            {mainInfo.image?.(item) ? (
                              <Image
                                src={mainInfo.image(item)!}
                                alt={mainInfo.title(item)}
                                width={40}
                                height={40}
                                className="object-cover"
                                unoptimized={shouldBypassNextImageOptimization(
                                  mainInfo.image(item)!,
                                )}
                              />
                            ) : (
                              mainInfo.fallbackIcon || (
                                <IconTag className="size-4 text-muted-foreground/50" />
                              )
                            )}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0 truncate">
                          <Text>{mainInfo.title(item)}</Text>
                          <Text variant={"muted"}>
                            {mainInfo.subtitle(item)}
                          </Text>
                        </div>
                      </div>

                      {visibleActionsCount > 0 && (
                        <div
                          className={cn(
                            "flex items-center",
                            isStaticMode ? "hidden" : "md:hidden",
                          )}
                        >
                          <ActionsDropdown item={item} />
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {columns.map((col, idx) => {
                const content = col.render(item);
                const textToCopy = typeof content === "string" ? content : "";
                return (
                  <div
                    key={idx}
                    className={cn(
                      "flex justify-between group/col shrink-0",
                      isStaticMode
                        ? "w-auto flex-col"
                        : "max-md:hidden w-full! lg:w-auto lg:flex-col",
                    )}
                  >
                    <Text
                      variant={"muted"}
                      className="text-sm text-muted-foreground flex items-center gap-1"
                    >
                      {col.label}
                      {textToCopy && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-3! opacity-0 group-hover/col:opacity-100 transition-opacity"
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
                    </Text>
                    {isPrimitiveTextNode(content) ? (
                      <Text>{content}</Text>
                    ) : (
                      <div className="text-sm leading-5 text-foreground">
                        {content}
                      </div>
                    )}
                  </div>
                );
              })}

              <div
                className={cn(
                  "justify-start px-2",
                  isStaticMode ? "flex" : "hidden lg:flex",
                )}
              >
                {statusBadge(item)}
              </div>

              {/* Botón Dots Desktop */}
              {actions &&
                actions.filter((action) => !action.hidden?.(item)).length >
                  0 && (
                  <div
                    className={cn(
                      "justify-self-end",
                      isStaticMode ? "flex" : "hidden md:flex",
                    )}
                  >
                    <ActionsDropdown item={item} />
                  </div>
                )}
            </div>

            {isExpanded && !disableExpand && (
              <div className="bg-muted/50 px-4 py-6 border-t animate-in fade-in slide-in-from-top-1 space-y-4">
                <div
                  className={cn(
                    "grid gap-6",
                    isStaticMode
                      ? "grid-cols-3"
                      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
                  )}
                >
                  {detailGroups.map((group, gIdx) => (
                    <Details
                      key={gIdx}
                      data={group.items
                        .filter((i) => !i.hidden?.(item))
                        .map((i) => ({
                          label: i.label,
                          value: i.render(item),
                        }))}
                    />
                  ))}
                </div>
                {renderExpandedChildren ? (
                  <div className="space-y-2">
                    {renderExpandedChildren(item)}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface ExpandableListChildProps {
  title: ReactNode;
  subtitle?: ReactNode;
  image?: string | null;
  fallbackIcon?: ReactNode;
  badge?: ReactNode;
  right?: ReactNode;
  actions?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function ExpandableListChild({
  title,
  subtitle,
  image,
  fallbackIcon,
  badge,
  right,
  actions,
  onClick,
  className,
}: ExpandableListChildProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-md border bg-card px-3 py-2",
        onClick && "cursor-pointer hover:bg-muted/50 transition-colors",
        className,
      )}
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-secondary overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={typeof title === "string" ? title : "item"}
            width={32}
            height={32}
            className="object-cover"
            unoptimized={shouldBypassNextImageOptimization(image)}
          />
        ) : (
          (fallbackIcon ?? (
            <IconTag className="size-3.5 text-muted-foreground/50" />
          ))
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm text-primary">{title}</span>
        {subtitle ? (
          <span className="truncate text-[11px] text-muted-foreground">
            {subtitle}
          </span>
        ) : null}
      </div>
      {badge ? <div className="shrink-0">{badge}</div> : null}
      {right ? (
        <div className="shrink-0 text-right text-sm">{right}</div>
      ) : null}
      {actions ? <div className="ml-1 shrink-0">{actions}</div> : null}
    </div>
  );
}

function Details({ data }: { data: { label: string; value: ReactNode }[] }) {
  return (
    <div className="space-y-4">
      <div className="text-sm">
        {data.map((item, index) => (
          <div key={index}>
            <div className="flex justify-between items-center gap-2 py-1">
              <span className="text-muted-foreground">{item.label}</span>
              <div className="text-foreground text-nowrap text-ellipsis overflow-hidden">
                {item.value}
              </div>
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
