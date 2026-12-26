import { Link } from 'react-router';
import { SubscribeButton } from '../../../components/SubscribeButton.jsx';
import { Avatar } from '../../../components/ui/Avatar.jsx';
import { formatCountLabel } from '../../../lib/format.js';
import { channelPath } from '../../../lib/urls.js';
import { useVideoChannel } from '../hooks/useWatch.js';
import { Description } from './Description.jsx';
import { VideoActions } from './VideoActions.jsx';

export function VideoDetails({ video }) {
  // Adds the subscriber count. The page is complete without it, so errors are not shown.
  const { data: channel } = useVideoChannel(video.channelId);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <h1 className="text-xl font-semibold break-words">{video.title}</h1>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            to={channelPath(video.channelId)}
            className="flex min-w-0 items-center gap-3 rounded-lg"
          >
            <Avatar src={video.channelAvatar} name={video.channelTitle} className="size-11" />
            <span className="min-w-0">
              <span className="block truncate font-bold">{video.channelTitle}</span>
              <span className="block text-xs text-muted">
                {formatCountLabel(channel?.subscriberCount, 'subscriber')}
              </span>
            </span>
          </Link>
          <SubscribeButton
            channel={{
              id: video.channelId,
              title: video.channelTitle,
              avatar: video.channelAvatar,
            }}
          />
        </div>
        <VideoActions video={video} />
      </div>
      <Description key={video.id} video={video} />
    </div>
  );
}
