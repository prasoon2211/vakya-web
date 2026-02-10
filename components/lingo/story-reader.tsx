"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Lock, Play, Trophy } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerTitle,
} from "@/components/ui/drawer";
import { WordTooltip } from "@/components/article/word-tooltip";
import { useIsMobile } from "@/lib/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import type { Story } from "@/lib/stories/parser";

interface StoryReaderProps {
  story: Story;
}

// ─── Shared sub-components ────────────────────────────────────────────

function WordSpan({
  word,
  display,
  sentence,
  targetLanguage,
}: {
  word: string;
  display: string;
  sentence: string;
  targetLanguage: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerTrigger asChild>
          <span
            className="cursor-pointer rounded-sm px-0.5 -mx-0.5 transition-colors duration-150 active:bg-[#c45c3e]/20 active:text-[#c45c3e]"
            onClick={() => setIsOpen(true)}
          >
            {display}
          </span>
        </DrawerTrigger>
        <DrawerContent className="max-h-[60vh]">
          <DrawerTitle className="sr-only">Word Definition</DrawerTitle>
          <div
            className="px-4 pt-1 overflow-y-auto flex-1"
            style={{
              paddingBottom: "max(1.5rem, env(safe-area-inset-bottom, 1rem))",
            }}
          >
            <WordTooltip
              word={word}
              contextSentence={sentence}
              targetLanguage={targetLanguage}
              articleId=""
            />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <span
          className="cursor-pointer rounded-sm px-0.5 -mx-0.5 transition-colors duration-150 hover:bg-[#c45c3e]/20 hover:text-[#c45c3e]"
          onClick={() => setIsOpen(true)}
        >
          {display}
        </span>
      </PopoverTrigger>
      <PopoverContent side="top" align="center" sideOffset={8}>
        <WordTooltip
          word={word}
          contextSentence={sentence}
          targetLanguage={targetLanguage}
          articleId=""
        />
      </PopoverContent>
    </Popover>
  );
}

function PhraseText({
  text,
  targetLanguage,
}: {
  text: string;
  targetLanguage: string;
}) {
  const words = text.split(/(\s+)/);

  return (
    <p className="text-2xl sm:text-3xl leading-relaxed text-[#1a1a1a] font-serif text-center">
      {words.map((segment, i) => {
        if (/^\s+$/.test(segment)) {
          return <span key={i}>{segment}</span>;
        }

        const cleanWord = segment.replace(/[^\p{L}\p{M}'-]/gu, "");
        if (!cleanWord) {
          return <span key={i}>{segment}</span>;
        }

        return (
          <WordSpan
            key={i}
            word={cleanWord}
            display={segment}
            sentence={text}
            targetLanguage={targetLanguage}
          />
        );
      })}
    </p>
  );
}

// ─── localStorage helpers ─────────────────────────────────────────────

function loadProgress(slug: string): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(`lingo-progress-${slug}`);
    if (raw) return new Set(JSON.parse(raw) as number[]);
  } catch {}
  return new Set();
}

function saveProgress(slug: string, completed: Set<number>) {
  try {
    localStorage.setItem(
      `lingo-progress-${slug}`,
      JSON.stringify([...completed]),
    );
  } catch {}
}

// ─── Section Map ──────────────────────────────────────────────────────

type SectionState = "completed" | "current" | "locked";

function getSectionState(
  index: number,
  completedSections: Set<number>,
): SectionState {
  if (completedSections.has(index)) return "completed";
  // Current = first non-completed section
  for (let i = 0; i < index; i++) {
    if (!completedSections.has(i)) return "locked";
  }
  return "current";
}

