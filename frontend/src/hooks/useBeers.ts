import { useCallback, useEffect, useState } from "react";
import { beerApi } from "../api/beerApi";
import type { Beer, BeerInput } from "../types/beer";

export function useBeers() {
  const [beers, setBeers] = useState<Beer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setBeers(await beerApi.getAll());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load beers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  async function addBeer(input: BeerInput) {
    const created = await beerApi.create(input);
    setBeers((prev) => [created, ...prev]);
    return created;
  }

  async function updateBeer(id: number, input: BeerInput) {
    await beerApi.update(id, input);
    setBeers((prev) => prev.map((beer) => (beer.id === id ? { ...input, id } : beer)));
  }

  async function deleteBeer(id: number) {
    await beerApi.remove(id);
    setBeers((prev) => prev.filter((beer) => beer.id !== id));
  }

  return { beers, loading, error, setError, reload, addBeer, updateBeer, deleteBeer };
}
