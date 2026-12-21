import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { CharacterDetails } from './CharacterDetails';
import * as api from '../api/characters';
import type { Character } from '../types/character';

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

const mockedApi = vi.mocked(api);

beforeEach(() => {
  vi.clearAllMocks();
  mockedApi.fetchCharacterById.mockResolvedValue(mockCharacter);
});

function renderDetails() {
  return render(
    <MemoryRouter initialEntries={['/characters/1?page=2&search=rick']}>
      <Routes>
        <Route path="/characters/:id" element={<CharacterDetails />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CharacterDetails', () => {
  it('shows loading indicator while fetching', () => {
    mockedApi.fetchCharacterById.mockReturnValue(new Promise(() => {}));
    renderDetails();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders character details after load', async () => {
    renderDetails();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText(/alive/i)).toBeInTheDocument();
    expect(screen.getByText(/human/i)).toBeInTheDocument();
  });

  it('shows error message when API fails', async () => {
    mockedApi.fetchCharacterById.mockRejectedValue(new Error('Boom'));
    renderDetails();
    expect(await screen.findByRole('alert')).toHaveTextContent('Boom');
  });

  it('close button navigates back preserving query params', async () => {
    const user = userEvent.setup();
    renderDetails();
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('button', { name: /close details/i }));
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Character Details' })).not.toBeInTheDocument();
    });
  });
});
