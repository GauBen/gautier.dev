<script lang="ts">
  import Card from "#lib/Card.svelte";
  import { formatDate } from "#lib/date.js";
  import Head from "#lib/Head.svelte";
  import Header from "#lib/Header.svelte";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Chats from "@iconify-svelte/ph/chats-circle-duotone";
  import Heart from "@iconify-svelte/ph/heart-duotone";
  import type { PageData } from "./$types.js";
  import external from "./external.json";
  import {
    getFreshInteractions,
    getPrerenderedInteractions,
    getSnippet,
  } from "./remote.js";
  import SearchBar from "./SearchBar.svelte";

  const escape = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

  const { data } = $props();

  let articles = $derived<
    PageData["articles"] & Array<{ extracts?: string[] }>
  >(data.articles);
  let q = $state<string>();
  let autocomplete = $state<string[]>();
  $effect(() => {
    q = page.url.searchParams.get("q")?.slice(0, 100);
    if (q === undefined) {
      articles = data.articles;
      return;
    }

    import("#lib/search.js").then(({ search }) => {
      if (q === undefined) return;
      const searchResults = search(q);
      const map = new Map(
        data.articles.map((article) => [article.slug, article]),
      );

      autocomplete = searchResults.autocomplete;
      articles = q
        ? searchResults.results.map(({ slug, highlightedExtracts }) => ({
            ...map.get(slug)!,
            extracts: highlightedExtracts,
          }))
        : data.articles;
    });
  });

  const prerenderedInteractions = $derived(await getPrerenderedInteractions());
</script>

<Head
  title="Hey!"
  description="Fullstack web engineer, security specialist & design enthusiast."
/>

<Header />

<main>
  <h1>Hey!</h1>
  <p>
    My name is Gautier, I'm a <a href={resolve("resume")}>
      developer advocate
    </a>, full-stack engineer, cybersecurity specialist, design enthusiast and
    hackathon organizer. I work full-time at
    <a href="https://www.jahia.com/">Jahia</a>
    as Developer Advocate. I used to work at
    <a href="https://escape.tech/">Escape (YC W23)</a>
    as Full-Stack Engineer. I graduated from
    <a href="https://en.wikipedia.org/wiki/ENSEEIHT">ENSEEIHT</a>
    with a dual degree in computer science and cybersecurity.
  </p>
  <p>I sometimes write articles, you'll find them below.</p>

  <nav>
    On this site:<code>
      {" "}· <a href={resolve("about")}>/about</a>
      · <a href={resolve("resume")}>/resume</a>
      · <a href={resolve("self-hosted")}>/self-hosted</a>
      · <a href={resolve("kukaku")}>/kukaku</a>
    </code>
  </nav>

  <SearchBar {q} {autocomplete} />

  {#each articles as { slug, banner, title, description, extracts, date, snippet } (slug)}
    <Card>
      {#snippet header()}
        {#if banner}
          <enhanced:img src={banner} alt="" class="banner" />
        {:else if snippet}
          <div class="banner">{@html await getSnippet(slug)}</div>
        {/if}
      {/snippet}
      <h2>
        <a href={resolve(`articles/${slug}`)}>{title}</a>
      </h2>
      {#if extracts}
        {#each extracts as line (line)}
          {const rendered = escape(line)
            .replaceAll(/\[hl\](.+?)\[\/hl\]/g, "<mark>$1</mark>")
            .replaceAll("\n", "<br />")}
          <p style="white-space: pre-wrap">{@html rendered}</p>
        {/each}
      {:else if description}
        <p>{description}</p>
      {/if}
      {#if date}
        {#snippet footer({
          comments = 0,
          reactions = 0,
        }: { comments?: number; reactions?: number } = {})}
          <p style="display: flex; justify-content: space-between">
            <time datetime={date.toString()}>{formatDate(date)}</time>
            {#if comments + reactions > 0}
              <span>
                {#if reactions > 0}
                  {reactions}
                  <Heart class="icon" aria-label="reactions" />
                {/if}
                {#if comments > 0}
                  {comments}
                  <Chats class="icon" aria-label="comments" />
                {/if}
              </span>
            {/if}
          </p>
        {/snippet}
        <svelte:boundary>
          {@render footer((await getFreshInteractions())?.get(title))}
          {#snippet pending()}
            {@render footer(prerenderedInteractions.get(title))}
          {/snippet}
        </svelte:boundary>
      {:else}
        <p>Unpublished draft</p>
      {/if}
    </Card>
  {:else}
    <p>No articles match <strong>{q}</strong></p>
  {/each}

  {#if q === undefined}
    <h2 style="margin-block-start: 2rem">Corporate articles</h2>
    <p>
      These are the articles I have written for corporate blogs. Explaining
      tricky tech to fellow developers is the part of the job I enjoy most.
      These articles contain sponsored content and should be regarded as such.
    </p>

    <div class="grid">
      {#each external as { title, url, banner, date, description, company } (url)}
        <Card>
          {#snippet header()}
            <img src={banner} alt="" class="banner" loading="lazy" />
          {/snippet}
          <h2>
            <a href={url} rel="external sponsored">{title}</a>
          </h2>
          <p style="flex: 1">{description}</p>
          <p>
            <time datetime={date}>
              {formatDate(Temporal.PlainDate.from(date))}
            </time>
            for {company}
          </p>
        </Card>
      {/each}
    </div>
  {/if}
</main>

<style>
  main {
    padding: 0 0.5em;
    margin: 0 auto;
    contain: paint;

    > :global(*) {
      max-width: var(--main-width);
      margin-inline: auto;
    }
  }

  h1 {
    margin: 2rem auto 1rem;
  }

  nav a {
    white-space: nowrap;
  }

  .banner {
    box-shadow: 0 0 0.25em #0002;

    :global(pre) {
      margin: 0;
    }
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
    gap: 1rem;
    margin-block: 1rem;

    > :global(*) {
      margin: 0;
    }
  }
</style>
