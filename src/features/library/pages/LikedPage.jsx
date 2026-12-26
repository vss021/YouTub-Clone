import { LibraryList } from '../components/LibraryList.jsx';

export default function LikedPage() {
  return (
    <LibraryList
      list="liked"
      title="Liked videos"
      removeLabel="Remove from liked"
      clearLabel="Clear liked videos"
      clearedMessage="Liked videos cleared"
      empty={{ title: 'No liked videos', description: 'Use the like button under a video.' }}
    />
  );
}
