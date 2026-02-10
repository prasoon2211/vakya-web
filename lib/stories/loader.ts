import * as fs from "fs";
import * as path from "path";
import { parseStoryMarkdown, type Story } from "./parser";

const STORIES_DIR = path.join(process.cwd(), "app/stories");

export function getAllStories(): Story[] {
  if (!fs.existsSync(STORIES_DIR)) return [];

  const files = fs.readdirSync(STORIES_DIR).filter((f) => f.endsWith(".md"));
  return files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const content = fs.readFileSync(path.join(STORIES_DIR, file), "utf-8");
    return parseStoryMarkdown(content, slug);
  });
}

export function getStoryBySlug(slug: string): Story | null {
  const filePath = path.join(STORIES_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, "utf-8");
  return parseStoryMarkdown(content, slug);
}
