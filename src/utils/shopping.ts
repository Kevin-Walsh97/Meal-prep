import type { PlannedMeal, Meal, ShoppingListItem, IngredientCategory } from '../types';

const CATEGORY_ORDER: IngredientCategory[] = [
  'produce',
  'protein',
  'dairy',
  'grains',
  'canned',
  'frozen',
  'oils',
  'spices',
  'other',
];

export function generateShoppingList(
  plannedMeals: PlannedMeal[],
  mealsDb: Meal[]
): ShoppingListItem[] {
  const itemMap = new Map<string, ShoppingListItem>();

  for (const pm of plannedMeals) {
    const meal = mealsDb.find((m) => m.id === pm.mealId);
    if (!meal) continue;

    const servingRatio = pm.servings / meal.servings;

    for (const ingredient of meal.ingredients) {
      const key = `${ingredient.name.toLowerCase()}-${ingredient.unit.toLowerCase()}`;
      const existing = itemMap.get(key);

      if (existing) {
        existing.totalQuantity += ingredient.quantity * servingRatio;
        existing.estimatedCost += ingredient.estimatedCost * servingRatio;
      } else {
        itemMap.set(key, {
          ingredient: ingredient.name,
          totalQuantity: ingredient.quantity * servingRatio,
          unit: ingredient.unit,
          estimatedCost: ingredient.estimatedCost * servingRatio,
          category: ingredient.category,
          checked: false,
        });
      }
    }
  }

  const items = Array.from(itemMap.values());

  // Sort by category order, then alphabetically
  items.sort((a, b) => {
    const catDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    if (catDiff !== 0) return catDiff;
    return a.ingredient.localeCompare(b.ingredient);
  });

  return items;
}

export function getShoppingListTotal(items: ShoppingListItem[]): number {
  return items.reduce((sum, item) => sum + item.estimatedCost, 0);
}

export function getCategoryLabel(category: IngredientCategory): string {
  const labels: Record<IngredientCategory, string> = {
    produce: 'Produce',
    protein: 'Meat & Protein',
    dairy: 'Dairy',
    grains: 'Grains & Bread',
    canned: 'Canned Goods',
    frozen: 'Frozen',
    oils: 'Oils & Vinegars',
    spices: 'Spices & Seasonings',
    other: 'Other',
  };
  return labels[category];
}
