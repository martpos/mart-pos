export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="flex h-screen min-w-screen">{children}</div>;
}
