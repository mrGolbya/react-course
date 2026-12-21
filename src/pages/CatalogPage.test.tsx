import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { CatalogPage } from './CatalogPage';
import * as api from '../api/characters';
import type { Character, CharactersResponse } from '../types/character';

vi.mock('../api/characters');

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
  image: 'https://example.com/rick.png',
};

const page1: CharactersResponse = {
  info: { count: 2, pages: 2, next: '?page=2', prev: null },
  results: [mockCharacter],
};

const mockedApi = vi.mocked(api);

beforeEach(() => {
  vi.clearAllMocks();
  mockedApi.fetchCharacters.mockResolvedValue(page1);
});

function renderCatalog(initialEntry = '/characters?page=1') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/characters" element={<CatalogPage />}>
          <Route path=":id" element={<div>details outlet</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('CatalogPage', () => {
  it('renders list and pagination after load', async () => {
    renderCatalog();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
  });

  it('next page updates URL and refetches page 2', async () => {
    const user = userEvent.setup();
    renderCatalog('/characters?page=1');
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(mockedApi.fetchCharacters).toHaveBeenCalledWith(2, '', expect.any(AbortSignal));
    });
  });

  it('search resets page to 1 and updates query', async () => {
    const user = userEvent.setup();
    renderCatalog('/characters?page=2');
    await screen.findByText('Rick Sanchez');

    await user.type(screen.getByRole('searchbox'), 'rick');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(mockedApi.fetchCharacters).toHaveBeenCalledWith(1, 'rick', expect.any(AbortSignal));
    });
  });

  it('shows empty state when API returns no results', async () => {
    mockedApi.fetchCharacters.mockResolvedValue({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
    renderCatalog();
    expect(await screen.findByText(/no characters found/i)).toBeInTheDocument();
  });

  it('shows loading indicator while fetching', () => {
    mockedApi.fetchCharacters.mockReturnValue(new Promise(() => {}));
    renderCatalog();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
