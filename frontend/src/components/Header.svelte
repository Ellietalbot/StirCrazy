<script lang="ts">
  import { onMount } from "svelte";

  type Props = {
    siteName: string;
    logoSrc: string;
    apiBase?: string;
    mePath?: string;
    nameField?: string;
  };

  let {
    siteName,
    logoSrc,
    apiBase = import.meta.env.PUBLIC_API_BASE ?? "http://localhost:3000/api/v1",
    mePath = "/users/me",
    nameField = "name"
  }: Props = $props();

  let userName: string | null = $state(null);
  let loggedIn = $derived(userName !== null);

  onMount(async () => {
    try {
      const res = await fetch(`${apiBase}${mePath}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        userName = data[nameField] ?? null;
      }
    } catch {
      userName = null;
    }
  });
</script>

<header class="site-header">
  <div class="banner">
    <h1>
      <a href="/"><img src={logoSrc} alt={siteName} /></a>
    </h1>
  </div>

  <nav aria-label="Main">
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/recipes">Recipes</a></li>

      {#if loggedIn}
        <li><a href="/mycb">MyCB</a></li>
        <li><span class="user-name">{userName}</span></li>
      {:else}
        <li><a href="/login">Login</a></li>
      {/if}
    </ul>
  </nav>
</header>

<style>

.site-header {
  margin-top: var(--header-top-gap, 1.5rem);
}

.banner {
  background: var(--color-banner, #aa422d);
  padding: 3rem 1rem 2rem;
}

  .banner h1 {
    margin: 0;
  }

  .banner img {
    display: block;
    margin: 0 auto;
    height: var(--logo-height, 80px);
    width: auto;
  }

  nav {
    background: var(--color-nav, #5d3a00);
  }

nav ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;
  gap: 1rem;
  list-style: none;
  margin: 0;
  padding: 0.5rem 1rem;
}

  nav a,
  .user-name {
    color: var(--color-nav-text, #fff);
    text-decoration: none;
  }

  nav a:hover,
  nav a:focus-visible {
    text-decoration: underline;
  }

  .user-name {
    font-weight: 700;
  }
</style>