import { BusinessCreateAlertForm } from "./_components/business-initializer";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BusinessCreateAlertForm />
      {children}
    </>
  );
}
