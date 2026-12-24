import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { fetchCharacterById } from '../api/characters';
import type { Character } from '../types/character';

export function CharacterDetails() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* oxlint-disable react/set-state-in-effect -- reset loading/error on id change */
  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchCharacterById(id, controller.signal)
      .then((data) => {
        setCharacter(data);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);
  /* oxlint-enable react/set-state-in-effect */
  /* oxlint-disable react/set-state-in-effect -- body scroll lock is an external system side effect */
  useEffect(() => {
    if (!window.matchMedia('(max-width: 768px)').matches) return;

    document.body.classList.add('modal-open');
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, []);
  /* oxlint-enable react/set-state-in-effect */
  const handleClose = () => {
    const query = searchParams.toString();
    navigate(query ? `/characters?${query}` : '/characters?page=1');
  };

  return (
    <aside className="details-panel" aria-label="Character details">
      <div className="details-header">
        <h2>Character Details</h2>
        <button type="button" onClick={handleClose} aria-label="Close details">
          Close
        </button>
      </div>

      {/* oxlint-disable jsx-a11y/prefer-tag-over-role -- tests query [role="status"] */}
      {isLoading && <p role="status">Loading details...</p>}
      {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && character && (
        <div className="details-content">
          <img src={character.image} alt={character.name} width={200} height={200} />
          <h3>{character.name}</h3>
          <p>
            <strong>Status:</strong> {character.status}
          </p>
          <p>
            <strong>Species:</strong> {character.species}
          </p>
          <p>
            <strong>Gender:</strong> {character.gender}
          </p>
          <p>
            <strong>Origin:</strong> {character.origin.name}
          </p>
          <p>
            <strong>Location:</strong> {character.location.name}
          </p>
        </div>
      )}
    </aside>
  );
}
