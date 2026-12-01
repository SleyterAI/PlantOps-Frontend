import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Role, UserResponse } from '../../models/user.interface';

export interface RoleSubmitEvent {
  userId: number;
  role: Role;
}

@Component({
  selector: 'app-role-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './role-form-modal.component.html',
  styleUrl: './role-form-modal.component.css'
})
export class RoleFormModalComponent {
  private fb = inject(FormBuilder);

  user = input<UserResponse | null>(null);
  save = output<RoleSubmitEvent>();
  cancel = output<void>();

  readonly roles = [Role.ADMIN, Role.OPERARIO, Role.CALIDAD];
  submitted = signal(false);

  form = this.fb.group({
    role: this.fb.control<Role | null>(null, [Validators.required])
  });

  constructor() {
    effect(() => {
      const currentUser = this.user();
      this.submitted.set(false);
      this.form.patchValue({
        role: currentUser?.role ?? null
      });
    });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    const currentUser = this.user();
    const selectedRole = this.form.value.role;

    if (!currentUser || this.form.invalid || selectedRole == null) {
      return;
    }

    this.save.emit({
      userId: currentUser.id,
      role: selectedRole
    });
  }
}
