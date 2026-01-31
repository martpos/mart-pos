import { HeaderNavCashRegister } from "./_components/header-nav-cash-registers";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavCashRegister />
      {children}
    </>
  );
}
