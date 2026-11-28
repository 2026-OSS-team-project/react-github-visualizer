import { useState, useEffect } from 'react';
import { getUserRepos, getUserEvents, getRepoLanguages, getRepoContributors } from './services/githubService';
import { cn } from './utils/cn';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import OverviewStats from './components/OverviewStats';
import RepoList from './components/RepoList';
import LanguageChart from './components/LanguageChart';
import ContributionsChart from './components/ContributionsChart';
import RecentActivity from './components/RecentActivity';

function App() {
  const [repos, setRepos] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [aggregatedLanguages, setAggregatedLanguages] = useState({});
  const [topContributors, setTopContributors] = useState([]);
  const username = 'pipitonelabs';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [repoData, eventData] = await Promise.all([
          getUserRepos(username, ''),
          getUserEvents(username, '')
        ]);
        setRepos(repoData);
        setEvents(eventData.slice(0, 10)); // Top 10 recent events

        // Aggregate languages from first 5 repos to avoid rate limits
        const languages = {};
        for (const repo of repoData.slice(0, 5)) {
          try {
            const langData = await getRepoLanguages(username, repo.name, '');
            Object.entries(langData).forEach(([lang, bytes]) => {
              languages[lang] = (languages[lang] || 0) + bytes;
            });
          } catch (err) {
            console.error(`Error fetching languages for ${repo.name}:`, err);
          }
        }
        setAggregatedLanguages(languages);

        // Get total contributions for each repo (sum of all contributors' contributions per repo)
        const repoContributions = [];
        for (const repo of repoData.slice(0, 10)) { // Limit to first 10 repos to avoid rate limits
          try {
            const contribData = await getRepoContributors(username, repo.name, '');
            const totalContributions = contribData.reduce((sum, contrib) => sum + contrib.contributions, 0);
            repoContributions.push({
              name: repo.name,
              contributions: totalContributions,
              full_name: repo.full_name
            });
          } catch (err) {
            console.error(`Error fetching contributors for ${repo.name}:`, err);
            // Add repo with 0 contributions if we can't fetch
            repoContributions.push({
              name: repo.name,
              contributions: 0,
              full_name: repo.full_name
            });
          }
        }

        // Sort repos by total contributions and take top 5
        const topReposByContributions = repoContributions
          .sort((a, b) => b.contributions - a.contributions)
          .slice(0, 5);

        console.log('Top repos by contributions:', topReposByContributions);
        setTopContributors(topReposByContributions);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (loading) {
    return <LoadingScreen darkMode={darkMode} />;
  }

  return (
    <div className={cn("min-h-screen transition-colors", darkMode ? "bg-gray-900" : "bg-gray-50")}>
      <Header darkMode={darkMode} onToggleDarkMode={() => setDarkMode(!darkMode)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OverviewStats repos={repos} darkMode={darkMode} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <RepoList repos={repos} username={username} darkMode={darkMode} />

          <aside className="space-y-8">
            <LanguageChart languages={aggregatedLanguages} darkMode={darkMode} />
            <ContributionsChart topRepos={topContributors} darkMode={darkMode} />
            <RecentActivity events={events} username={username} darkMode={darkMode} />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;
