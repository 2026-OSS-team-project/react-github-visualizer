import { useState } from 'react';
import { Building2, ExternalLink, Link as LinkIcon, MapPin, QrCode } from 'lucide-react';
import { cn } from '../utils/cn';
import Card from './Card';
import ShareCardModal from './ShareCardModal';
import LanguageBadges from './LanguageBadges';

// The website field is free text: add the scheme if missing and allow web links only
function getWebsiteUrl(blog) {
  if (!blog) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(blog) ? blog : `https://${blog}`);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function Meta({ icon, children }) {
  return (
    <li className="flex items-center min-w-0">
      <span className="mr-1.5 shrink-0">{icon}</span>
      {children}
    </li>
  );
}

// The business card at the top of the page
function ProfileCard({ user, languages, stats, darkMode }) {
  const [sharing, setSharing] = useState(false);
  const websiteUrl = getWebsiteUrl(user.blog);
  // Organizations cannot follow anyone
  const counts = [
    ['followers', user.followers],
    ...(user.type === 'Organization' ? [] : [['following', user.following]]),
    ['public repos', user.public_repos],
  ];

  return (
    <Card darkMode={darkMode} className="p-0 overflow-hidden rounded-2xl">
      <div
        aria-hidden="true"
        className="h-28 sm:h-40 bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900"
      >
        {/* faint dot grid over the cover */}
        <div className="h-full w-full opacity-25 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
      </div>

      <div className="px-6 sm:px-10 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <img
            src={user.avatar_url}
            alt={`${user.login} avatar`}
            className={cn(
              'relative -mt-16 h-32 w-32 sm:-mt-20 sm:h-40 sm:w-40 rounded-full ring-4',
              darkMode ? 'ring-gray-800 bg-gray-800' : 'ring-white bg-white',
            )}
          />
          <div className="flex flex-wrap items-start gap-2 pt-4">
            <a
              href={user.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              GitHub <ExternalLink className="h-4 w-4 ml-2" />
            </a>
            <button
              type="button"
              onClick={() => setSharing(true)}
              className="flex items-center px-4 py-2 rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 transition-colors"
            >
              <QrCode className="h-4 w-4 mr-2" /> Share card
            </button>
          </div>
        </div>

        <h2 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight break-words text-gray-900 dark:text-white">
          {user.name || user.login}
        </h2>
        <p className="font-mono text-base text-gray-500 dark:text-gray-400 pt-3">@{user.login}</p>

        {user.bio && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed whitespace-pre-line break-words text-gray-700 dark:text-gray-200">
            {user.bio}
          </p>
        )}

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
          {user.company && <Meta icon={<Building2 className="h-4 w-4" />}>{user.company}</Meta>}
          {user.location && <Meta icon={<MapPin className="h-4 w-4" />}>{user.location}</Meta>}
          {websiteUrl && (
            <Meta icon={<LinkIcon className="h-4 w-4" />}>
              <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="break-all text-blue-500 hover:underline">
                {user.blog}
              </a>
            </Meta>
          )}
        </ul>

        <LanguageBadges languages={languages} />

        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-gray-200 dark:border-gray-700 pt-5">
          {counts.map(([label, value]) => (
            // dt comes first for screen readers, the number is shown on top
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</dt>
              <dd className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      </div>

      {sharing && (
        <ShareCardModal
          user={user}
          languages={languages}
          stats={stats}
          darkMode={darkMode}
          onClose={() => setSharing(false)}
        />
      )}
    </Card>
  );
}

export default ProfileCard;
