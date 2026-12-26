import { useSearchParams } from 'react-router';
import { PageHeading } from '../../../components/PageHeading.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { EmptyState } from '../../../components/ui/states.jsx';
import { VideoList } from '../../../components/video/VideoList.jsx';
import { FILTERS, readFilters } from '../filters.js';
import { useSearchResults } from '../hooks/useSearch.js';

export default function ResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('search_query') ?? '').trim().slice(0, 150);
  const filters = readFilters(searchParams);
  const query = useSearchResults({ q, ...filters });

  const setFilter = (name, value) =>
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value === FILTERS[name].options[0][0]) next.delete(name);
        else next.set(name, value);
        return next;
      },
      { replace: true },
    );

  if (!q) {
    return (
      <>
        <PageHeading title="Search" />
        <EmptyState title="Type something in the search box to find videos" />
      </>
    );
  }

  return (
    <>
      <PageHeading title={q} note="search results" />
      <div className="mb-6 flex flex-wrap gap-3">
        {Object.entries(FILTERS).map(([name, { label, options }]) => (
          <Select
            key={name}
            label={label}
            options={options}
            value={filters[name]}
            onChange={(event) => setFilter(name, event.target.value)}
          />
        ))}
      </div>
      <VideoList
        query={query}
        layout="row"
        empty={{
          title: 'No results found',
          description: 'Check the spelling, use different words or remove a filter.',
        }}
      />
    </>
  );
}
