import { Code } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import Card from './Card';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
const OTHER_COLOR = '#9CA3AF';
const TOP_COUNT = COLORS.length;

// Tiny shares are still part of the data, so never round them down to 0%
function formatPercent(value, total) {
  const percent = (value / total) * 100;
  return percent < 0.1 ? '<0.1%' : `${percent.toFixed(1)}%`;
}

function LanguageChart({ languages, darkMode }) {
  const sorted = Object.entries(languages ?? {})
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Everything past the top languages is summed into "Other" so percentages cover all code
  const languageData = sorted.slice(0, TOP_COUNT);
  const rest = sorted.slice(TOP_COUNT);
  if (rest.length > 0) {
    languageData.push({ name: 'Other', value: rest.reduce((sum, item) => sum + item.value, 0) });
  }
  const total = sorted.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card darkMode={darkMode}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
        <Code className="h-5 w-5 mr-2" /> Languages
      </h3>
      <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">Share of code by size</p>
      {languageData.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={languageData}
                cx="50%"
                cy="50%"
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
              >
                {languageData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index] ?? OTHER_COLOR} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatPercent(value, total)} />
            </PieChart>
          </ResponsiveContainer>
          {/* A list below the pie, because labels around small slices overlap */}
          <ul className="mt-4 space-y-1">
            {languageData.map((entry, index) => (
              <li key={entry.name} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <span
                  className="h-3 w-3 mr-2 shrink-0 rounded-sm"
                  style={{ backgroundColor: COLORS[index] ?? OTHER_COLOR }}
                />
                <span className="truncate">{entry.name}</span>
                <span className="ml-auto pl-2">{formatPercent(entry.value, total)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-gray-500 dark:text-gray-400 text-center">
          {languages === null ? 'Loading language data...' : 'No language data'}
        </p>
      )}
    </Card>
  );
}

export default LanguageChart;
