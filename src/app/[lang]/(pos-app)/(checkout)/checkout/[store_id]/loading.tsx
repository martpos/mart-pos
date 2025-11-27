import { Loader } from "lucide-react";

export default function loading() {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <Loader className="animate-spin h-5 w-5 text-muted-foreground" />
    </div>
  );
}
