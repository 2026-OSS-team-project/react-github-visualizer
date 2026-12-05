import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';
import { getShareUrl } from '../utils/theme';
import ShareButton from './ShareButton';
import ShareCard from './ShareCard';

function ShareCardModal({ user, languages, stats, darkMode, onClose }) {
  const dialogRef = useRef(null);
  const url = getShareUrl(user.login, darkMode);

  // showModal gives ESC to close, a focus trap and focus restore for free
  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const close = () => dialogRef.current.close();

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // A click that lands on the dialog element itself is a click on the backdrop
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      aria-labelledby="share-card-title"
      className={cn(
        'w-[calc(100%-2rem)] max-w-xl p-0 rounded-2xl shadow-xl backdrop:bg-black/60',
        darkMode ? 'bg-gray-800' : 'bg-white',
      )}
    >
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 id="share-card-title" className="text-lg font-semibold text-gray-900 dark:text-white">
            Share card
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="p-1 rounded text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <ShareCard user={user} languages={languages} stats={stats} url={url} />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">Scan the QR code to open the full page.</p>
          <ShareButton username={user.login} darkMode={darkMode} />
        </div>
      </div>
    </dialog>
  );
}

export default ShareCardModal;
