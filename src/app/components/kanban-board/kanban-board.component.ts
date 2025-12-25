import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { CdkDragDrop, CdkDrag, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { TaskDialogComponent } from '../task-dialog/task-dialog.component';
import { ITask, IFilter } from '../../interfaces';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CdkDropList,
    CdkDrag,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.scss'
})
export class KanbanBoardComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  canEditTasks = false;
  
  tasks: ITask[] = [];
  statuses = ['new', 'in-progress', 'suspended', 'done'];
  projects$ = this.projectService.getProjects();
  filteredTasks: ITask[] = [];
  selectedProjectId: number | null = null;
  
  users$ = this.authService.getUsers();

  ngOnInit() {
    this.loadTasks();
    this.authService.currentUser$.subscribe(user => {
    this.canEditTasks = this.authService.canEditTasks();
  });
  }

  loadTasks() {
    const filter: IFilter = { 
      projectId: this.selectedProjectId,
      status: null,
      assigneeId: null 
    };
  
    this.taskService.getTasks(filter).subscribe(tasks => {
      this.tasks = tasks;
    });
  }

  getTasksByStatus(status: string): ITask[] {
    return this.tasks.filter(task => task.status === status);
  }

  getStatusLabel(status: string): string {
    const labels: {[key: string]: string} = {
      'new': 'Новые',
      'in-progress': 'В работе',
      'suspended': 'Приостановлены',
      'done': 'Выполнены'
    };
    return labels[status] || status;
  }

  getPriorityLabel(priority: string): string {
    const labels: {[key: string]: string} = {
      'low': 'Низкий',
      'medium': 'Средний',
      'high': 'Высокий',
      'critical': 'Критический'
    };
    return labels[priority] || priority;
  }

  getAssigneeName(userId: number | null): string {
    // В реальном приложении здесь был бы запрос к сервису пользователей
    return userId ? `Пользователь ${userId}` : 'Не назначен';
  }

  drop(event: CdkDragDrop<ITask[]>) {
    if (!this.canEditTasks) {
      alert('Только разработчики и администраторы могут менять статусы задач');
      return;
    }
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      
      const task = event.container.data[event.currentIndex];
      const newStatus = event.container.id as ITask['status'];
      
      this.taskService.updateTask(task.id, { status: newStatus }).subscribe();
    }
  }

  getConnectedLists(status: string): string[] {
    return this.statuses.filter(s => s !== status);
  }

  onProjectChange(projectId: number | null) {
    this.selectedProjectId = projectId;
    this.loadTasks();
  }

  openTaskDialog(task?: ITask) {

    if (task && !this.canEditTasks) {
      alert('Только разработчики и администраторы могут редактировать задачи');
      return;
    }

    if (!task && !this.canEditTasks) {
      alert('Только разработчики и администраторы могут создавать задачи');
      return;
    }

    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '500px',
      data: { task,
        canEdit: this.canEditTasks
       }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks();
      }
    });
  }
}