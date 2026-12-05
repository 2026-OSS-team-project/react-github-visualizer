import { useEffect, useMemo, useState } from 'react';
import { Building2 } from 'lucide-react';
import { getContributions } from '../services/githubService';
import { summarize, totalsByMonth } from '../utils/contributions';
import { cn } from '../utils/cn';
import Card from './Card';
import CitySkyline, { CityLegend } from './CitySkyline';

const plural = (count) => `${count.toLocaleString()} contribution${count === 1 ? '' : 's'}`;

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-xl font-bold text-gray-900 dark:text-white">{value}</dd>
    </div>
  );
}

// Mount with key={username} to reset the state for another user
function ContributionCity({ username, darkMode }) {
  const [year, setYear] = useState(''); // '' is the last 12 months
  const [result, setResult] = useState(null); // { year, data } or { year, failed }
  const [selected, setSelected] = useState(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let ignore = false;
    getContributions(username, year || undefined)
      .then((data) => {
        if (!ignore) setResult({ year, data });
      })
      .catch((err) => {
        if (ignore) return;
        // Organizations have no contribution calendar
        if (err.response?.status === 404) setHidden(true);
        else {
          console.error('Error fetching contributions:', err);
          setResult((previous) => ({ year, data: previous?.data, failed: true }));
        }
      });
    return () => {
      ignore = true;
    };
  }, [username, year]);

  const data = result?.data;
  const days = useMemo(() => data?.weeks.flatMap((week) => week.days) ?? [], [data]);
  const { activeDays, longestStreak, busiest } = useMemo(() => summarize(days), [days]);
  const loading = result?.year !== year;

  if (hidden) return null;

  return (
    <section aria-label="Contribution city" className="mb-8">
      <Card darkMode={darkMode}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center text-2xl font-bold text-gray-900 dark:text-white">
              <Building2 className="h-6 w-6 mr-2" /> Contribution City
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              One building per day. The busier the day, the taller the building.
            </p>
          </div>
          {data && (
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setSelected(null);
              }}
              aria-label="Year"
              className={cn(
                'px-3 py-2 rounded-lg border text-sm',
                darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900',
              )}
            >
              <option value="">Last 12 months</option>
              {data.contributionYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          )}
        </div>

        {result?.failed && !loading && (
          <p className="mt-4 text-sm text-red-500">Failed to load contributions. Please try again later.</p>
        )}

        {!data ? (
          !result?.failed && <p className="py-8 text-center text-gray-500 dark:text-gray-400">Building the city...</p>
        ) : (
          <div className={cn('transition-opacity', loading && 'opacity-50')}>
            <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
              <Stat label="Contributions" value={data.totalContributions.toLocaleString()} />
              <Stat label="Active days" value={activeDays} />
              <Stat label="Longest streak" value={`${longestStreak} days`} />
              <Stat label="Tallest building" value={busiest ? `${busiest.count} · ${busiest.date}` : '-'} />
            </dl>

            <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" className="h-5 text-sm font-medium text-gray-700 dark:text-gray-200">
                {selected ? `${selected.date}: ${plural(selected.count)}` : 'Hover or tap a building'}
              </p>
              <CityLegend darkMode={darkMode} />
            </div>

            <div className="overflow-x-auto">
              <CitySkyline
                // Remount per period so the buildings rise again
                key={data.from}
                weeks={data.weeks}
                max={busiest?.count ?? 1}
                darkMode={darkMode}
                selected={selected}
                onSelect={setSelected}
              />
            </div>

            <details className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              <summary className="cursor-pointer">View as table</summary>
              <table className="mt-2">
                <thead>
                  <tr>
                    <th className="pr-6 text-left">Month</th>
                    <th className="text-right">Contributions</th>
                  </tr>
                </thead>
                <tbody>
                  {totalsByMonth(days).map(({ month, total }) => (
                    <tr key={month}>
                      <td className="pr-6">{month}</td>
                      <td className="text-right tabular-nums">{total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        )}
      </Card>
    </section>
  );
}

export default ContributionCity;
