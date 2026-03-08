import { Icons } from "@/components/icons";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";
import { LanguageChanger } from "../language-changer";
import { ChooseTheme } from "../choose-theme";

export default function Footer({ lang }: { lang: string }) {
  const siteConfig = getSiteConfig(lang);

  return (
    <footer>
      <div className="max-w-6xl mx-auto py-16 sm:px-10 px-5 pb-0">
        <Link
          href="/"
          title={siteConfig.name}
          className="flex items-center space-x-2"
        >
          <Icons.logotipo className="w-auto h-[20px]" />
        </Link>

        <div className="grid md:grid-cols-3 lg:grid-cols-4 sm:grid-cols-2 mt-8">
          {siteConfig.footer.map((section, index) => (
            <div key={index} className="mb-5">
              <h2 className="font-semibold">{section.title}</h2>
              <ul>
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex} className="my-2">
                    <Link
                      href={link.href}
                      className="group inline-flex cursor-pointer items-center justify-start gap-1 text-muted-foreground duration-200 hover:text-foreground hover:opacity-90"
                    >
                      {link.text}
                      <IconChevronRight className="h-4 w-4 translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Nuevo bloque: idioma + tema */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mt-10">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Idioma
            </span>
            <LanguageChanger />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Tema
            </span>
            <ChooseTheme />
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t py-2 grid md:grid-cols-2 h-full justify-between w-full grid-cols-1 gap-1 mt-10">
          <span className="text-sm tracking-tight text-muted-foreground">
            Copyright © {new Date().getFullYear()}{" "}
            <Link href="/" className="cursor-pointer">
              {siteConfig.name}
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
