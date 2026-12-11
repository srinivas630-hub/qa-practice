const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('invalid login shows an error', async ({ page }) => {
  await page.fill('#username', 'tester');
  await page.fill('#password', 'nope');
  await page.click('#loginBtn');
  await expect(page.locator('#error')).toHaveText('Invalid credentials');
});

test('valid login then add a todo', async ({ page, request }) => {
  await page.fill('#username', 'tester');
  await page.fill('#password', 'secret123');
  await page.click('#loginBtn');
  await expect(page.locator('#welcome')).toHaveText('Welcome, tester');

  await page.fill('#newTodo', 'Write CI pipeline');
  await page.click('#addBtn');
  await expect(page.locator('#list li', { hasText: 'Write CI pipeline' })).toBeVisible();

  // UI + API together: confirm the backend really stored it
  const todos = await (await request.get('/api/todos')).json();
  expect(todos.map(t => t.title)).toContain('Write CI pipeline');
});
