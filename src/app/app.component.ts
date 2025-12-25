import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, NavigationEnd } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider'
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';
import { IUser } from './interfaces';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
    
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  canManageProjects = false;
  canManageUsers = false;

  currentUser: IUser | null = null;
  isAdmin = false;
  showAuthLinks = true;

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAdmin = user?.role === 'admin';
      this.canManageProjects = this.authService.canManageProjects();
      this.canManageUsers = this.authService.canManageUsers();
    });
      // Проверяем localStorage при загрузке
    const storedUser = localStorage.getItem('current  User');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      // Логиним пользователя через сервис
      this.authService.login(user.email, 'test123').subscribe(success => {
        if (!success) {
          this.router.navigate(['/login']);
        }
      });
    }
      // Скрываем кнопки авторизации на страницах логина/регистрации
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe((event: any) => {
          this.showAuthLinks = !['/login', '/register'].includes(event.url);
        });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
