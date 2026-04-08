import { Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Home } from "@/pages/Home";
import { Add } from "@/pages/Add";
import { Search } from "@/pages/Search";
import { Delete } from "@/pages/Delete";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<Layout />}>
        <Route path="/add" element={<Add />} />
        <Route path="/search" element={<Search />} />
        <Route path="/delete" element={<Delete />} />
      </Route>
    </Routes>
  );
}

export default App;
