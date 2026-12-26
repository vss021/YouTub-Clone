import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router';
import { NotFound } from '../../../components/NotFound.jsx';
import { PageTitle } from '../../../components/PageHeading.jsx';
import { ErrorState, Skeleton } from '../../../components/ui/states.jsx';
import { VideoList } from '../../../components/video/VideoList.jsx';
import { embedUrl, isVideoId } from '../../../lib/urls.js';
import { addToHistory } from '../../../store/librarySlice.js';
import { Comments } from '../components/Comments.jsx';
import { LiveChat } from '../components/LiveChat.jsx';
import { VideoDetails } from '../components/VideoDetails.jsx';
import { useRelated, useVideo } from '../hooks/useWatch.js';

function MainColumn({ videoId }) {
  const dispatch = useDispatch();
  const { data: video, isPending, isError, error, refetch } = useVideo(videoId);

  // Recorded here rather than on click, so opening a shared link counts too.
  useEffect(() => {
    if (video) dispatch(addToHistory(video));
  }, [video, dispatch]);

  if (isError && error.code === 'NOT_FOUND') {
    return <NotFound title="Video not available" description={error.message} />;
  }
  return (
    <>
      <PageTitle>{video?.title ?? 'Watch'}</PageTitle>
      {/* The player does not need our API, so it starts at once and survives a used-up quota. */}
      <iframe
        key={videoId}
        title={video ? `Player: ${video.title}` : 'Video player'}
        src={embedUrl(videoId, { autoplay: 1, rel: 0 })}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="aspect-video w-full bg-black lg:rounded-xl"
      />
      {isPending && (
        <div role="status" aria-label="Loading video details" className="mt-4 flex flex-col gap-4">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {video && (
        <>
          <VideoDetails video={video} />
          <Comments videoId={videoId} count={video.commentCount} />
        </>
      )}
    </>
  );
}

function RelatedColumn({ videoId }) {
  const related = useRelated(videoId);
  return (
    <>
      <LiveChat />
      <h2 className="mt-6 mb-4 font-semibold">Up next</h2>
      <VideoList query={related} layout="compact" empty={{ title: 'No other videos' }} />
    </>
  );
}

export default function WatchPage() {
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get('v');
  if (!isVideoId(videoId)) return <NotFound title="Video not found" />;

  return (
    <div className="mx-auto grid max-w-[110rem] grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
      <div className="min-w-0">
        <MainColumn videoId={videoId} />
      </div>
      <aside aria-label="More videos" className="min-w-0">
        <RelatedColumn videoId={videoId} />
      </aside>
    </div>
  );
}
