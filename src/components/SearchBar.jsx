import { useState } from 'react';
import { Search } from 'lucide-react';
import { cn } from '../utils/cn';
import { isValidUsername } from '../utils/username';

function SearchBar({ defaultValue, onSearch, darkMode, autoFocus, fullWidth }) {
  const [input, setInput] = useState(defaultValue);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (!name) return;
    if (!isValidUsername(name)) {
      setValidationError('Invalid GitHub username');
      return;
    }
    setValidationError('');
    onSearch(name);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center space-x-2">
      <input
        type="text"
        autoFocus={autoFocus}
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          if (validationError) setValidationError('');
        }}
        onKeyDown={(e) => {
          // Skip the Enter that only confirms an IME composition (e.g. Korean input)
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
          e.preventDefault(); // avoid a second, native form submission
          e.currentTarget.form.requestSubmit();
        }}
        placeholder="GitHub username"
        aria-label="GitHub username"
        className={cn(
          "px-3 py-2 rounded-lg border outline-none focus:ring-2 focus:ring-blue-500",
          fullWidth ? "flex-1 min-w-0 text-base" : "w-40 sm:w-56 text-sm",
          darkMode
            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500",
          validationError && "border-red-500"
        )}
      />
      <button
        type="submit"
        aria-label="Search"
        className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        <Search size={20} />
      </button>
      {validationError && (
        <p className="absolute top-full left-0 mt-1 text-xs text-red-500">{validationError}</p>
      )}
    </form>
  );
}

export default SearchBar;
