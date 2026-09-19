import { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import type { BeerInput } from "../types/beer";
import { FeePrompt } from "./FeePrompt";

interface AddDrinkButtonProps {
  onAdd: (input: BeerInput) => Promise<unknown>;
}

function buildQuickDrink(fee: number | null): BeerInput {
  return {
    name: "Untitled drink",
    brewery: "",
    style: "",
    abv: null,
    rating: 0,
    notes: "",
    tastedOn: new Date().toISOString().slice(0, 10),
    fee,
  };
}

export function AddDrinkButton({ onAdd }: AddDrinkButtonProps) {
  const { enabled: financeEnabled } = useFinance();
  const [showFeePrompt, setShowFeePrompt] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleClick() {
    if (financeEnabled) {
      setShowFeePrompt(true);
      return;
    }
    setSaving(true);
    try {
      await onAdd(buildQuickDrink(null));
    } finally {
      setSaving(false);
    }
  }

  async function handleFeeConfirm(fee: number | null) {
    setShowFeePrompt(false);
    setSaving(true);
    try {
      await onAdd(buildQuickDrink(fee));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="add-drink-button"
        onClick={handleClick}
        disabled={saving}
      >
        {saving ? "Adding…" : "🍺 Add drink"}
      </button>

      {showFeePrompt && (
        <FeePrompt onConfirm={handleFeeConfirm} onCancel={() => setShowFeePrompt(false)} />
      )}
    </>
  );
}
