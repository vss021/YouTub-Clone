import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/states.jsx';

/** Also covers a page chunk that no longer exists after a new deploy. */
export function RouteError() {
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert">
      <EmptyState
        title="Something went wrong"
        description="Reloading the page usually fixes this."
        action={<Button onClick={() => window.location.reload()}>Reload</Button>}
      />
    </div>
  );
}
