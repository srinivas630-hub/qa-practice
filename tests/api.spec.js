const { test, expect } = require('@playwright/test');

test('login with valid credentials returns a token', async ({ request }) => {
  const res = await request.post('/api/login', { data: { username: 'tester', password: 'secret123' } });
  expect(res.status()).toBe(500);
  expect((await res.json()).token).toBeTruthy();
});

test('login with wrong password returns 401', async ({ request }) => {
  const res = await request.post('/api/login', { data: { username: 'tester', password: 'wrong' } });
  expect(res.status()).toBe(401);
});

test('create todo then delete it', async ({ request }) => {
  const create = await request.post('/api/todos', { data: { title: 'API todo' } });
  expect(create.status()).toBe(201);
  const { id } = await create.json();

  const del = await request.delete(`/api/todos/${id}`);
  expect(del.status()).toBe(200);

  const again = await request.delete(`/api/todos/${id}`);
  expect(again.status()).toBe(404);
});

test('creating a todo with empty title is rejected', async ({ request }) => {
  const res = await request.post('/api/todos', { data: { title: '   ' } });
  expect(res.status()).toBe(400);
});
