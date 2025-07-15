import { TailwindIndicator } from "@/components/tailwind-indicator";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { FacebookPixel } from "@/components/pixel-facebook";
import i18nConfig from "@/i18n-config";
import { cn, constructMetadata } from "@/lib/utils";
import { dir } from "i18next";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { StrictMode } from "react";
import { Toaster } from "sonner";
import "../globals.css";
import { GridPattern } from "@/components/magicui/grid-pattern";

// import initTranslations from "@/i18n";

export const metadata: Metadata = constructMetadata({
  title: "Mart Pos: Tu punto de venta ideal.",
  description:
    "Mart Pos es un sistema de punto de venta (POS) diseñado para pequeñas y medianas empresas, ofreciendo una solución integral para la gestión de ventas, inventario y clientes.",
});

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export function generateStaticParams() {
  return i18nConfig.locales.map((lang) => ({
    lang,
  }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{
    lang: string | undefined;
  }>;
}>) {
  const allParams = await params;
  const lang = allParams.lang ?? "es";
  // const namespaces = ["home"];
  // const { resources } = await initTranslations(lang, namespaces);

  if (!i18nConfig.locales.includes(lang)) {
    notFound();
  }

  return (
    <html lang={lang} suppressHydrationWarning dir={dir(lang)}>
      <head>
        <FacebookPixel />
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background antialiased w-full mx-auto scroll-smooth"
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <div className="absolute flex size-full items-center justify-center overflow-hidden">
            <GridPattern
              width={20}
              height={20}
              x={-1}
              y={-1}
              className={cn(
                "[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)] "
              )}
            />
          </div>
          <StrictMode>{children}</StrictMode>
          <ThemeToggle />
          <TailwindIndicator />
          <Toaster richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
