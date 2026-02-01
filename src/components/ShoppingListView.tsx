import { useState, useMemo } from 'react';
import type { Meal, PlannedMeal, UserGoals, ShoppingListItem, IngredientCategory } from '../types';
import { generateShoppingList, getShoppingListTotal, getCategoryLabel } from '../utils/shopping';

interface ShoppingListViewProps {
  plannedMeals: PlannedMeal[];
  meals: Meal[];
  goals: UserGoals;
}

export function ShoppingListView({ plannedMeals, meals, goals }: ShoppingListViewProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const shoppingList = useMemo(
    () => generateShoppingList(plannedMeals, meals),
    [plannedMeals, meals]
  );

  const total = useMemo(() => getShoppingListTotal(shoppingList), [shoppingList]);

  const toggleItem = (ingredient: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(ingredient)) {
        next.delete(ingredient);
      } else {
        next.add(ingredient);
      }
      return next;
    });
  };

  // Group by category
  const grouped = useMemo(() => {
    const groups = new Map<IngredientCategory, ShoppingListItem[]>();
    for (const item of shoppingList) {
      const existing = groups.get(item.category) || [];
      existing.push(item);
      groups.set(item.category, existing);
    }
    return groups;
  }, [shoppingList]);

  const checkedTotal = shoppingList
    .filter((item) => checkedItems.has(item.ingredient))
    .reduce((sum, item) => sum + item.estimatedCost, 0);

  const budgetUsedPct = goals.budget.weeklyBudget > 0 ? (total / goals.budget.weeklyBudget) * 100 : 0;

  if (plannedMeals.length === 0) {
    return (
      <div className="shopping-view">
        <div className="view-header">
          <h2>Shopping List</h2>
        </div>
        <div className="empty-state">
          <p>No meals planned yet. Go to the Planner to add meals to your plan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shopping-view">
      <div className="view-header">
        <h2>Shopping List</h2>
        <span className="item-count">{shoppingList.length} items</span>
      </div>

      <div className="shopping-budget-bar">
        <div className="budget-info">
          <span>
            Estimated Total: <strong>${total.toFixed(2)}</strong>
          </span>
          <span>
            Weekly Budget: <strong>${goals.budget.weeklyBudget.toFixed(2)}</strong>
          </span>
          <span className={`budget-status ${budgetUsedPct > 100 ? 'over-budget' : 'under-budget'}`}>
            {budgetUsedPct > 100
              ? `$${(total - goals.budget.weeklyBudget).toFixed(2)} over budget`
              : `$${(goals.budget.weeklyBudget - total).toFixed(2)} under budget`}
          </span>
        </div>
        <div className="budget-bar">
          <div
            className={`budget-fill ${budgetUsedPct > 100 ? 'over' : ''}`}
            style={{ width: `${Math.min(budgetUsedPct, 100)}%` }}
          />
        </div>
        {checkedItems.size > 0 && (
          <p className="checked-total">
            Checked off: ${checkedTotal.toFixed(2)} of ${total.toFixed(2)}
          </p>
        )}
      </div>

      <div className="shopping-categories">
        {Array.from(grouped.entries()).map(([category, items]) => (
          <div key={category} className="shopping-category">
            <h3 className="category-label">{getCategoryLabel(category)}</h3>
            <div className="category-cost">
              ${items.reduce((s, i) => s + i.estimatedCost, 0).toFixed(2)}
            </div>
            <ul className="shopping-items">
              {items.map((item) => (
                <li
                  key={item.ingredient}
                  className={`shopping-item ${checkedItems.has(item.ingredient) ? 'checked' : ''}`}
                  onClick={() => toggleItem(item.ingredient)}
                >
                  <span className="checkbox">{checkedItems.has(item.ingredient) ? '✓' : ''}</span>
                  <span className="item-name">{item.ingredient}</span>
                  <span className="item-quantity">
                    {Number(item.totalQuantity.toFixed(2))} {item.unit}
                  </span>
                  <span className="item-cost">${item.estimatedCost.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
