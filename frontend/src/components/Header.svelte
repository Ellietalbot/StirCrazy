<script lang="ts">
  import { onMount } from "svelte";
  import { getCurrentUser, logout } from "../js/auth";

  type Props = {
    siteName: string;
    logoSrc: string;
  };

  let { siteName, logoSrc }: Props = $props();

  let userName: string | null = $state(null);
  let loggedIn = $derived(userName !== null);
  let logoutError = $state("");

  onMount(() => {
    void getCurrentUser()
      .then((user) => {
        userName = user?.username ?? null;
      })
      .catch((error: unknown) => {
        console.error("Failed to check the current login:", error);
      });
  });

  async function handleLogout() {
    logoutError = "";
    try {
      await logout();
      window.location.assign("/");
    } catch (error) {
      logoutError = error instanceof Error ? error.message : "Could not log out.";
    }
  }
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
        <li><button type="button" onclick={handleLogout}>Log out</button></li>
      {:else}
        <li><a href="/login">Login</a></li>
        <li><a href="/register">Register</a></li>
      {/if}
    </ul>
    {#if logoutError}
      <p class="auth-error" role="alert">{logoutError}</p>
    {/if}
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

  nav button {
    border: 0;
    padding: 0;
    background: none;
    color: var(--color-nav-text, #fff);
    font: inherit;
    cursor: pointer;
  }

  nav button:hover,
  nav button:focus-visible {
    text-decoration: underline;
  }

  .user-name {
    font-weight: 700;
  }

  .auth-error {
    margin: 0;
    padding: 0.5rem 1rem;
    color: #fff;
    text-align: center;
  }
</style>