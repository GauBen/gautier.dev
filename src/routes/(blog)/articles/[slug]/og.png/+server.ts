import { articles } from "#lib/articles.js";
import { read } from "$app/server";
import plexItalic from "@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic.woff2";
import plex from "@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2";
import { error, redirect } from "@sveltejs/kit";
import { Renderer } from "@takumi-rs/core";
import { render } from "svelte/server";
import zxprotoItalic from "#assets/0xproto-italic.woff2";
import zxproto from "#assets/0xproto-regular.woff2";
import technasans from "#assets/techna-sans.woff2";
import OgCard from "../OgCard.svelte";

export const prerender = true;
export const entries = () => [...articles.keys()].map((slug) => ({ slug }));

// Shared across all cards: fonts are registered once per renderer
const renderer = new Renderer();
const fonts = Promise.all(
  [
    { name: "0xProto", src: zxproto },
    { name: "0xProto", src: zxprotoItalic, style: "italic" },
    { name: "Techna Sans", src: technasans },
    // Variable fonts are supported, no need for one file per weight
    { name: "IBM Plex Sans", src: plex },
    { name: "IBM Plex Sans", src: plexItalic, style: "italic" },
  ].map(async ({ src, ...font }) => ({
    ...font,
    data: await read(src).arrayBuffer(),
  })),
);

export const GET = async ({ params }) => {
  const article = articles.get(params.slug);
  if (!article) error(404, "Article not found");
  const { banner, frontmatter } = await article.load();
  if (banner) redirect(307, banner.img.src);

  // `css="injected"` puts the component styles in `head`
  const { head, body } = render(OgCard, {
    props: { frontmatter, date: article.date },
  });
  const png = await renderer.render(`${head}${body}`, {
    width: 1200,
    height: 630,
    fonts: await fonts,
  });
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
