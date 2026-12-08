<script>
  import { onMount } from 'svelte';

  const recipes = [
    {
      title: 'Makayla\'s Favorite',
      recipes: 'Homemade Alfredo Sauce',
      description: 'Best Homemade Alfredo Sauce is rich, creamy, and packed with garlic parmesan flavor! This Alfredo Sauce is easy to make and perfect with your favorite pasta!',
      image: '/images/recipe1.jpg',
      link: 'https://thesaltymarshmallow.com/best-homemade-alfredo-sauce/'
    },
    {
      title: 'Ellie\'s Favorite',
      recipes: 'Creamy White Chicken Chili',
      description: 'This easy white chicken chili has been winning chili cook-offs for years. It is delicious! Bonus directions for slow cooker or stovetop!',
      image: '/images/recipe2.webp',
      link: 'https://www.melskitchencafe.com/creamy-white-chili/'
    },
    {
      title: 'Emma\'s Favorite',
      recipes: 'Double Chocolate Crinkle Cookies',
      description: 'These traditional Christmas cookies are a cut above the rest because they\'re as rich and fudgy as homemade brownies. They\'re thick and soft-baked in the centers with a little extra chocolate for good measure!',
      image: '/images/recipe3.jpg',
      link: 'https://sallysbakingaddiction.com/double-chocolate-crinkle-cookies/'
    }
  ];

  let index = 0;
  let paused = false;

  function next() {
    index = (index + 1) % recipes.length;
  }

  function prev() {
    index = (index - 1 + recipes.length) % recipes.length;
  }

  onMount(() => {
    const timer = setInterval(() => {
      if (!paused) next();
    }, 5000);
    return () => clearInterval(timer);
  });
</script>

<section
  class="carousel"
  on:mouseenter={() => (paused = true)}
  on:mouseleave={() => (paused = false)}
>
  <div class="track" style="transform: translateX(-{index * 100}%)">
    {#each recipes as recipe}
      <a class="slide" href={recipe.link}>
        <img src={recipe.image} alt={recipe.title} />
        <div class="caption">
          <h2>{recipe.title}</h2>
          <p>{recipe.description}</p>
        </div>
      </a>
    {/each}
  </div>

  <button class="arrow left" on:click={prev} aria-label="Previous recipe">‹</button>
  <button class="arrow right" on:click={next} aria-label="Next recipe">›</button>

  <div class="dots">
    {#each recipes as _, i}
      <button
        class:active={i === index}
        on:click={() => (index = i)}
        aria-label="Go to recipe {i + 1}"
      ></button>
    {/each}
  </div>
</section>

<!-- <style>
  .carousel {
    position: relative;
    overflow: hidden;
    max-width: 900px;
    margin: 2rem auto;
  }
  .track {
    display: flex;
    transition: transform 0.5s ease;
  }
  .slide {
    flex: 0 0 100%;
    position: relative;
    color: #fff;
    text-decoration: none;
  }
  .slide img {
    width: 100%;
    height: 400px;
    object-fit: cover;
    display: block;
  }
  .caption {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 1.5rem;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
    background: #aa422d;
  }
  .caption h2 {
    margin: 0 0 0.25rem;
  }
  .caption p {
    margin: 0;
  }
  .arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    color: #fff;
    border: none;
    font-size: 2rem;
    padding: 0.25rem 0.75rem;
    cursor: pointer;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
  }
  .left { left: 0.5rem; }
  .right { right: 0.5rem; }
  .dots {
    position: absolute;
    bottom: 0.75rem;
    right: 1rem;
    display: flex;
    gap: 0.5rem;
  }
  .dots button {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    padding: 0;
  }
  .dots button.active {
    background: #fff;
  }
</style> -->