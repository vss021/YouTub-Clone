import { AiOutlineDelete } from 'react-icons/ai';
import { CiMenuKebab } from 'react-icons/ci';
import { FaShare } from 'react-icons/fa';
import { MdOutlineWatchLater } from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { cn } from '../../lib/cn.js';
import { copyToClipboard } from '../../lib/copyToClipboard.js';
import { formatCountLabel, formatTimeAgo } from '../../lib/format.js';
import { channelPath, watchPath, youtubeUrl } from '../../lib/urls.js';
import { selectIsInList, toggleWatchLater } from '../../store/librarySlice.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Menu } from '../ui/Menu.jsx';
import { VideoThumbnail } from './VideoThumbnail.jsx';

function ChannelLink({ video, withAvatar }) {
  const content = (
    <>
      {withAvatar && (
        <Avatar src={video.channelAvatar} name={video.channelTitle} className="size-6 text-xs" />
      )}
      <span className="truncate">{video.channelTitle}</span>
    </>
  );
  const className = 'flex min-w-0 items-center gap-2 text-sm text-muted';
  return video.channelId ? (
    <Link to={channelPath(video.channelId)} className={cn(className, 'hover:text-foreground')}>
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
}

/**
 * layout: "grid" (home), "row" (search and lists), "compact" (beside the player).
 * remove: optional { label, onSelect } for lists the user owns.
 */
export function VideoCard({ video, layout = 'grid', remove }) {
  const dispatch = useDispatch();
  const inWatchLater = useSelector(selectIsInList('watchLater', video.id));

  const menuItems = [
    remove && { ...remove, icon: <AiOutlineDelete size={18} aria-hidden="true" /> },
    // On the watch later page this would repeat the remove action.
    remove?.list !== 'watchLater' && {
      label: inWatchLater ? 'Remove from watch later' : 'Add to watch later',
      icon: <MdOutlineWatchLater size={18} aria-hidden="true" />,
      onSelect: () => dispatch(toggleWatchLater(video)),
    },
    {
      label: 'Copy link',
      icon: <FaShare size={16} aria-hidden="true" />,
      onSelect: () => copyToClipboard(youtubeUrl(video.id)),
    },
  ].filter(Boolean);

  const isGrid = layout === 'grid';
  const facts = [formatCountLabel(video.viewCount, 'view'), formatTimeAgo(video.publishedAt)];

  return (
    <article
      className={cn(
        'flex min-w-0 gap-3',
        isGrid && 'flex-col',
        layout === 'row' && 'flex-col sm:flex-row sm:gap-4',
      )}
    >
      <VideoThumbnail
        video={video}
        className={cn(
          layout === 'row' && 'w-full shrink-0 sm:w-64 lg:w-80',
          layout === 'compact' && 'w-40 shrink-0 self-start',
        )}
      />
      <div className="flex min-w-0 flex-1 gap-3">
        {isGrid && <Avatar src={video.channelAvatar} name={video.channelTitle} />}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3
            className={cn(
              'line-clamp-2 font-semibold break-words',
              layout === 'compact' ? 'text-sm' : 'text-base',
            )}
          >
            <Link to={watchPath(video.id)}>{video.title}</Link>
          </h3>
          <ChannelLink video={video} withAvatar={layout === 'row'} />
          <p className="text-xs text-muted">{facts.filter(Boolean).join(' • ')}</p>
          {layout === 'row' && video.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted">{video.description}</p>
          )}
        </div>
        <Menu
          label={`Options for ${video.title}`}
          icon={<CiMenuKebab size={18} aria-hidden="true" />}
          items={menuItems}
          className="-mt-2 -mr-2"
        />
      </div>
    </article>
  );
}
