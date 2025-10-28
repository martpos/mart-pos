export function messageView(message: string) {
  return <div className="p-6 text-center text-muted-foreground">{message}</div>;
}

export function errorView(message: string) {
  return <div className="p-6 text-center text-red-500">{message}</div>;
}
