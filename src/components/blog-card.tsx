import { Post } from "@/lib/blog";
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { AspectRatio } from "./ui/aspect-ratio";

export default function BlogCard({
  data,
  priority,
}: {
  data: Post;
  priority?: boolean;
}) {
  return (
    <Link href={`/blog/${data.slug}`} className="block">
      <div className="bg-background h-full rounded-lg p-4 mb-4 border hover:shadow-sm transition-shadow duration-200">
        {data.image && (
          <AspectRatio ratio={16 / 9} className="bg-muted rounded-lg">
            <Image
              className="rounded-lg aspect-video object-cover border"
              src={data.image}
              width={1200}
              height={630}
              alt={data.title}
              priority={priority}
            />
          </AspectRatio>
        )}
        {!data.image && <div className="bg-gray-200 h-[180px] mb-4 rounded" />}
        <p className="mb-2">
          <time
            dateTime={data.publishedAt}
            className="text-sm text-muted-foreground"
          >
            {formatDate(data.publishedAt)}
          </time>
        </p>
        <h3 className="text-xl font-semibold mb-2">{data.title}</h3>
        <p className="text-foreground mb-4">{data.summary}</p>
      </div>
    </Link>
  );
}
