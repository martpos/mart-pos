import { EnterpriseInterestForm } from "./_components/enterprise-interest-form";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function EnterpriseRequestPage({ params }: Props) {
  const { lang } = await params;

  return <EnterpriseInterestForm lang={lang} />;
}
