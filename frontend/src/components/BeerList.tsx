import type { Beer } from "../types/beer";
import { BeerCard } from "./BeerCard";

interface BeerListProps {
  beers: Beer[];
  onDelete: (id: number) => void;
}

export function BeerList({ beers, onDelete }: BeerListProps) {
  if (beers.length === 0) {
    return <p className="empty-state">No beers logged yet. Add your first one above.</p>;
  }

  return (
    <ul className="beer-list">
      {beers.map((beer) => (
        <BeerCard key={beer.id} beer={beer} onDelete={onDelete} />
      ))}
    </ul>
  );
}
