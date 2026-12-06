<!-- Rendered to PNG by Takumi, needs embedded CSS -->
<svelte:options css="injected" />

<script module lang="ts">
  import type { Article } from "#lib/articles.js";
  import { tokenize } from "#lib/prism.js";
  import type { TokenStream } from "prismjs";
  import favicon from "/static/favicon.svg?inline";
  import { formatDate } from "#lib/date.js";

  interface Token {
    str: string;
    color?: string;
    italic?: boolean;
  }

  const colors = {
    "#0077bf": ["attr-name", "function", "property"],
    "#5c33bd": ["keyword", "atrule"],
    "#ab6000": ["builtin", "class-name", "constant", "selector", "tag"],
    "#bd2a33": ["boolean", "entity", "number", "symbol"],
    "#4e7e06": ["attr-value", "char", "important", "regex", "string"],
    "#355454": [
      "cdata",
      "comment",
      "doc",
      "doctype",
      "namespace",
      "operator",
      "prolog",
      "punctuation",
      "url",
    ],
  };
  const map = new Map(
    Object.entries(colors).flatMap(([color, types]) =>
      types.map((type) => [type, color]),
    ),
  );
  // Same as prism.css
  const italics = new Set(["italic", "comment", "doc"]);
  const getStyle = ({
    type,
    alias,
  }: {
    type: string;
    alias?: string | string[];
  }) => {
    const candidates = [type];
    if (typeof alias === "string") candidates.push(alias);
    if (Array.isArray(alias)) candidates.push(...alias);
    return {
      color: candidates.map((type) => map.get(type)).find(Boolean),
      italic: candidates.some((type) => italics.has(type)) || undefined,
    };
  };

  /** Splits a Prism token stream into lines of colored tokens. */
  const toLines = (tokens: TokenStream) =>
    [tokens].flat().reduce(
      function reducer(lines, token: TokenStream): Token[][] {
        const lastLine = lines[lines.length - 1];
        if (typeof token === "string") {
          const [first, ...rest] = token.split("\n");
          return [
            ...lines.slice(0, -1),
            [...lastLine, { str: first }],
            ...rest.map((line) => [{ str: line }]),
          ];
        }
        if (Array.isArray(token)) {
          return token.reduce(reducer, lines);
        }
        const style = getStyle(token);
        const [first, ...rest] = reducer([[]], token.content);
        return [
          ...lines.slice(0, -1),
          [...lastLine, ...first.map((node) => ({ ...style, ...node }))],
          ...rest.map((line) => line.map((node) => ({ ...style, ...node }))),
        ];
      },
      [[]] as Token[][],
    );
</script>

<script lang="ts">
  let {
    frontmatter,
    date,
    banner,
  }: {
    frontmatter: Article["frontmatter"];
    date?: string;
    banner?: string;
  } = $props();

  const lines = $derived(
    frontmatter.snippet && !banner
      ? toLines(
          tokenize(frontmatter.snippet.code.trim(), frontmatter.snippet.lang),
        )
      : [],
  );
</script>

<div class="card">
  <header>
    <img src={favicon} width="96" height="96" alt="" />
    <span class="brand">gautier.dev</span>
  </header>
  {#if banner}
    <img class="banner" src={banner} alt="" />
  {:else if lines.length > 0}
    <div class="snippet">
      <div class="code">
        {#each lines as line, i (i)}
          <div class="line">
            <!-- No whitespace around tokens, the line is `white-space: pre` -->
            <!-- prettier-ignore -->
            {#each line as token, j (j)}<span style:color={token.color} class:italic={token.italic}>{token.str}</span>{/each}
          </div>
        {/each}
      </div>
    </div>
  {/if}
  <footer class:full={!banner && lines.length === 0}>
    <div class="title">{frontmatter.title}</div>
    {#if date !== undefined}
      <div class="date">{date}</div>
    {/if}
    {#if !banner && lines.length === 0 && frontmatter.description}
      <div class="description">
        {#each [frontmatter.description].flat() as paragraph (paragraph)}
          <p>{paragraph}</p>
        {/each}
      </div>
    {/if}
  </footer>
</div>

<style>
  .card {
    display: flex;
    flex-direction: column;
    width: 1200px;
    height: 630px;
    background: white;
  }

  header {
    z-index: 2;
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  }

  header img {
    border: 1px solid black;
    border-radius: 999px;
  }

  .brand {
    font-family: "Techna Sans", sans-serif;
    font-size: 64px;
  }

  .banner {
    z-index: 1;
    flex: 1;
    min-height: 0;
    object-fit: cover;
    box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  }

  .snippet {
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 16px;
    font-family: "0xProto", monospace;
    font-size: 24px;
    color: #1c1b1d;
    background: #fafaff;
    box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  }

  .code {
    display: flex;
    flex-direction: column;
    min-width: 800px;
  }

  .line {
    display: flex;
    min-height: 36px; /* 1.5 * 24px (font size) */
    white-space: pre;
  }

  .italic {
    font-style: italic;
  }

  footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 64px;
    text-align: center;

    &.full {
      flex-grow: 1;
    }
  }

  .title {
    font-family: "Techna Sans", sans-serif;
    font-size: 56px;
    line-height: 1;
    text-wrap: balance;
  }

  .date {
    margin-top: 4px;
    font-family: "IBM Plex Sans", sans-serif;
    font-size: 40px;
    font-weight: 200;

    .full & {
      margin-top: 16px;
    }
  }

  .description {
    margin-top: 40px;
    font-family: "IBM Plex Sans", sans-serif;
    font-size: 32px;
    font-weight: 400;
    text-wrap: balance;
  }

  p {
    margin: 0;
  }
</style>
