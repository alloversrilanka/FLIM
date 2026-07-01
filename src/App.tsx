import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import CitizenApp from './pages/citizen/CitizenApp';
import CheckerApp from './pages/checker/CheckerApp';
import AdminApp from './pages/admin/AdminApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/citizen/*" element={<CitizenApp />} />
        <Route path="/checker/*" element={<CheckerApp />} />
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
