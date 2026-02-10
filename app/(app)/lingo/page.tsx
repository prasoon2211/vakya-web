import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { getAllStories } from "@/lib/stories/loader";

export default function LingoPage() {
  const stories = getAllStories();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-[#1a1a1a] mb-2">
          Stories
        </h1>
        <p className="text-[#6b6b6b]">
          Read stories phrase by phrase. Tap any word to look it up.
        </p>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-12 w-12 text-[#d4c5b0] mx-auto mb-4" />
          <p className="text-[#6b6b6b]">No stories available yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {stories.map((story) => (
            <Link key={story.slug} href={`/lingo/${story.slug}`}>
              <div className="group rounded-xl border border-[#e8dfd3] bg-white p-5 hover:border-[#c45c3e]/30 hover:shadow-sm transition-all duration-200">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-serif text-xl font-semibold text-[#1a1a1a] group-hover:text-[#c45c3e] transition-colors truncate">
                      {story.title}
                    </h2>
                    <div className="flex items-center gap-3 mt-1.5 text-sm text-[#8a8a8a]">
                      <span>{story.sections.length} sections</span>
                      <span className="w-1 h-1 rounded-full bg-[#d4c5b0]" />
                      <span>{story.totalPhrases} phrases</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[#c4b5a0] group-hover:text-[#c45c3e] transition-colors flex-shrink-0" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
