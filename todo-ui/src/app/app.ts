import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';

interface TodoItem {
  id: number;
  title: string;
  isCompleted: boolean;
  priority: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    TableModule,
    CheckboxModule,
    TagModule,
    SelectModule
  ],
  template: `
    <div style="max-width: 800px; margin: 0 auto;">
      <p-card header="To-Do Uygulaması" subheader=".NET Core + Angular + PrimeNG (Aura Tema)">
        
        <div style="display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
          <input
            pInputText
            type="text"
            [(ngModel)]="newTitle"
            placeholder="Yeni görev yaz..."
            style="flex: 1; min-width: 220px;"
            (keyup.enter)="addTodo()"
          />

          <p-select
            [options]="priorities"
            [(ngModel)]="newPriority"
            placeholder="Öncelik seç"
            style="width: 150px;"
          />

          <p-button
            label="Ekle"
            icon="pi pi-plus"
            (onClick)="addTodo()"
          />
        </div>

        <p-table [value]="todos" [tableStyle]="{ 'min-width': '100%' }">
          <ng-template #header>
            <tr>
              <th style="width: 4rem;">Bitti</th>
              <th>Görev</th>
              <th style="width: 9rem;">Öncelik</th>
              <th style="width: 5rem;">Sil</th>
            </tr>
          </ng-template>

          <ng-template #body let-todo>
            <tr>
              <td>
                <p-checkbox
                  [binary]="true"
                  [(ngModel)]="todo.isCompleted"
                  (onChange)="toggleTodo(todo)"
                />
              </td>
              <td [style.text-decoration]="todo.isCompleted ? 'line-through' : 'none'">
                {{ todo.title }}
              </td>
              <td>
                <p-tag
                  [value]="todo.priority"
                  [severity]="getSeverity(todo.priority)"
                />
              </td>
              <td>
                <p-button
                  icon="pi pi-trash"
                  severity="danger"
                  [text]="true"
                  (onClick)="deleteTodo(todo.id)"
                />
              </td>
            </tr>
          </ng-template>
        </p-table>

      </p-card>
    </div>
  `
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7136/api/todos';

  todos: TodoItem[] = [];
  newTitle = '';
  newPriority = 'Orta';
  priorities = ['Düşük', 'Orta', 'Yüksek'];

  ngOnInit() {
    this.loadTodos();
  }

  loadTodos() {
    this.http.get<TodoItem[]>(this.apiUrl).subscribe({
      next: (data) => (this.todos = data),
      error: (err) => console.error('Liste çekilemedi:', err)
    });
  }

  addTodo() {
    if (!this.newTitle.trim()) return;

    this.http.post<TodoItem>(this.apiUrl, {
      title: this.newTitle,
      priority: this.newPriority
    }).subscribe({
      next: () => {
        this.newTitle = '';
        this.loadTodos();
      },
      error: (err) => console.error('Eklenemedi:', err)
    });
  }

  toggleTodo(todo: TodoItem) {
    this.http.put<TodoItem>(`${this.apiUrl}/${todo.id}`, {
      isCompleted: todo.isCompleted
    }).subscribe({
      error: (err) => console.error('Güncellenemedi:', err)
    });
  }

  deleteTodo(id: number) {
    this.http.delete(`${this.apiUrl}/${id}`).subscribe({
      next: () => this.loadTodos(),
      error: (err) => console.error('Silinemedi:', err)
    });
  }

  getSeverity(priority: string): 'success' | 'warn' | 'danger' | 'info' {
    if (priority === 'Yüksek') return 'danger';
    if (priority === 'Orta') return 'warn';
    return 'info';
  }
}