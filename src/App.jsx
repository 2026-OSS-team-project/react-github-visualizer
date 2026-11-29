import { useState, useEffect } from 'react';
import { getUserRepos, getUserEvents, getRepoLanguages, getRepoContributors } from './services/githubService';
import { cn } from './utils/cn';
import { getUsernameFromUrl, pushUsernameToUrl, isValidUsername } from './utils/username';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import ErrorMessage from './components/ErrorMessage';
import OverviewStats from './components/OverviewStats';
import RepoList from './components/RepoList';
import LanguageChart from './components/LanguageChart';
import ContributionsChart from './components/ContributionsChart';
import RecentActivity from './components/RecentActivity';

function getErrorMessage(error, username) {
  const status = error.response?.status;
  if (status === 404) return `GitHub user "${username}" not found.`;
  if (status === 403 || status === 429) return 'GitHub API rate limit exceeded. Please try again later.';
  return 'Failed to load GitHub data. Please try again.';
}

function App() {
  const [username, setUsername] = useState(getUsernameFromUrl);
  const [repos, setRepos] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [aggregatedLanguages, setAggregatedLanguages] = useState({});
  const [topContributors, setTopContributors] = useState([]);

  // Keep username in sync when the user navigates with browser back/forward
  useEffect(() => {
    const handlePopState = () => setUsername(getUsernameFromUrl());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSearch = (name) => {
    if (name === username) return;
    pushUsernameToUrl(name);
    setUsername(name);
  };

  useEffect(() => {
    // Ignore results of a previous request if username changed before it finished
    let ignore = false;

    const fetchData = async () => {
      setLoading(true);
      setError('');
      setRepos([]);
      setEvents([]);
      setAggregatedLanguages({});
      setTopContributors([]);

      if (!isValidUsername(username)) {
        setError(`"${username}" is not a valid GitHub username.`);
        setLoading(false);
        return;
      }

      try {
        const [repoData, eventData] = await Promise.all([
          getUserRepos(username, ''),
          getUserEvents(username, '')
        ]);
        if (ignore) return;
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
        if (ignore) return;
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
        if (ignore) return;

        // Sort repos by total contributions and take top 5
        const topReposByContributions = repoContributions
          .sort((a, b) => b.contributions - a.contributions)
          .slice(0, 5);

        setTopContributors(topReposByContributions);
      } catch (err) {
        if (ignore) return;
        console.error('Error fetching data:', err);
        setError(getErrorMessage(err, username));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchData();
    return () => {
      ignore = true;
    };
  }, [username]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  let content;
  if (loading) {
    content = <LoadingScreen />;
  } else if (error) {
    content = <ErrorMessage message={error} darkMode={darkMode} />;
  } else {
    content = (
      <>
        <OverviewStats repos={repos} darkMode={darkMode} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 lg:order-1 order-2">
            <RepoList repos={repos} username={username} darkMode={darkMode}/>
          </div>
          

          <aside className="grid content-start grid-cols-2 lg:grid-cols-1 gap-4 order-1 lg:order-2">
            <LanguageChart languages={aggregatedLanguages} darkMode={darkMode} />
            <ContributionsChart topRepos={topContributors} darkMode={darkMode} />
            <div className="col-span-2 lg:col-span-1">
              <RecentActivity events={events} username={username} darkMode={darkMode} />
            </div>
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className={cn("min-h-screen transition-colors", darkMode ? "bg-gray-900" : "bg-gray-50")}>
      <Header
        username={username}
        onSearch={handleSearch}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
    </div>
  );
}

export default App;
