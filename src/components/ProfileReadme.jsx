import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import ReadmeContent from './ReadmeContent';
import SectionHeading from './SectionHeading';
import { cn } from '../utils/cn';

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
    <div>
      <SectionHeading eyebrow="About" title="In their own words" />
      <Card darkMode={darkMode} className="rounded-2xl sm:px-10">
        <div className={cn('relative', !expanded && 'max-h-96 overflow-hidden')}>
          {/* flow-root keeps child margins inside the measured height */}
          <div ref={contentRef} className="flow-root">
            <ReadmeContent readme={readme} />
          </div>
          {/* Fade the cut-off edge so it reads as "there is more" */}
          {!expanded && overflows && (
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t to-transparent',
                darkMode ? 'from-gray-800' : 'from-white',
              )}
            />
          )}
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
    </div>
  );
}

export default ProfileReadme;
