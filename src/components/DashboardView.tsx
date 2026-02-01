import { useMemo } from 'react';
import type { Meal, PlannedMeal, UserGoals } from '../types';
import { getDateRange, parseDate, getDayName, formatDateShort } from '../utils/dates';
import {
  calculateDayNutrition,
  getNutrientPercentage,
  getNutrientStatus,
  calculateWeeklyAverages,
} from '../utils/nutrition';
import { generateShoppingList, getShoppingListTotal } from '../utils/shopping';

interface DashboardViewProps {
  meals: Meal[];
  plannedMeals: PlannedMeal[];
  goals: UserGoals;
  planStartDate: string;
  onNavigate: (view: 'goals' | 'planner' | 'shopping') => void;
}

function ProgressBar({
  label,
  actual,
  goal,
  unit,
}: {
  label: string;
  actual: number;
  goal: number;
  unit: string;
}) {
  const pct = getNutrientPercentage(actual, goal);
  const status = getNutrientStatus(actual, goal);

  return (
    <div className="progress-item">
      <div className="progress-header">
        <span className="progress-label">{label}</span>
        <span className={`progress-value status-${status}`}>
          {Math.round(actual)} / {goal} {unit} ({pct}%)
        </span>
      </div>
      <div className="progress-bar">
        <div className={`progress-fill status-${status}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  );
}

export function DashboardView({
  meals,
  plannedMeals,
  goals,
  planStartDate,
  onNavigate,
}: DashboardViewProps) {
  const dates = getDateRange(parseDate(planStartDate), goals.planningDays);

  const dayData = useMemo(
    () => dates.map((date) => calculateDayNutrition(date, plannedMeals, meals)),
    [dates, plannedMeals, meals]
  );

  const daysWithMeals = dayData.filter((d) => d.meals.length > 0);
  const { avgNutrition, avgCost } = useMemo(
    () => calculateWeeklyAverages(daysWithMeals),
    [daysWithMeals]
  );

  const shoppingList = useMemo(
    () => generateShoppingList(plannedMeals, meals),
    [plannedMeals, meals]
  );
  const totalCost = getShoppingListTotal(shoppingList);

  const totalMealsPlanned = plannedMeals.length;
  const daysPlanned = daysWithMeals.length;

  return (
    <div className="dashboard-view">
      <div className="view-header">
        <h2>Dashboard</h2>
      </div>

      {totalMealsPlanned === 0 ? (
        <div className="empty-state">
          <h3>Welcome to MealPrep!</h3>
          <p>Get started by setting your goals and planning your meals.</p>
          <div className="quick-actions">
            <button className="btn btn-primary" onClick={() => onNavigate('goals')}>
              Set Goals
            </button>
            <button className="btn btn-primary" onClick={() => onNavigate('planner')}>
              Plan Meals
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="dashboard-summary">
            <div className="summary-card">
              <span className="summary-number">{daysPlanned}</span>
              <span className="summary-label">Days Planned</span>
            </div>
            <div className="summary-card">
              <span className="summary-number">{totalMealsPlanned}</span>
              <span className="summary-label">Meals Planned</span>
            </div>
            <div className="summary-card">
              <span className="summary-number">${totalCost.toFixed(2)}</span>
              <span className="summary-label">Est. Total Cost</span>
            </div>
            <div className="summary-card">
              <span className={`summary-number ${totalCost > goals.budget.weeklyBudget ? 'over-budget' : 'under-budget'}`}>
                ${Math.abs(goals.budget.weeklyBudget - totalCost).toFixed(2)}
              </span>
              <span className="summary-label">
                {totalCost > goals.budget.weeklyBudget ? 'Over Budget' : 'Under Budget'}
              </span>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Daily Average vs Goals</h3>
              {daysWithMeals.length > 0 ? (
                <div className="progress-list">
                  <ProgressBar label="Calories" actual={avgNutrition.calories} goal={goals.nutrition.calories} unit="kcal" />
                  <ProgressBar label="Protein" actual={avgNutrition.protein} goal={goals.nutrition.protein} unit="g" />
                  <ProgressBar label="Carbs" actual={avgNutrition.carbs} goal={goals.nutrition.carbs} unit="g" />
                  <ProgressBar label="Fat" actual={avgNutrition.fat} goal={goals.nutrition.fat} unit="g" />
                  <ProgressBar label="Fiber" actual={avgNutrition.fiber} goal={goals.nutrition.fiber} unit="g" />
                  <ProgressBar
                    label="Daily Cost"
                    actual={avgCost}
                    goal={goals.budget.dailyBudget}
                    unit="$"
                  />
                </div>
              ) : (
                <p>Add meals to see averages.</p>
              )}
            </div>

            <div className="dashboard-card">
              <h3>Daily Breakdown</h3>
              <div className="daily-breakdown">
                {dayData.map((day) => (
                  <div key={day.date} className="breakdown-row">
                    <span className="breakdown-day">
                      {getDayName(day.date)} {formatDateShort(day.date)}
                    </span>
                    <span className="breakdown-meals">{day.meals.length} meals</span>
                    <span className={`breakdown-calories ${getNutrientStatus(day.totals.calories, goals.nutrition.calories) === 'on-track' ? 'on-track' : ''}`}>
                      {Math.round(day.totals.calories)} cal
                    </span>
                    <span className="breakdown-cost">${day.totalCost.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="quick-actions">
            <button className="btn btn-primary" onClick={() => onNavigate('planner')}>
              Edit Plan
            </button>
            <button className="btn btn-primary" onClick={() => onNavigate('shopping')}>
              View Shopping List
            </button>
          </div>
        </>
      )}
    </div>
  );
}
