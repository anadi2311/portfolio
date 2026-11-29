import { describe, expect, it } from "vitest";
import {
  countWords,
  readingTimeFromWordCount,
  stripFrontmatter,
} from "@/lib/reading-time";

describe("reading-time (Unit Test 1)", () => {
  it("ignores YAML frontmatter when counting lesson words", () => {
    // Arrange: a tiny MDX lesson with frontmatter metadata and 5 body words
    const mdx = [
      "---",
      "title: Sample lesson title with extra words",
      "summary: Frontmatter should never count toward reading time",
      "---",
      "Jordan clicks save on highlights.",
    ].join("\n");

    // Act: strip frontmatter and count only the learner-facing body
    const body = stripFrontmatter(mdx);
    const words = countWords(body);

    // Assert: only the 5 body words are counted
    expect(words).toBe(5);
  });

  it("formats a reading-time range between 250 wpm (fast) and 150 wpm (slow)", () => {
    // Arrange + Act: 450 words -> ceil(450/250)=2 min fast, ceil(450/150)=3 min slow
    const result = readingTimeFromWordCount(450);

    // Assert: label shows the exact 2–3 min range
    expect(result.minMinutes).toBe(2);
    expect(result.maxMinutes).toBe(3);
    expect(result.label).toBe("2–3 min");
  });

  it("clamps very short or empty lessons to at least 1 min", () => {
    // Arrange + Act
    const empty = readingTimeFromWordCount(0);

    // Assert
    expect(empty.minMinutes).toBe(1);
    expect(empty.maxMinutes).toBe(1);
    expect(empty.label).toBe("1 min");
  });
});
