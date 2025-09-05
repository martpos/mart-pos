import { Metadata } from "next";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "Authentication Mart POS",
  description: "Authentication for Mart POS Application",
};

export default async function Layout({ children }: MarketingLayoutProps) {
  return (
    <main className="flex flex-col w-full items-center justify-center h-screen">
      {children}
    </main>
  );
}
