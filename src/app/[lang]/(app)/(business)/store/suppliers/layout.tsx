import { HeaderNavSuppliers } from "./_components/header-nav-suppliers";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavSuppliers />
      {children}
    </>
  );
}
