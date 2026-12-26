import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Dialog } from '../../components/ui/Dialog.jsx';
import { cn } from '../../lib/cn.js';
import { toggleSidebar } from '../../store/uiSlice.js';
import { Header } from './Header.jsx';
import { MiniSidebar, Sidebar } from './Sidebar.jsx';

const DESKTOP = '(min-width: 1024px)';

export function AppShell() {
  const dispatch = useDispatch();
  const { theme, sidebarOpen } = useSelector((state) => state.ui);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // The player gets the full width, so there the menu opens as a drawer at every size.
  const isWatchPage = useLocation().pathname === '/watch';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const onMenuClick = () => {
    if (isWatchPage || !window.matchMedia(DESKTOP).matches) setDrawerOpen(true);
    else dispatch(toggleSidebar());
  };

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-raised px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Header onMenuClick={onMenuClick} />
      {!isWatchPage && (
        <div className="fixed top-14 bottom-0 left-0 hidden overflow-y-auto [scrollbar-width:thin] lg:block">
          {sidebarOpen ? <Sidebar /> : <MiniSidebar />}
        </div>
      )}
      <main
        id="main"
        tabIndex={-1}
        className={cn(
          'px-4 pt-20 pb-12 outline-none sm:px-6 lg:px-8',
          !isWatchPage && (sidebarOpen ? 'lg:ml-60' : 'lg:ml-24'),
        )}
      >
        <Outlet />
      </main>
      {drawerOpen && (
        <Dialog
          label="Menu"
          onClose={() => setDrawerOpen(false)}
          className="m-0 h-dvh max-h-none w-64 max-w-[85vw] overflow-y-auto pt-4"
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </Dialog>
      )}
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: { background: 'var(--raised)', color: 'var(--foreground)' },
        }}
      />
      <ScrollRestoration />
    </div>
  );
}
