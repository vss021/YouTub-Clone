import { BsFillMicFill } from 'react-icons/bs';
import { Button } from '../../../components/ui/Button.jsx';
import { PanelDialog } from '../../../components/ui/Dialog.jsx';
import { cn } from '../../../lib/cn.js';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';

export function VoiceSearchDialog({ onSearch, onClose }) {
  const { transcript, error, listening, restart } = useSpeechRecognition();

  return (
    <PanelDialog label="Voice search" onClose={onClose}>
      <div className="flex flex-col items-center gap-6 p-6 text-center">
        <h2 className="text-xl font-bold">{listening ? 'Listening…' : 'Voice search'}</h2>
        <BsFillMicFill
          size={40}
          aria-hidden="true"
          className={cn(listening ? 'animate-pulse text-danger' : 'text-muted')}
        />
        <p aria-live="polite" className="min-h-6 break-words">
          {transcript || error || 'Say what you want to watch'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onClose}>Cancel</Button>
          {!listening && <Button onClick={restart}>Speak again</Button>}
          <Button variant="primary" disabled={!transcript} onClick={() => onSearch(transcript)}>
            Search
          </Button>
        </div>
      </div>
    </PanelDialog>
  );
}
