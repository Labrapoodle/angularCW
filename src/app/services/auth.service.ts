
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { IUser } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUserSubject = new BehaviorSubject<IUser | null>(null);
  private users: IUser[] = [
    { id: 1, username: 'admin', email: 'admin@test.com', role: 'admin' },
    { id: 2, username: 'dev1', email: 'dev1@test.com', role: 'developer' },
    { id: 3, username: 'observer1', email: 'observer@test.com', role: 'observer' }
  ];

  get currentUser$() {
    return this._currentUserSubject.asObservable();
  }

  getUsers(): Observable<IUser[]> {
    return of(this.users).pipe(delay(300));
  }

  // Метод регистрации
  register(username: string, email: string, password: string, role: string): Observable<boolean> {
    // Проверяем, нет ли уже пользователя с таким email
    if (this.users.find(u => u.email === email)) {
      return of(false).pipe(delay(500)); // Email уже занят
    }

    const newUser: IUser = {
      id: this.users.length + 1,
      username,
      email,
      role: role as IUser['role']
    };
    
    // Сохраняем пользователя
    this.users.push(newUser);
    
    // Сохраняем данные для входа
    const userCredentials = {
      email: email,
      password: password, // Сохраняем пароль для будущей проверки
      username: username
    };
    
    // Сохраняем в localStorage
    const existingCredentials = this.getStoredCredentials();
    existingCredentials.push(userCredentials);
    localStorage.setItem('userCredentials', JSON.stringify(existingCredentials));
    
    // Автоматически логиним после регистрации
    this._currentUserSubject.next(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    return of(true).pipe(delay(500));
  }

  // Метод входа
  login(email: string, password: string): Observable<boolean> {
    // Сначала ищем в предустановленных пользователях
    const predefinedUser = this.users.find(u => u.email === email && password === 'test123');
    
    if (predefinedUser) {
      this._currentUserSubject.next(predefinedUser);
      localStorage.setItem('currentUser', JSON.stringify(predefinedUser));
      return of(true).pipe(delay(500));
    }
    
    // Если не нашли в предустановленных, проверяем зарегистрированных пользователей
    const storedCredentials = this.getStoredCredentials();
    const userCredential = storedCredentials.find(cred => cred.email === email && cred.password === password);
    
    if (userCredential) {
      // Создаем пользователя на основе сохраненных данных
      const registeredUser = this.users.find(u => u.email === email) || {
        id: this.users.length + 1,
        username: userCredential.username,
        email: userCredential.email,
        role: 'developer' as const // По умолчанию
      };
      
      // Если пользователя еще нет в массиве, добавляем
      if (!this.users.find(u => u.email === email)) {
        this.users.push(registeredUser);
      }
      
      this._currentUserSubject.next(registeredUser);
      localStorage.setItem('currentUser', JSON.stringify(registeredUser));
      return of(true).pipe(delay(500));
    }
    
    return of(false).pipe(delay(500));
  }

  // Вспомогательный метод для получения сохраненных учетных данных
  private getStoredCredentials(): any[] {
    const stored = localStorage.getItem('userCredentials');
    return stored ? JSON.parse(stored) : [];
  }

  logout(): void {
    this._currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
  }

  isAuthenticated(): boolean {
    return !!this._currentUserSubject.value;
  }

  isAdmin(): boolean {
    return this._currentUserSubject.value?.role === 'admin';
  }

  canEditTasks(): boolean {
  const user = this._currentUserSubject.value;
  if (!user) return false;
  
  // Только admin и developer могут редактировать задачи
  return user.role === 'admin' || user.role === 'developer';
}

canManageProjects(): boolean {
  const user = this._currentUserSubject.value;
  if (!user) return false;
  
  // Только admin может управлять проектами
  return user.role === 'admin';
}

canManageUsers(): boolean {
  const user = this._currentUserSubject.value;
  if (!user) return false;
  
  // Только admin может управлять пользователями
  return user.role === 'admin';
}
}