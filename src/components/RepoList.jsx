import { Star, GitFork, Code } from 'lucide-react';
import Card from './Card';

function RepoCard({ repo, username, darkMode }) {
  return (
    <Card darkMode={darkMode}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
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
      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
        <Code className="h-4 w-4 mr-1" />
        Language: {repo.language || 'Unknown'}
      </div>
    </Card>
  );
}

function RepoList({ repos, username, darkMode }) {
  return (
    <section className="lg:col-span-2">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Your Repositories ({repos.length})</h2>
      <div className="grid grid-cols-1 gap-6">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} username={username} darkMode={darkMode} />
        ))}
      </div>
    </section>
  );
}

export default RepoList;
