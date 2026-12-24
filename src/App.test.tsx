import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { App } from './App';
import * as api from './api/characters';
import type { Character, CharactersResponse } from './types/character';

vi.mock('./api/characters');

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

const mockList: CharactersResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockCharacter],
};

const mockedApi = vi.mocked(api);

beforeEach(() => {
  vi.clearAllMocks();
  mockedApi.fetchCharacters.mockResolvedValue(mockList);
  mockedApi.fetchCharacterById.mockResolvedValue(mockCharacter);
});

function renderApp(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('redirects / to /characters?page=1 and renders the list', async () => {
    renderApp(['/']);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /characters/i })).toBeInTheDocument();
    });
    expect(mockedApi.fetchCharacters).toHaveBeenCalledWith(1, '', expect.any(AbortSignal));
  });

  it('renders About page on /about', () => {
    renderApp(['/about']);
    expect(screen.getByRole('heading', { name: /about/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/i })).toBeInTheDocument();
  });

  it('renders 404 page on unknown route', () => {
    renderApp(['/unknown-route']);
    expect(screen.getByRole('heading', { name: /404/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to catalog/i })).toBeInTheDocument();
  });

  it('opens character details when clicking a list item', async () => {
    const user = userEvent.setup();
    renderApp(['/characters?page=1']);

    const item = await screen.findByRole('link', { name: /rick sanchez/i });
    await user.click(item);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Character Details' })).toBeInTheDocument();
    });
    expect(mockedApi.fetchCharacterById).toHaveBeenCalledWith('1', expect.any(AbortSignal));
  });
});
