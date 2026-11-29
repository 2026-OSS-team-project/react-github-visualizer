import { Star, GitFork, Eye } from 'lucide-react';
import Card from './Card';

function StatCard({ icon, label, value, darkMode }) {
  return (
    <Card darkMode={darkMode}>
      <div className="flex items-center">
        {icon}
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
        </div>
      </div>
    </Card>
  );
}

function OverviewStats({ repos, darkMode }) {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const totalWatchers = repos.reduce((sum, repo) => sum + repo.watchers_count, 0);

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Overview Stats</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<Star className="h-8 w-8 mr-3 text-yellow-500" />} label="Total Stars" value={totalStars} darkMode={darkMode} />
        <StatCard icon={<GitFork className="h-8 w-8 mr-3 text-green-500" />} label="Total Forks" value={totalForks} darkMode={darkMode} />
        <StatCard icon={<Eye className="h-8 w-8 mr-3 text-purple-500" />} label="Total Watchers" value={totalWatchers} darkMode={darkMode} />
      </div>
    </section>
  );
}

export default OverviewStats;
