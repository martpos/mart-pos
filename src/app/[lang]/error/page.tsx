import { constructMetadata } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = constructMetadata({
  title: "An error occurred | Mart POS",
  description:
    "An unexpected error has occurred. Please try again later or return to the homepage.",
});

export default function ErrorPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-6xl font-bold text-gray-800 mb-4">Error</h1>
      <p className="text-xl text-gray-600 mb-8">
        An unexpected error has occurred. Please try again later or return to
        the
      </p>
      <Button asChild>
        <Link href="/">Go to Homepage</Link>
      </Button>
    </div>
  );
}
