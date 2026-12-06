import { articles } from "#lib/articles.js";
import { formatDate } from "#lib/date.ts";
import { renderOgCard } from "#lib/server/og/index.ts";
import { error } from "@sveltejs/kit";

export const prerender = true;
export const entries = () => [...articles.keys()].map((slug) => ({ slug }));

export const GET = async ({ params, fetch }) => {
  const article = articles.get(params.slug);
  if (!article) error(404, "Article not found");
  const { banner, frontmatter } = await article.load();

  return renderOgCard(
    {
      frontmatter,
      date: article.date ? formatDate(article.date) : "Unpublished draft",
      banner: banner?.img.src,
    },
    // Takumi does not fetch relative URLs, give it the bytes directly
    banner && [
      {
        src: banner.img.src,
        data: await fetch(banner.img.src).then((res) => res.arrayBuffer()),
      },
    ],
  );
};
