import { useCallback, useEffect, useRef, useState } from 'react';

const getRecognition = () => window.SpeechRecognition ?? window.webkitSpeechRecognition;

export const isSpeechSupported = () => Boolean(getRecognition());

const ERRORS = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser settings.',
  'service-not-allowed': 'Voice search is turned off in this browser.',
  'audio-capture': 'No microphone was found.',
  'no-speech': 'Nothing was heard. Try again.',
  network: 'Voice search needs an internet connection.',
};

/** Listens from mount until unmount. */
export function useSpeechRecognition() {
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [listening, setListening] = useState(true);
  const recognition = useRef(null);

  const start = useCallback(() => {
    const Recognition = getRecognition();
    const instance = new Recognition();
    instance.continuous = true;
    instance.interimResults = true;
    instance.lang = 'en-IN';
    instance.onresult = (event) => {
      setTranscript([...event.results].map((result) => result[0].transcript).join('').trim());
    };
    instance.onerror = ({ error: code }) => {
      if (code !== 'aborted') setError(ERRORS[code] ?? 'Voice search stopped. Try again.');
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    instance.start();
  }, []);

  useEffect(() => {
    start();
    return () => {
      const instance = recognition.current;
      instance.onresult = instance.onerror = instance.onend = null;
      instance.abort();
    };
  }, [start]);

  const restart = () => {
    setTranscript('');
    setError(null);
    setListening(true);
    start();
  };

  return { transcript, error, listening, restart };
}
