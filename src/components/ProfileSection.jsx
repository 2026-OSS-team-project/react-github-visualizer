import { useEffect, useState } from 'react';
import { getRepoReadme, getUser } from '../services/githubService';
import ProfileCard from './ProfileCard';
import ProfileReadme from './ProfileReadme';

// Loads on its own so the business card shows up before the slower repository data.
// Mount with key={username} to reset the state for another user.
function ProfileSection({ username, languages, stats, darkMode }) {
  const [user, setUser] = useState(null);
  const [readme, setReadme] = useState(null);

  useEffect(() => {
    let ignore = false;

    getUser(username)
      .then((data) => {
        if (!ignore) setUser(data);
      })
      // The page already reports a missing user or a rate limit
      .catch((err) => console.error('Error fetching profile:', err));

    // The profile README lives in the repository named after the user
    getRepoReadme(username, username)
      .then((data) => {
        if (!ignore && data.encoding === 'base64') setReadme(data);
      })
      .catch((err) => {
        if (err.response?.status !== 404) console.error('Error fetching profile README:', err);
      });

    return () => {
      ignore = true;
    };
  }, [username]);

  // Name the browser tab after the person on the card
  useEffect(() => {
    if (!user) return;
    const defaultTitle = document.title;
    document.title = `${user.name || user.login} (@${user.login}) · GitHub Visualizer`;
    return () => {
      document.title = defaultTitle;
    };
  }, [user]);

  if (!user) return null;

  return (
    <section aria-label="Profile" className="mb-12 space-y-12">
      <ProfileCard user={user} languages={languages} stats={stats} darkMode={darkMode} />
      {readme && <ProfileReadme readme={readme} darkMode={darkMode} />}
    </section>
  );
}

export default ProfileSection;
