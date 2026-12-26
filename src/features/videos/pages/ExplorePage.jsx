import { Navigate, useSearchParams } from 'react-router';
import { PageHeading } from '../../../components/PageHeading.jsx';
import { VideoList } from '../../../components/video/VideoList.jsx';
import { EXPLORE_TOPICS } from '../../../config/explore.js';
import { explorePath, resultsPath } from '../../../lib/urls.js';
import { useTrending } from '../hooks/useVideos.js';

function Topic({ topic }) {
  const query = useTrending(EXPLORE_TOPICS[topic]);
  return (
    <>
      <PageHeading title={topic} note="in videos" />
      <VideoList query={query} layout="row" empty={{ title: 'No videos here right now' }} />
    </>
  );
}

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const topic = searchParams.get('sq')?.trim();
  if (!topic) return <Navigate to={explorePath('Trending')} replace />;
  // Old links could name any topic, which is what search is for.
  if (!Object.hasOwn(EXPLORE_TOPICS, topic)) return <Navigate to={resultsPath(topic)} replace />;
  return <Topic topic={topic} />;
}
