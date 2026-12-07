export interface Recipe {
  _id: string;
  name: string;
  picture: string;
  authorId: string;
  authorName: string;
  description: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  totalTime: number;
  ingredients: Ingredient[];
  instructions: string[];
  category: string;
  tags: string[];
  visibility: "public" | "private";
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}
