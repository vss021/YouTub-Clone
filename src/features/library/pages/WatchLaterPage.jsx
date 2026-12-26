import { LibraryList } from '../components/LibraryList.jsx';

export default function WatchLaterPage() {
  return (
    <LibraryList
      list="watchLater"
      title="Watch later"
      removeLabel="Remove from watch later"
      clearLabel="Clear watch later"
      clearedMessage="Watch later cleared"
      empty={{
        title: 'Nothing saved for later',
        description: 'Open the options on any video and choose “Add to watch later”.',
      }}
    />
  );
}
