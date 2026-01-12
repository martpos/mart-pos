export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[100dvh] overflow-hidden min-w-screen">
      {children}
    </div>
  );
}
