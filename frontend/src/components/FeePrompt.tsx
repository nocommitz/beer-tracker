import { useState } from "react";
import { Modal } from "./Modal";

interface FeePromptProps {
  onConfirm: (fee: number | null) => void;
  onCancel: () => void;
}

export function FeePrompt({ onConfirm, onCancel }: FeePromptProps) {
  const [value, setValue] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = value.trim() === "" ? null : Number(value);
    onConfirm(parsed !== null && !Number.isNaN(parsed) ? parsed : null);
  }

  return (
    <Modal onClose={onCancel}>
      <form className="fee-prompt" onSubmit={handleSubmit}>
        <h2>What did it cost?</h2>
        <label>
          Fee
          <div className="fee-prompt__input">
            <span>$</span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              autoFocus
              placeholder="0.00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
        </label>
        <div className="fee-prompt__actions">
          <button type="button" className="button button--secondary" onClick={() => onConfirm(null)}>
            Skip
          </button>
          <button type="submit" className="button">
            Add drink
          </button>
        </div>
      </form>
    </Modal>
  );
}
