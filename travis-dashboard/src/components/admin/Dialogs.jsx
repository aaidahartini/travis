import Modal from "./Modal";
import { primaryBtn, ghostBtn } from "./userInterface";

// Message + Close button only
export function MessageDialog({ title, message, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm">{message}</p>
      <div className="mt-5 flex justify-end">
        <button onClick={onClose} className={primaryBtn}>Close</button>
      </div>
    </Modal>
  );
}

// Question with Cancel / action button
export function ConfirmDialog({ title, message, confirmLabel = "Confirm", onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onClose} className={ghostBtn}>Cancel</button>
        <button onClick={onConfirm}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}