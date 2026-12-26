import { useSearchParams } from 'react-router';
import { PageTitle } from '../../../components/PageHeading.jsx';
import { VideoList } from '../../../components/video/VideoList.jsx';
import { CategoryBar } from '../components/CategoryBar.jsx';
import { useTrending } from '../hooks/useVideos.js';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('category') ?? undefined;
  const query = useTrending(categoryId);

  return (
    <>
      <PageTitle>Home</PageTitle>
      <h1 className="sr-only">Home</h1>
      <CategoryBar
        selectedId={categoryId}
        onSelect={(id) => setSearchParams(id ? { category: id } : {})}
      />
      <VideoList
        query={query}
        empty={{ title: 'No videos here right now', description: 'Try another category.' }}
      />
    </>
  );
}
