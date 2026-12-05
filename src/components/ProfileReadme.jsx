import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import ReadmeContent from './ReadmeContent';

const COLLAPSED_HEIGHT = 384; // px, matches max-h-96

function ProfileReadme({ readme, darkMode }) {
  const contentRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // Images load late and change the height, so keep watching it
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setOverflows(entry.target.offsetHeight > COLLAPSED_HEIGHT);
    });
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Card darkMode={darkMode}>
      <div className={expanded ? undefined : 'max-h-96 overflow-hidden'}>
        {/* flow-root keeps child margins inside the measured height */}
        <div ref={contentRef} className="flow-root">
          <ReadmeContent readme={readme} />
        </div>
      </div>
      {overflows && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="mt-4 w-full border-t border-gray-200 dark:border-gray-700 pt-3 text-sm text-blue-500 hover:underline"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </Card>
  );
}

export default ProfileReadme;
