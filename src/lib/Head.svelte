<script lang="ts">
  import { page } from "$app/state";
  import { untrack } from "svelte";
  import { ogHeads, type OgHead } from "./og.js";

  const { title, description }: OgHead = $props();

  ogHeads.set(
    page.url.pathname,
    untrack(() => ({ title, description })),
  );
</script>

<svelte:head>
  <title>{title} – gautier.dev</title>
  <meta property="og:title" content={title} />
  {#if description}
    <meta name="description" content={description} />
    <meta property="og:description" content={description} />
  {/if}
  <meta
    property="og:image"
    content={new URL(
      page.url.pathname.replace(/\/?$/, "/og.png"),
      page.url.href,
    ).href}
  />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
</svelte:head>
