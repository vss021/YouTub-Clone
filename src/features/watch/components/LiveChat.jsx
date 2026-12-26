import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../../../components/ui/Avatar.jsx';
import { Button } from '../../../components/ui/Button.jsx';

const MESSAGE_INTERVAL_MS = 1500;
const MAX_MESSAGES = 50;

const NAMES = ['Panda', 'Falcon', 'Echo', 'Omega', 'Cliff', 'Kitty', 'Walker', 'Blue', 'Trooper', 'Nova'];
const LINES = [
  'Hello everyone!',
  'This part is so good',
  'Watching from India 🇮🇳',
  'Can someone share the timestamp?',
  'First time here, love it',
  '🔥🔥🔥',
  'Audio is perfect today',
  'Who else is watching at midnight?',
  'Subscribed!',
  'That was unexpected 😂',
  'Great explanation',
  'Please make a part two',
];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** A simulation: YouTube's real live chat needs a signed-in user. */
function ChatPanel() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const nextId = useRef(0);

  const add = (author, message) => {
    const id = nextId.current++;
    setMessages((previous) => [{ id, author, text: message }, ...previous].slice(0, MAX_MESSAGES));
  };

  useEffect(() => {
    const timer = setInterval(() => add(pick(NAMES), pick(LINES)), MESSAGE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const send = (event) => {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    add('You', message);
    setText('');
  };

  return (
    <section
      aria-label="Simulated live chat"
      className="mt-3 flex h-[60dvh] flex-col overflow-hidden rounded-lg bg-surface"
    >
      <p className="border-b border-border px-4 py-2 text-xs text-muted">
        Simulated chat. Messages stay on this page.
      </p>
      {/* Newest first in the DOM and reversed visually, so the view stays pinned to the bottom. */}
      <ul className="flex min-h-0 flex-1 flex-col-reverse gap-3 overflow-y-auto p-4">
        {messages.map((message) => (
          <li key={message.id} className="flex items-start gap-3 text-sm">
            <Avatar name={message.author} className="size-6 text-xs" />
            <p className="min-w-0 break-words">
              <span className="mr-2 font-semibold text-muted">{message.author}</span>
              {message.text}
            </p>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="flex gap-2 border-t border-border p-2">
        <input
          type="text"
          aria-label="Chat message"
          placeholder="Say something…"
          maxLength={200}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-h-9 min-w-0 flex-1 rounded-full border border-control-border bg-transparent px-4 text-sm placeholder:text-muted"
        />
        <Button type="submit">Send</Button>
      </form>
    </section>
  );
}

export function LiveChat() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button aria-expanded={open} onClick={() => setOpen((value) => !value)} className="w-full">
        {open ? 'Hide' : 'Show'} live chat
      </Button>
      {open && <ChatPanel />}
    </div>
  );
}
