import { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { getRepoReadme } from '../services/githubService';
import { cn } from '../utils/cn';
import ReadmeContent from './ReadmeContent';

function getReadmeError(error) {
  const status = error.response?.status;
  if (status === 404) return 'This repository has no README.';
  if (status === 403 || status === 429) return 'GitHub API rate limit exceeded. Please try again later.';
  return 'Failed to load the README. Please try again.';
}

function ReadmeModal({ repo, darkMode, onClose }) {
  const dialogRef = useRef(null);
  const [readme, setReadme] = useState(null);
  const [error, setError] = useState('');

  // showModal gives ESC to close, a focus trap and focus restore for free
  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getRepoReadme(repo.owner.login, repo.name)
      .then((data) => {
        if (ignore) return;
        // Files over 1 MB come without content
        if (data.encoding === 'base64') setReadme(data);
        else setError('This README is too large to show here.');
      })
      .catch((err) => {
        if (ignore) return;
        console.error(`Error fetching README for ${repo.name}:`, err);
        setError(getReadmeError(err));
      });
    return () => {
      ignore = true;
    };
  }, [repo]);

  const close = () => dialogRef.current.close();

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // A click that lands on the dialog element itself is a click on the backdrop
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      aria-labelledby="readme-modal-title"
      className={cn(
        'w-[calc(100%-2rem)] max-w-4xl h-[85vh] p-0 rounded-lg shadow-xl backdrop:bg-black/50',
        darkMode ? 'bg-gray-800' : 'bg-white'
      )}
    >
      <div className="flex flex-col h-full">
        <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 id="readme-modal-title" className="truncate text-lg font-semibold text-gray-900 dark:text-white">
            {repo.name} / README
          </h2>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={readme?.html_url ?? repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-sm text-blue-500 hover:underline"
            >
              GitHub <ExternalLink className="h-4 w-4 ml-1" />
            </a>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="p-1 rounded text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <X size={20} />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {readme ? (
            <ReadmeContent readme={readme} />
          ) : (
            <p className="py-8 text-center text-gray-500 dark:text-gray-400">{error || 'Loading README...'}</p>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default ReadmeModal;
