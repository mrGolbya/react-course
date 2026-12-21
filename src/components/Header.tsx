import { NavLink } from 'react-router-dom';

export function Header() {
  return (
    <header className="header">
      <nav className="nav" aria-label="Main navigation">
        <NavLink to="/characters?page=1" className="nav-link">
          Catalog
        </NavLink>
        <NavLink to="/about" className="nav-link">
          About
        </NavLink>
      </nav>
    </header>
  );
}
