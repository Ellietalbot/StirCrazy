<script lang="ts">
  interface Props {
    label?: string;
  }

  let { label = "Filter" }: Props = $props();
</script>

<button class="filter-button" type="button">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"/>
  </svg>

  {label}
</button>

<style>
  .filter-button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    height: 48px;
    width: 100%;
    padding: 0 1.25rem;
    margin: 0;
    background-color: var(--light-grey, #f7f1e8);
    color: var(--primary-color, #5d3a00);
    border: 1px solid var(--primary-color, #5d3a00);
    border-radius: 8px;
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 1rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 0.25s ease,
      color 0.25s ease;
  }

  svg {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }

  .filter-button:hover {
    background-color: var(--primary-color, #5d3a00);
    color: white;
  }

  .filter-button:focus-visible {
    outline: 3px solid var(--tertiary-color, #9b8816);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .filter-button {
      transition: none;
    }
  }
</style>