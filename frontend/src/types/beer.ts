export interface Beer {
  id: number;
  name: string;
  brewery: string;
  style: string;
  abv: number | null;
  rating: number;
  notes: string;
  tastedOn: string;
  fee: number | null;
}

export type BeerInput = Omit<Beer, "id">;
