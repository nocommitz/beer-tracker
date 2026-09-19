import { useState } from "react";
import type { BeerInput } from "../types/beer";
import { StarRating } from "./StarRating";

interface BeerFormProps {
  onSubmit: (beer: BeerInput) => void;
  onCancel: () => void;
}

const emptyForm: BeerInput = {
  name: "",
  brewery: "",
  style: "",
  abv: null,
  rating: 0,
  notes: "",
  tastedOn: new Date().toISOString().slice(0, 10),
};

export function BeerForm({ onSubmit, onCancel }: BeerFormProps) {
  const [form, setForm] = useState<BeerInput>(emptyForm);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    onSubmit(form);
    setForm(emptyForm);
  }

  return (
    <form className="beer-form" onSubmit={handleSubmit}>
      <h2>Add a beer</h2>

      <label>
        Name
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </label>

      <label>
        Brewery
        <input
          required
          value={form.brewery}
          onChange={(e) => setForm({ ...form, brewery: e.target.value })}
        />
      </label>

      <label>
        Style
        <input
          value={form.style}
          onChange={(e) => setForm({ ...form, style: e.target.value })}
          placeholder="IPA, Stout, Lager..."
        />
      </label>

      <label>
        ABV %
        <input
          type="number"
          step="0.1"
          min="0"
          max="100"
          value={form.abv ?? ""}
          onChange={(e) =>
            setForm({ ...form, abv: e.target.value === "" ? null : Number(e.target.value) })
          }
        />
      </label>

      <label>
        Tasted on
        <input
          type="date"
          value={form.tastedOn}
          onChange={(e) => setForm({ ...form, tastedOn: e.target.value })}
        />
      </label>

      <label>
        Rating
        <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
      </label>

      <label>
        Notes
        <textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={3}
        />
      </label>

      <div className="beer-form__actions">
        <button type="button" onClick={onCancel} className="button button--secondary">
          Cancel
        </button>
        <button type="submit" className="button">
          Save beer
        </button>
      </div>
    </form>
  );
}
