import { NavLink, Route, Routes } from 'react-router-dom';

import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';

export function App() {
  return (
    <>
      <header className="header">
        <div className="container">
          <div className="headerInner">
            <div className="brand">
              <div className="brandTitle">Nmiet Catalog</div>
              <div className="brandSubtitle">Seeded data • Filters • Search • Reviews</div>
            </div>

            <nav style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <NavLink to="/catalog" style={({ isActive }) => ({ opacity: isActive ? 1 : 0.8 })}>
                Catalog
              </NavLink>
            </nav>
          </div>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="*" element={<CatalogPage />} />
        </Routes>
      </main>
    </>
  );
}
