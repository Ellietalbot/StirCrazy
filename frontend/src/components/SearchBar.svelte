
<script lang="ts">
  interface Props {
    placeholder?: string;
    label?: string;
    onSearch?: (query: string) => void;
  }

  let {
    placeholder = "Search...",
    label = "Search",
    onSearch
  }: Props = $props();

  let searchQuery = $state("");

  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    searchQuery = target.value;
    onSearch?.(searchQuery);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    onSearch?.(searchQuery);
  }
</script>


<form class="search-container" onsubmit={handleSubmit}>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    class="search-icon"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
  </svg>
<input
  type="search"
  placeholder={placeholder}
  aria-label={label}
  bind:value={searchQuery}
  oninput={handleInput}
/>
</form>

<style>
  .search-container {
    position: relative;
    width: 100%;
    min-width: 0;
  }

  .search-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--primary-color, #5d3a00);
    width: 18px;
    height: 18px;
    pointer-events: none;
  }

  input {
    width: 100%;
    height: 48px;
    box-sizing: border-box;
    padding: 0 1rem 0 2.75rem;
    border: 1px solid rgba(93, 58, 0, 0.25);
    border-radius: 8px;
    background-color: var(--light-grey, #f7f1e8);
    color: var(--dark-grey, #3d3027);
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 1rem;
  }

  input::placeholder {
    color: #796d60;
  }

  input:focus {
    outline: 2px solid var(--primary-color, #5d3a00);
    outline-offset: 2px;
  }
</style>