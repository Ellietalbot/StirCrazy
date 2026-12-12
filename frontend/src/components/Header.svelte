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
  let menuOpen = $state(false);
  let mobileLogoSrc = $derived(logoSrc.replace(/[^/]+$/, "logo.PNG"));

  onMount(() => {
    void getCurrentUser()
      .then((user) => {
        userName = user?.username ?? null;
      })
      .catch((error: unknown) => {
        console.error("Failed to check the current login:", error);
      });
  });

  function toggleMenu() {
    menuOpen = !menuOpen;
  }

  function closeMenu() {
    menuOpen = false;
  }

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
    <a href="/">
      <picture>
        <source media="(max-width: 700px)" srcset={mobileLogoSrc} />
        <img src={logoSrc} alt={siteName} />
      </picture>
    </a>
  </div>

  <nav aria-label="Main">
    <button
      type="button"
      class="menu-toggle"
      aria-label="Toggle menu"
      aria-expanded={menuOpen}
      aria-controls="main-menu"
      onclick={toggleMenu}
    >
      {menuOpen ? "✕" : "☰"}
    </button>

    <div id="main-menu" class="nav-links" class:open={menuOpen}>
      <ul class="recipe-links">
        <li><a href="/" onclick={closeMenu}>Home</a></li>
        <li><a href="/recipes" onclick={closeMenu}>Recipes</a></li>
        {#if loggedIn}
          <li><a href="/mycb" onclick={closeMenu}>MyCB</a></li>
        {/if}
      </ul>

      <ul class="account-links">
        {#if loggedIn}
          <li><span class="user-name">{userName}</span></li>
          <li><button type="button" onclick={handleLogout}>Log out</button></li>
        {:else}
          <li><a href="/login" onclick={closeMenu}>Login</a></li>
          <li><a href="/register" onclick={closeMenu}>Register</a></li>
        {/if}
      </ul>
    </div>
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

  .banner img {
    display: block;
    margin: 0 auto;
    height: var(--banner-height, 10rem);
  }

  nav {
    background: var(--color-nav, #5d3a00);
  }

  nav .nav-links {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0;
    padding: 0.5rem 1rem;
  }

  nav .recipe-links,
  nav .account-links {
    display: flex;
    align-items: center;
    gap: 1rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  nav .recipe-links {
    flex: 1;
    justify-content: space-evenly;
  }

  nav .account-links {
    flex: 0 0 auto;
    margin-left: 1rem;
    padding-left: 1.25rem;
    border-left: 1px solid rgba(255, 255, 255, 0.4);
  }

  nav li {
    list-style: none;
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

  /* hamburger button: hidden on wide screens */
  nav .menu-toggle {
    display: none;
  }

  @media (max-width: 700px) {
    nav .menu-toggle {
      display: block;
      margin: 0 auto;
      padding: 0.75rem 1rem;
      font-size: 1.5rem;
      line-height: 1;
    }

    nav .menu-toggle:hover,
    nav .menu-toggle:focus-visible {
      text-decoration: none;
    }

    .site-header nav .nav-links {
      display: none;
      flex-direction: column;
      align-items: center;
      padding-bottom: 1rem;
    }

    .site-header nav .nav-links.open {
      display: flex;
    }

    .site-header nav .recipe-links,
    .site-header nav .account-links {
      flex-direction: column;
      align-items: center;
    }

    .site-header nav .recipe-links {
      flex: none;
    }

    .site-header nav .account-links {
      margin: 0.75rem 0 0;
      padding: 0.75rem 0 0;
      border-left: 0;
      border-top: 1px solid rgba(255, 255, 255, 0.4);
    }
  }
</style>