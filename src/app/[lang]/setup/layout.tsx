import { SetupGuard } from "@/components/guards/setup-guard";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SetupGuard>{children}</SetupGuard>;
}
