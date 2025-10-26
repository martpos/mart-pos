// import Drawer from "@/components/drawer";
// import Menu from "@/components/menu";
// import { buttonVariants } from "@/components/ui/button";

"use client";

import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";

export default function Header() {
  const [addBorder, setAddBorder] = useState(false);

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
      className={cn(
        "sticky w-full top-0 z-20 py-2 transition-all bg-background/0 backdrop-blur-none",
        {
          "bg-background/60 transition-all backdrop-blur-lg": addBorder,
        }
      )}
    >
      <div className="flex px-3 md:px-22 justify-between items-center">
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
              <Button variant={"secondary"} asChild>
                <Link href={"/signup"}>Try It Now</Link>
              </Button>
              <Button asChild>
                <Link href={"/login"}>Login</Link>
              </Button>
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
