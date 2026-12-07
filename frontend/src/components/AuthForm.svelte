<script lang="ts">
  import { login, register } from "../js/auth";

  interface Props {
    mode: "login" | "register";
  }

  let { mode }: Props = $props();
  let username = $state("");
  let email = $state("");
  let password = $state("");
  let errorMessage = $state("");
  let isSubmitting = $state(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = "";
    isSubmitting = true;

    try {
      if (mode === "register") {
        await register(username, email, password);
      } else {
        await login(email, password);
      }
      window.location.assign("/");
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : "Unable to complete the request.";
    } finally {
      isSubmitting = false;
    }
  }
</script>

<section class="auth-panel" aria-labelledby="auth-heading">
  <h1 id="auth-heading">{mode === "register" ? "Create an account" : "Log in"}</h1>
  <form onsubmit={handleSubmit}>
    {#if mode === "register"}
      <label for="username">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        autocomplete="username"
        maxlength="64"
        bind:value={username}
        required
      />
    {/if}

    <label for="email">Email</label>
    <input
      id="email"
      name="email"
      type="email"
      autocomplete="email"
      bind:value={email}
      required
    />

    <label for="password">Password</label>
    <input
      id="password"
      name="password"
      type="password"
      autocomplete={mode === "register" ? "new-password" : "current-password"}
      minlength="8"
      maxlength="128"
      bind:value={password}
      required
    />

    {#if errorMessage}
      <p class="error-message" role="alert">{errorMessage}</p>
    {/if}

    <button type="submit" disabled={isSubmitting}>
      {isSubmitting ? "Please wait..." : mode === "register" ? "Register" : "Log in"}
    </button>
  </form>

  <p class="auth-switch">
    {#if mode === "register"}
      Already have an account? <a href="/login">Log in</a>
    {:else}
      Need an account? <a href="/register">Register</a>
    {/if}
  </p>
</section>

<style>
  .auth-panel {
    width: min(100% - 2rem, 28rem);
    margin: 3rem auto;
    padding: 2rem;
    border-radius: 14px;
    background: var(--light-grey, #f7f1e8);
    box-shadow: 0 3px 10px rgba(93, 58, 0, 0.08);
  }

  h1 {
    margin-top: 0;
    color: var(--primary-color, #5d3a00);
  }

  form {
    display: grid;
    gap: 0.75rem;
  }

  input {
    min-width: 0;
    padding: 0.75rem;
    border: 1px solid rgba(93, 58, 0, 0.3);
    border-radius: 6px;
    font: inherit;
  }

  button {
    margin-top: 0.5rem;
    padding: 0.8rem;
    border: 0;
    border-radius: 6px;
    background: var(--secondary-color, #aa422d);
    color: #fff;
    font: inherit;
    cursor: pointer;
  }

  button:disabled {
    cursor: wait;
    opacity: 0.7;
  }

  .error-message {
    margin: 0.25rem 0;
    color: #a3211a;
  }

  .auth-switch {
    margin-bottom: 0;
    text-align: center;
  }
</style>
