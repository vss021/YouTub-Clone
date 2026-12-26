import { useState } from 'react';
import toast from 'react-hot-toast';
import { AiOutlineDelete } from 'react-icons/ai';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { PageHeading } from '../../../components/PageHeading.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../../components/ui/states.jsx';
import { VideoCard } from '../../../components/video/VideoCard.jsx';
import { clearList, removeVideo } from '../../../store/librarySlice.js';

/** A list saved in this browser, with remove-one and clear-all. `list` is its name in the store. */
export function LibraryList({ list, title, removeLabel, clearLabel, clearedMessage, empty }) {
  const videos = useSelector((state) => state.library[list]);
  const dispatch = useDispatch();
  const [confirming, setConfirming] = useState(false);

  const clear = () => {
    dispatch(clearList(list));
    setConfirming(false);
    toast.success(clearedMessage);
  };

  return (
    <>
      <PageHeading
        title={title}
        note={videos.length > 0 && `${videos.length} video${videos.length === 1 ? '' : 's'}`}
        actions={
          videos.length > 0 && (
            <Button onClick={() => setConfirming(true)}>
              <AiOutlineDelete size={18} aria-hidden="true" />
              {clearLabel}
            </Button>
          )
        }
      />
      {videos.length === 0 ? (
        <EmptyState
          {...empty}
          action={
            <Link to="/" className="font-semibold underline underline-offset-4">
              Browse videos
            </Link>
          }
        />
      ) : (
        <ul className="flex max-w-5xl flex-col gap-6 sm:gap-4">
          {videos.map((video) => (
            <li key={video.id}>
              <VideoCard
                video={video}
                layout="row"
                remove={{
                  list,
                  label: removeLabel,
                  onSelect: () => dispatch(removeVideo({ list, id: video.id })),
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {confirming && (
        <ConfirmDialog
          title={`${clearLabel}?`}
          description={`This removes ${videos.length === 1 ? 'the video' : `all ${videos.length} videos`} from the list in this browser. It cannot be undone.`}
          confirmLabel={clearLabel}
          onConfirm={clear}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}
