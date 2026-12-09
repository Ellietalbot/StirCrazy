<script lang="ts">
  import { onMount, tick } from "svelte";
  import { apiRequest, ApiError, getCurrentUser } from "../js/auth";
  import type { Recipe, RecipeResponse, Tag, TagType } from "../js/types.mjs";

  interface Props {
    mode?: "create" | "edit";
  }
  let { mode = "create" }: Props = $props();

  type Visibility = Recipe["visibility"];

  const TAG_TYPES: { value: TagType; label: string }[] = [
    { value: "course", label: "Course" },
    { value: "mealType", label: "Meal type" },
    { value: "cuisine", label: "Cuisine" },
    { value: "dietary", label: "Dietary" },
    { value: "occasion", label: "Occasion" },
    { value: "method", label: "Method" },
  ];

  // ---- Page state ----
  let pageState = $state<"loading" | "ready" | "signed-out" | "load-error">("loading");
  let loadError = $state("");
  let recipeId = $state<string | null>(null);

  // ---- Form fields ----
  let name = $state("");
  let description = $state("");
  let image = $state("");
  let servings = $state<number | null>(4);
  let prepTimeMinutes = $state<number | null>(null);
  let cookTimeMinutes = $state<number | null>(null);
  let ingredients = $state<string[]>([""]); // one line each: "1 1/2 cups flour"
  let instructions = $state<string[]>([""]); // one step each
  let tags = $state<Tag[]>([]);
  let newTagName = $state("");
  let newTagType = $state<TagType>("course");
  let visibility = $state<Visibility>("private");

  // ---- UI state ----
  let errors = $state<string[]>([]);
  let submitting = $state(false);
  let imageFailed = $state(false);
  let errorBox: HTMLDivElement | undefined = $state();

  // ---- Delete (edit mode only) ----
  const DELETE_PHRASE = "i want to delete";
  let deleteConfirmText = $state("");
  let deleting = $state(false);
  let deleteError = $state("");
  let canDelete = $derived(deleteConfirmText.trim().toLowerCase() === DELETE_PHRASE);

  let isEdit = $derived(mode === "edit");
  let totalMinutes = $derived((prepTimeMinutes ?? 0) + (cookTimeMinutes ?? 0));
  let imageLooksValid = $derived(/^https?:\/\/\S+$/i.test(image.trim()));

  // ---- Load: check login, and in edit mode fetch the recipe ----
  onMount(async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        pageState = "signed-out";
        return;
      }

      if (isEdit) {
        recipeId = new URLSearchParams(window.location.search).get("id");
        if (!recipeId) {
          loadError = "No recipe was selected to edit.";
          pageState = "load-error";
          return;
        }

        const response = await apiRequest(`/recipes/${encodeURIComponent(recipeId)}`);
        const recipe = (await response.json()) as RecipeResponse;

        if (recipe.authorId !== user.userId) {
          loadError = "You can only edit recipes you created.";
          pageState = "load-error";
          return;
        }
        fillForm(recipe);
      }

      pageState = "ready";
    } catch (error) {
      loadError =
        error instanceof ApiError && error.status === 404
          ? "That recipe couldn't be found."
          : "Couldn't load the page. Make sure the server is running, then refresh.";
      pageState = "load-error";
    }
  });

  function fillForm(recipe: RecipeResponse) {
    name = recipe.name;
    description = recipe.description ?? "";
    image = recipe.image ?? "";
    servings = recipe.servings;
    prepTimeMinutes = recipe.prepTimeMinutes;
    cookTimeMinutes = recipe.cookTimeMinutes;
    // The backend stores { amount, ingredient }; join back into one line for editing
    ingredients = recipe.ingredients.length
      ? recipe.ingredients.map((i) => `${i.amount} ${i.ingredient}`.trim())
      : [""];
    instructions = recipe.instructions.length ? [...recipe.instructions] : [""];
    tags = recipe.tags.map((t) => ({ ...t }));
    visibility = recipe.visibility;
  }

  // Same wording as the backend's formatTimeInHoursAndMinutes
  function formatMinutes(total: number): string {
    if (total <= 60) return `${total} ${total === 1 ? "minute" : "minutes"}`;
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    const hourText = `${hours} ${hours === 1 ? "hour" : "hours"}`;
    return minutes ? `${hourText}, ${minutes} ${minutes === 1 ? "minute" : "minutes"}` : hourText;
  }

  // ---- Ingredients ----
  function addIngredient() {
    ingredients.push("");
  }
  function removeIngredient(index: number) {
    if (ingredients.length > 1) ingredients.splice(index, 1);
  }

  // ---- Instructions ----
  function addStep() {
    instructions.push("");
  }
  function removeStep(index: number) {
    if (instructions.length > 1) instructions.splice(index, 1);
  }
  function moveStep(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= instructions.length) return;
    [instructions[index], instructions[target]] = [instructions[target], instructions[index]];
  }

  // ---- Tags ----
  function addTag() {
    const tagName = newTagName.trim().toLowerCase();
    if (!tagName) return;
    const exists = tags.some((t) => t.name === tagName && t.tagType === newTagType);
    if (!exists) tags.push({ name: tagName, tagType: newTagType });
    newTagName = "";
  }
  function removeTag(index: number) {
    tags.splice(index, 1);
  }
  function handleTagKeydown(event: KeyboardEvent) {
    // Enter in the tag box adds a tag instead of submitting the form
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  }
  function tagLabel(type?: TagType): string {
    return TAG_TYPES.find((t) => t.value === type)?.label ?? "";
  }

  // ---- Validation (matches the backend so users get instant feedback) ----
  function isWhole(value: number | null, min: number): boolean {
    return value !== null && Number.isInteger(value) && value >= min;
  }

  function validate(): string[] {
    const found: string[] = [];
    if (!name.trim()) found.push("Give your recipe a name.");
    else if (name.trim().length > 100) found.push("Recipe name must be 100 characters or fewer.");
    if (description.trim().length > 1000) found.push("Description must be 1000 characters or fewer.");
    if (image.trim() && !imageLooksValid) found.push("Image must be a link starting with http:// or https://.");
    if (!isWhole(servings, 1)) found.push("Servings must be a whole number of at least 1.");
    if (!isWhole(prepTimeMinutes, 0)) found.push("Enter the prep time in whole minutes (0 is fine).");
    if (!isWhole(cookTimeMinutes, 0)) found.push("Enter the cook time in whole minutes (0 is fine).");
    if (!ingredients.some((i) => i.trim())) found.push("Add at least one ingredient.");
    if (!instructions.some((s) => s.trim())) found.push("Add at least one step.");
    return found;
  }

  async function showErrors(list: string[]) {
    errors = list;
    await tick();
    errorBox?.focus();
  }

  // ---- Submit: POST to create, PUT to update ----
  async function handleDelete() {
    if (!canDelete || !recipeId) return;
    deleteError = "";
    deleting = true;
    try {
      await apiRequest(`/recipes/${encodeURIComponent(recipeId)}`, { method: "DELETE" });
      window.location.assign("/mycb");
    } catch (error) {
      if (error instanceof ApiError) {
        deleteError =
          error.status === 401 ? "Your login has expired. Please log in again, then try again." : error.message;
      } else {
        deleteError = "Couldn't reach the server. Make sure it's running, then try again.";
      }
    } finally {
      deleting = false;
    }
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    const problems = validate();
    if (problems.length > 0) {
      await showErrors(problems);
      return;
    }
    errors = [];

    const payload = {
      name: name.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(image.trim() ? { image: image.trim() } : {}),
      servings,
      prepTimeMinutes,
      cookTimeMinutes,
      ingredients: ingredients.map((i) => i.trim()).filter(Boolean),
      instructions: instructions.map((s) => s.trim()).filter(Boolean),
      tags,
      visibility,
    };
    const body = JSON.stringify(payload);

    submitting = true;
    try {
      if (isEdit && recipeId) {
        await apiRequest(`/recipes/${encodeURIComponent(recipeId)}`, { method: "PUT", body });
      } else {
        await apiRequest("/recipes", { method: "POST", body });
      }
      window.location.assign("/mycb");
    } catch (error) {
      if (error instanceof ApiError) {
        await showErrors([
          error.status === 401 ? "Your login has expired. Please log in again, then resubmit." : error.message,
        ]);
      } else {
        await showErrors(["Couldn't reach the server. Make sure it's running, then try again."]);
      }
    } finally {
      submitting = false;
    }
  }
