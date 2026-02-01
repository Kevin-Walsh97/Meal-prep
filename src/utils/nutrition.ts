import type { NutritionInfo, PlannedMeal, Meal, DayNutrition } from '../types';

export function emptyNutrition(): NutritionInfo {
  return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
}

export function addNutrition(a: NutritionInfo, b: NutritionInfo, servings: number = 1): NutritionInfo {
  return {
    calories: a.calories + b.calories * servings,
    protein: a.protein + b.protein * servings,
    carbs: a.carbs + b.carbs * servings,
    fat: a.fat + b.fat * servings,
    fiber: a.fiber + b.fiber * servings,
  };
}

export function calculateDayNutrition(
  date: string,
  plannedMeals: PlannedMeal[],
  mealsDb: Meal[]
): DayNutrition {
  const dayMeals = plannedMeals.filter((pm) => pm.date === date);
  let totals = emptyNutrition();
  let totalCost = 0;

  for (const pm of dayMeals) {
    const meal = mealsDb.find((m) => m.id === pm.mealId);
    if (meal) {
      totals = addNutrition(totals, meal.nutrition, pm.servings);
      totalCost += meal.costPerServing * pm.servings;
    }
  }

  return { date, totals, totalCost, meals: dayMeals };
}

export function getNutrientPercentage(actual: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.round((actual / goal) * 100);
}

export function getNutrientStatus(
  actual: number,
  goal: number
): 'under' | 'on-track' | 'over' {
  const pct = getNutrientPercentage(actual, goal);
  if (pct < 80) return 'under';
  if (pct <= 120) return 'on-track';
  return 'over';
}

export function calculateWeeklyAverages(
  days: DayNutrition[]
): { avgNutrition: NutritionInfo; avgCost: number } {
  if (days.length === 0) {
    return { avgNutrition: emptyNutrition(), avgCost: 0 };
  }

  const total = days.reduce(
    (acc, day) => ({
      nutrition: addNutrition(acc.nutrition, day.totals),
      cost: acc.cost + day.totalCost,
    }),
    { nutrition: emptyNutrition(), cost: 0 }
  );

  const count = days.length;
  return {
    avgNutrition: {
      calories: Math.round(total.nutrition.calories / count),
      protein: Math.round(total.nutrition.protein / count),
      carbs: Math.round(total.nutrition.carbs / count),
      fat: Math.round(total.nutrition.fat / count),
      fiber: Math.round(total.nutrition.fiber / count),
    },
    avgCost: total.cost / count,
  };
}
