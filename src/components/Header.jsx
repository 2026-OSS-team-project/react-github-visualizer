import { Activity, Moon, Sun } from 'lucide-react';
import { cn } from '../utils/cn';
import SearchBar from './SearchBar';

function Header({ username, onSearch, darkMode, onToggleDarkMode }) {
  return (
    <header className={cn("bg-white dark:bg-gray-800 shadow-sm", darkMode ? "border-b border-gray-700" : "border-b border-gray-200")}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-4 justify-between items-center py-6">
          <div className="flex items-center space-x-4">
            <Activity className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">GitHub Visualizer</h1>
          </div>
          <div className="flex items-center space-x-4">
            <SearchBar key={username} defaultValue={username} onSearch={onSearch} darkMode={darkMode} />
            <button
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              className={cn(
                "p-2 rounded-lg transition-colors",
                darkMode
                  ? "bg-gray-700 text-white hover:bg-gray-600"
                  : "bg-gray-200 text-gray-900 hover:bg-gray-300"
              )}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
