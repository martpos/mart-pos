import { HeaderNavStock } from "./_components/header-nav-stock-movements";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavStock />
      {children}
    </>
  );
}
