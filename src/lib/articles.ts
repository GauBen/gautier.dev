import type { Component } from "svelte";
import type { OgHead } from "./og.ts";

export interface Snippet {
  code: string;
  lang: string;
}

export interface Article {
  frontmatter: OgHead & { snippet?: Snippet };
  banner?: { img: { src: string; w: number; h: number } }; // ?enhanced format
  default: Component;
}

export const articles = new Map(
  Object.entries(import.meta.glob<Article>("../articles/*/index.md")).map(
    ([file, load]) => {
      const match = file.match(
        /^..\/articles\/(?<date>\d\d\d\d-\d\d-\d\d|draft)-(?<slug>.+)\/index.md$/,
      );
      if (!match?.groups) throw new Error(`Invalid article file name: ${file}`);
      const { date, slug } = match.groups;
      return [
        slug,
        { date: date === "draft" ? null : Temporal.PlainDate.from(date), load },
      ];
    },
  ),
);
