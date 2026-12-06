<script lang="ts">
  import { page } from "$app/state";

  const { title, description }: { title?: string; description?: string } =
    $props();
</script>

<svelte:head>
  {#if title}
    <title>{title} – gautier.dev</title>
    <meta property="og:title" content={title} />
  {/if}
  {#if description}
    <meta name="description" content={description} />
    <meta property="og:description" content={description} />
  {/if}
  <!-- Served by routes/[...path]/og.png, or a more specific og.png route -->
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
