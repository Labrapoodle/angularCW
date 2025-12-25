import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { ITask, IComment, IFilter } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasksSubject = new BehaviorSubject<ITask[]>([
    { id: 1, title: 'Создать дизайн', description: 'Разработать макеты', status: 'done', priority: 'high', assigneeId: 2, projectId: 1, dueDate: new Date('2024-03-01'), createdAt: new Date('2024-01-02') },
    { id: 2, title: 'Настроить сервер', description: 'Развернуть приложение', status: 'in-progress', priority: 'critical', assigneeId: 2, projectId: 1, dueDate: new Date('2024-03-15'), createdAt: new Date('2024-01-03') },
    { id: 3, title: 'Написать тесты', description: 'Unit и интеграционные тесты', status: 'new', priority: 'medium', assigneeId: null, projectId: 1, dueDate: new Date('2024-03-20'), createdAt: new Date('2024-01-04') },
    { id: 4, title: 'Исправить баги', description: 'Критические ошибки в API', status: 'suspended', priority: 'high', assigneeId: 2, projectId: 2, dueDate: new Date('2024-03-10'), createdAt: new Date('2024-01-05') }
  ]);

  private commentsSubject = new BehaviorSubject<IComment[]>([
    { id: 1, taskId: 1, userId: 1, content: 'Начал работу', createdAt: new Date('2024-01-02') },
    { id: 2, taskId: 1, userId: 2, content: 'Готово для ревью', createdAt: new Date('2024-01-03') }
  ]);

  tasks$ = this.tasksSubject.asObservable();
  comments$ = this.commentsSubject.asObservable();

  getTasks(filter?: IFilter): Observable<ITask[]> {
    return this.tasks$.pipe(
      map(tasks => {
        if (!filter) return tasks;
        
        return tasks.filter(task => {
          if (filter.projectId && task.projectId !== filter.projectId) return false;
          if (filter.status && task.status !== filter.status) return false;
          if (filter.assigneeId && task.assigneeId !== filter.assigneeId) return false;
          return true;
        });
      }),
      delay(300)
    );
  }

  getTask(id: number): Observable<ITask | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(t => t.id === id))
    );
  }

  createTask(task: Omit<ITask, 'id' | 'createdAt'>): Observable<ITask> {
    const newTask: ITask = {
      ...task,
      id: this.generateTaskId(),
      createdAt: new Date()
    };
    
    const tasks = [...this.tasksSubject.value, newTask];
    this.tasksSubject.next(tasks);
    return of(newTask).pipe(delay(300));
  }

  updateTask(id: number, updates: Partial<ITask>): Observable<boolean> {
    const tasks = this.tasksSubject.value.map(task => 
      task.id === id ? { ...task, ...updates } : task
    );
    this.tasksSubject.next(tasks);
    return of(true).pipe(delay(200));
  }

  deleteTask(id: number): Observable<boolean> {
    const tasks = this.tasksSubject.value.filter(task => task.id !== id);
    this.tasksSubject.next(tasks);
    return of(true).pipe(delay(200));
  }

  addComment(taskId: number, userId: number, content: string): Observable<IComment> {
    const newComment: IComment = {
      id: this.generateCommentId(),
      taskId,
      userId,
      content,
      createdAt: new Date()
    };
    
    const comments = [...this.commentsSubject.value, newComment];
    this.commentsSubject.next(comments);
    return of(newComment).pipe(delay(200));
  }

  getTaskComments(taskId: number): Observable<IComment[]> {
    return this.comments$.pipe(
      map(comments => comments.filter(c => c.taskId === taskId)),
      delay(200)
    );
  }

  private generateTaskId(): number {
    const tasks = this.tasksSubject.value;
    return tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
  }

  private generateCommentId(): number {
    const comments = this.commentsSubject.value;
    return comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1;
  }
}