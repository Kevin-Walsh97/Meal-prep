import { useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Meal, PlannedMeal, UserGoals, AppView } from '../types';
import { defaultMeals } from '../data/meals';
import { getToday } from '../utils/dates';

const DEFAULT_GOALS: UserGoals = {
  nutrition: {
    calories: 2000,
    protein: 120,
    carbs: 250,
    fat: 65,
    fiber: 30,
  },
  budget: {
    weeklyBudget: 75,
    dailyBudget: 10.71,
  },
  planningDays: 7,
};

export function useAppState() {
  const [currentView, setCurrentView] = useLocalStorage<AppView>('mp-view', 'dashboard');
  const [goals, setGoals] = useLocalStorage<UserGoals>('mp-goals', DEFAULT_GOALS);
  const [meals] = useLocalStorage<Meal[]>('mp-meals', defaultMeals);
  const [plannedMeals, setPlannedMeals] = useLocalStorage<PlannedMeal[]>('mp-planned', []);
  const [planStartDate, setPlanStartDate] = useLocalStorage<string>('mp-start-date', getToday());

  const addPlannedMeal = (mealId: string, date: string, mealType: PlannedMeal['mealType'], servings: number = 1) => {
    const newPlanned: PlannedMeal = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      mealId,
      date,
      mealType,
      servings,
    };
    setPlannedMeals((prev) => [...prev, newPlanned]);
  };

  const removePlannedMeal = (plannedMealId: string) => {
    setPlannedMeals((prev) => prev.filter((pm) => pm.id !== plannedMealId));
  };

  const updateGoals = (newGoals: Partial<UserGoals>) => {
    setGoals((prev) => {
      const merged = { ...prev, ...newGoals };
      // Sync daily budget from weekly
      if (newGoals.budget?.weeklyBudget !== undefined) {
        merged.budget.dailyBudget = Number((merged.budget.weeklyBudget / 7).toFixed(2));
      }
      return merged;
    });
  };

  const clearPlan = () => {
    setPlannedMeals([]);
  };

  const mealsMap = useMemo(() => {
    const map = new Map<string, Meal>();
    for (const meal of meals) {
      map.set(meal.id, meal);
    }
    return map;
  }, [meals]);

  return {
    currentView,
    setCurrentView,
    goals,
    updateGoals,
    meals,
    mealsMap,
    plannedMeals,
    addPlannedMeal,
    removePlannedMeal,
    clearPlan,
    planStartDate,
    setPlanStartDate,
  };
}
