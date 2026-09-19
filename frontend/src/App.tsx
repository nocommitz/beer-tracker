import { useEffect, useState } from "react";
import { beerApi } from "./api/beerApi";
import { BeerForm } from "./components/BeerForm";
import { BeerList } from "./components/BeerList";
import type { Beer, BeerInput } from "./types/beer";
import "./App.css";

function App() {
  const [beers, setBeers] = useState<Beer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBeers();
  }, []);

  async function loadBeers() {
    try {
      setLoading(true);
      setError(null);
      setBeers(await beerApi.getAll());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load beers");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddBeer(beer: BeerInput) {
    try {
      const created = await beerApi.create(beer);
      setBeers((prev) => [created, ...prev]);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save beer");
    }
  }

  async function handleDeleteBeer(id: number) {
    try {
      await beerApi.remove(id);
      setBeers((prev) => prev.filter((beer) => beer.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete beer");
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>🍺 Beer Tracker</h1>
        <button type="button" className="button" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Close" : "Add beer"}
        </button>
      </header>

      {error && <p className="error-banner">{error}</p>}

      {showForm && <BeerForm onSubmit={handleAddBeer} onCancel={() => setShowForm(false)} />}

      {loading ? (
        <p>Loading beers…</p>
      ) : (
        <BeerList beers={beers} onDelete={handleDeleteBeer} />
      )}
    </div>
  );
}

export default App;
