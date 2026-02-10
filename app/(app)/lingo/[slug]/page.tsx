import { notFound } from "next/navigation";
import { getStoryBySlug } from "@/lib/stories/loader";
import { StoryReader } from "@/components/lingo/story-reader";

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  return <StoryReader story={story} />;
}
