<script lang="ts">
    import { onMount } from "svelte";
    import SearchBar from "../components/SearchBar.svelte";
    import RecipeCard from "../components/RecipeCard.svelte";
    import AddRecipeCard from "../components/AddRecipeCard.svelte";
    import RecipeSortingControl from "../components/RecipeSortingControl.svelte";
    import type { RecipePreview, RecipeResponse } from "../js/types.mjs";
    import { parseRecipeResponseArray } from "../js/recipe-utils.js";

    interface Props {
        title?: string;
    }

    let { title = "Recipes" }: Props = $props();

    let searchQuery = $state("");
    let sortOption = $state("newest");
    let backendRecipes = $state<RecipeResponse[]>([]);

    async function loadBackendRecipes() {
      try {
        const configuredApiBase = import.meta.env.PUBLIC_API_BASE?.trim();
        if (!configuredApiBase) {
          throw new Error("PUBLIC_API_BASE must be set in the frontend environment.");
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


const recipes: RecipePreview[] = [
  {
    _id: "1",
    name: "Creamy Tuscan Chicken",
    picture: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600",
    tags: ["Dinner", "Chicken"],
    prepTime: 10,
    cookTime: 25,
    createdAt: "2026-12-01T12:00:00Z"
  },
  {
    _id: "2",
    name: "Spaghetti Carbonara",
    picture: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600",
    tags: ["Dinner", "Pasta"],
    prepTime: 15,
    cookTime: 20,
    createdAt: "2026-12-02T12:00:00Z"
  },
  {
    _id: "3",
    name: "Greek Salad",
    picture: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600",
    tags: ["Lunch", "Vegetarian"],
    prepTime: 20,
    cookTime: 0,
    createdAt: "2026-12-03T12:00:00Z"
  },
  {
    _id: "4",
    name: "French Toast",
    picture: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=600",
    tags: ["Breakfast", "Sweet"],
    prepTime: 5,
    cookTime: 10,
    createdAt: "2026-11-28T12:00:00Z"
  },
  {
    _id: "5",
    name: "Chicken Tacos",
    picture: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600",
    tags: ["Dinner", "Mexican"],
    prepTime: 15,
    cookTime: 30,
    createdAt: "2026-11-29T12:00:00Z"
  },
  {
    _id: "6",
    name: "Blueberry Pancakes",
    picture: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=600",
    tags: ["Breakfast", "Sweet"],
    prepTime: 10,
    cookTime: 15,
    createdAt: "2026-11-30T12:00:00Z"
  }
];


let filteredRecipes = $derived(
  recipes.filter((recipe) =>
    recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.tags.some((tag) =>
      tag.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )
);
let sortedRecipes = $derived.by(() => {
  return [...filteredRecipes].sort((a, b) => {
    switch (sortOption) {
      case "prep":
        return a.prepTime - b.prepTime;

      case "cook":
        return a.cookTime - b.cookTime;

      case "total":
        return (
          (a.prepTime + a.cookTime) -
          (b.prepTime + b.cookTime)
        );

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

  <RecipeSortingControl onSort={handleSort} />
</div>

<ul class="recipe-list">
  <AddRecipeCard />

  {#each sortedRecipes as recipe (recipe._id)}
    <RecipeCard {recipe} />
  {/each}
</ul>

  {#if filteredRecipes.length === 0}
    <p class="no-results">
      No recipes found. Try another search!
    </p>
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

