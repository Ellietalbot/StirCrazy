<script lang="ts">
  import { isTemplateExpression } from "typescript";
  import { apiRequest } from "../js/auth";
  import type { RecipeResponse } from "../js/types.mts";
  import { isRecipeResponse } from "../js/recipe-utils";
  import { onMount } from "svelte";

  let { recipeId }: { recipeId: string } = $props();

  let recipe = $state<RecipeResponse | null>(null);
  let error = $state<string | null>(null);
  let loading = $state(true);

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
      } catch (err) {
        error = err instanceof Error ? err.message : "Could not load recipe.";
      } finally {
        loading = false;
      }
    }
    void loadRecipe();
  });
</script>

{#if recipe}
  <article class="recipe-detail">
    <header>
      <p class="recipe-author">By (recipe.authorName)</p>
      <h1>{recipe.name}</h1>
      <p>{recipe.description}</p>
      {#if recipe.tags.length > 0}
        <ul class="tags">
          {#each recipe.tags as tag}
            <li>{tag}</li>
          {/each}
        </ul>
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
        {recipe.prepTimeMinutes} minutes
      </div>
      <div>
        <dt>Cook time</dt>
        {recipe.cookTimeMinutes} minutes
      </div>
      <div>
        <dt>Total time</dt>
        {recipe.totalTime}
      </div>
      <div>
        <dt>Servings</dt>
        {recipe.servings}
      </div>
    </dl>

    <section aria-labelledby="ingredients-heading">
      <h2 id="ingredients-heading">Ingredients</h2>
      <ul>
        {#each recipe.ingredients as item}
          <li><span>{item.amount}</span> {item.ingredient}</li>
        {/each}
      </ul>
    </section>

    <section aria-labelledby="instructions-heading">
      <h2 id="instructions-heading">Instructions</h2>
      <ol>
        {#each recipe.instructions as instruction}
          <li>{instruction}</li>
        {/each}
      </ol>
    </section>
  </article>
{/if}
