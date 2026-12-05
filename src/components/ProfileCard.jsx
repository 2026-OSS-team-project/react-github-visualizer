import { Building2, ExternalLink, Link as LinkIcon, MapPin, Users } from 'lucide-react';
import Card from './Card';
import ShareButton from './ShareButton';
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

function ProfileCard({ user, languages, darkMode }) {
  const websiteUrl = getWebsiteUrl(user.blog);

  return (
    <Card darkMode={darkMode}>
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <img
          src={user.avatar_url}
          alt={`${user.login} avatar`}
          className="h-32 w-32 shrink-0 rounded-full border border-gray-200 dark:border-gray-700"
        />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h2 className="text-3xl font-bold break-words text-gray-900 dark:text-white">{user.name || user.login}</h2>
          <a
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-gray-500 dark:text-gray-400 hover:underline"
          >
            @{user.login} <ExternalLink className="h-4 w-4 ml-1" />
          </a>

          {user.bio && (
            <p className="mt-3 whitespace-pre-line break-words text-gray-700 dark:text-gray-200">{user.bio}</p>
          )}

          <ul className="mt-4 flex flex-wrap justify-center sm:justify-start gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {user.followers.toLocaleString()} followers
              {/* Organizations cannot follow anyone */}
              {user.type !== 'Organization' && ` · ${user.following.toLocaleString()} following`}
            </li>
            {user.company && (
              <li className="flex items-center">
                <Building2 className="h-4 w-4 mr-1" /> {user.company}
              </li>
            )}
            {user.location && (
              <li className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" /> {user.location}
              </li>
            )}
            {websiteUrl && (
              <li className="flex items-center min-w-0">
                <LinkIcon className="h-4 w-4 mr-1 shrink-0" />
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-blue-500 hover:underline"
                >
                  {user.blog}
                </a>
              </li>
            )}
          </ul>

          <LanguageBadges languages={languages} />
        </div>

        <ShareButton username={user.login} darkMode={darkMode} />
      </div>
    </Card>
  );
}

export default ProfileCard;
