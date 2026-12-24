import { test, expect } from '@playwright/test';

const list = {
  info: { count: 2, pages: 2, next: '?page=2', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      origin: { name: 'Earth' },
      location: { name: 'Citadel' },
      image: 'https://example.com/1.png',
    },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/character**', (route) => {
    const url = route.request().url();
    if (url.includes('/api/character/1')) {
      return route.fulfill({ json: list.results[0] });
    }
    return route.fulfill({ json: list });
  });
});

test('pagination updates URL', async ({ page }) => {
  await page.goto('/characters?page=1');

  // Ждём, пока загрузятся данные и появится пагинация
  await expect(page.getByRole('button', { name: /next/i })).toBeVisible();

  await page.getByRole('button', { name: /next/i }).click();
  await expect(page).toHaveURL(/page=2/);
});

test('opens and closes detail', async ({ page }) => {
  await page.goto('/characters?page=1');
  await page.getByRole('link', { name: /rick sanchez/i }).click();
  await expect(page.getByRole('heading', { name: 'Character Details' })).toBeVisible();
  await page.getByRole('button', { name: /close details/i }).click();
  await expect(page.getByRole('heading', { name: 'Character Details' })).toBeHidden();
});

test('search updates URL', async ({ page }) => {
  await page.goto('/characters?page=1');
  await page.getByRole('searchbox').fill('rick');
  await page.getByRole('button', { name: /search/i }).click();
  await expect(page).toHaveURL(/search=rick/);
});

test('404 page', async ({ page }) => {
  await page.goto('/unknown');
  await expect(page.getByRole('heading', { name: /404/i })).toBeVisible();
});
