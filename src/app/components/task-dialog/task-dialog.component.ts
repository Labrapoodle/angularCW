import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { ITask } from '../../interfaces';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatIcon
  ],
  templateUrl: './task-dialog.component.html',
  styleUrl: './task-dialog.component.scss'
})
export class TaskDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<TaskDialogComponent>);
  data = inject(MAT_DIALOG_DATA);
  canEdit = true;

  taskForm!: FormGroup;
  constructor() {
  this.taskForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    projectId: [null, Validators.required],
    status: ['new'],
    priority: ['medium'],
    assigneeId: [null],
    dueDate: [null]
  });
}
  projects$ = this.projectService.getProjects();
  users$ = this.authService.getUsers();

  ngOnInit() {

    this.canEdit = this.data.canEdit !== undefined ? this.data.canEdit : true;

    if (this.data.task) {
      this.taskForm.patchValue({
        title: this.data.task.title,
        description: this.data.task.description,
        projectId: this.data.task.projectId,
        status: this.data.task.status,
        priority: this.data.task.priority,
        assigneeId: this.data.task.assigneeId,
        dueDate: this.data.task.dueDate
      });
      if (!this.canEdit) {
        this.taskForm.disable();
      }
    }
}

  onSave() {
    if (this.taskForm.valid) {
      const taskData = this.taskForm.value;
      
      if (this.data.task) {
        this.taskService.updateTask(this.data.task.id, taskData).subscribe(() => {
          this.dialogRef.close(true);
        });
      } else {
        this.taskService.createTask(taskData).subscribe(() => {
          this.dialogRef.close(true);
        });
      }
    }
  }

  onDelete() {
    if (this.data.task && confirm('Удалить задачу?')) {
      this.taskService.deleteTask(this.data.task.id).subscribe(() => {
        this.dialogRef.close(true);
      });
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}