<script lang="ts">
  interface Props {
    onSort?: (option: string) => void;
  }

  let { onSort }: Props = $props();

  let sortOption = $state("newest");

  function handleSort(event: Event) {
    const target = event.target as HTMLSelectElement;
    sortOption = target.value;
    onSort?.(sortOption);
  }
</script>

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

<style>
  .sorting-control {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  label {
    white-space: nowrap;
    color: var(--primary-color, #5d3a00);
  }

  select {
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

  select:focus {
    outline: 2px solid var(--primary-color, #5d3a00);
    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    select {
      flex: 1;
      min-width: 0;
    }
  }
</style>