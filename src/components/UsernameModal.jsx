import Card from './Card';
import SearchBar from './SearchBar';

function UsernameModal({ onSubmit, darkMode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="username-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card darkMode={darkMode} className="w-full max-w-lg p-10">
        <h2 id="username-modal-title" className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          GitHub 사용자 검색
        </h2>
        <p className="text-base text-gray-600 dark:text-gray-400 mb-6">
          조회할 GitHub 사용자명을 입력해 주세요.
        </p>
        <div className="pb-4">
          <SearchBar defaultValue="" onSearch={onSubmit} darkMode={darkMode} autoFocus fullWidth />
        </div>
      </Card>
    </div>
  );
}

export default UsernameModal;
