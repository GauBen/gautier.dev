<script lang="ts">
  import "#assets/markdown-content.css";
  import Head from "#lib/Head.svelte";
  import type { OgHead } from "#lib/og.ts";
  import type { Snippet } from "svelte";

  const { frontmatter, children }: { frontmatter: OgHead; children: Snippet } =
    $props();
</script>

<Head {...frontmatter} />

<div class="markdown-content">
  {@render children?.()}
</div>
