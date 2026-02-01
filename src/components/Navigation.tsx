import type { AppView } from '../types';

interface NavigationProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { view: AppView; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: 'chart-bar' },
  { view: 'goals', label: 'Goals', icon: 'target' },
  { view: 'meals', label: 'Meals', icon: 'book-open' },
  { view: 'planner', label: 'Planner', icon: 'calendar' },
  { view: 'shopping', label: 'Shopping', icon: 'shopping-cart' },
];

export function Navigation({ currentView, onNavigate }: NavigationProps) {
  return (
    <nav className="navigation">
      <div className="nav-brand">
        <span className="nav-logo">🥗</span>
        <span className="nav-title">MealPrep</span>
      </div>
      <ul className="nav-links">
        {NAV_ITEMS.map((item) => (
          <li key={item.view}>
            <button
              className={`nav-link ${currentView === item.view ? 'active' : ''}`}
              onClick={() => onNavigate(item.view)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
