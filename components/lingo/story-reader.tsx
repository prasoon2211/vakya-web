"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Drawer, DrawerContent, DrawerTrigger, DrawerTitle } from "@/components/ui/drawer";
import { WordTooltip } from "@/components/article/word-tooltip";
import { useIsMobile } from "@/lib/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import type { Story, StoryPhrase } from "@/lib/stories/parser";

interface StoryReaderProps {
  story: Story;
}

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
          <div className="px-4 pt-1 overflow-y-auto flex-1" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 1rem))' }}>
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

function PhraseText({ text, targetLanguage }: { text: string; targetLanguage: string }) {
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

function flattenPhrases(story: Story): StoryPhrase[] {
  const phrases: StoryPhrase[] = [];
  story.sections.forEach((section, sectionIndex) => {
    section.phrases.forEach((text, phraseIndex) => {
      phrases.push({ text, sectionTitle: section.title, sectionIndex, phraseIndex });
    });
  });
  return phrases;
}

export function StoryReader({ story }: StoryReaderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetLanguage, setTargetLanguage] = useState("German");
  const [completed, setCompleted] = useState(false);

  const phrases = flattenPhrases(story);
  const total = phrases.length;
  const current = phrases[currentIndex];
  const progress = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  // Show section title when entering a new section
  const isNewSection =
    currentIndex === 0 || current?.sectionIndex !== phrases[currentIndex - 1]?.sectionIndex;

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.targetLanguage) setTargetLanguage(data.targetLanguage);
      })
      .catch(() => {});
  }, []);

  const goNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, total]);

  const goPrev = useCallback(() => {
    if (completed) {
      setCompleted(false);
      return;
    }
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex, completed]);

  const restart = () => {
    setCurrentIndex(0);
    setCompleted(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  // Completion screen
  if (completed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
            <Check className="h-10 w-10 text-emerald-500" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1a1a1a] mb-2">
              Story Complete!
            </h1>
            <p className="text-[#6b6b6b]">
              You finished <span className="font-medium text-[#1a1a1a]">{story.title}</span> — {total} phrases across {story.sections.length} sections.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={restart}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Read Again
            </Button>
            <Link href="/lingo">
              <Button>More Stories</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-4 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/lingo">
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </Link>
        <h1 className="text-base sm:text-lg font-semibold text-[#1a1a1a] truncate">
          {story.title}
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

      {/* Section title */}
      {isNewSection && (
        <div className="text-center mb-6">
          <span className="text-sm font-medium text-[#c45c3e] bg-[#c45c3e]/10 px-3 py-1 rounded-full">
            {current.sectionTitle}
          </span>
        </div>
      )}

      {/* Phrase */}
      <div className="flex items-center justify-center min-h-[40vh]">
        <PhraseText text={current.text} targetLanguage={targetLanguage} />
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
