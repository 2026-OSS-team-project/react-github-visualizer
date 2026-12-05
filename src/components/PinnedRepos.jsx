import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, GitFork, Pin, Star } from 'lucide-react';
import { cn } from '../utils/cn';
import Card from './Card';
import ReadmeModal from './ReadmeModal';

const ARROW_CLASS =
  'p-1 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent';

// ReadmeModal takes the REST repository shape
function toReadmeRepo(repo) {
  return {
    id: repo.fullName,
    name: repo.name,
    owner: { login: repo.fullName.split('/')[0] },
    html_url: repo.url,
  };
}

function PinnedRepos({ repos, darkMode }) {
  const scrollerRef = useRef(null);
  const [readmeRepo, setReadmeRepo] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  // Which arrows make sense depends on both the scroll position and the width
  const updateEdges = () => {
    const { scrollLeft, scrollWidth, clientWidth } = scrollerRef.current;
    setEdges({ start: scrollLeft <= 1, end: scrollLeft + clientWidth >= scrollWidth - 1 });
  };

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(scrollerRef.current);
    return () => observer.disconnect();
  }, [repos]);

  const slide = (direction) => {
    const scroller = scrollerRef.current;
    scroller.scrollBy({ left: direction * scroller.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section aria-label="Featured projects" className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center text-2xl font-bold text-gray-900 dark:text-white">
          <Pin className="h-6 w-6 mr-2" /> Featured Projects
        </h2>
        {!(edges.start && edges.end) && (
          <div className="flex gap-2">
            <button type="button" onClick={() => slide(-1)} disabled={edges.start} aria-label="Previous" className={ARROW_CLASS}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => slide(1)} disabled={edges.end} aria-label="Next" className={ARROW_CLASS}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      <ul ref={scrollerRef} onScroll={updateEdges} className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3">
        {repos.map((repo) => (
          <li key={repo.fullName} className="w-72 shrink-0 snap-start">
            <Card darkMode={darkMode} className="flex flex-col h-full p-5">
              <h3 className="truncate text-lg font-semibold text-gray-900 dark:text-white">
                <a href={repo.url} target="_blank" rel="noopener noreferrer" title={repo.fullName} className="hover:underline">
                  {repo.name}
                </a>
              </h3>
              <p className="mt-2 mb-4 flex-1 line-clamp-3 break-words text-sm text-gray-600 dark:text-gray-300">
                {repo.description || 'No description'}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                {repo.language && (
                  <span className="flex items-center">
                    <span
                      className={cn('h-3 w-3 mr-1 shrink-0 rounded-full', !repo.language.color && 'bg-gray-400')}
                      style={{ backgroundColor: repo.language.color }}
                    />
                    {repo.language.name}
                  </span>
                )}
                <span className="flex items-center">
                  <Star className="h-4 w-4 mr-1" /> {repo.stars.toLocaleString()}
                </span>
                <span className="flex items-center">
                  <GitFork className="h-4 w-4 mr-1" /> {repo.forks.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => setReadmeRepo(toReadmeRepo(repo))}
                  aria-label={`Show README of ${repo.name}`}
                  title="README"
                  className="ml-auto p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {readmeRepo && (
        <ReadmeModal repo={readmeRepo} darkMode={darkMode} onClose={() => setReadmeRepo(null)} />
      )}
    </section>
  );
}

export default PinnedRepos;
