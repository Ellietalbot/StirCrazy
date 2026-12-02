<script lang="ts">
    import SearchBar from "../components/SearchBar.svelte";
    import RecipeCard from "../components/RecipeCard.svelte";
    import AddRecipeCard from "../components/AddRecipeCard.svelte";

    interface Props {
        title?: string;
    }

    let { title = "Recipes" }: Props = $props();

    let searchQuery = $state("");

    function handleSearch(query: string) {
        searchQuery = query;
    }


  const recipes = [
    {
      _id: "1",
      name: "Creamy Tuscan Chicken",
      picture: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600",
      tags: ["Dinner", "Chicken"]
    },
    {
      _id: "2",
      name: "Spaghetti Carbonara",
      picture: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600",
      tags: ["Dinner", "Pasta"]
    },
    {
      _id: "3",
      name: "Greek Salad",
      picture: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600",
      tags: ["Lunch", "Vegetarian"]
    },
    {
      _id: "4",
      name: "French Toast",
      picture: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=600",
      tags: ["Breakfast", "Sweet"]
    },
    {
      _id: "5",
      name: "Chicken Tacos",
      picture: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600",
      tags: ["Dinner", "Mexican"]
    },
    {
      _id: "6",
      name: "Blueberry Pancakes",
      picture: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=600",
      tags: ["Breakfast", "Sweet"]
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
  </div>

  <ul class="recipe-list">
    <AddRecipeCard />

    {#each filteredRecipes as recipe (recipe._id)}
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

