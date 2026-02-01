import { useState } from 'react';
import type { Meal, MealType, PlannedMeal } from '../types';
import { getDateRange, getDayName, formatDateShort, parseDate } from '../utils/dates';

interface PlannerViewProps {
  meals: Meal[];
  mealsMap: Map<string, Meal>;
  plannedMeals: PlannedMeal[];
  planStartDate: string;
  planningDays: number;
  onAddMeal: (mealId: string, date: string, mealType: MealType, servings: number) => void;
  onRemoveMeal: (plannedMealId: string) => void;
  onClearPlan: () => void;
  onSetStartDate: (date: string) => void;
}

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export function PlannerView({
  meals,
  mealsMap,
  plannedMeals,
  planStartDate,
  planningDays,
  onAddMeal,
  onRemoveMeal,
  onClearPlan,
  onSetStartDate,
}: PlannerViewProps) {
  const [addingTo, setAddingTo] = useState<{ date: string; mealType: MealType } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [servings, setServings] = useState(1);

  const dates = getDateRange(parseDate(planStartDate), planningDays);

  const getMealsForSlot = (date: string, mealType: MealType) => {
    return plannedMeals.filter((pm) => pm.date === date && pm.mealType === mealType);
  };

  const getFilteredMeals = (mealType: MealType) => {
    return meals
      .filter((m) => {
        const matchesType = m.mealType.includes(mealType);
        const matchesSearch =
          searchQuery === '' || m.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesSearch;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const getDayCost = (date: string) => {
    const dayMeals = plannedMeals.filter((pm) => pm.date === date);
    return dayMeals.reduce((sum, pm) => {
      const meal = mealsMap.get(pm.mealId);
      return sum + (meal ? meal.costPerServing * pm.servings : 0);
    }, 0);
  };

  const getDayCalories = (date: string) => {
    const dayMeals = plannedMeals.filter((pm) => pm.date === date);
    return dayMeals.reduce((sum, pm) => {
      const meal = mealsMap.get(pm.mealId);
      return sum + (meal ? meal.nutrition.calories * pm.servings : 0);
    }, 0);
  };

  return (
    <div className="planner-view">
      <div className="view-header">
        <h2>Meal Planner</h2>
        <div className="planner-controls">
          <label>
            Start date:
            <input
              type="date"
              value={planStartDate}
              onChange={(e) => onSetStartDate(e.target.value)}
            />
          </label>
          <button className="btn btn-danger" onClick={onClearPlan}>
            Clear Plan
          </button>
        </div>
      </div>

      <div className="planner-grid">
        {dates.map((date) => (
          <div key={date} className="planner-day">
            <div className="day-header">
              <div>
                <span className="day-name">{getDayName(date)}</span>
                <span className="day-date">{formatDateShort(date)}</span>
              </div>
              <div className="day-summary">
                <span className="day-calories">{getDayCalories(date)} cal</span>
                <span className="day-cost">${getDayCost(date).toFixed(2)}</span>
              </div>
            </div>

            {MEAL_TYPES.map((mealType) => {
              const slotMeals = getMealsForSlot(date, mealType);

              return (
                <div key={mealType} className="meal-slot">
                  <div className="slot-header">
                    <span className="slot-type">{MEAL_TYPE_LABELS[mealType]}</span>
                    <button
                      className="btn btn-sm btn-add"
                      onClick={() => {
                        setAddingTo({ date, mealType });
                        setSearchQuery('');
                        setServings(1);
                      }}
                    >
                      +
                    </button>
                  </div>

                  {slotMeals.map((pm) => {
                    const meal = mealsMap.get(pm.mealId);
                    if (!meal) return null;
                    return (
                      <div key={pm.id} className="planned-meal-item">
                        <span className="planned-meal-emoji">{meal.imageEmoji}</span>
                        <div className="planned-meal-info">
                          <span className="planned-meal-name">{meal.name}</span>
                          <span className="planned-meal-meta">
                            {pm.servings > 1 ? `${pm.servings} servings · ` : ''}
                            {meal.nutrition.calories * pm.servings} cal · $
                            {(meal.costPerServing * pm.servings).toFixed(2)}
                          </span>
                        </div>
                        <button
                          className="btn btn-sm btn-remove"
                          onClick={() => onRemoveMeal(pm.id)}
                          title="Remove"
                        >
                          x
                        </button>
                      </div>
                    );
                  })}

                  {slotMeals.length === 0 && (
                    <div
                      className="empty-slot"
                      onClick={() => {
                        setAddingTo({ date, mealType });
                        setSearchQuery('');
                        setServings(1);
                      }}
                    >
                      Add {MEAL_TYPE_LABELS[mealType].toLowerCase()}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {addingTo && (
        <div className="modal-overlay" onClick={() => setAddingTo(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                Add {MEAL_TYPE_LABELS[addingTo.mealType]} — {getDayName(addingTo.date)}{' '}
                {formatDateShort(addingTo.date)}
              </h3>
              <button className="btn btn-sm btn-remove" onClick={() => setAddingTo(null)}>
                x
              </button>
            </div>

            <div className="modal-search">
              <input
                type="text"
                placeholder="Search meals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div className="servings-control">
                <label>Servings:</label>
                <input
                  type="number"
                  value={servings}
                  onChange={(e) => setServings(Math.max(1, Number(e.target.value) || 1))}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div className="modal-meal-list">
              {getFilteredMeals(addingTo.mealType).map((meal) => (
                <div
                  key={meal.id}
                  className="modal-meal-item"
                  onClick={() => {
                    onAddMeal(meal.id, addingTo.date, addingTo.mealType, servings);
                    setAddingTo(null);
                  }}
                >
                  <span className="meal-emoji">{meal.imageEmoji}</span>
                  <div className="modal-meal-info">
                    <span className="modal-meal-name">{meal.name}</span>
                    <span className="modal-meal-meta">
                      {meal.nutrition.calories} cal · {meal.nutrition.protein}g protein · $
                      {meal.costPerServing.toFixed(2)}/serving
                    </span>
                  </div>
                </div>
              ))}
              {getFilteredMeals(addingTo.mealType).length === 0 && (
                <p className="no-results">No meals found for this type.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
