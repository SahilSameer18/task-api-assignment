const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/taskService');

beforeEach(() => {
  taskService._reset(); // reset in-memory data
});

describe('Tasks API', () => {

  test('POST /tasks - should create a task', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Test Task' });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Test Task');
  });

  test('GET /tasks - should return all tasks', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2' });

    const res = await request(app).get('/tasks');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
  });

  test('GET /tasks pagination - page 1 should return first item (BUG TEST)', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2' });

    const res = await request(app).get('/tasks?page=1&limit=1');

    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Task 1'); // THIS WILL FAIL (bug)
  });

});

// Additional tests for other endpoints and edge cases can be added here

test('PATCH /tasks/:id/assign - should assign user', async () => {
  const createRes = await request(app)
    .post('/tasks')
    .send({ title: 'Task' });

  const id = createRes.body.id;

  const res = await request(app)
    .patch(`/tasks/${id}/assign`)
    .send({ assignee: 'John' });

  expect(res.statusCode).toBe(200);
  expect(res.body.assignee).toBe('John');
});

test('PATCH /tasks/:id/assign - should fail for empty assignee', async () => {
  const createRes = await request(app)
    .post('/tasks')
    .send({ title: 'Task' });

  const id = createRes.body.id;

  const res = await request(app)
    .patch(`/tasks/${id}/assign`)
    .send({ assignee: '' });

  expect(res.statusCode).toBe(400);
});
