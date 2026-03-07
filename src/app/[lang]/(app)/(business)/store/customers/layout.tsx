import { HeaderNavCustomers } from "./_components/header-nav-customers";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavCustomers />
      {children}
    </>
  );
}
