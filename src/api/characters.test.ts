import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fetchCharacters, fetchCharacterById } from './characters';
import type { Character, CharactersResponse } from '../types/character';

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

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('returns parsed list on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockList),
      }),
    );

    const result = await fetchCharacters(1, '');
    expect(result).toEqual(mockList);
  });

  it('builds URL with page and name params', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockList),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchCharacters(2, ' rick ');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
      expect.anything(),
    );
  });

  it('returns empty response on 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      }),
    );

    const result = await fetchCharacters(1, 'nonexistent');
    expect(result.results).toEqual([]);
    expect(result.info.pages).toBe(0);
  });

  it('returns empty response on TypeError (CORS/network)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const result = await fetchCharacters(1, 'rick');
    expect(result.results).toEqual([]);
  });

  it('rethrows non-TypeError errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Boom')));

    await expect(fetchCharacters(1, 'rick')).rejects.toThrow('Boom');
  });
});

describe('fetchCharacterById', () => {
  it('returns character on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockCharacter),
      }),
    );

    const result = await fetchCharacterById('1');
    expect(result).toEqual(mockCharacter);
  });

  it('throws on non-ok response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      }),
    );

    await expect(fetchCharacterById('1')).rejects.toThrow('Request failed: 500');
  });
});
