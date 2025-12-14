import { IconLoader } from "@tabler/icons-react";

export default function loading() {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <IconLoader className="animate-spin h-5 w-5 text-muted-foreground" />
    </div>
  );
}
