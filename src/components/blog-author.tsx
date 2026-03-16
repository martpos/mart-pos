import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default function Author({
  name,
  image,
  twitterUsername,
  updatedAt,
  imageOnly,
}: {
  name: string;
  image: string;
  twitterUsername: string;
  updatedAt?: string;
  imageOnly?: boolean;
}) {
  if (updatedAt) {
    return (
      <div className="flex items-center space-x-3">
        <div className="flex flex-col">
          <p className="text-sm text-muted-foreground">Written by {name}</p>
          <time
            dateTime={updatedAt}
            className="text-sm font-light text-muted-foreground"
          >
            Last updated {formatDate(updatedAt)}
          </time>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`https://twitter.com/${twitterUsername}`}
      className="group flex items-center space-x-3"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="flex flex-col">
        <p className="font-semibold text-primary">{name}</p>
        <p className="text-sm text-muted-foreground">@{twitterUsername}</p>
      </div>
    </Link>
  );
}
