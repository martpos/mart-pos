import Section from "@/components/section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/get-site-config";
import Link from "next/link";

export default async function FAQ({ lang }: { lang: string }) {
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["landing"]);

  return (
    <Section
      title={t("faq.title")}
      subtitle={t("faq.subtitle")}
      description={t("faq.description")}
    >
      <div className="mx-auto mt-12 max-w-xl">
        <Accordion
          type="single"
          collapsible
          className="bg-muted dark:bg-muted/50 w-full rounded-2xl p-1"
        >
          {siteConfig.faqs.map((item, i) => (
            <div className="group" key={i}>
              <AccordionItem
                value={item.id}
                className="data-[state=open]:bg-card dark:data-[state=open]:bg-muted peer rounded-xl border-none px-7 py-1 data-[state=open]:border-none data-[state=open]:shadow-sm"
              >
                <AccordionTrigger className="cursor-pointer text-base hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-base">{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
              <hr className="mx-7 border-dashed group-last:hidden peer-data-[state=open]:opacity-0" />
            </div>
          ))}
        </Accordion>

        <p className="text-muted-foreground mt-6 px-8">
          {"Can't"} find what {"you're"} looking for? Contact our
          <Link href="#" className="text-primary font-medium hover:underline">
            customer support team
          </Link>
        </p>
      </div>
    </Section>
  );
}
