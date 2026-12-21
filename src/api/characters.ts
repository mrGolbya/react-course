import type { Character, CharactersResponse } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

const EMPTY_RESPONSE: CharactersResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

function buildListUrl(page: number, search: string): string {
  const params = new URLSearchParams({ page: String(page) });
  const trimmed = search.trim();
  if (trimmed) params.set('name', trimmed);
  return `${BASE_URL}?${params.toString()}`;
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  try {
    const response = await fetch(buildListUrl(page, search), { signal });

    if (response.status === 404) {
      return EMPTY_RESPONSE;
    }

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return (await response.json()) as CharactersResponse;
  } catch (err) {
    // Rick & Morty API: 404 (нет результатов) может прийти без CORS —
    // браузер превращает это в TypeError. Считаем «ничего не найдено».
    if (err instanceof TypeError) return EMPTY_RESPONSE;
    throw err;
  }
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  try {
    return await getJson<Character>(`${BASE_URL}/${id}`, signal);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;

    if (err instanceof Error && err.message.includes('429')) {
      throw new Error('Too many requests. Please wait and try again.');
    }

    if (err instanceof TypeError) {
      throw new Error('Failed to load character. Please try again later.');
    }

    throw err;
  }
}
