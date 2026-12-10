import { apiRequest } from './auth.ts'

export async function addToCookbook(recipeId: string): Promise<"added" | "already"> {
  const response = await apiRequest(`/mycb/${encodeURIComponent(recipeId)}`, {
    method: "POST",
  });
  return response.status === 201 ? "added" : "already";
}

export async function removeFromCookbook(recipeId: string): Promise<void> {
  await apiRequest(`/mycb/${encodeURIComponent(recipeId)}`, { method: "DELETE" });
}

