import { HeaderNavEmployee } from "./_components/header-nav-employee";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavEmployee />
      {children}
    </>
  );
}
