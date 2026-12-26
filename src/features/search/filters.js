/** Each filter's first option is its default and is left out of the URL. */
export const FILTERS = {
  order: {
    label: 'Sort by',
    options: [
      ['relevance', 'Relevance'],
      ['date', 'Upload date'],
      ['viewCount', 'View count'],
      ['rating', 'Rating'],
    ],
  },
  uploaded: {
    label: 'Uploaded',
    options: [
      ['any', 'Any time'],
      ['today', 'Last 24 hours'],
      ['week', 'This week'],
      ['month', 'This month'],
      ['year', 'This year'],
    ],
  },
  duration: {
    label: 'Duration',
    options: [
      ['any', 'Any length'],
      ['short', 'Under 4 minutes'],
      ['medium', '4–20 minutes'],
      ['long', 'Over 20 minutes'],
    ],
  },
};

/** Reads the filters from the URL and replaces unknown values with the default. */
export function readFilters(searchParams) {
  return Object.fromEntries(
    Object.entries(FILTERS).map(([name, { options }]) => {
      const value = searchParams.get(name);
      const known = options.some(([option]) => option === value);
      return [name, known ? value : options[0][0]];
    }),
  );
}
