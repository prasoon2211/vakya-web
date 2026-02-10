export interface StoryPhrase {
  text: string;
  sectionTitle: string;
  sectionIndex: number;
  phraseIndex: number;
}

export interface StorySection {
  title: string;
  phrases: string[];
}

export interface Story {
  title: string;
  slug: string;
  sections: StorySection[];
  totalPhrases: number;
}

export function parseStoryMarkdown(content: string, slug: string): Story {
  const lines = content.split("\n");
  let title = "";
  const sections: StorySection[] = [];
  let currentSection: StorySection | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines, blockquotes, and horizontal rules
    if (!trimmed || trimmed.startsWith(">") || /^---+$/.test(trimmed)) {
      continue;
    }

    // H1 = story title
    if (trimmed.startsWith("# ")) {
      title = trimmed.slice(2).trim();
      continue;
    }

    // H2 = section title
    if (trimmed.startsWith("## ")) {
      currentSection = { title: trimmed.slice(3).trim(), phrases: [] };
      sections.push(currentSection);
      continue;
    }

    // Regular line = phrase (must be inside a section)
    if (currentSection) {
      currentSection.phrases.push(trimmed);
    }
  }

  const totalPhrases = sections.reduce((sum, s) => sum + s.phrases.length, 0);

  return { title, slug, sections, totalPhrases };
}