</script>

<section class="recipe-form-page">
  <h1>{isEdit ? "Edit Recipe" : "Add a Recipe"}</h1>

  {#if pageState === "loading"}
    <p class="status">Loading...</p>
  {:else if pageState === "signed-out"}
    <div class="status-box">
      <p>You need to be logged in to {isEdit ? "edit" : "add"} recipes.</p>
      <a class="primary-btn" href="/login">Log in</a>
    </div>
  {:else if pageState === "load-error"}
    <div class="status-box">
      <p>{loadError}</p>
      <a href="/mycb">Back to MyCB</a>
    </div>
  {:else}
    <form class="recipe-form" onsubmit={handleSubmit} novalidate>
      {#if errors.length > 0}
        <div class="error-box" role="alert" tabindex="-1" bind:this={errorBox}>
          <p><strong>Please fix the following:</strong></p>
          <ul>
            {#each errors as error}
              <li>{error}</li>
            {/each}
          </ul>
        </div>
      {/if}

      <!-- Basics -->
      <fieldset>
        <legend>The basics</legend>

        <label for="name">Recipe name <span class="required">*</span></label>
        <input id="name" type="text" maxlength="100" bind:value={name} placeholder="Grandma's Banana Bread" />

        <label for="description">Description</label>
        <textarea id="description" rows="3" maxlength="1000" bind:value={description}
          placeholder="What makes this recipe special?"></textarea>
        <p class="hint">{description.length}/1000</p>

        <label for="image">Image link</label>
        <input id="image" type="url" bind:value={image} oninput={() => (imageFailed = false)}
          placeholder="https://example.com/photo.jpg" />
        {#if imageLooksValid && !imageFailed}
          <img class="image-preview" src={image.trim()} alt="Recipe preview" onerror={() => (imageFailed = true)} />
        {:else if imageLooksValid && imageFailed}
          <p class="hint warn">That image couldn't be loaded. Double-check the link.</p>
        {/if}
      </fieldset>

      <!-- Servings and time -->
      <fieldset>
        <legend>Servings and time</legend>
        <div class="number-row">
          <div class="field">
            <label for="servings">Servings <span class="required">*</span></label>
            <input id="servings" type="number" min="1" step="1" bind:value={servings} />
          </div>
          <div class="field">
            <label for="prep">Prep (minutes) <span class="required">*</span></label>
            <input id="prep" type="number" min="0" step="1" bind:value={prepTimeMinutes} placeholder="15" />
          </div>
          <div class="field">
            <label for="cook">Cook (minutes) <span class="required">*</span></label>
            <input id="cook" type="number" min="0" step="1" bind:value={cookTimeMinutes} placeholder="30" />
          </div>
        </div>
        {#if totalMinutes > 0}
          <p class="hint">Total time: {formatMinutes(totalMinutes)}</p>
        {/if}
      </fieldset>

      <!-- Ingredients -->
      <fieldset>
        <legend>Ingredients <span class="required">*</span></legend>
        <p class="hint">One per line, amount first, e.g. "1 1/2 cups all-purpose flour".</p>
        {#each ingredients as _, i}
          <div class="ingredient-row">
            <input type="text" aria-label={`Ingredient ${i + 1}`} bind:value={ingredients[i]}
              placeholder="1 1/2 cups all-purpose flour" maxlength="300" />
            <button type="button" class="icon-btn" onclick={() => removeIngredient(i)}
              disabled={ingredients.length === 1} aria-label={`Remove ingredient ${i + 1}`}>✕</button>
          </div>
        {/each}
        <button type="button" class="secondary-btn" onclick={addIngredient}>+ Add ingredient</button>
      </fieldset>

      <!-- Instructions -->
      <fieldset>
        <legend>Instructions <span class="required">*</span></legend>
        <ol class="steps">
          {#each instructions as _, i}
            <li class="step-row">
              <span class="step-number" aria-hidden="true">{i + 1}</span>
              <textarea rows="2" aria-label={`Step ${i + 1}`} bind:value={instructions[i]}
                placeholder="Describe this step" maxlength="2000"></textarea>
              <div class="step-controls">
                <button type="button" class="icon-btn" onclick={() => moveStep(i, -1)} disabled={i === 0}
                  aria-label={`Move step ${i + 1} up`}>↑</button>
                <button type="button" class="icon-btn" onclick={() => moveStep(i, 1)}
                  disabled={i === instructions.length - 1} aria-label={`Move step ${i + 1} down`}>↓</button>
                <button type="button" class="icon-btn" onclick={() => removeStep(i)}
                  disabled={instructions.length === 1} aria-label={`Remove step ${i + 1}`}>✕</button>
              </div>
            </li>
          {/each}
        </ol>
        <button type="button" class="secondary-btn" onclick={addStep}>+ Add step</button>
      </fieldset>

      <!-- Tags -->
      <fieldset>
        <legend>Tags</legend>
        <div class="tag-input-row">
          <select aria-label="Tag type" bind:value={newTagType}>
            {#each TAG_TYPES as type}
              <option value={type.value}>{type.label}</option>
            {/each}
          </select>
          <input type="text" aria-label="Tag name" bind:value={newTagName} onkeydown={handleTagKeydown}
            placeholder="dessert" maxlength="50" />
          <button type="button" class="secondary-btn" onclick={addTag}>Add tag</button>
        </div>
        {#if tags.length > 0}
          <ul class="tag-list">
            {#each tags as tag, i}
              <li class="tag-chip">
                {#if tag.tagType}<span class="tag-type">{tagLabel(tag.tagType)}:</span>{/if}
                {tag.name}
                <button type="button" onclick={() => removeTag(i)} aria-label={`Remove tag ${tag.name}`}>✕</button>
              </li>
            {/each}
          </ul>
        {/if}
      </fieldset>

      <!-- Visibility -->
      <fieldset>
        <legend>Who can see this recipe?</legend>
        <label class="radio">
          <input type="radio" name="visibility" value="private" bind:group={visibility} />
          Private: only you can see it
        </label>
        <label class="radio">
          <input type="radio" name="visibility" value="public" bind:group={visibility} />
          Public: anyone can find it
        </label>
      </fieldset>

      <div class="form-actions">
        <a href="/mycb" class="cancel-link">Cancel</a>
        <button type="submit" class="primary-btn" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Save recipe"}
        </button>
      </div>
    </form>

    {#if isEdit}
      <section class="delete-zone" aria-labelledby="delete-heading">
        <h2 id="delete-heading">Delete this recipe</h2>
        <p>This permanently removes the recipe. It can't be undone.</p>
        <label for="delete-confirm">
          Type <strong>{DELETE_PHRASE}</strong> to confirm
        </label>
        <input id="delete-confirm" type="text" autocomplete="off" bind:value={deleteConfirmText}
          placeholder={DELETE_PHRASE} />
        {#if deleteError}
          <p class="delete-error" role="alert">{deleteError}</p>
        {/if}
        <button type="button" class="danger-btn" onclick={handleDelete} disabled={!canDelete || deleting}>
          {deleting ? "Deleting..." : "Delete recipe"}
        </button>
      </section>
    {/if}
  {/if}
</section>

<style>
  .recipe-form-page {
    --brown: var(--color-brown, #5d3a00);
    --red: var(--color-red, #aa422d);
    --gold: var(--color-gold, #9b8816);
    --blush: var(--color-blush, #efb0a1);
    --cream: var(--color-cream, #eee0cb);

    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem 3rem;
    color: var(--brown);
  }

  h1 {
    font-family: var(--font-headline, Georgia, serif);
    font-size: 2.25rem;
    margin: 0 0 1.5rem;
    text-align: center;
  }

  .recipe-form {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  fieldset {
    border: 1px solid rgba(93, 58, 0, 0.15);
    border-radius: 14px;
    padding: 1rem 1.25rem 1.25rem;
    background: #fffaf3;
    box-shadow: 0 3px 10px rgba(93, 58, 0, 0.06);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 0;
  }

  /* float pulls the legend off the border and back inside the box */
  legend {
    float: left;
    width: 100%;
    padding: 0;
    margin: 0 0 0.25rem;
    font-family: var(--font-headline, Georgia, serif);
    font-weight: 700;
    font-size: 1.2rem;
  }

  label {
    font-weight: 600;
    margin-top: 0.25rem;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  input[type="text"],
  input[type="url"],
  input[type="number"],
  textarea,
  select {
    width: 100%;
    box-sizing: border-box;
    padding: 0.65rem 0.75rem;
    border: 1px solid rgba(93, 58, 0, 0.3);
    border-radius: 6px;
    font: inherit;
    color: inherit;
    background: #fff;
  }

  input:focus,
  textarea:focus,
  select:focus {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
    border-color: var(--gold);
  }

  textarea {
    resize: vertical;
  }

  .required {
    color: var(--red);
  }

  .hint {
    font-size: 0.85rem;
    margin: 0;
    opacity: 0.8;
  }

  .hint.warn {
    color: var(--red);
    opacity: 1;
  }

  .image-preview {
    max-width: 100%;
    max-height: 220px;
    object-fit: cover;
    border-radius: 8px;
    margin-top: 0.5rem;
  }

  .number-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
  }

  .ingredient-row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.5rem;
    align-items: center;
  }

  .steps {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .step-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 0.5rem;
    align-items: start;
  }

  .step-number {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--blush);
    display: grid;
    place-items: center;
    font-weight: 700;
    margin-top: 0.3rem;
  }

  .step-controls {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .tag-input-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 0.5rem;
  }

  .tag-list {
    list-style: none;
    padding: 0;
    margin: 0.25rem 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .tag-chip {
    background: rgba(155, 136, 22, 0.15);
    border-radius: 999px;
    padding: 0.3rem 0.4rem 0.3rem 0.8rem;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.9rem;
  }

  .tag-type {
    font-weight: 600;
  }

  .tag-chip button {
    border: none;
    background: transparent;
    color: var(--red);
    cursor: pointer;
    font-size: 0.85rem;
    padding: 0.1rem 0.35rem;
    border-radius: 50%;
  }

  .radio {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 400;
    cursor: pointer;
  }

  button {
    font: inherit;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .icon-btn {
    width: 2.2rem;
    height: 2.2rem;
    border: 1px solid rgba(93, 58, 0, 0.3);
    border-radius: 6px;
    background: #fff;
    color: var(--brown);
  }

  .secondary-btn {
    align-self: flex-start;
    border: 1.5px solid var(--gold);
    color: var(--brown);
    background: #fff;
    border-radius: 6px;
    padding: 0.5rem 0.9rem;
    font-weight: 600;
  }

  .secondary-btn:hover:not(:disabled) {
    background: var(--cream);
  }

  .primary-btn {
    display: inline-block;
    background: var(--red);
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 0.75rem 1.5rem;
    font-weight: 700;
    text-decoration: none;
  }

  .primary-btn:hover:not(:disabled) {
    background: var(--brown);
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 1rem;
  }

  .cancel-link {
    color: var(--brown);
  }

  .status {
    text-align: center;
  }

  .status-box {
    text-align: center;
    padding: 2rem;
    border-radius: 14px;
    background: #fffaf3;
    box-shadow: 0 3px 10px rgba(93, 58, 0, 0.08);
  }

  .status-box p {
    margin-top: 0;
  }

  .error-box {
    border: 2px solid var(--red);
    background: #fdeeea;
    border-radius: 12px;
    padding: 0.75rem 1rem;
    color: var(--red);
  }

  .error-box:focus {
    outline: 2px solid var(--red);
    outline-offset: 2px;
  }

  .delete-zone {
    margin-top: 2.5rem;
    padding: 1rem 1.25rem 1.25rem;
    border: 2px solid var(--red);
    border-radius: 14px;
    background: #fdeeea;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .delete-zone h2 {
    margin: 0;
    font-family: var(--font-headline, Georgia, serif);
    font-size: 1.2rem;
    color: var(--red);
  }

  .delete-zone p {
    margin: 0;
  }

  .delete-zone label {
    font-weight: 400;
  }

  .delete-error {
    color: var(--red);
    font-weight: 600;
  }

  .danger-btn {
    align-self: flex-start;
    background: var(--red);
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 0.65rem 1.25rem;
    font-weight: 700;
  }

  .danger-btn:hover:not(:disabled) {
    background: var(--brown);
  }

  .error-box p,
  .error-box ul {
    margin: 0.25rem 0;
  }

  @media (max-width: 600px) {
    h1 {
      font-size: 1.85rem;
    }

    fieldset {
      padding: 0.75rem;
    }

    .number-row,
    .tag-input-row {
      grid-template-columns: 1fr;
    }

    .form-actions {
      flex-direction: column-reverse;
      align-items: stretch;
      text-align: center;
    }
  }
</style>