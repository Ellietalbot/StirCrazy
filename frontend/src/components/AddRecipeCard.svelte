<li class="add-recipe-card">
  <a href="/recipes/new">
    <span class="add-icon" aria-hidden="true">+</span>
    <span class="add-title">Add Recipe</span>
    <span class="add-description">Create a new recipe</span>
  </a>
</li>

<style>
  .add-recipe-card {
    display: flex;
    min-height: 300px;
    list-style: none;
  }

  a {
    text-decoration: none;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    width: 100%;
    margin: 0;
    padding: 2rem 1rem;
    border: 2px dashed rgba(93, 58, 0, 0.35);
    border-radius: 14px;
    background-color: rgba(247, 241, 232, 0.6);
    color: var(--primary-color, #5d3a00);
    cursor: pointer;
    transition:
      background-color 0.25s ease,
      border-color 0.25s ease,
      transform 0.25s ease,
      box-shadow 0.25s ease;
  }

  .add-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: rgba(170, 66, 45, 0.12);
    color: var(--secondary-color, #aa422d);
    font-family: Arial, sans-serif;
    font-size: 2.5rem;
    font-weight: 400;
    line-height: 1;
    transition:
      background-color 0.25s ease,
      color 0.25s ease,
      transform 0.25s ease;
  }

  .add-title {
    font-family: var(--font-headline, Georgia, serif);
    font-size: 1.35rem;
    font-weight: 600;
  }

  .add-description {
    font-family: var(--font-body, Arial, sans-serif);
    font-size: 0.85rem;
    font-weight: normal;
    color: var(--dark-grey, #3d3027);
    opacity: 0.8;
  }

  button:hover {
    background-color: var(--light-grey, #f7f1e8);
    border-color: var(--secondary-color, #aa422d);
    transform: translateY(-5px);
    box-shadow: 0 8px 18px rgba(93, 58, 0, 0.12);
  }

  button:hover .add-icon {
    background-color: var(--secondary-color, #aa422d);
    color: white;
    transform: scale(1.1);
  }

  button:active {
    transform: translateY(-1px);
    box-shadow: none;
  }

  button:focus-visible {
    outline: 3px solid var(--tertiary-color, #9b8816);
    outline-offset: 3px;
  }

  @media (max-width: 600px) {
    .add-recipe-card {
      min-height: 200px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    button,
    .add-icon {
      transition: none;
    }

    button:hover,
    button:active,
    button:hover .add-icon {
      transform: none;
    }
  }
</style>