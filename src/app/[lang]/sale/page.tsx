import { Icons } from "@/components/icons";
import { PageTitle, Text } from "@/components/typography";
import Link from "next/link";
import { SaleSearchForm } from "./_components/sale-search-form";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function PublicSaleSearchPage({ params }: PageProps) {
  const { lang } = await params;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xl space-y-6 text-center">
          <div className="space-y-2">
            <Icons.logo className="mx-auto h-7 w-7" />
            <PageTitle className="text-2xl">Consulta de facturas</PageTitle>
            <Text variant="muted" className="mx-auto max-w-xl">
              Este portal permite consultar únicamente facturas electrónicas emitidas mediante el software Mart POS. Ingresa el número de venta o el CUFE para continuar.
            </Text>
          </div>

          <SaleSearchForm />
        </div>
      </div>

      <footer className="pt-4 text-center">
        <Text asChild variant="caption" className="inline-block">
          <span>
            Powered by{" "}
            <Link
              href={`/${lang}`}
              className="cursor-pointer underline-offset-2 hover:underline"
            >
              Mart POS
            </Link>
          </span>
        </Text>
      </footer>
    </main>
  );
}
