import { useLayoutEffect, useRef } from 'react';
import { cn } from '../../lib/cn.js';

/**
 * Native modal dialog: the browser traps focus, makes the page inert, closes on
 * Escape and returns focus. Mount it to open it, unmount it to close it.
 */
export function Dialog({ label, onClose, className, children }) {
  const ref = useRef(null);

  // A layout effect, because the dialog can only return focus while it is still in the page.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    // The click handler only adds "click outside to close". Escape is the keyboard equivalent.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn('bg-surface text-foreground', className)}
    >
      {children}
    </dialog>
  );
}

const PANEL = 'm-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl';

export function PanelDialog(props) {
  return <Dialog {...props} className={PANEL} />;
}
