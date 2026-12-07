export interface Recipe {
  _id: string;
  name: string;
  image?: string;
  authorId?: string;
  authorName?: string;
  description?: string;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  ingredients: Ingredient[];
  instructions: string[];
  tags: Tag[];
  visibility: "public" | "private";
  createdAt: string;
  updatedAt?: string;
}

export interface RecipeResponse extends Recipe {
  totalTimeMinutes: number;
  totalTime: string;
}

export interface Ingredient {
  amount: string;
  ingredient: string;
}

export type TagType =
  | "cuisine"
  | "mealType"
  | "dietary"
  | "occasion"
  | "course"
  | "method";

export interface Tag {
  name: string;
  tagType?: TagType;
}

export interface AuthenticatedUser {
  userId: string;
  username: string;
}

export interface PublicUser {
  _id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  tokenType: "Bearer";
  expiresAt: string;
  user: PublicUser;
}

export interface RecipePreview {
  _id: string;
  name: string;
  picture: string;
  tags: string[];
  prepTime: number;
  cookTime: number;
  createdAt: string;
}
