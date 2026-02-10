import { HeaderNavClients } from "./_components/header-nav-clients";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavClients />
      {children}
    </>
  );
}