function SectionTitleText({
  text,
  targetLanguage,
  muted,
}: {
  text: string;
  targetLanguage: string;
  muted?: boolean;
}) {
  const words = text.split(/(\s+)/);

  return (
    <span
      className={`text-sm sm:text-base font-medium ${muted ? "text-[#a8a8a8]" : "text-[#1a1a1a]"}`}
    >
      {words.map((segment, i) => {
        if (/^\s+$/.test(segment)) {
          return <span key={i}>{segment}</span>;
        }

        const cleanWord = segment.replace(/[^\p{L}\p{M}'-]/gu, "");
        if (!cleanWord) {
          return <span key={i}>{segment}</span>;
        }

        return (
          <WordSpan
            key={i}
            word={cleanWord}
            display={segment}
            sentence={text}
            targetLanguage={targetLanguage}
          />
        );
      })}
    </span>
  );
}

function SectionMap({
  story,
  completedSections,
  onSelectSection,
  targetLanguage,
}: {
  story: Story;
  completedSections: Set<number>;
  onSelectSection: (index: number) => void;
  targetLanguage: string;
}) {
  const allCompleted = completedSections.size === story.sections.length;
  const currentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll the current section into view on mount
    if (currentRef.current) {
      currentRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-4 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/lingo">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 sm:h-10 sm:w-10"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </Link>
        <h1 className="text-base sm:text-lg font-semibold text-[#1a1a1a] truncate">
          {story.title}
        </h1>
      </div>

      {/* Completion banner */}
      {allCompleted && (
        <div className="mb-8 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <Trophy className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-emerald-900">Story Complete!</p>
            <p className="text-sm text-emerald-700">
              You finished all {story.sections.length} sections. Tap any section
              to replay it.
            </p>
          </div>
        </div>
      )}

      {/* Section path */}
      <div className="relative flex flex-col items-center py-4">
        {story.sections.map((section, i) => {
          const state = getSectionState(i, completedSections);
          const isLast = i === story.sections.length - 1;
          // Zigzag: odd sections offset right, even offset left
          const offset =
            i % 2 === 0
              ? "-translate-x-8 sm:-translate-x-12"
              : "translate-x-8 sm:translate-x-12";

          return (
            <div key={i} className="flex flex-col items-center w-full">
              {/* Section node */}
              <div
                ref={state === "current" ? currentRef : undefined}
                className={`relative flex items-center gap-4 ${offset} transition-transform`}
              >
                {/* Circle */}
                <button
                  disabled={state === "locked"}
                  onClick={() => onSelectSection(i)}
                  className={`
                    relative flex items-center justify-center rounded-full transition-all duration-300 flex-shrink-0
                    ${
                      state === "completed"
                        ? "w-14 h-14 sm:w-16 sm:h-16 bg-emerald-500 text-white shadow-md cursor-pointer hover:scale-105"
                        : state === "current"
                          ? "w-16 h-16 sm:w-20 sm:h-20 bg-[#c45c3e] text-white shadow-lg cursor-pointer hover:scale-105 ring-4 ring-[#c45c3e]/30 animate-pulse"
                          : "w-12 h-12 sm:w-14 sm:h-14 bg-[#e8dfd3] text-[#a8a8a8] cursor-not-allowed"
                    }
                  `}
                >
                  {state === "completed" ? (
                    <Check className="h-6 w-6 sm:h-7 sm:w-7" />
                  ) : state === "current" ? (
                    <Play className="h-6 w-6 sm:h-7 sm:w-7 ml-0.5" />
                  ) : (
                    <Lock className="h-5 w-5 sm:h-6 sm:w-6" />
                  )}
                </button>

                {/* Label */}
                <div className="min-w-0 max-w-[200px] sm:max-w-[280px]">
                  <SectionTitleText
                    text={section.title}
                    targetLanguage={targetLanguage}
                    muted={state === "locked"}
                  />
                  <p
                    className={`text-xs sm:text-sm ${
                      state === "locked" ? "text-[#c8c8c8]" : "text-[#8a8a8a]"
                    }`}
                  >
                    {section.phrases.length} phrases
                    {state === "completed" && " · completed"}
                  </p>
                  {state === "current" && (
                    <span className="inline-block mt-1 text-xs font-semibold text-[#c45c3e] bg-[#c45c3e]/10 px-2 py-0.5 rounded-full">
                      {completedSections.size === 0 ? "Start" : "Continue"}
                    </span>
                  )}
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="flex justify-center my-1">
                  <div
                    className={`w-0.5 h-8 sm:h-10 rounded-full ${
                      completedSections.has(i)
                        ? "bg-emerald-400"
                        : "bg-[#e8dfd3]"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Section Phrase Reader ────────────────────────────────────────────

function SectionPhraseReader({
  story,
  sectionIndex,
  targetLanguage,
  onComplete,
  onBack,
}: {
  story: Story;
  sectionIndex: number;
  targetLanguage: string;
  onComplete: () => void;
  onBack: () => void;
}) {
  const section = story.sections[sectionIndex];
  const phrases = section.phrases;
  const total = phrases.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const progress = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  const goNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      onComplete();
    }
  }, [currentIndex, total, onComplete]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onBack();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, onBack]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-4 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 sm:h-10 sm:w-10"
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <h1 className="text-base sm:text-lg font-semibold text-[#1a1a1a] truncate">
          {section.title}
        </h1>
        <span className="ml-auto text-sm text-[#8a8a8a] tabular-nums flex-shrink-0">
          {currentIndex + 1}/{total}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-[#e8dfd3] rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-[#c45c3e] rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Phrase */}
      <div className="flex items-center justify-center min-h-[40vh]">
        <PhraseText
          text={phrases[currentIndex]}
          targetLanguage={targetLanguage}
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4 mt-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="h-12 w-12 rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <Button
          onClick={goNext}
          className="flex-1 max-w-xs h-12 rounded-full text-base font-medium"
        >
          {currentIndex === total - 1 ? "Finish" : "Continue"}
          {currentIndex < total - 1 && <ArrowRight className="h-4 w-4 ml-2" />}
        </Button>

        {/* Invisible spacer for centering */}
        <div className="h-12 w-12" />
      </div>
    </div>
  );
}

// ─── Main StoryReader ─────────────────────────────────────────────────

export function StoryReader({ story }: StoryReaderProps) {
  const [completedSections, setCompletedSections] = useState<Set<number>>(() =>
    loadProgress(story.slug),
  );
  const [activeSection, setActiveSection] = useState<number | null>(null);
  const [targetLanguage, setTargetLanguage] = useState("German");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.targetLanguage) setTargetLanguage(data.targetLanguage);
      })
      .catch(() => {});
  }, []);

  const handleSelectSection = useCallback(
    (index: number) => {
      const state = getSectionState(index, completedSections);
      if (state !== "locked") {
        setActiveSection(index);
      }
    },
    [completedSections],
  );

  const handleSectionComplete = useCallback(() => {
    if (activeSection === null) return;
    setCompletedSections((prev) => {
      const next = new Set(prev);
      next.add(activeSection);
      saveProgress(story.slug, next);
      return next;
    });
    setActiveSection(null);
  }, [activeSection, story.slug]);

  const handleBack = useCallback(() => {
    setActiveSection(null);
  }, []);

  // Phrase reader view
  if (activeSection !== null) {
    return (
      <SectionPhraseReader
        story={story}
        sectionIndex={activeSection}
        targetLanguage={targetLanguage}
        onComplete={handleSectionComplete}
        onBack={handleBack}
      />
    );
  }

  // Section map view
  return (
    <SectionMap
      story={story}
      completedSections={completedSections}
      onSelectSection={handleSelectSection}
      targetLanguage={targetLanguage}
    />
  );
}
