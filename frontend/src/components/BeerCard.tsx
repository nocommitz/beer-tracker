import type { Beer } from "../types/beer";
import { useFinance } from "../context/FinanceContext";
import { StarRating } from "./StarRating";

interface BeerCardProps {
  beer: Beer;
  onEdit: (beer: Beer) => void;
  onDelete: (id: number) => void;
}

export function BeerCard({ beer, onEdit, onDelete }: BeerCardProps) {
  const { enabled: financeEnabled } = useFinance();

  return (
    <li className="beer-card" onClick={() => onEdit(beer)} role="button" tabIndex={0}>
      <div className="beer-card__header">
        <div>
          <h3>{beer.name}</h3>
          <p className="beer-card__brewery">
            {beer.brewery || "Tap to add details"}
            {beer.style ? ` · ${beer.style}` : ""}
          </p>
        </div>
        <button
          type="button"
          className="beer-card__delete"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(beer.id);
          }}
          aria-label={`Delete ${beer.name}`}
        >
          ×
        </button>
      </div>

      <StarRating value={beer.rating} />

      <div className="beer-card__meta">
        {beer.abv != null && <span>{beer.abv}% ABV</span>}
        <span>{new Date(beer.tastedOn).toLocaleDateString()}</span>
        {financeEnabled && beer.fee != null && <span>${beer.fee.toFixed(2)}</span>}
      </div>

      {beer.notes && <p className="beer-card__notes">{beer.notes}</p>}
    </li>
  );
}
