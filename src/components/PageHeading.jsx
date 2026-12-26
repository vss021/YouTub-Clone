import { APP_NAME } from '../config/constants.js';

export function PageTitle({ children }) {
  return <title>{`${children} - ${APP_NAME}`}</title>;
}

export function PageHeading({ title, note, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <PageTitle>{title}</PageTitle>
      <h1 className="border-b-2 border-border pr-8 pb-2 text-2xl font-bold break-words sm:text-3xl">
        {title} {note && <small className="text-sm font-normal text-muted italic">{note}</small>}
      </h1>
      {actions}
    </div>
  );
}
