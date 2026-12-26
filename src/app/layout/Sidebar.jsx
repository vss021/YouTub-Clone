import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { cn } from '../../lib/cn.js';
import { channelPath } from '../../lib/urls.js';
import {
  AUTHOR_LINKS,
  EXPLORE_LINKS,
  MAIN_LINKS,
  POPULAR_CHANNELS,
  YOUTUBE_LINKS,
} from './navItems.js';

const ROW =
  'flex min-h-11 items-center gap-5 rounded-md px-4 text-sm font-semibold -outline-offset-2 transition-colors duration-150 hover:bg-raised lg:min-h-10';

/** Explore and channel links differ only in their query string, which NavLink ignores. */
function useIsCurrent() {
  const { pathname, search } = useLocation();
  return (to) => (to.includes('?') ? `${pathname}${search}` === to : pathname === to);
}

function Section({ title, children }) {
  return (
    <div className="border-b border-border py-2">
      {title && <h2 className="px-4 py-2 font-bold">{title}</h2>}
      <ul>{children}</ul>
    </div>
  );
}

function NavRow({ to, icon, label, onNavigate }) {
  const current = useIsCurrent()(to);
  return (
    <li>
      <Link
        to={to}
        onClick={onNavigate}
        aria-current={current ? 'page' : undefined}
        className={cn(ROW, current && 'bg-raised')}
      >
        {icon}
        <span className="truncate">{label}</span>
      </Link>
    </li>
  );
}

function ChannelSection({ title, channels, onNavigate }) {
  return (
    <Section title={title}>
      {channels.map((channel) => (
        <NavRow
          key={channel.id}
          to={channelPath(channel.id)}
          label={channel.title}
          onNavigate={onNavigate}
          icon={
            <Avatar src={channel.avatar} name={channel.title} className="size-6 border border-border text-xs" />
          }
        />
      ))}
    </Section>
  );
}

const iconRow = ({ label, to, Icon }) => ({
  to,
  label,
  icon: <Icon size={20} aria-hidden="true" className="shrink-0" />,
});

export function Sidebar({ onNavigate }) {
  const subscriptions = useSelector((state) => state.library.subscriptions);
  return (
    <nav aria-label="Main" className="w-60 px-2 pb-6">
      <Section>
        {MAIN_LINKS.map((item) => (
          <NavRow key={item.to} {...iconRow(item)} onNavigate={onNavigate} />
        ))}
      </Section>
      {subscriptions.length > 0 && (
        <ChannelSection title="Subscriptions" channels={subscriptions} onNavigate={onNavigate} />
      )}
      <Section title="Explore">
        {EXPLORE_LINKS.map((item) => (
          <NavRow key={item.to} {...iconRow(item)} onNavigate={onNavigate} />
        ))}
      </Section>
      <ChannelSection title="Popular" channels={POPULAR_CHANNELS} onNavigate={onNavigate} />
      <Section title="More from YouTube">
        {YOUTUBE_LINKS.map(({ label, href, Icon }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer" className={ROW}>
              <Icon size={20} aria-hidden="true" className="shrink-0 text-red-600" />
              {label}
            </a>
          </li>
        ))}
      </Section>
      <h2 className="px-4 pt-4 font-bold">About us</h2>
      <ul className="flex gap-1 px-2 py-2">
        {AUTHOR_LINKS.map(({ label, href, Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="flex size-11 items-center justify-center rounded-full hover:bg-raised"
            >
              <Icon size={20} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <p className="px-4 text-xs text-muted">© Vijay Singh Saud</p>
    </nav>
  );
}

export function MiniSidebar() {
  const isCurrent = useIsCurrent();
  return (
    <nav aria-label="Main" className="w-24 px-1 py-2">
      <ul className="flex flex-col gap-1">
        {MAIN_LINKS.map(({ label, to, Icon }) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={isCurrent(to) ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 rounded-md py-3 text-center text-xs font-semibold hover:bg-raised',
                isCurrent(to) && 'bg-raised',
              )}
            >
              <Icon size={24} aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
