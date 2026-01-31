import { HeaderNavSalesHistory } from "./_components/header-nav-sales-history";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavSalesHistory />
      {children}
    </>
  );
}
