import { Activity } from 'lucide-react';
import Card from './Card';

function RecentActivity({ events, username, darkMode }) {
  return (
    <Card darkMode={darkMode}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
        <Activity className="h-5 w-5 mr-2" /> Recent Activity
      </h3>
      <ul className="space-y-2">
        {events.map((event, index) => (
          <li key={index} className={`text-sm text-gray-600 dark:text-gray-300 ${ index >= 5 ? "hidden lg:list-item" : ""}`}>
            {event.type}: <a
              href={`https://github.com/${username}/${event.repo.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              {event.repo.name}
            </a> - {new Date(event.created_at).toLocaleDateString()}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default RecentActivity;
