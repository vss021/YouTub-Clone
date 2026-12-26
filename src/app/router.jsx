import { createBrowserRouter } from 'react-router';
import { NotFound } from '../components/NotFound.jsx';
import { AppShell } from './layout/AppShell.jsx';
import { RouteError } from './RouteError.jsx';

const page = (load) => async () => ({ Component: (await load()).default });

export const routes = [
  {
    path: '/',
    Component: AppShell,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        // Catches page errors inside the shell, so navigation keeps working.
        ErrorBoundary: RouteError,
        children: [
          { index: true, lazy: page(() => import('../features/videos/pages/HomePage.jsx')) },
          { path: 'explore', lazy: page(() => import('../features/videos/pages/ExplorePage.jsx')) },
          { path: 'results', lazy: page(() => import('../features/search/pages/ResultsPage.jsx')) },
          { path: 'watch', lazy: page(() => import('../features/watch/pages/WatchPage.jsx')) },
          { path: 'profile', lazy: page(() => import('../features/channel/pages/ChannelPage.jsx')) },
          { path: 'likedvideos', lazy: page(() => import('../features/library/pages/LikedPage.jsx')) },
          { path: 'watchlater', lazy: page(() => import('../features/library/pages/WatchLaterPage.jsx')) },
          { path: 'history', lazy: page(() => import('../features/library/pages/HistoryPage.jsx')) },
          { path: '*', Component: NotFound },
        ],
      },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
