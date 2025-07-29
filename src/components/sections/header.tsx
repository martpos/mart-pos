// import Drawer from "@/components/drawer";
// import Menu from "@/components/menu";
// import { buttonVariants } from "@/components/ui/button";

"use client";

import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "../ui/button";
import { useTranslation } from "react-i18next";

export default function Header() {
  const [addBorder, setAddBorder] = useState(false);
  const { t } = useTranslation("landing", {
    keyPrefix: "header",
  });

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setAddBorder(true);
      } else {
        setAddBorder(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={cn("sticky top-0 z-20 py-2  backdrop-blur-none", {
        "bg-background/60  backdrop-blur-sm": addBorder,
      })}
    >
      <div className="flex px-3 md:px-22 justify-between items-center container">
        <Link
          href="/"
          title="brand-logo"
          className="relative mr-6 flex items-center space-x-2"
        >
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </Link>

        <div>
          <div className="flex items-center ">
            {/* <nav className="mr-10">
              <Menu />
            </nav> */}

            <div className="gap-2 flex">
              <Link
                href="/#cta"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "w-full sm:w-auto flex gap-2"
                )}
              >
                {t("cta")}
                <ArrowDown />
              </Link>
            </div>
          </div>
        </div>
        {/* <div className="mt-2 cursor-pointer block lg:hidden">
          <Drawer />
        </div> */}
      </div>
      <hr
        className={cn(
          "absolute w-full bottom-0 transition-opacity duration-300 ease-in-out",
          addBorder ? "opacity-100" : "opacity-0"
        )}
      />
    </header>
  );
}
