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

  test('GET /tasks pagination - page 1 should return first item', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2' });

    const res = await request(app).get('/tasks?page=1&limit=1');

    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Task 1');
  });

  test('GET /tasks?status=todo - should filter tasks', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2', status: 'done' });

    const res = await request(app).get('/tasks?status=todo');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Task 1');
  });

  test('PUT /tasks/:id - should update task', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Old Title' });
    const id = createRes.body.id;

    const res = await request(app).put(`/tasks/${id}`).send({ title: 'New Title' });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('New Title');
  });

  test('DELETE /tasks/:id - should delete task', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Task to delete' });
    const id = createRes.body.id;

    const res = await request(app).delete(`/tasks/${id}`);
    expect(res.statusCode).toBe(204);

    const getRes = await request(app).get('/tasks');
    expect(getRes.body.length).toBe(0);
  });

  test('PATCH /tasks/:id/complete - should mark as done', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Finish Me' });
    const id = createRes.body.id;

    const res = await request(app).patch(`/tasks/${id}/complete`);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('done');
  });

  test('GET /tasks/stats - should return correct stats', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' }); // default todo
    const createRes2 = await request(app).post('/tasks').send({ title: 'Task 2' });
    await request(app).patch(`/tasks/${createRes2.body.id}/complete`); // done

    const res = await request(app).get('/tasks/stats');
    expect(res.statusCode).toBe(200);
    expect(res.body.todo).toBe(1);
    expect(res.body.done).toBe(1);
    expect(res.body.in_progress).toBe(0);
  });

  test('PATCH /tasks/:id/assign - should assign user', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Task' });
    const id = createRes.body.id;

    const res = await request(app).patch(`/tasks/${id}/assign`).send({ assignee: 'John' });
    expect(res.statusCode).toBe(200);
    expect(res.body.assignee).toBe('John');
  });

  test('PATCH /tasks/:id/assign - should fail for empty assignee', async () => {
    const createRes = await request(app).post('/tasks').send({ title: 'Task' });
    const id = createRes.body.id;

    const res = await request(app).patch(`/tasks/${id}/assign`).send({ assignee: '' });
    expect(res.statusCode).toBe(400);
  });

  // Edge cases
  test('PUT /tasks/:id - should 404 for missing task', async () => {
    const res = await request(app).put('/tasks/invalid-id').send({ title: 'New' });
    expect(res.statusCode).toBe(404);
  });

  test('DELETE /tasks/:id - should 404 for missing task', async () => {
    const res = await request(app).delete('/tasks/invalid-id');
    expect(res.statusCode).toBe(404);
  });

});


