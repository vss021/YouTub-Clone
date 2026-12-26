import { Link } from 'react-router';
import { PageTitle } from './PageHeading.jsx';
import { EmptyState } from './ui/states.jsx';

export function NotFound({ title = 'Page not found', description = 'The link may be old or mistyped.' }) {
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <h1 className="sr-only">{title}</h1>
      <EmptyState
        title={title}
        description={description}
        action={
          <Link to="/" className="font-semibold underline underline-offset-4">
            Go to the home page
          </Link>
        }
      />
    </>
  );
}
