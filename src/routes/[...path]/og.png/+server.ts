import { ogExtras, ogHeads } from "#lib/og.ts";
import { renderOgCard } from "#lib/server/og/index.ts";
import { error } from "@sveltejs/kit";

// The crawler reaches this route through the `og:image` meta tag of a page,
// once that page has been prerendered and its card props registered
export const prerender = true;

export const GET = async ({ url, fetch }) => {
  // Encoded like the `page.url.pathname` keys, unlike `params.path`
  const pathname = url.pathname.slice(0, -"/og.png".length) || "/";
  const head = ogHeads.get(pathname);
  if (!head) error(404, "Page not found");
  const extras = ogExtras.get(pathname);

  return renderOgCard(
    { head, extras },
    // Takumi does not fetch relative URLs, give it the bytes directly
    extras?.banner
      ? [
          {
            src: extras.banner,
            data: await fetch(extras.banner).then((res) => res.arrayBuffer()),
          },
        ]
      : undefined,
  );
};
