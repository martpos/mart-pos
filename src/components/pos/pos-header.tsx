"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import * as Icons from "@tabler/icons-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import React from "react";

interface BreadcrumbLinkType {
  title: string;
  href: string;
}

interface ButtonType {
  title: string;
  icon?: keyof typeof Icons;
  isPrimary?: boolean;
  href?: string;
  onClick?: () => void;

  separatorBefore?: boolean; // NEW
}

interface POSHeaderProps {
  links?: BreadcrumbLinkType[];
  buttons?: ButtonType[];
  isStatic?: boolean;
  isStactic?: boolean;
}

export default function POSHeader({
  links,
  buttons,
  isStatic,
  isStactic,
}: POSHeaderProps) {
  const pathname = usePathname();
  const { lang }: { lang: string } = useParams();
  const isStaticMode = isStatic ?? isStactic ?? false;

  const defaultLinks: BreadcrumbLinkType[] = pathname
    .split("/")
    .filter(Boolean)
    .filter(
      (segment) =>
        segment !== "en" && segment !== "store" && segment !== "subscriptions",
    )
    .map((segment, idx, arr) => ({
      title:
        segment.charAt(0).toUpperCase() + segment.slice(1).replaceAll("-", " "),
      href: "/" + arr.slice(0, idx + 1).join("/"),
    }));

  const breadcrumbLinks = links || defaultLinks;

  const renderIcon = (iconName?: keyof typeof Icons) => {
    if (!iconName) return null;
    const IconComponent = Icons[
      iconName
    ] as unknown as React.ComponentType<any>;
    if (!IconComponent) return null;
    return <IconComponent className="size-5" />;
  };

  const secondaryButtons = buttons?.filter((b) => !b.isPrimary) || [];
  const primaryButton = buttons?.find((b) => b.isPrimary);

  return (
    <header className="bg-background w-full sticky top-0 z-20 h-14 flex items-center justify-between gap-2 border-b p-4">
      <div className="flex items-center gap-3">
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbLinks.map((link, index) => (
              <React.Fragment key={link.title + index}>
                {index !== 0 && (
                  <BreadcrumbSeparator
                    className={isStaticMode ? "block" : "hidden md:block"}
                  />
                )}
                <BreadcrumbItem
                  className={
                    isStaticMode ? "block capitalize" : "hidden capitalize md:block"
                  }
                >
                  {index === breadcrumbLinks.length - 1 ? (
                    <BreadcrumbPage>{link.title}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={link.href}>{link.title}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-3">
        {secondaryButtons.map((btn, idx) => (
          <React.Fragment key={idx + btn.title}>
            {btn.separatorBefore && (
              <Separator orientation="vertical" className="mx-1 h-6" />
            )}

            <Button
              variant="secondary"
              className="w-fit px-3 justify-between border"
              onClick={btn.onClick}
              size="lg"
              asChild
            >
              {btn.href ? (
                <Link
                  href={`/${lang}${btn.href}`}
                  className="flex items-center gap-2"
                >
                  {renderIcon(btn.icon)}
                  <span>{btn.title}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  {renderIcon(btn.icon)}
                  <span>{btn.title}</span>
                </div>
              )}
            </Button>
          </React.Fragment>
        ))}

        {primaryButton && (
          <React.Fragment>
            {primaryButton.separatorBefore && (
              <Separator orientation="vertical" className="h-6!" />
            )}

            <Button
              variant="default"
              className="w-fit px-3 justify-between"
              onClick={primaryButton.onClick}
              size="lg"
              asChild
            >
              {primaryButton.href ? (
                <Link
                  href={`/${lang}${primaryButton.href}`}
                  className="flex items-center gap-2"
                >
                  {renderIcon(primaryButton.icon)}
                  <span>{primaryButton.title}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  {renderIcon(primaryButton.icon)}
                  <span>{primaryButton.title}</span>
                </div>
              )}
            </Button>
          </React.Fragment>
        )}
      </div>
    </header>
  );
}
