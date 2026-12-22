import { HashRouter, BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

const Router = import.meta.env.VITE_API_ORIGIN ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login register />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}
