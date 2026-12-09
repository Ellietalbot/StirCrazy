
<script lang="ts">
  import { onMount } from "svelte";
  import SearchBar from "../components/SearchBar.svelte";
  import RecipeCard from "../components/RecipeCard.svelte";
  import AddRecipeCard from "../components/AddRecipeCard.svelte";
  import RecipeSortingControl from "../components/RecipeSortingControl.svelte";
  import type { RecipeResponse, Tag } from "../js/types.mjs";
  import { parseRecipeResponseArray } from "../js/recipe-utils.js";

  interface Props {
    title?: string;
  }

  let { title = "Recipes" }: Props = $props();

  let searchQuery = $state("");
  let sortOption = $state("newest");
  let selectedTags = $state<Tag[]>([]);

  let backendRecipes = $state<RecipeResponse[]>([]);
  let isLoading = $state(true);

  async function loadBackendRecipes() {
    try {
      const configuredApiBase = import.meta.env.PUBLIC_API_BASE?.trim();

      if (!configuredApiBase) {
        throw new Error(
          "PUBLIC_API_BASE must be set in the frontend environment."
        );
      }

      const apiBase = configuredApiBase.replace(/\/+$/, "");
      const response = await fetch(`${apiBase}/recipes`);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("The recipes endpoint did not return an array.");
      }

      backendRecipes = parseRecipeResponseArray(data);
    } catch (error) {
      console.error("Failed to load recipes from the backend:", error);
    } finally {
      isLoading = false;
    }
  }

  onMount(() => {
    void loadBackendRecipes();
  });

  function handleSearch(query: string) {
    searchQuery = query;
  }

  function handleSort(option: string) {
    sortOption = option;
  }

  function handleFilter(tags: Tag[]) {
    selectedTags = tags;
  }

  // Collect unique tags from all recipes
  let availableTags = $derived(
    backendRecipes
      .flatMap(recipe => recipe.tags ?? [])
      .filter((tag, index, self) =>
        self.findIndex(t =>
          t.name === tag.name &&
          t.tagType === tag.tagType
        ) === index
      )
  );

  // Filter recipes by search query and selected tag
let filteredRecipes = $derived.by(() => {
  const query = searchQuery.toLowerCase().trim();

  const selectedTypes = [
    ...new Set(selectedTags.map(tag => tag.tagType))
  ];

  return backendRecipes.filter(recipe => {
    const tags = recipe.tags ?? [];

    const matchesSearch =
      recipe.name.toLowerCase().includes(query) ||
      tags.some(tag =>
        tag.name.toLowerCase().includes(query)
      );

    const matchesTags = selectedTypes.every(type =>
      selectedTags
        .filter(selected => selected.tagType === type)
        .some(selected =>
          tags.some(tag =>
            tag.name === selected.name &&
            tag.tagType === selected.tagType
          )
        )
    );

    return matchesSearch && matchesTags;
  });
});

  // Sort filtered recipes
  let sortedRecipes = $derived.by(() => {
    return [...filteredRecipes].sort((a, b) => {
      switch (sortOption) {
        case "prep":
          return a.prepTimeMinutes - b.prepTimeMinutes;

        case "cook":
          return a.cookTimeMinutes - b.cookTimeMinutes;

        case "total":
          return a.totalTimeMinutes - b.totalTimeMinutes;

        case "newest":
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          );

        default:
          return 0;
      }
    });
  });
</script>

<div class="recipes-page">
  <h1>{title}</h1>

  <div class="recipe-controls">
    <div class="search-wrapper">
      <SearchBar
        placeholder="Search recipes..."
        label="Search recipes"
        onSearch={handleSearch}
      />
    </div>

    <RecipeSortingControl
      availableTags={availableTags}
      onSort={handleSort}
      onFilter={handleFilter}
    />
  </div>

  {#if isLoading}
    <p class="no-results">Loading recipes...</p>
  {:else}
    <ul class="recipe-list">
      <AddRecipeCard />

      {#each sortedRecipes as recipe}
        <RecipeCard recipe={recipe} />
      {/each}
    </ul>

    {#if sortedRecipes.length === 0}
      <p class="no-results">
        No recipes found. Try another search or filter!
      </p>
    {/if}
  {/if}
</div>

<style>
  .recipes-page {
    padding: 2rem 1.5rem;
    margin: 0 auto;
  }

  .recipes-page h1 {
    font-family: var(--font-headline, Georgia, serif);
    color: var(--primary-color, #5d3a00);
    font-size: 2.5rem;
    margin: 0 0 1.5rem;
  }

  .recipe-controls {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .search-wrapper {
    flex: 1;
    min-width: 0;
  }

  .recipe-list {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, 260px), 1fr)
    );
    gap: 1.5rem;
    padding: 0;
    margin: 0;
    list-style: none;
    align-items: stretch;
  }

  .no-results {
    text-align: center;
    padding: 2rem;
  }

  @media (max-width: 600px) {
    .recipes-page {
      padding: 1.5rem 1rem;
    }

    .recipes-page h1 {
      font-size: 2rem;
      margin-bottom: 1rem;
    }

    .recipe-controls {
      flex-direction: column;
      align-items: stretch;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .recipe-list {
      gap: 1rem;
    }
  }
</style>
