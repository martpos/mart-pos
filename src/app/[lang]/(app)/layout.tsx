import { Metadata } from "next";
import { AppGuard } from "@/components/guards/app-guard";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppGuard>{children}</AppGuard>;
}
