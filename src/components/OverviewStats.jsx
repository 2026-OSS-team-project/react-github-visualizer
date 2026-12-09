import { Star, GitFork } from 'lucide-react';
import Card from './Card';

function StatCard({ icon, label, value, darkMode }) {
  return (
    <Card darkMode={darkMode}>
      <div className="flex items-center">
        {icon}
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
      </div>
    </Card>
  );
}

// stats: null while loading, false if it could not be loaded
function OverviewStats({ stats, darkMode }) {
  const format = (value) => {
    if (stats === null) return '…';
    return stats ? value.toLocaleString() : '-';
  };

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Highlights</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
        <StatCard icon={<Star className="h-8 w-8 mr-3 text-yellow-500" />} label="Stars earned" value={format(stats?.totalStars)} darkMode={darkMode} />
        <StatCard icon={<GitFork className="h-8 w-8 mr-3 text-green-500" />} label="Times forked" value={format(stats?.totalForks)} darkMode={darkMode} />
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {stats?.truncated ? 'From the first 1,000 public repositories they own (forks excluded).' : 'From all public repositories they own (forks excluded).'}
      </p>
    </section>
  );
}

export default OverviewStats;
