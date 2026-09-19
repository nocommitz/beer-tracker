import type { Beer } from "../types/beer";
import { BeerCard } from "./BeerCard";

interface BeerListProps {
  beers: Beer[];
  onEdit: (beer: Beer) => void;
  onDelete: (id: number) => void;
}

export function BeerList({ beers, onEdit, onDelete }: BeerListProps) {
  if (beers.length === 0) {
    return <p className="empty-state">No beers logged yet. Hit "Add drink" above.</p>;
  }

  return (
    <ul className="beer-list">
      {beers.map((beer) => (
        <BeerCard key={beer.id} beer={beer} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
