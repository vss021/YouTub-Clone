import { useId, useRef, useState } from 'react';
import { AiOutlineSearch } from 'react-icons/ai';
import { BsFillMicFill, BsSearch } from 'react-icons/bs';
import { RxCross1 } from 'react-icons/rx';
import { useNavigate } from 'react-router';
import { IconButton } from '../../../components/ui/Button.jsx';
import { cn } from '../../../lib/cn.js';
import { resultsPath } from '../../../lib/urls.js';
import { isSpeechSupported } from '../hooks/useSpeechRecognition.js';
import { useSuggestions } from '../hooks/useSearch.js';
import { VoiceSearchDialog } from './VoiceSearchDialog.jsx';

/** Search box with suggestions (ARIA combobox: focus stays in the input). */
export function SearchBar({ initialQuery = '' }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listId = useId();
  const [text, setText] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const suggestions = useSuggestions(open ? text : '');
  const expanded = open && suggestions.length > 0;
  const active = expanded ? suggestions[activeIndex] : undefined;

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const search = (value) => {
    const query = value.trim().slice(0, 150);
    if (!query) return;
    setText(query);
    close();
    navigate(resultsPath(query));
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      if (expanded) {
        event.preventDefault();
        close();
      }
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!expanded) {
      setOpen(true);
      return;
    }
    // One extra stop, -1, is the text the user typed.
    const stops = suggestions.length + 1;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActiveIndex((index) => ((index + 1 + step + stops) % stops) - 1);
  };

  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search(active ?? text);
        }}
        className="relative flex h-10 w-full max-w-xl min-w-0 rounded-full border border-control-border -outline-offset-1 outline-focus focus-within:outline-2"
      >
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search videos"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          maxLength={150}
          placeholder="Search"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={close}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 rounded-l-full bg-transparent pl-4 text-base outline-none placeholder:text-muted sm:text-sm"
        />
        {text && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText('');
              inputRef.current.focus();
            }}
            className="flex w-9 items-center justify-center text-muted hover:text-foreground"
          >
            <RxCross1 aria-hidden="true" />
          </button>
        )}
        {/* Phones have a search key on the keyboard, and the text needs the room. */}
        <button
          type="submit"
          aria-label="Search"
          className="hidden w-14 items-center justify-center rounded-r-full bg-raised hover:bg-raised-hover sm:flex"
        >
          <BsSearch aria-hidden="true" />
        </button>
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          hidden={!expanded}
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-[70dvh] overflow-auto rounded-lg border border-border bg-raised py-2 shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            // Keyboard selection is handled by the input, which keeps focus.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={suggestion}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // Keeps focus in the input, so blur does not close the list before the click.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => search(suggestion)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 px-4 text-sm hover:bg-raised-hover sm:min-h-9',
                index === activeIndex && 'bg-raised-hover',
              )}
            >
              <AiOutlineSearch aria-hidden="true" className="shrink-0" />
              {suggestion}
            </li>
          ))}
        </ul>
      </form>
      {isSpeechSupported() && (
        <IconButton
          label="Search with your voice"
          className="bg-raised hover:bg-raised-hover"
          onClick={() => setVoiceOpen(true)}
        >
          <BsFillMicFill size={18} aria-hidden="true" />
        </IconButton>
      )}
      {voiceOpen && (
        <VoiceSearchDialog
          onClose={() => setVoiceOpen(false)}
          onSearch={(transcript) => {
            setVoiceOpen(false);
            search(transcript);
          }}
        />
      )}
    </div>
  );
}
