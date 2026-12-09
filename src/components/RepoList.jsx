import { useState } from 'react';
import { Star, GitFork, Code, BookOpen } from 'lucide-react';
import Card from './Card';
import ReadmeModal from './ReadmeModal';
import ReadmePreview from './ReadmePreview';
import { getUserRepos, REPOS_PER_PAGE } from '../services/githubService';

function RepoCard({ repo, username, darkMode, onShowReadme }) {
  return (
    <Card darkMode={darkMode}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white break-words min-w-0">
          <a
            href={`https://github.com/${username}/${repo.name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            {repo.name}
          </a>
        </h3>
        <div className="flex space-x-2">
          <span className="flex items-center text-sm text-yellow-600 dark:text-yellow-400">
            <Star className="h-4 w-4 mr-1" /> {repo.stargazers_count}
          </span>
          <span className="flex items-center text-sm text-green-600 dark:text-green-400">
            <GitFork className="h-4 w-4 mr-1" /> {repo.forks_count}
          </span>
        </div>
      </div>
      <p className="text-gray-600 dark:text-gray-300 mb-4">{repo.description || 'No description'}</p>
      <ReadmePreview repo={repo} />
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
          <Code className="h-4 w-4 mr-1" />
          Language: {repo.language || 'Not detected'}
        </div>
        <button
          type="button"
          onClick={() => onShowReadme(repo)}
          aria-label={`Show README of ${repo.name}`}
          className="flex items-center px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <BookOpen className="h-4 w-4 mr-1" /> README
        </button>
      </div>
    </Card>
  );
}

// repos is the first page; later pages are loaded here. Mount with key={username}.
function RepoList({ repos, pinnedRepos, username, darkMode }) {
  const [readmeRepo, setReadmeRepo] = useState(null);
  const [moreRepos, setMoreRepos] = useState([]);
  const [nextPage, setNextPage] = useState(repos.length === REPOS_PER_PAGE ? 2 : null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const loadMore = async () => {
    setLoadingMore(true);
    setLoadFailed(false);
    try {
      const page = await getUserRepos(username, nextPage);
      setMoreRepos((previous) => [...previous, ...page]);
      setNextPage(page.length === REPOS_PER_PAGE ? nextPage + 1 : null);
    } catch (err) {
      console.error('Error fetching more repositories:', err);
      setLoadFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  // Pinned repositories have their own section. Pages can overlap if a repository
  // is updated between two requests, so keep each id only once.
  const pinnedNames = new Set(pinnedRepos.map((repo) => repo.fullName));
  const listed = [...new Map([...repos, ...moreRepos].map((repo) => [repo.id, repo])).values()]
    .filter((repo) => !pinnedNames.has(repo.full_name));

  return (
    <section className="lg:col-span-2">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Repositories ({listed.length}{nextPage ? '+' : ''})</h2>
      <div className="grid grid-cols-1 gap-6">
        {(showAll ? listed : listed.slice(0, 5)).map((repo) => (
          <RepoCard
            key={repo.id}
            repo={repo}
            username={username}
            darkMode={darkMode}
            onShowReadme={setReadmeRepo}
          />
        ))}
      </div>

        {listed.length > 5 && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {showAll ? 'Show less' : 'Show more repositories'}
            </button>
          </div>
        )}

      {nextPage && (
        <div className="mt-6 text-center">
          {loadFailed && <p className="mb-2 text-sm text-red-500">Failed to load more repositories.</p>}
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
          >
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
      {readmeRepo && (
        <ReadmeModal repo={readmeRepo} darkMode={darkMode} onClose={() => setReadmeRepo(null)} />
      )}
    </section>
  );
}

export default RepoList;
