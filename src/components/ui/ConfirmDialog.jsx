import { Button } from './Button.jsx';
import { PanelDialog } from './Dialog.jsx';

export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }) {
  return (
    <PanelDialog label={title} onClose={onClose}>
      <div className="p-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-muted">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </PanelDialog>
  );
}
