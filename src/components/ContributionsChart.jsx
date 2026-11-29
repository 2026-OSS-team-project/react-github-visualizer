import { Code } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from './Card';

function ContributionsChart({ topRepos, darkMode }) {
  const contributorData = topRepos.map(repo => ({
    name: repo.name,
    contributions: repo.contributions
  }));

  return (
    <Card darkMode={darkMode}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
        <Code className="h-5 w-5 mr-2" /> Top Repositories by Contributions
      </h3>
      {topRepos.length > 0 ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={contributorData}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#374151" : "#e5e7eb"} />
            <XAxis dataKey="name" stroke={darkMode ? "#9ca3af" : "#6b7280"} />
            <YAxis stroke={darkMode ? "#9ca3af" : "#6b7280"} />
            <Tooltip />
            <Legend />
            <Bar dataKey="contributions" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-gray-500 dark:text-gray-400 text-center">No contributor data</p>
      )}
    </Card>
  );
}

export default ContributionsChart;
