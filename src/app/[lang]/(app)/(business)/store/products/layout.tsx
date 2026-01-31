import { HeaderNav } from "./_components/header_nav";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNav />
      {children}
    </>
  );
}
