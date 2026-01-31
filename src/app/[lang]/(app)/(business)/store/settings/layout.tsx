import { HeaderNavStoreSettings } from "./_components/header-nav-settings";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavStoreSettings />
      {children}
    </>
  );
}
