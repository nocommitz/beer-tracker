import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "beer-tracker:finance-enabled";

interface FinanceContextValue {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function readInitial(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(readInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
      // ignore write failures (private browsing, storage disabled, etc.)
    }
  }, [enabled]);

  return (
    <FinanceContext.Provider value={{ enabled, setEnabled }}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return context;
}
