import { read } from "$app/server";
import plexItalic from "@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic.woff2";
import plex from "@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2";
import { Renderer, type ImageSource } from "@takumi-rs/core";
import type { ComponentProps } from "svelte";
import { render } from "svelte/server";
import zxprotoItalic from "#assets/0xproto-italic.woff2";
import zxproto from "#assets/0xproto-regular.woff2";
import technasans from "#assets/techna-sans.woff2";
import OgCard from "./Card.svelte";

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

/** Renders a 1200×630 open graph card to a PNG response. */
export const renderOgCard = async (
  props: ComponentProps<typeof OgCard>,
  images?: ImageSource[],
) => {
  // `css="injected"` puts the component styles in `head`
  const { head, body } = render(OgCard, { props });
  const png = await renderer.render(`${head}${body}`, {
    width: 1200,
    height: 630,
    fonts: await fonts,
    images,
  });
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
