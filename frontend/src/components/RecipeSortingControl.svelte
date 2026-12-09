
<script lang="ts">
  import type { Tag, TagType } from "../js/types.mjs";

  interface Props {
    onSort?: (option: string) => void;
    onFilter?: (tags: Tag[]) => void;
    availableTags?: Tag[];
  }

  let {
    onSort,
    onFilter,
    availableTags = []
  }: Props = $props();

  let sortOption = $state("newest");
  let selectedTags = $state<Tag[]>([]);
  let showFilters = $state(false);

  const TAG_TYPES: { value: TagType; label: string }[] = [
    { value: "course", label: "Course" },
    { value: "mealType", label: "Meal Type" },
    { value: "cuisine", label: "Cuisine" },
    { value: "dietary", label: "Dietary" },
    { value: "occasion", label: "Occasion" },
    { value: "method", label: "Method" },
  ];

  let groupedTags = $derived(
    TAG_TYPES.map(type => ({
      ...type,
      tags: [...new Set(
        availableTags
          .filter(tag => tag.tagType === type.value)
          .map(tag => tag.name)
      )].sort()
    })).filter(group => group.tags.length > 0)
  );

  function handleSort(event: Event) {
    const target = event.currentTarget as HTMLSelectElement;
    sortOption = target.value;
    onSort?.(sortOption);
  }

  function isSelected(name: string, tagType: TagType) {
    return selectedTags.some(tag =>
      tag.name === name &&
      tag.tagType === tagType
    );
  }

  function handleFilter(name: string, tagType: TagType) {
    if (isSelected(name, tagType)) {
      selectedTags = selectedTags.filter(tag =>
        !(tag.name === name && tag.tagType === tagType)
      );
    } else {
      selectedTags = [
        ...selectedTags,
        { name, tagType }
      ];
    }

    onFilter?.(selectedTags);
  }

  function clearFilters() {
    selectedTags = [];
    onFilter?.([]);
  }
</script>

<!-- Sorting control -->
<div class="sorting-control">
  <label for="recipe-sort">Sort by:</label>

  <select
    id="recipe-sort"
    bind:value={sortOption}
    onchange={handleSort}
  >
    <option value="newest">Newest</option>
    <option value="prep">Prep Time</option>
    <option value="cook">Cook Time</option>
    <option value="total">Total Time</option>
  </select>
</div>

<!-- Filtering control -->
<div class="filtering-control">
  <button
    type="button"
    class="filter-button"
    aria-expanded={showFilters}
    onclick={() => (showFilters = !showFilters)}
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M7 12h10" />
      <path d="M10 17h4" />
    </svg>

    Filters

    {#if selectedTags.length > 0}
      <span class="filter-count">
        {selectedTags.length}
      </span>
    {/if}
  </button>

  {#if showFilters}
    <div class="filter-dropdown">

      <!-- Filter heading -->
      <div class="filter-header">
        <h2>Filter by</h2>

        {#if selectedTags.length > 0}
          <button
            type="button"
            class="clear-button"
            onclick={clearFilters}
          >
            Clear all
          </button>
        {/if}
      </div>

      <!-- Categorized tags -->
      <div class="tag-groups">
        {#each groupedTags as group}
          <div class="tag-group">
            <h3 class="tag-category">
              {group.label}
            </h3>

            <div class="tag-list">
              {#each group.tags as tag}
                <button
                  type="button"
                  class="tag"
                  class:active={isSelected(tag, group.value)}
                  aria-pressed={isSelected(tag, group.value)}
                  onclick={() => handleFilter(tag, group.value)}
                >
                  {#if isSelected(tag, group.value)}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  {/if}

                  {tag}
                </button>
              {/each}
            </div>
          </div>
        {/each}

        {#if groupedTags.length === 0}
          <p class="empty-tags">
            No filters available.
          </p>
        {/if}
      </div>

      <!-- Close dropdown -->
      <button
        type="button"
        class="done-button"
        onclick={() => (showFilters = false)}
      >
        Done
      </button>

    </div>
  {/if}
</div>

<style>
  /* Sorting control */

  .sorting-control {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  label {
    white-space: nowrap;
    color: var(--primary-color, #5d3a00);
  }

  select,
  .filter-button {
    box-sizing: border-box;
    height: 48px;
    padding: 0 1rem;
    border: 1px solid rgba(93, 58, 0, 0.25);
    border-radius: 8px;
    background-color: var(--light-grey, #f7f1e8);
    color: var(--dark-grey, #3d3027);
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 1rem;
    cursor: pointer;
  }

  /* Filter button */

  .filtering-control {
    position: relative;
  }

  .filter-button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: background-color 0.15s ease;
  }

  .filter-button:hover {
    background-color: #e5d3b9;
  }

  .filter-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 4px;
    box-sizing: border-box;
    border-radius: 999px;
    background-color: var(--primary-color, #5d3a00);
    color: white;
    font-size: 0.75rem;
  }

  /* Dropdown container */

  .filter-dropdown {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    z-index: 100;
    width: 300px;
    max-height: 65vh;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 1.25rem;
    background-color: #fffdf9;
    border: 1px solid rgba(93, 58, 0, 0.15);
    border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  }

  /* Filter heading */

  .filter-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }

  .filter-header h2 {
    margin: 0;
    font-size: 1.25rem;
    color: var(--primary-color, #5d3a00);
  }

  .clear-button {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--secondary-color, #aa422d);
    font-family: inherit;
    font-size: 0.875rem;
    text-decoration: underline;
    cursor: pointer;
  }

  /* Tag categories */

  .tag-groups {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .tag-group {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .tag-category {
    margin: 0;
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.4;
    color: var(--dark-grey, #3d3027);
  }

  /* Tag layout */

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  /* Individual tag pills */

  .tag {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.35rem 0.85rem;
    margin: 0;
    border: none;
    border-radius: 999px;
    background-color: #eee0cb;
    color: var(--primary-color, #5d3a00);
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 0.8rem;
    font-weight: 400;
    line-height: 1.4;
    text-transform: capitalize;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  .tag:hover {
    background-color: #efb0a1;
  }

  .tag.active {
    background-color: var(--primary-color, #5d3a00);
    color: white;
  }

  .tag.active:hover {
    background-color: #472c00;
  }

  .tag svg {
    flex-shrink: 0;
  }

  .empty-tags {
    margin: 0;
    font-size: 0.875rem;
    color: var(--dark-grey, #3d3027);
  }

  /* Done button */

  .done-button {
    width: 100%;
    margin-top: 1.25rem;
    padding: 0.65rem;
    border: none;
    border-radius: 8px;
    background-color: var(--primary-color, #5d3a00);
    color: white;
    font-family: inherit;
    font-size: 0.9rem;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .done-button:hover {
    background-color: #472c00;
  }

  /* Keyboard accessibility */

  button:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--primary-color, #5d3a00);
    outline-offset: 2px;
  }

  /* Mobile */

  @media (max-width: 600px) {
    select {
      flex: 1;
      min-width: 0;
    }

    .filter-button {
      width: 100%;
    }

    .filter-dropdown {
      left: 0;
      right: auto;
      width: 100%;
    }
  }
</style>
