import { Navigate, Route, Routes } from 'react-router-dom';
import { CharacterDetails } from './components/CharacterDetails';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CatalogPage } from './pages/CatalogPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/characters?page=1" replace />} />
      <Route element={<Layout />}>
        <Route path="/characters" element={<CatalogPage />}>
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="/about" element={<AboutPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
