export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="flex h-[100dvh] min-w-screen">{children}</div>;
}
