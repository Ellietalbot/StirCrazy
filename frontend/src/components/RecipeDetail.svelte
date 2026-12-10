<script lang="ts">
  import { isTemplateExpression } from "typescript";
  import { apiRequest, getCurrentUser } from "../js/auth";
  import type { RecipeResponse } from "../js/types.mts";
  import {
    formatTimeInHoursAndMinutes,
    isRecipeResponse,
    scaleRecipe,
  } from "../js/recipe-utils.js";
  import { onMount } from "svelte";

  let { recipeId }: { recipeId: string } = $props();

  let recipe = $state<RecipeResponse | null>(null);
  let error = $state<string | null>(null);
  let loading = $state(true);
  let currentUserId = $state<string | null>(null);
  let scaleFactor = $state<0.5 | 1 | 2>(1);
  let scaledRecipe = $derived(
    recipe ? scaleRecipe(recipe, recipe.servings * scaleFactor) : null,
  );

  onMount(() => {
    async function loadRecipe() {
      try {
        const response = await apiRequest(
          `/recipes/${encodeURIComponent(recipeId)}`,
        );
        const data: unknown = await response.json();

        if (!isRecipeResponse(data)) {
          throw new Error("The recipe response was invalid.");
        }

        recipe = data;
        const user = await getCurrentUser().catch(() => null);
        currentUserId = user?.userId ?? null;
      } catch (err) {
        error = err instanceof Error ? err.message : "Could not load recipe.";
      } finally {
        loading = false;
      }
    }
    void loadRecipe();
  });
</script>

