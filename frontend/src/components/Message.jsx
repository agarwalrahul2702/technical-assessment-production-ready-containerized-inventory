import { X } from 'lucide-react';

export default function Message({ message, onClose }) {
  if (!message) return null;

  return (
    <div className={`message ${message.type}`}>
      <span>{message.text}</span>
      <button className="icon-button" type="button" onClick={onClose} aria-label="Close message">
        <X size={18} />
      </button>
    </div>
  );
}

