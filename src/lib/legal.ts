import { siteConfig } from "@/lib/site-config/site-config-en";
import fs from "fs";
import path from "path";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

export type Post = {
  title: string;
  publishedAt: string;
  summary: string;
  author: string;
  slug: string;
  image?: string;
};

function parseFrontmatter(fileContent: string) {
  const frontmatterRegex = /---\s*([\s\S]*?)\s*---/;
  const match = frontmatterRegex.exec(fileContent);
  const frontMatterBlock = match![1];
  const content = fileContent.replace(frontmatterRegex, "").trim();
  const frontMatterLines = frontMatterBlock.trim().split("\n");
  const metadata: Partial<Post> = {};

  frontMatterLines.forEach((line) => {
    const [key, ...valueArr] = line.split(": ");
    let value = valueArr.join(": ").trim();
    value = value.replace(/^['"](.*)['"]$/, "$1");
    metadata[key.trim() as keyof Post] = value;
  });

  return { data: metadata as Post, content };
}

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) return [];
  if (!fs.statSync(dir).isDirectory()) return [];

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

export async function markdownToHTML(markdown: string) {
  const p = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypePrettyCode, {
      theme: {
        light: "github-light",
        dark: "rose-pine-moon",
      },
      keepBackground: false,
      defaultLang: "ts",
      grid: true,
    })
    .use(rehypeStringify)
    .process(markdown);

  return p.toString();
}

export async function getLegal(slug: string, lang: string) {
  const filePath = path.join("legal", lang, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return undefined;
  }

  const source = fs.readFileSync(filePath, "utf-8");

  const { content: rawContent, data: metadata } = parseFrontmatter(source);
  const content = await markdownToHTML(rawContent);

  const defaultImage = `${siteConfig.url}/${lang}/og?title=${encodeURIComponent(
    metadata.title
  )}`;

  return {
    source: content,
    metadata: {
      ...metadata,
      image: metadata.image || defaultImage,
    },
    slug,
  };
}

async function getAllLegal(dir: string, lang: string) {
  const mdxFiles = getMDXFiles(dir);

  return Promise.all(
    mdxFiles.map(async (file) => {
      const slug = path.basename(file, ".mdx");
      const docs = await getLegal(slug, lang);

      if (!docs) {
        return null;
      }

      const { metadata, source } = docs;
      return { ...metadata, slug, source };
    })
  );
}

export async function getLegalPosts(lang: string) {
  const dir = path.join(process.cwd(), "legal", lang);
  return getAllLegal(dir, lang);
}
