import { useState } from 'react';
import { getBadgeUrl, getTopLanguages } from '../utils/badges';

function Badge({ language }) {
  const [failed, setFailed] = useState(false);
  const title = `Used in ${language.repositories} ${language.repositories === 1 ? 'repository' : 'repositories'}`;

  // shields.io is an outside service: keep the name readable if it is unreachable
  if (failed) {
    return (
      <span title={title} className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-xs font-semibold uppercase text-gray-700 dark:text-gray-200">
        {language.name}
      </span>
    );
  }

  return <img src={getBadgeUrl(language)} alt={language.name} title={title} onError={() => setFailed(true)} className="h-7" />;
}

// languages: null while loading
function LanguageBadges({ languages }) {
  if (!languages?.length) return null;

  return (
    <ul aria-label="Frequently used languages" className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
      {getTopLanguages(languages).map((language) => (
        <li key={language.name}>
          <Badge language={language} />
        </li>
      ))}
    </ul>
  );
}

export default LanguageBadges;
