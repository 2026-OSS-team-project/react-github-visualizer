import { useEffect, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { getShareUrl } from '../utils/theme';

function ShareButton({ username, darkMode }) {
  const [status, setStatus] = useState('idle'); // idle | copied | failed
  const url = getShareUrl(username, darkMode);

  useEffect(() => {
    if (status !== 'copied') return;
    const timer = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div className="flex flex-col items-center sm:items-end gap-2">
      <button
        type="button"
        onClick={copy}
        className="flex items-center px-4 py-2 rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 transition-colors"
      >
        {status === 'copied' ? <Check className="h-4 w-4 mr-2" /> : <Share2 className="h-4 w-4 mr-2" />}
        <span aria-live="polite">{status === 'copied' ? 'Link copied' : 'Copy card link'}</span>
      </button>
      {/* Without clipboard access the link can still be copied by hand */}
      {status === 'failed' && (
        <input
          readOnly
          value={url}
          aria-label="Share link"
          onFocus={(e) => e.target.select()}
          className="w-64 px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-transparent text-xs text-gray-700 dark:text-gray-200"
        />
      )}
    </div>
  );
}

export default ShareButton;
