import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';
import { ITask } from '../interfaces';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
  });

  it('должен быть создан', () => {
    expect(service).toBeTruthy();
  });

  it('должен возвращать список задач', (done) => {
    service.getTasks().subscribe(tasks => {
      expect(tasks.length).toBeGreaterThan(0);
      expect(tasks[0].title).toBeDefined();
      done();
    });
  });

  it('должен фильтровать задачи по проекту', (done) => {
    const filter = { projectId: 1, status: null, assigneeId: null};
    service.getTasks(filter).subscribe(tasks => {
      const allFromProject1 = tasks.every(task => task.projectId === 1);
      expect(allFromProject1).toBeTrue();
      done();
    });
  });

  it('должен создавать новую задачу', (done) => {
    const newTask: Omit<ITask, 'id' | 'createdAt'> = {
      title: 'Тестовая задача',
      description: 'Описание тестовой задачи',
      status: 'new',
      priority: 'medium',
      assigneeId: null,
      projectId: 1,
      dueDate: null
    };

    service.createTask(newTask).subscribe(task => {
      expect(task.id).toBeDefined();
      expect(task.title).toBe('Тестовая задача');
      expect(task.createdAt).toBeDefined();
      done();
    });
  });

  it('должен обновлять задачу', (done) => {
    const taskId = 1;
    const updates = { title: 'Обновленное название' };

    service.updateTask(taskId, updates).subscribe(success => {
      expect(success).toBeTrue();
      
      service.getTask(taskId).subscribe(task => {
        expect(task?.title).toBe('Обновленное название');
        done();
      });
    });
  });

  it('должен добавлять комментарий к задаче', (done) => {
    service.addComment(1, 1, 'Тестовый комментарий').subscribe(comment => {
      expect(comment.id).toBeDefined();
      expect(comment.content).toBe('Тестовый комментарий');
      expect(comment.taskId).toBe(1);
      done();
    });
  });
});