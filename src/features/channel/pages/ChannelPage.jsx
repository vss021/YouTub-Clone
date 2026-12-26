import { useSearchParams } from 'react-router';
import { NotFound } from '../../../components/NotFound.jsx';
import { PageTitle } from '../../../components/PageHeading.jsx';
import { SubscribeButton } from '../../../components/SubscribeButton.jsx';
import { Avatar } from '../../../components/ui/Avatar.jsx';
import { ErrorState, Skeleton } from '../../../components/ui/states.jsx';
import { VideoList } from '../../../components/video/VideoList.jsx';
import { formatCountLabel } from '../../../lib/format.js';
import { useChannel, useChannelVideos } from '../hooks/useChannel.js';

function ChannelHeader({ channel }) {
  const facts = [
    channel.handle,
    formatCountLabel(channel.subscriberCount, 'subscriber'),
    formatCountLabel(channel.videoCount, 'video'),
  ];
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:gap-8">
      <PageTitle>{channel.title}</PageTitle>
      <Avatar src={channel.avatar} name={channel.title} className="size-24 text-3xl sm:size-32" />
      <div className="flex min-w-0 flex-col items-start gap-2">
        <h1 className="text-2xl font-bold break-words">{channel.title}</h1>
        <p className="text-sm font-semibold text-muted">{facts.filter(Boolean).join(' • ')}</p>
        <p className="line-clamp-2 text-sm text-muted">{channel.description}</p>
        <SubscribeButton channel={channel} />
      </div>
    </header>
  );
}

function ChannelHeaderSkeleton() {
  return (
    <div className="mb-6 flex items-center gap-8 border-b border-border pb-6">
      <Skeleton className="size-24 rounded-full sm:size-32" />
      <div className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  );
}

function Channel({ channelId }) {
  const channel = useChannel(channelId);
  const videos = useChannelVideos(channelId);

  if (channel.isError) return <ErrorState error={channel.error} onRetry={() => channel.refetch()} />;
  return (
    <>
      {channel.isPending ? <ChannelHeaderSkeleton /> : <ChannelHeader channel={channel.data} />}
      <h2 className="sr-only">Videos</h2>
      <VideoList query={videos} layout="row" empty={{ title: 'This channel has no videos' }} />
    </>
  );
}

export default function ChannelPage() {
  const [searchParams] = useSearchParams();
  const channelId = searchParams.get('cId');
  if (!channelId) return <NotFound title="Channel not found" />;
  return <Channel channelId={channelId} />;
}
