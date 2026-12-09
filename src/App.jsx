import { useState, useEffect } from 'react';
import { getUserRepos, getUserLanguages, getPinnedRepos, getProfileSummary } from './services/githubService';
import { cn } from './utils/cn';
import { getUsernameFromUrl, pushUsernameToUrl, isValidUsername } from './utils/username';
import { getInitialDarkMode, saveTheme } from './utils/theme';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import ErrorMessage from './components/ErrorMessage';
import OverviewStats from './components/OverviewStats';
import RepoList from './components/RepoList';
import LanguageChart from './components/LanguageChart';
import UsernameModal from './components/UsernameModal';
import ProfileSection from './components/ProfileSection';
import PinnedRepos from './components/PinnedRepos';
import ContributionCity from './components/ContributionCity';

function getErrorMessage(error, username) {
  const status = error.response?.status;
  if (status === 404) return `GitHub user "${username}" not found.`;
  if (status === 403 || status === 429) return 'GitHub API rate limit exceeded. Please try again later.';
  return 'Could not load this developer card. Please try again.';
}

function App() {
  const [username, setUsername] = useState(getUsernameFromUrl);
  const [repos, setRepos] = useState([]);
  const [pinnedRepos, setPinnedRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  // null while loading
  const [languageStats, setLanguageStats] = useState(null);
  // null while loading, false if it could not be loaded
  const [stats, setStats] = useState(null);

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

  const toggleDarkMode = () => {
    saveTheme(!darkMode);
    setDarkMode(!darkMode);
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
      setLanguageStats(null);
      setStats(null);

      if (!isValidUsername(username)) {
        setError(`"${username}" is not a valid GitHub username.`);
        setLoading(false);
        return;
      }

      // Not awaited: large accounts can take tens of seconds, so the chart fills in on its own
      getUserLanguages(username)
        .then((languages) => {
          if (!ignore) setLanguageStats(languages);
        })
        .catch((err) => {
          if (ignore) return;
          console.error('Error fetching languages:', err);
          setLanguageStats([]);
        })
        // Asked afterwards on purpose: the proxy then reuses the repository list it just collected
        .finally(() => {
          if (ignore) return;
          getProfileSummary(username)
            .then((profile) => {
              if (!ignore) setStats(profile.stats);
            })
            .catch((err) => {
              if (ignore) return;
              console.error('Error fetching totals:', err);
              setStats(false);
            });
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

  // The chart compares code size: { JavaScript: 12345, ... }
  const languageBytes = languageStats && Object.fromEntries(languageStats.map((l) => [l.name, l.bytes]));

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

        

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 md:order-1 order-2">
            <RepoList
              key={username}
              repos={repos}
              pinnedRepos={pinnedRepos}
              username={username}
              darkMode={darkMode}
            />
          </div>

          <aside className="grid content-start gap-4 order-1 md:order-2">
            <OverviewStats stats={stats} darkMode={darkMode} />
            <LanguageChart languages={languageBytes} darkMode={darkMode} />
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
          onToggleDarkMode={toggleDarkMode}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isValidUsername(username) && !error && (
            <ProfileSection
              key={username}
              username={username}
              languages={languageStats}
              stats={stats}
              darkMode={darkMode}
            />
          )}
          {content}
        </main>
      </div>

      {!username && <UsernameModal onSubmit={handleSearch} darkMode={darkMode} />}
    </div>
  );
}

export default App;
