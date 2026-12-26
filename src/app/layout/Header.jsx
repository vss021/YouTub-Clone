import { FaYoutube } from 'react-icons/fa';
import { MdOutlineDarkMode, MdOutlineLightMode } from 'react-icons/md';
import { RxHamburgerMenu } from 'react-icons/rx';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router';
import { IconButton } from '../../components/ui/Button.jsx';
import { SearchBar } from '../../features/search/components/SearchBar.jsx';
import { toggleTheme } from '../../store/uiSlice.js';

export function Header({ onMenuClick }) {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const { pathname, search } = useLocation();
  const query =
    pathname === '/results' ? (new URLSearchParams(search).get('search_query') ?? '') : '';

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-1 bg-background px-2 sm:gap-4 sm:px-4">
      <IconButton label="Menu" onClick={onMenuClick}>
        <RxHamburgerMenu size={21} aria-hidden="true" />
      </IconButton>
      <Link to="/" aria-label="YouTube clone home" className="flex shrink-0 items-center gap-1 p-1">
        <FaYoutube size={30} aria-hidden="true" className="text-red-600" />
        <span className="hidden text-xl font-bold tracking-tighter md:inline">YouTube</span>
      </Link>
      {/* The key resets the box when the query in the URL changes, e.g. with the back button. */}
      <SearchBar key={query} initialQuery={query} />
      <IconButton
        label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
        onClick={() => dispatch(toggleTheme())}
      >
        {theme === 'dark' ? (
          <MdOutlineLightMode size={22} aria-hidden="true" />
        ) : (
          <MdOutlineDarkMode size={22} aria-hidden="true" />
        )}
      </IconButton>
    </header>
  );
}
