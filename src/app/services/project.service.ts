// app/services/project.service.ts
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { IProject } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private projectsSubject = new BehaviorSubject<IProject[]>([
    { id: 1, name: 'Веб-приложение', description: 'Разработка веб-приложения', createdBy: 1, createdAt: new Date('2024-01-01') },
    { id: 2, name: 'Мобильное приложение', description: 'Разработка мобильного приложения', createdBy: 1, createdAt: new Date('2024-01-15') },
    { id: 3, name: 'База данных', description: 'Оптимизация базы данных', createdBy: 2, createdAt: new Date('2024-02-01') }
  ]);

  projects$ = this.projectsSubject.asObservable();

  getProjects(): Observable<IProject[]> {
    return this.projects$.pipe(delay(300));
  }

  getProject(id: number): Observable<IProject | undefined> {
    return this.projects$.pipe(
      map(projects => projects.find(p => p.id === id))
    );
  }

  createProject(project: Omit<IProject, 'id' | 'createdAt'>): Observable<IProject> {
    const newProject: IProject = {
      ...project,
      id: this.generateId(),
      createdAt: new Date()
    };
    
    const projects = [...this.projectsSubject.value, newProject];
    this.projectsSubject.next(projects);
    return of(newProject).pipe(delay(500));
  }

  updateProject(id: number, updates: Partial<IProject>): Observable<boolean> {
    const projects = this.projectsSubject.value.map(project => 
      project.id === id ? { ...project, ...updates } : project
    );
    this.projectsSubject.next(projects);
    return of(true).pipe(delay(300));
  }

  deleteProject(id: number): Observable<boolean> {
    const projects = this.projectsSubject.value.filter(project => project.id !== id);
    this.projectsSubject.next(projects);
    return of(true).pipe(delay(300));
  }

  private generateId(): number {
    const projects = this.projectsSubject.value;
    return projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
  }
}