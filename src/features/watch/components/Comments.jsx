import { AiOutlineLike } from 'react-icons/ai';
import { Avatar } from '../../../components/ui/Avatar.jsx';
import { LoadMore } from '../../../components/ui/LoadMore.jsx';
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui/states.jsx';
import { formatCount, formatTimeAgo } from '../../../lib/format.js';
import { useComments } from '../hooks/useWatch.js';

function Comment({ comment }) {
  return (
    <li className="flex gap-4">
      <Avatar src={comment.authorAvatar} name={comment.author} />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 text-sm">
          <span className="font-semibold break-all">{comment.author}</span>
          <span className="text-xs text-muted">{formatTimeAgo(comment.publishedAt)}</span>
        </p>
        <p className="mt-1 text-sm break-words whitespace-pre-line">{comment.text}</p>
        {comment.likeCount > 0 && (
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <AiOutlineLike aria-hidden="true" />
            <span className="sr-only">Likes:</span>
            {formatCount(comment.likeCount)}
          </p>
        )}
      </div>
    </li>
  );
}

function CommentList({ videoId }) {
  const query = useComments(videoId);

  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading comments" className="flex flex-col gap-5">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex gap-4">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-12 flex-1" />
          </div>
        ))}
      </div>
    );
  }
  if (query.isError && query.items.length === 0) {
    return <ErrorState compact error={query.error} onRetry={() => query.refetch()} />;
  }
  if (query.data.pages[0].disabled) return <EmptyState title="Comments are turned off" />;
  if (query.items.length === 0) return <EmptyState title="No comments yet" />;
  return (
    <>
      <ul className="flex flex-col gap-5">
        {query.items.map((comment) => (
          <Comment key={comment.id} comment={comment} />
        ))}
      </ul>
      <LoadMore query={query} />
    </>
  );
}

export function Comments({ videoId, count }) {
  return (
    <section aria-label="Comments" className="mt-6">
      <h2 className="mb-4 font-semibold">{count === null ? 'Comments' : `${formatCount(count)} Comments`}</h2>
      <CommentList videoId={videoId} />
    </section>
  );
}
