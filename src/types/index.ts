export interface NutritionInfo {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  fiber: number; // grams
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  estimatedCost: number; // USD
  category: IngredientCategory;
}

export type IngredientCategory =
  | 'produce'
  | 'protein'
  | 'dairy'
  | 'grains'
  | 'canned'
  | 'spices'
  | 'oils'
  | 'frozen'
  | 'other';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  name: string;
  description: string;
  mealType: MealType[];
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  nutrition: NutritionInfo; // per serving
  ingredients: Ingredient[];
  instructions: string[];
  costPerServing: number;
  tags: string[];
  imageEmoji: string; // emoji as placeholder image
}

export interface PlannedMeal {
  id: string;
  mealId: string;
  date: string; // ISO date string YYYY-MM-DD
  mealType: MealType;
  servings: number;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface BudgetGoals {
  weeklyBudget: number;
  dailyBudget: number;
}

export interface UserGoals {
  nutrition: NutritionGoals;
  budget: BudgetGoals;
  planningDays: number; // how many days to plan for
}

export interface ShoppingListItem {
  ingredient: string;
  totalQuantity: number;
  unit: string;
  estimatedCost: number;
  category: IngredientCategory;
  checked: boolean;
}

export interface DayNutrition {
  date: string;
  totals: NutritionInfo;
  totalCost: number;
  meals: PlannedMeal[];
}

export type AppView =
  | 'dashboard'
  | 'goals'
  | 'meals'
  | 'planner'
  | 'shopping';
