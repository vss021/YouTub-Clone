import { LibraryList } from '../components/LibraryList.jsx';

export default function HistoryPage() {
  return (
    <LibraryList
      list="history"
      title="Watch history"
      removeLabel="Remove from history"
      clearLabel="Clear history"
      clearedMessage="History cleared"
      empty={{ title: 'No history yet', description: 'Videos you watch will show up here.' }}
    />
  );
}
