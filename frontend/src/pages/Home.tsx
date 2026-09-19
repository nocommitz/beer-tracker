import { useState } from "react";
import { AddDrinkButton } from "../components/AddDrinkButton";
import { BeerForm } from "../components/BeerForm";
import { BeerList } from "../components/BeerList";
import { Modal } from "../components/Modal";
import { useFinance } from "../context/FinanceContext";
import { useBeers } from "../hooks/useBeers";
import type { Beer } from "../types/beer";

export function Home() {
  const { beers, loading, error, setError, addBeer, updateBeer, deleteBeer } = useBeers();
  const { enabled: financeEnabled } = useFinance();
  const [editing, setEditing] = useState<Beer | null>(null);

  async function handleAdd(input: Parameters<typeof addBeer>[0]) {
    try {
      await addBeer(input);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add drink");
    }
  }

  async function handleSaveEdit(input: Parameters<typeof addBeer>[0]) {
    if (!editing) return;
    try {
      await updateBeer(editing.id, input);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save drink");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteBeer(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete drink");
    }
  }

  return (
    <div className="page">
      <div className="add-drink-wrap">
        <AddDrinkButton onAdd={handleAdd} />
      </div>

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p>Loading beers…</p>
      ) : (
        <BeerList beers={beers} onEdit={setEditing} onDelete={handleDelete} />
      )}

      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <BeerForm
            initialValue={editing}
            financeEnabled={financeEnabled}
            onSubmit={handleSaveEdit}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
