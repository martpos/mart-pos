import { HeaderNavAI } from "./_components/header-nav-ai";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderNavAI />
      {children}
    </>
  );
}
