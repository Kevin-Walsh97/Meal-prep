import { useAppState } from './hooks/useAppState';
import { Navigation } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { GoalsView } from './components/GoalsView';
import { MealsView } from './components/MealsView';
import { PlannerView } from './components/PlannerView';
import { ShoppingListView } from './components/ShoppingListView';
import './App.css';

function App() {
  const {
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
  } = useAppState();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            meals={meals}
            plannedMeals={plannedMeals}
            goals={goals}
            planStartDate={planStartDate}
            onNavigate={setCurrentView}
          />
        );
      case 'goals':
        return <GoalsView goals={goals} onUpdateGoals={updateGoals} />;
      case 'meals':
        return <MealsView meals={meals} />;
      case 'planner':
        return (
          <PlannerView
            meals={meals}
            mealsMap={mealsMap}
            plannedMeals={plannedMeals}
            planStartDate={planStartDate}
            planningDays={goals.planningDays}
            onAddMeal={addPlannedMeal}
            onRemoveMeal={removePlannedMeal}
            onClearPlan={clearPlan}
            onSetStartDate={setPlanStartDate}
          />
        );
      case 'shopping':
        return (
          <ShoppingListView
            plannedMeals={plannedMeals}
            meals={meals}
            goals={goals}
          />
        );
    }
  };

  return (
    <div className="app">
      <Navigation currentView={currentView} onNavigate={setCurrentView} />
      <main className="main-content">{renderView()}</main>
    </div>
  );
}

export default App;
