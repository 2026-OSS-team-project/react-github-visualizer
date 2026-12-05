import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { getContributions } from '../services/githubService';
import { getTopLanguages } from '../utils/badges';
import LanguageBadges from './LanguageBadges';

const format = (value) => {
  if (value === null || value === undefined) return '…';
  return value === false ? '-' : value.toLocaleString();
};

// The one-page business card. stats / languages: null while loading
function ShareCard({ user, languages, stats, url }) {
  // null while loading, false if there is none (organizations have no calendar)
  const [contributions, setContributions] = useState(null);

  useEffect(() => {
    let ignore = false;
    getContributions(user.login)
      .then((data) => {
        if (!ignore) setContributions(data.totalContributions);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.response?.status !== 404) console.error('Error fetching contributions:', err);
        setContributions(false);
      });
    return () => {
      ignore = true;
    };
  }, [user.login]);

  const numbers = [
    ['Stars earned', stats === false ? false : stats?.totalStars],
    user.type === 'Organization'
      ? ['Followers', user.followers]
      : ['Contributions · 1y', contributions],
    ['Public repos', user.public_repos],
  ];

  return (
    // Always dark, so the card looks the same wherever it is shown
    <div className="relative flex flex-col justify-between gap-4 aspect-[9/5] overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900 p-6 text-white shadow-lg">
      <div className="flex items-start gap-4">
        <img src={user.avatar_url} alt="" className="h-20 w-20 shrink-0 rounded-full ring-2 ring-white/40" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-2xl font-bold">{user.name || user.login}</p>
          <p className="truncate font-mono text-sm text-blue-200">@{user.login}</p>
          {user.bio && <p className="mt-1 line-clamp-2 break-words text-sm text-slate-300">{user.bio}</p>}
        </div>
        {/* White with a margin so phone cameras can read it */}
        <QRCodeSVG value={url} size={96} marginSize={2} title={`QR code for ${url}`} className="shrink-0 rounded-lg" />
      </div>

      <LanguageBadges languages={languages && getTopLanguages(languages).slice(0, 3)} className="flex flex-wrap gap-2" />

      <dl className="grid grid-cols-3 gap-3 border-t border-white/15 pt-3">
        {numbers.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-xs text-blue-200">{label}</dt>
            <dd className="text-xl font-bold">{format(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default ShareCard;
