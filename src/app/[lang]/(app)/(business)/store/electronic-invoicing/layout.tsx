import { HeaderNavElectronicInvoicing } from "./_components/header-nav-electronic-invoicing";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavElectronicInvoicing />
      {children}
    </>
  );
}
