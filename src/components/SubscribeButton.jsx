import { useDispatch, useSelector } from 'react-redux';
import { selectIsInList, toggleSubscription } from '../store/librarySlice.js';
import { Button } from './ui/Button.jsx';

/** Subscriptions are kept in this browser and listed in the sidebar. */
export function SubscribeButton({ channel }) {
  const dispatch = useDispatch();
  const subscribed = useSelector(selectIsInList('subscriptions', channel.id));
  return (
    <Button
      variant={subscribed ? 'secondary' : 'primary'}
      aria-pressed={subscribed}
      onClick={() => dispatch(toggleSubscription(channel))}
    >
      {subscribed ? 'Subscribed' : 'Subscribe'}
    </Button>
  );
}
