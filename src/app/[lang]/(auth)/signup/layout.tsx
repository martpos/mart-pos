import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mart POS - Signup: Create Account and Start Selling",
  description:
    "Join Mart POS today and create your account to streamline your sales process with our powerful point-of-sale system.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<>Cargando</>}>{children}</Suspense>;
}
