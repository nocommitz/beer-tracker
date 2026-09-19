import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { FinanceProvider } from "./context/FinanceContext";
import { Home } from "./pages/Home";
import { Reports } from "./pages/Reports";
import "./App.css";

function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </BrowserRouter>
    </FinanceProvider>
  );
}

export default App;
