import { browser } from "$app/env";
import type { Snippet } from "./articles.js";

export interface OgHead {
  title: string;
  description?: string;
}

export interface OgExtras {
  date?: string;
  banner?: string;
  snippet?: Snippet;
}

const ignoreInBrowser = <T>(value: T) =>
  browser ? ({ set() {} } as T) : value;

export const ogHeads = ignoreInBrowser(new Map<string, OgHead>());
export const ogExtras = ignoreInBrowser(new Map<string, OgExtras>());
