import { cn } from '../utils/cn';

function Card({ darkMode, className, children }) {
  return (
    <div className={cn('p-6 rounded-lg shadow', darkMode ? 'bg-gray-800' : 'bg-white', className)}>
      {children}
    </div>
  );
}

export default Card;
