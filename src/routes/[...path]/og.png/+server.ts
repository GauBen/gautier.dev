import { renderOgCard } from "#lib/server/og/index.ts";
import { error } from "@sveltejs/kit";

// The crawler follows `og:image` meta tags emitted by Head.svelte, no need to
// list entries. Non-prerendered pages get their card rendered on demand.
export const prerender = "auto";

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};
const decode = (str: string) =>
  str.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (match, dec, hex, name) =>
    dec
      ? String.fromCodePoint(Number(dec))
      : hex
        ? String.fromCodePoint(Number.parseInt(hex, 16))
        : (entities[name] ?? match),
  );

/** Reads `<meta property="..." content="...">` from an HTML document. */
const getMeta = (html: string, property: string) => {
  const match = html.match(
    new RegExp(`<meta property="${property}" content="([^"]*)"`),
  );
  return match ? decode(match[1]) : undefined;
};

/** Open graph card of any page, built from the meta tags of the page. */
export const GET = async ({ params, fetch }) => {
  const response = await fetch(`/${params.path}`);
  if (!response.ok) error(404, "Page not found");
  const html = await response.text();

  return renderOgCard({
    frontmatter: {
      title: getMeta(html, "og:title") ?? "gautier.dev",
      description: getMeta(html, "og:description"),
    },
  });
};
