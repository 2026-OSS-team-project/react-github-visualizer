import { cn } from '../utils/cn';

function LoadingScreen({ darkMode }) {
  return (
    <div className={cn("min-h-screen flex items-center justify-center", darkMode ? "bg-gray-900" : "bg-gray-50")}>
      <div className="text-xl text-gray-600 dark:text-gray-300">Loading...</div>
    </div>
  );
}

export default LoadingScreen;
