import { AiFillLike, AiOutlineLike } from 'react-icons/ai';
import { FaShare } from 'react-icons/fa';
import { MdOutlineWatchLater, MdWatchLater } from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../../components/ui/Button.jsx';
import { copyToClipboard } from '../../../lib/copyToClipboard.js';
import { formatCount } from '../../../lib/format.js';
import { youtubeUrl } from '../../../lib/urls.js';
import { selectIsInList, toggleLiked, toggleWatchLater } from '../../../store/librarySlice.js';

export function VideoActions({ video }) {
  const dispatch = useDispatch();
  const liked = useSelector(selectIsInList('liked', video.id));
  const saved = useSelector(selectIsInList('watchLater', video.id));
  const LikeIcon = liked ? AiFillLike : AiOutlineLike;
  const LaterIcon = saved ? MdWatchLater : MdOutlineWatchLater;

  const likes = formatCount(video.likeCount);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        aria-pressed={liked}
        aria-label={likes ? `Like, ${likes} likes` : 'Like'}
        onClick={() => dispatch(toggleLiked(video))}
      >
        <LikeIcon size={18} aria-hidden="true" />
        {likes ?? 'Like'}
      </Button>
      <Button aria-pressed={saved} onClick={() => dispatch(toggleWatchLater(video))}>
        <LaterIcon size={18} aria-hidden="true" />
        Watch later
      </Button>
      <Button onClick={() => copyToClipboard(youtubeUrl(video.id))}>
        <FaShare size={16} aria-hidden="true" />
        Share
      </Button>
    </div>
  );
}
