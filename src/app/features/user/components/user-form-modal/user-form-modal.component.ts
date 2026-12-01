import { Component, effect, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserRequest } from '../../models/user.interface';

@Component({
  selector: 'app-user-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './user-form-modal.component.html',
  styleUrl: './user-form-modal.component.css'
})
export class UserFormModalComponent {
  private fb = inject(FormBuilder);

  save = output<UserRequest>();
  cancel = output<void>();

  submitted = signal(false);

  form = this.fb.group({
    username: this.fb.nonNullable.control('', [Validators.required]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    password: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(6)])
  });

  constructor() {
    effect(() => {
      this.submitted.set(false);
      this.form.reset({
        username: '',
        email: '',
        password: ''
      });
    });
  }

  hasError(controlName: keyof typeof this.form.controls, errorName?: string): boolean {
    const control = this.form.controls[controlName];
    if (!control || !(control.touched || control.dirty || this.submitted())) {
      return false;
    }
    if (!errorName) {
      return control.invalid;
    }
    return control.hasError(errorName);
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const request: UserRequest = {
      username: raw.username.trim(),
      email: raw.email.trim(),
      password: raw.password
    };

    this.save.emit(request);
  }
}
