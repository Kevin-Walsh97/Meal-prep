import { useState } from 'react';
import type { Meal, MealType } from '../types';

interface MealsViewProps {
  meals: Meal[];
}

export function MealsView({ meals }: MealsViewProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<MealType | 'all'>('all');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'cost' | 'calories' | 'protein'>('name');

  const allTags = Array.from(new Set(meals.flatMap((m) => m.tags))).sort();

  const filtered = meals
    .filter((m) => {
      const matchesSearch =
        search === '' ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.description.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === 'all' || m.mealType.includes(filterType);
      const matchesTag = filterTag === 'all' || m.tags.includes(filterTag);
      return matchesSearch && matchesType && matchesTag;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'cost':
          return a.costPerServing - b.costPerServing;
        case 'calories':
          return a.nutrition.calories - b.nutrition.calories;
        case 'protein':
          return b.nutrition.protein - a.nutrition.protein;
        default:
          return a.name.localeCompare(b.name);
      }
    });

  return (
    <div className="meals-view">
      <div className="view-header">
        <h2>Meal Database</h2>
        <span className="meal-count">{filtered.length} meals</span>
      </div>

      <div className="meals-filters">
        <input
          type="text"
          className="search-input"
          placeholder="Search meals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filterType} onChange={(e) => setFilterType(e.target.value as MealType | 'all')}>
          <option value="all">All Types</option>
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
          <option value="snack">Snack</option>
        </select>
        <select value={filterTag} onChange={(e) => setFilterTag(e.target.value)}>
          <option value="all">All Tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
          <option value="name">Sort: Name</option>
          <option value="cost">Sort: Cost (low-high)</option>
          <option value="calories">Sort: Calories (low-high)</option>
          <option value="protein">Sort: Protein (high-low)</option>
        </select>
      </div>

      <div className="meals-list">
        {filtered.map((meal) => (
          <div
            key={meal.id}
            className={`meal-card ${expandedMeal === meal.id ? 'expanded' : ''}`}
            onClick={() => setExpandedMeal(expandedMeal === meal.id ? null : meal.id)}
          >
            <div className="meal-card-header">
              <span className="meal-emoji">{meal.imageEmoji}</span>
              <div className="meal-card-info">
                <h3>{meal.name}</h3>
                <p className="meal-description">{meal.description}</p>
                <div className="meal-tags">
                  {meal.mealType.map((t) => (
                    <span key={t} className="tag tag-type">
                      {t}
                    </span>
                  ))}
                  {meal.tags.slice(0, 3).map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="meal-card-stats">
                <div className="stat">
                  <span className="stat-value">{meal.nutrition.calories}</span>
                  <span className="stat-label">cal</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{meal.nutrition.protein}g</span>
                  <span className="stat-label">protein</span>
                </div>
                <div className="stat">
                  <span className="stat-value">${meal.costPerServing.toFixed(2)}</span>
                  <span className="stat-label">/serving</span>
                </div>
              </div>
            </div>

            {expandedMeal === meal.id && (
              <div className="meal-card-details">
                <div className="meal-detail-grid">
                  <div className="detail-section">
                    <h4>Nutrition per Serving</h4>
                    <div className="nutrition-breakdown">
                      <div className="nutrition-item">
                        <span>Calories</span>
                        <span>{meal.nutrition.calories} kcal</span>
                      </div>
                      <div className="nutrition-item">
                        <span>Protein</span>
                        <span>{meal.nutrition.protein}g</span>
                      </div>
                      <div className="nutrition-item">
                        <span>Carbs</span>
                        <span>{meal.nutrition.carbs}g</span>
                      </div>
                      <div className="nutrition-item">
                        <span>Fat</span>
                        <span>{meal.nutrition.fat}g</span>
                      </div>
                      <div className="nutrition-item">
                        <span>Fiber</span>
                        <span>{meal.nutrition.fiber}g</span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>Ingredients ({meal.servings} servings)</h4>
                    <ul className="ingredient-list">
                      {meal.ingredients.map((ing, i) => (
                        <li key={i}>
                          {ing.quantity} {ing.unit} {ing.name}{' '}
                          <span className="ingredient-cost">(${ing.estimatedCost.toFixed(2)})</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="detail-section">
                    <h4>Instructions</h4>
                    <ol className="instruction-list">
                      {meal.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="detail-section">
                    <h4>Info</h4>
                    <p>Prep: {meal.prepTimeMinutes} min | Cook: {meal.cookTimeMinutes} min</p>
                    <p>Total: {meal.prepTimeMinutes + meal.cookTimeMinutes} min</p>
                    <p>Servings: {meal.servings}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
