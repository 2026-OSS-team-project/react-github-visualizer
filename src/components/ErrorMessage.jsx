import { AlertCircle } from 'lucide-react';
import Card from './Card';

function ErrorMessage({ message, darkMode }) {
  return (
    <Card darkMode={darkMode} className="flex items-center justify-center py-16">
      <AlertCircle className="h-6 w-6 mr-3 text-red-500" />
      <p className="text-lg text-gray-700 dark:text-gray-200">{message}</p>
    </Card>
  );
}

export default ErrorMessage;
