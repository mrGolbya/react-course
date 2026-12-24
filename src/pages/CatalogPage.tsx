import { type FormEvent, useEffect, useState } from 'react';
import { Link, Outlet, useParams, useSearchParams } from 'react-router-dom';
import { fetchCharacters } from '../api/characters';
import type { Character } from '../types/character';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: selectedId } = useParams<{ id: string }>();

  const rawPage = searchParams.get('page');
  const parsedPage = Number(rawPage);
  const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const searchQuery = searchParams.get('search') ?? '';

  const [inputValue, setInputValue] = useState(searchQuery);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Гарантируем, что ?page= всегда присутствует в URL
  useEffect(() => {
    if (!rawPage || !Number.isInteger(parsedPage) || parsedPage < 1) {
      const next = new URLSearchParams(searchParams);
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }
  }, [rawPage, parsedPage, searchParams, setSearchParams]);

  // Синхронизируем инпут при навигации назад/вперед
  /* oxlint-disable react/set-state-in-effect -- sync input with URL on history navigation */
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);
  /* oxlint-enable react/set-state-in-effect */

  // Загружаем список при изменении page или search
  /* oxlint-disable react/set-state-in-effect -- reset loading/error on page/search change */
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchCharacters(currentPage, searchQuery, controller.signal)
      .then((data) => {
        setCharacters(data.results);
        setTotalPages(data.info.pages);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load data');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, searchQuery]);
  /* oxlint-enable react/set-state-in-effect */

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = new URLSearchParams();
    next.set('page', '1');
    const trimmed = inputValue.trim();
    if (trimmed) {
      next.set('search', trimmed);
    }
    setSearchParams(next);
  };

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  return (
    <div className="catalog-container">
      <div className="catalog-list-section">
        <h1>Characters</h1>
        {/* oxlint-disable jsx-a11y/prefer-tag-over-role -- search form uses role for RTL tests */}
        <form onSubmit={handleSearchSubmit} className="search-form" role="search">
          {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
          <input
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search characters..."
            aria-label="Search characters"
          />
          <button type="submit">Search</button>
        </form>
        {/* oxlint-disable jsx-a11y/prefer-tag-over-role -- tests query [role="status"] */}
        {isLoading && <p role="status">Loading characters...</p>}
        {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
        {!isLoading && error && <p role="alert">{error}</p>}
        {!isLoading && !error && characters.length === 0 && <p>No characters found.</p>}
        {!isLoading && !error && characters.length > 0 && (
          <>
            <ul className="character-list">
              {characters.map((char) => (
                <li
                  key={char.id}
                  className={
                    selectedId === String(char.id) ? 'character-item active' : 'character-item'
                  }
                >
                  <Link to={`/characters/${char.id}?${searchParams.toString()}`}>
                    <img src={char.image} alt={char.name} width={60} height={60} />
                    <div>
                      <strong>{char.name}</strong>
                      <span>
                        {char.status} — {char.species}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            <nav className="pagination" aria-label="Pagination">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>
            </nav>
          </>
        )}
      </div>

      <Outlet />
    </div>
  );
}
