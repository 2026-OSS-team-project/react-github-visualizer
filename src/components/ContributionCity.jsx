import { useEffect, useMemo, useState } from 'react';
import { getContributions } from '../services/githubService';
import { summarize, totalsByMonth } from '../utils/contributions';
import { cn } from '../utils/cn';
import Card from './Card';
import CitySkyline, { CityLegend } from './CitySkyline';
import SectionHeading from './SectionHeading';

const plural = (count) => `${count.toLocaleString()} contribution${count === 1 ? '' : 's'}`;

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 px-4 py-3">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-xl text-gray-900 dark:text-white">{value}</dd>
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
    <section aria-label="Contribution city" className="mb-12">
      <SectionHeading
        eyebrow="Activity"
        title="Contribution City"
        description="One building per day. The busier the day, the taller the building."
      >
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
      </SectionHeading>

      <Card darkMode={darkMode} className="rounded-2xl">
        {result?.failed && !loading && (
          <p className="mt-4 text-sm text-red-500">Failed to load contributions. Please try again later.</p>
        )}

        {!data ? (
          !result?.failed && <p className="py-8 text-center text-gray-500 dark:text-gray-400">Building the city...</p>
        ) : (
          <div className={cn('transition-opacity', loading && 'opacity-50')}>
            <div className="flex flex-col md:flex-row md:gap-5">

              <dl className="grid grid-cols-2 md:grid-cols-1 md:w-48 md:shrink-0 gap-3">
                <Stat label="Contributions" value={data.totalContributions.toLocaleString()} />
                <Stat label="Active days" value={activeDays} />
                <Stat label="Longest streak" value={`${longestStreak} days`} />
                <Stat label="Busiest day" value={busiest ? `${busiest.count} · ${busiest.date}` : '-'} />
              </dl>

              <div className="min-w-0 flex-1">
                <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2 md:mt-0">
                  <p aria-live="polite" className="h-5 text-sm font-medium text-gray-700 dark:text-gray-200">
                    {selected ? `${selected.date}: ${plural(selected.count)}` : 'Hover or tap a building'}
                  </p>
                  <CityLegend darkMode={darkMode} />
                </div>

                {/* Day or night sky behind the city */}
                <div className="overflow-x-auto rounded-xl bg-gradient-to-b from-sky-100 to-white dark:from-slate-950 dark:to-gray-800 p-3">
                  <CitySkyline
                    key={data.from}
                    weeks={data.weeks}
                    max={busiest?.count ?? 1}
                    darkMode={darkMode}
                    selected={selected}
                    onSelect={setSelected}
                  />
                </div>
              </div>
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
