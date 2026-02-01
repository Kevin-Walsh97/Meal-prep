import { useState } from 'react';
import type { UserGoals } from '../types';

interface GoalsViewProps {
  goals: UserGoals;
  onUpdateGoals: (goals: Partial<UserGoals>) => void;
}

export function GoalsView({ goals, onUpdateGoals }: GoalsViewProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goals);

  const handleSave = () => {
    onUpdateGoals(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(goals);
    setEditing(false);
  };

  const updateNutrition = (field: string, value: string) => {
    setDraft((prev) => ({
      ...prev,
      nutrition: { ...prev.nutrition, [field]: Number(value) || 0 },
    }));
  };

  const updateBudget = (field: string, value: string) => {
    const numValue = Number(value) || 0;
    setDraft((prev) => ({
      ...prev,
      budget: {
        ...prev.budget,
        [field]: numValue,
        ...(field === 'weeklyBudget' ? { dailyBudget: Number((numValue / 7).toFixed(2)) } : {}),
      },
    }));
  };

  return (
    <div className="goals-view">
      <div className="view-header">
        <h2>Your Goals</h2>
        {!editing ? (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>
            Edit Goals
          </button>
        ) : (
          <div className="btn-group">
            <button className="btn btn-success" onClick={handleSave}>
              Save
            </button>
            <button className="btn btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="goals-grid">
        <div className="goal-card">
          <h3>Daily Nutrition Targets</h3>
          <div className="goal-items">
            {[
              { key: 'calories', label: 'Calories', unit: 'kcal' },
              { key: 'protein', label: 'Protein', unit: 'g' },
              { key: 'carbs', label: 'Carbs', unit: 'g' },
              { key: 'fat', label: 'Fat', unit: 'g' },
              { key: 'fiber', label: 'Fiber', unit: 'g' },
            ].map(({ key, label, unit }) => (
              <div className="goal-item" key={key}>
                <label>{label}</label>
                {editing ? (
                  <div className="goal-input-group">
                    <input
                      type="number"
                      value={draft.nutrition[key as keyof typeof draft.nutrition]}
                      onChange={(e) => updateNutrition(key, e.target.value)}
                      min="0"
                    />
                    <span className="goal-unit">{unit}</span>
                  </div>
                ) : (
                  <span className="goal-value">
                    {goals.nutrition[key as keyof typeof goals.nutrition]} {unit}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="goal-card">
          <h3>Budget</h3>
          <div className="goal-items">
            <div className="goal-item">
              <label>Weekly Budget</label>
              {editing ? (
                <div className="goal-input-group">
                  <span className="goal-unit">$</span>
                  <input
                    type="number"
                    value={draft.budget.weeklyBudget}
                    onChange={(e) => updateBudget('weeklyBudget', e.target.value)}
                    min="0"
                    step="5"
                  />
                </div>
              ) : (
                <span className="goal-value">${goals.budget.weeklyBudget.toFixed(2)}</span>
              )}
            </div>
            <div className="goal-item">
              <label>Daily Budget (auto-calculated)</label>
              <span className="goal-value">
                ${(editing ? draft.budget.dailyBudget : goals.budget.dailyBudget).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="goal-card">
          <h3>Planning Period</h3>
          <div className="goal-items">
            <div className="goal-item">
              <label>Number of days to plan</label>
              {editing ? (
                <div className="goal-input-group">
                  <input
                    type="number"
                    value={draft.planningDays}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        planningDays: Math.max(1, Math.min(30, Number(e.target.value) || 7)),
                      }))
                    }
                    min="1"
                    max="30"
                  />
                  <span className="goal-unit">days</span>
                </div>
              ) : (
                <span className="goal-value">{goals.planningDays} days</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="goal-card goal-presets">
        <h3>Quick Presets</h3>
        <div className="preset-buttons">
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                nutrition: { calories: 1500, protein: 100, carbs: 150, fat: 55, fiber: 25 },
              })
            }
          >
            Weight Loss
          </button>
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                nutrition: { calories: 2000, protein: 120, carbs: 250, fat: 65, fiber: 30 },
              })
            }
          >
            Maintenance
          </button>
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                nutrition: { calories: 2800, protein: 180, carbs: 320, fat: 85, fiber: 35 },
              })
            }
          >
            Muscle Gain
          </button>
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                budget: { weeklyBudget: 50, dailyBudget: 7.14 },
              })
            }
          >
            Budget: $50/wk
          </button>
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                budget: { weeklyBudget: 75, dailyBudget: 10.71 },
              })
            }
          >
            Budget: $75/wk
          </button>
          <button
            className="btn btn-outline"
            onClick={() =>
              onUpdateGoals({
                budget: { weeklyBudget: 100, dailyBudget: 14.29 },
              })
            }
          >
            Budget: $100/wk
          </button>
        </div>
      </div>
    </div>
  );
}
