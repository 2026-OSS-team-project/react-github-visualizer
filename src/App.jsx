import { useState, useEffect } from 'react';
import { getUserRepos, getUserLanguages, getPinnedRepos, getRepoContributors } from './services/githubService';
import { cn } from './utils/cn';
import { getUsernameFromUrl, pushUsernameToUrl, isValidUsername } from './utils/username';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import ErrorMessage from './components/ErrorMessage';
import OverviewStats from './components/OverviewStats';
import RepoList from './components/RepoList';
import LanguageChart from './components/LanguageChart';
import ContributionsChart from './components/ContributionsChart';
import UsernameModal from './components/UsernameModal';
import ProfileSection from './components/ProfileSection';
import PinnedRepos from './components/PinnedRepos';
import ContributionCity from './components/ContributionCity';

function getErrorMessage(error, username) {
  const status = error.response?.status;
  if (status === 404) return `GitHub user "${username}" not found.`;
  if (status === 403 || status === 429) return 'GitHub API rate limit exceeded. Please try again later.';
  return 'Failed to load GitHub data. Please try again.';
}

function App() {
  const [username, setUsername] = useState(getUsernameFromUrl);
  const [repos, setRepos] = useState([]);
  const [pinnedRepos, setPinnedRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  // null while loading
  const [aggregatedLanguages, setAggregatedLanguages] = useState(null);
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

    // No user selected yet: the modal asks for one first
    if (!username) return;

    const fetchData = async () => {
      setLoading(true);
      setError('');
      setRepos([]);
      setPinnedRepos([]);
      setAggregatedLanguages(null);
      setTopContributors([]);

      if (!isValidUsername(username)) {
        setError(`"${username}" is not a valid GitHub username.`);
        setLoading(false);
        return;
      }

      // Not awaited: large accounts can take tens of seconds, so the chart fills in on its own
      getUserLanguages(username)
        .then((languages) => {
          if (!ignore) setAggregatedLanguages(languages);
        })
        .catch((err) => {
          if (ignore) return;
          console.error('Error fetching languages:', err);
          setAggregatedLanguages({});
        });

      getPinnedRepos(username)
        .then((pinned) => {
          if (!ignore) setPinnedRepos(pinned);
        })
        .catch((err) => {
          if (!ignore) console.error('Error fetching pinned repositories:', err);
        });

      try {
        const repoData = await getUserRepos(username);
        if (ignore) return;
        setRepos(repoData);

        // Get total contributions for each repo (sum of all contributors' contributions per repo)
        const repoContributions = [];
        for (const repo of repoData.slice(0, 10)) { // Limit to first 10 repos to avoid rate limits
          try {
            const contribData = await getRepoContributors(username, repo.name);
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

  // Pinned repositories have their own section, so leave them out of the list
  const pinnedNames = new Set(pinnedRepos.map((repo) => repo.fullName));
  const listedRepos = repos.filter((repo) => !pinnedNames.has(repo.full_name));

  let content;
  if (!username) {
    content = null;
  } else if (loading) {
    content = <LoadingScreen />;
  } else if (error) {
    content = <ErrorMessage message={error} darkMode={darkMode} />;
  } else {
    content = (
      <>
        {pinnedRepos.length > 0 && <PinnedRepos repos={pinnedRepos} darkMode={darkMode} />}

        <ContributionCity key={username} username={username} darkMode={darkMode} />

        <OverviewStats repos={repos} darkMode={darkMode} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 lg:order-1 order-2">
            <RepoList repos={listedRepos} username={username} darkMode={darkMode}/>
          </div>
          

          <aside className="grid content-start grid-cols-2 lg:grid-cols-1 gap-4 order-1 lg:order-2">
            <LanguageChart languages={aggregatedLanguages} darkMode={darkMode} />
            <ContributionsChart topRepos={topContributors} darkMode={darkMode} />
          </aside>
        </div>
      </>
    );
  }

  return (
    <div className={cn("min-h-screen transition-colors", darkMode ? "bg-gray-900" : "bg-gray-50")}>
      {/* inert keeps keyboard focus inside the modal while it is open */}
      <div inert={!username}>
        <Header
          username={username}
          onSearch={handleSearch}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isValidUsername(username) && !error && (
            <ProfileSection key={username} username={username} darkMode={darkMode} />
          )}
          {content}
        </main>
      </div>

      {!username && <UsernameModal onSubmit={handleSearch} darkMode={darkMode} />}
    </div>
  );
}

export default App;
