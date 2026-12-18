import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function ModalDialog({ open, title, onClose, children, footer }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleCancel = (e) => {
    e.preventDefault();
    onClose();
  };

  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const outside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (outside) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="hms-dialog"
      aria-labelledby="hms-dialog-title"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="dialog-header">
        <h1 id="hms-dialog-title">{title}</h1>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          aria-label="Close dialog"
          onClick={onClose}
          style={{ minHeight: '36px', padding: '0.35rem 0.55rem' }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
      {footer && <div className="dialog-footer">{footer}</div>}
    </dialog>
  );
}
