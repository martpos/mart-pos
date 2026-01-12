import { ProgressProvider } from "@/providers/business-progress-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen min-w-screen">
      <ProgressProvider>{children}</ProgressProvider>
    </div>
  );
}
