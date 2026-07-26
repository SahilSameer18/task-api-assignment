const taskService = require('../src/services/taskService');

describe('taskService Unit Tests', () => {
  beforeEach(() => {
    taskService._reset();
  });

  describe('create()', () => {
    test('should create a task with default values', () => {
      const task = taskService.create({ title: 'New Task' });
      expect(task).toHaveProperty('id');
      expect(task.title).toBe('New Task');
      expect(task.status).toBe('todo');
      expect(task.priority).toBe('medium');
      expect(task.completedAt).toBeNull();
    });

    test('should create a task with provided values', () => {
      const task = taskService.create({
        title: 'Custom Task',
        description: 'Details',
        status: 'in_progress',
        priority: 'high',
        dueDate: '2023-12-31T00:00:00.000Z'
      });
      expect(task.title).toBe('Custom Task');
      expect(task.description).toBe('Details');
      expect(task.status).toBe('in_progress');
      expect(task.priority).toBe('high');
      expect(task.dueDate).toBe('2023-12-31T00:00:00.000Z');
    });
  });

  describe('getAll() & findById()', () => {
    test('should return all created tasks', () => {
      taskService.create({ title: 'Task 1' });
      taskService.create({ title: 'Task 2' });
      const tasks = taskService.getAll();
      expect(tasks.length).toBe(2);
    });

    test('should find task by valid id', () => {
      const created = taskService.create({ title: 'Find Me' });
      const found = taskService.findById(created.id);
      expect(found).not.toBeUndefined();
      expect(found.title).toBe('Find Me');
    });

    test('should return undefined for invalid id', () => {
      const found = taskService.findById('invalid-id');
      expect(found).toBeUndefined();
    });
  });

  describe('getByStatus()', () => {
    test('should filter tasks by status', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'done' });
      
      const doneTasks = taskService.getByStatus('done');
      expect(doneTasks.length).toBe(1);
      expect(doneTasks[0].title).toBe('Task 2');
    });
  });

  describe('getPaginated()', () => {
    test('should paginate tasks properly', () => {
      for (let i = 1; i <= 5; i++) {
        taskService.create({ title: `Task ${i}` });
      }
      
      const page1 = taskService.getPaginated(1, 2);
      expect(page1.length).toBe(2);
      expect(page1[0].title).toBe('Task 1');
      expect(page1[1].title).toBe('Task 2');

      const page3 = taskService.getPaginated(3, 2);
      expect(page3.length).toBe(1);
      expect(page3[0].title).toBe('Task 5');
    });
  });

  describe('update()', () => {
    test('should update existing task', () => {
      const task = taskService.create({ title: 'Old Title' });
      const updated = taskService.update(task.id, { title: 'New Title' });
      expect(updated.title).toBe('New Title');
    });

    test('should return null when updating non-existent task', () => {
      const updated = taskService.update('invalid-id', { title: 'New Title' });
      expect(updated).toBeNull();
    });
  });

  describe('remove()', () => {
    test('should remove an existing task', () => {
      const task = taskService.create({ title: 'To Delete' });
      const result = taskService.remove(task.id);
      expect(result).toBe(true);
      expect(taskService.getAll().length).toBe(0);
    });

    test('should return false when removing non-existent task', () => {
      const result = taskService.remove('invalid-id');
      expect(result).toBe(false);
    });
  });

  describe('completeTask()', () => {
    test('should mark task as done and set completion time', () => {
      const task = taskService.create({ title: 'Finish Me' });
      const completed = taskService.completeTask(task.id);
      expect(completed.status).toBe('done');
      expect(completed.completedAt).not.toBeNull();
    });

    test('should return null when completing non-existent task', () => {
      const completed = taskService.completeTask('invalid-id');
      expect(completed).toBeNull();
    });
  });

  describe('assignTask()', () => {
    test('should assign a user to the task', () => {
      const task = taskService.create({ title: 'Assign Me' });
      const assigned = taskService.assignTask(task.id, 'Alice');
      expect(assigned.assignee).toBe('Alice');
    });

    test('should throw error for empty assignee', () => {
      const task = taskService.create({ title: 'Assign Me' });
      expect(() => {
        taskService.assignTask(task.id, '   ');
      }).toThrow('Invalid assignee');
    });

    test('should return null when assigning non-existent task', () => {
      const assigned = taskService.assignTask('invalid-id', 'Alice');
      expect(assigned).toBeNull();
    });
  });

  describe('getStats()', () => {
    test('should return correct counts and overdue stats', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });
      taskService.create({ 
        title: 'Overdue Task', 
        status: 'todo', 
        dueDate: '2020-01-01T00:00:00.000Z' // Past date
      });

      const stats = taskService.getStats();
      expect(stats.todo).toBe(2);
      expect(stats.in_progress).toBe(1);
      expect(stats.done).toBe(1);
      expect(stats.overdue).toBe(1);
    });
  });
});

