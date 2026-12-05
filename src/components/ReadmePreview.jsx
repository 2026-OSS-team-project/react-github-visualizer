import { useEffect, useRef, useState } from 'react';
import { getRepoReadme } from '../services/githubService';
import { decodeBase64Utf8, extractPreview } from '../utils/readme';

function ReadmePreview({ repo }) {
  const ref = useRef(null);
  // null while not loaded yet, '' when there is nothing to show
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let ignore = false;

    // One request per repository, so only ask for cards that are (nearly) on screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        getRepoReadme(repo.owner.login, repo.name)
          .then((readme) => {
            if (ignore) return;
            setPreview(readme.encoding === 'base64' ? extractPreview(decodeBase64Utf8(readme.content)) : '');
          })
          .catch((err) => {
            if (ignore) return;
            if (err.response?.status !== 404) console.error(`Error fetching README for ${repo.name}:`, err);
            setPreview('');
          });
      },
      { rootMargin: '200px' },
    );
    observer.observe(ref.current);

    return () => {
      ignore = true;
      observer.disconnect();
    };
  }, [repo]);

  if (preview === '') return null;

  return (
    <div ref={ref} className="mb-4 pl-3 border-l-2 border-gray-200 dark:border-gray-600">
      <p className="line-clamp-3 break-words text-sm text-gray-500 dark:text-gray-400">
        {preview ?? 'Loading README...'}
      </p>
    </div>
  );
}

export default ReadmePreview;
