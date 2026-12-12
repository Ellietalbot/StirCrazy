
<script lang="ts">
  import type { RecipeResponse } from "../js/types.mjs";
  import { ApiError } from "../js/auth.js";
  import { addToCookbook, removeFromCookbook } from "../js/cookbook.js";

  type RecipeCardData = Pick<
    RecipeResponse,
    "_id" | "name" | "image" | "tags"
  >;


  let {
    recipe,
    canSave = false,
    canRemove = false,
    onRemoved,
  }: {
    recipe: RecipeCardData;
    canSave?: boolean;
    canRemove?: boolean;
    onRemoved?: (id: string) => void;
  } = $props();

  let status = $state<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSave() {
    status = "saving";
    try {
      await addToCookbook(recipe._id);
      status = "saved";
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.assign("/login");
        return;
      }
      console.error("Failed to add to cookbook:", error);
      status = "error";
    }
  }

  async function handleRemove() {
    status = "saving";
    try {
      await removeFromCookbook(recipe._id);
      onRemoved?.(recipe._id);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.assign("/login");
        return;
      }
      console.error("Failed to remove from cookbook:", error);
      status = "error";
    }
  }
</script>

<li class="recipe-card">
  <a href="/recipe/{recipe._id}/">
    <img
      src={recipe.image || "/images/recipe-placeholder.png"}
      alt={recipe.name}
    />

    <h2 class="recipe_name">{recipe.name}</h2>

    <div class="recipe-tags">
      {#each recipe.tags as tag}
        <span class="recipe-tag">{tag.name}</span>
      {/each}
    </div>
  </a>
    {#if canSave}
    <button
      class="save-button"
      onclick={handleSave}
      disabled={status === "saving" || status === "saved"}
    >
      {#if status === "saved"}Saved to MyCB ✓
      {:else if status === "saving"}Saving…
      {:else if status === "error"}Try again
      {:else}Add to MyCB{/if}
    </button>
  {/if}
    {#if canRemove}
    <button
      class="save-button remove-button"
      onclick={handleRemove}
      disabled={status === "saving"}
    >
      {#if status === "saving"}Removing…
      {:else if status === "error"}Try again
      {:else}Remove from MyCB{/if}
    </button>
  {/if}

</li>

<style>
  .recipe-card {
    background-color: var(--light-grey);
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid rgba(93, 58, 0, 0.12);
    box-shadow: 0 3px 10px rgba(93, 58, 0, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    display: flex;
    flex-direction: column;
  }

  .recipe-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 18px rgba(93, 58, 0, 0.15);
  }

  .recipe-card a {
    /* display: block; */
    display: flex;
    flex: 1;
    flex-direction: column;
    color: var(--dark-grey);
    text-decoration: none;
  }

  .recipe-card a:hover {
    color: var(--dark-grey);
    text-decoration: none;
  }

  .recipe-card img {
    width: 100%;
    height: 200px;
    object-fit: cover;
    display: block;
  }

  .recipe_name {
    font-family: var(--font-headline);
    font-size: 1.35rem;
    color: var(--primary-color);
    padding: 1rem 1rem 0.25rem;
    margin: 0;
  }

  .recipe-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.75rem 1rem 1rem;
  }

  .recipe-tag {
    background-color: rgba(155, 136, 22, 0.15);
    color: var(--tertiary-color);
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.35rem 0.7rem;
    border-radius: 20px;
    text-transform: capitalize;
  }
    .save-button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    width: calc(100% - 2rem);
    margin: 0 1rem 1rem;
    padding: 0.7rem 1rem;
    border: 2px solid var(--color-brown);
    border-radius: 999px;
    background-color: var(--color-brown);
    color: var(--color-cream);
    font: inherit;
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    cursor: pointer;
    box-shadow: 0 2px 6px rgba(93, 58, 0, 0.2);
    transition: background-color 0.2s ease, border-color 0.2s ease,
      transform 0.1s ease, box-shadow 0.2s ease;
  }

  .save-button:hover:not(:disabled) {
    background-color: var(--color-red);
    border-color: var(--color-red);
    box-shadow: 0 4px 10px rgba(170, 66, 45, 0.3);
  }

  .save-button:active:not(:disabled) {
    transform: scale(0.97);
  }

  .save-button:focus-visible {
    outline: 3px solid var(--color-blush);
    outline-offset: 2px;
  }

  .save-button:disabled {
    background-color: transparent;
    border-color: var(--color-gold);
    color: var(--color-gold);
    box-shadow: none;
    cursor: default;
  }
    .remove-button {
    background-color: transparent;
    border-color: var(--color-red);
    color: var(--color-red);
    box-shadow: none;
  }

  .remove-button:hover:not(:disabled) {
    background-color: var(--color-red);
    color: var(--color-cream);
  }
</style>