{#if loading}
  <p class="recipe-status" role="status" aria-live="polite">Loading recipe...</p>
{:else if error}
  <p class="recipe-status" role="alert">{error}</p>
{:else if recipe}
  <article class="recipe-detail">
    <header>
      <p class="recipe-author">By {recipe.authorName}</p>
      <h1>{recipe.name}</h1>
      <p>{recipe.description}</p>
      {#if recipe.tags.length > 0}
        <ul class="tags">
          {#each recipe.tags as tag}
            <li>{tag.name}</li>
          {/each}
        </ul>
      {/if}
      {#if currentUserId && currentUserId === recipe.authorId}
        <a class="edit-link" href={`/recipe/edit?id=${encodeURIComponent(recipe._id)}`}>
          Edit recipe
        </a>
      {/if}
    </header>

    <figure>
      <img
        src={recipe.image || "/images/recipe-placeholder.png"}
        alt={recipe.name}
      />
    </figure>

    <dl class="recipe-meta">
      <div>
        <dt>Prep time</dt>
        <dd>{formatTimeInHoursAndMinutes(recipe.prepTimeMinutes)}</dd>
      </div>
      <div>
        <dt>Cook time</dt>
        <dd>{formatTimeInHoursAndMinutes(recipe.cookTimeMinutes)}</dd>
      </div>
      <div>
        <dt>Total time</dt>
        <dd>{recipe.totalTime}</dd>
      </div>
    </dl>

    {#if recipe && scaledRecipe}
      <div class="recipe-scaling">
        <div class="recipe-scale">
          <label for="recipe-scale">Scale recipe</label>
          <select id="recipe-scale" bind:value={scaleFactor}>
            <option value={0.5}>1/2x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
          </select>
        </div>
        <p class="recipe-servings">
          <strong>{scaledRecipe.servings}</strong> servings
        </p>
      </div>

      <section aria-labelledby="ingredients-heading">
        <h2 id="ingredients-heading">Ingredients</h2>


        <ul>
          {#each scaledRecipe.ingredients as item}
            <li><span>{item.amount}</span> {item.ingredient}</li>
          {/each}
        </ul>
      </section>
    {/if}

    <section aria-labelledby="instructions-heading">
      <h2 id="instructions-heading">Instructions</h2>
      <ol>
        {#each recipe.instructions as instruction}
          <li>{instruction}</li>
        {/each}
      </ol>
    </section>
  </article>
{:else}
  <p class="recipe-status" role="alert">Could not load recipe.</p>
{/if}

<style>
  .recipe-status {
    width: min(100% - 2rem, 900px);
    margin: 2rem auto;
    padding: 1.5rem;
    color: var(--color-brown);
    text-align: center;
  }

  .recipe-detail {
    width: min(100% - 2rem, 900px);
    margin: 2rem auto;
    padding: clamp(1.25rem, 4vw, 2.5rem);
    border: 1px solid rgba(93, 58, 0, 0.12);
    border-radius: 14px;
    background: #f7f1e8;
    box-shadow: 0 3px 10px rgba(93, 58, 0, 0.08);
  }

  .recipe-detail > header {
    display: block;
    padding: 0;
    background: transparent;
  }

  .recipe-author {
    margin: 0 0 0.5rem;
    color: var(--color-gold);
    font-size: 0.9rem;
    font-weight: 700;
  }

  .recipe-detail h1,
  .recipe-detail h2 {
    color: var(--color-brown);
    font-family: Georgia, "Times New Roman", serif;
  }

  .recipe-detail h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 3rem);
    line-height: 1.15;
  }

  .recipe-detail > header > p:not(.recipe-author) {
    max-width: 70ch;
    margin: 0.75rem 0 0;
    line-height: 1.6;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }

  .tags li {
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    background: rgba(155, 136, 22, 0.15);
    color: var(--color-gold);
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: capitalize;
  }

  .recipe-detail figure {
    margin: 1.5rem 0;
  }

  .recipe-detail figure img {
    width: 100%;
    max-height: 460px;
    border-radius: 10px;
    object-fit: cover;
  }

  .recipe-meta {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;
    margin: 0;
  }

  .recipe-meta > div {
    padding: 1rem;
    border-radius: 8px;
    background: #fff;
    text-align: center;
  }

  .recipe-meta dt {
    margin-bottom: 0.35rem;
    color: var(--color-gold);
    font-size: 0.85rem;
    font-weight: 700;
  }

  .recipe-meta dd {
    margin: 0;
    color: var(--color-brown);
    font-weight: 700;
  }

  .recipe-scaling {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 1.5rem;
    padding: 1rem 1.25rem;
    border: 1px solid rgba(93, 58, 0, 0.14);
    border-left: 4px solid var(--color-red);
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 2px 6px rgba(93, 58, 0, 0.06);
  }

  .recipe-scale {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .recipe-scale label {
    color: var(--color-brown);
    font-weight: 700;
  }

  .recipe-scale select {
    min-width: 6rem;
    padding: 0.55rem 0.75rem;
    border: 1px solid rgba(93, 58, 0, 0.3);
    border-radius: 6px;
    background: var(--color-cream);
    color: var(--color-brown);
    font: inherit;
    cursor: pointer;
  }

  .recipe-scale select:focus-visible {
    outline: 3px solid var(--color-gold);
    outline-offset: 2px;
  }

  .recipe-servings {
    margin: 0;
    color: var(--color-brown);
  }

  .recipe-servings strong {
    color: var(--color-red);
    font-size: 1.1em;
  }

  .recipe-detail section {
    margin-top: 2rem;
  }

  .recipe-detail section h2 {
    margin: 0 0 0.75rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--color-blush);
    font-size: 1.6rem;
  }

  .recipe-detail section ul,
  .recipe-detail section ol {
    margin: 0;
    padding-left: 1.5rem;
    line-height: 1.7;
  }

  .recipe-detail section li {
    padding: 0.25rem 0;
  }

  .recipe-detail section li::marker {
    color: var(--color-red);
    font-weight: 700;
  }

  .edit-link {
    display: inline-block;
    margin-top: 1rem;
    padding: 0.55rem 1.1rem;
    border-radius: 6px;
    background: var(--color-red);
    color: #fff;
    font-weight: 700;
    text-decoration: none;
  }

  .edit-link:hover {
    background: var(--color-brown);
  }

  .edit-link:focus-visible {
    outline: 3px solid var(--color-gold);
    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    .recipe-detail {
      width: calc(100% - 1.5rem);
      margin: 1rem auto;
      padding: 1.25rem;
    }

    .recipe-meta {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .recipe-scaling {
      align-items: stretch;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
    }

    .recipe-scale {
      align-items: flex-start;
      flex-direction: column;
      gap: 0.4rem;
    }

    .recipe-scale select {
      width: 100%;
    }
  }
</style>

