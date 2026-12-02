import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { UserService } from '../../services/user.service';
import { UserRequest, UserResponse } from '../../models/user.interface';
import { UserFormModalComponent } from '../../components/user-form-modal/user-form-modal.component';
import { RoleFormModalComponent, RoleSubmitEvent } from '../../components/role-form-modal/role-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-user',
  imports: [UserFormModalComponent, RoleFormModalComponent, ToastComponent],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css',
})
export class UserComponent implements OnDestroy {
  private readonly userService = inject(UserService);

  readonly userResource = rxResource<UserResponse[], void>({
    stream: () => this.userService.getAllUser()
  });

  isCreateModalOpen = signal(false);
  editingRoleUser = signal<UserResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  openCreateModal(): void {
    this.isCreateModalOpen.set(true);
  }

  closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
  }

  onSaveUser(request: UserRequest): void {
    this.userService.createUser(request).subscribe({
      next: (res) => {
        this.closeCreateModal();
        this.userResource.reload();
        this.showToast(res.message || 'Usuario registrado correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al registrar usuario:', err);
        this.showToast(err?.error?.message || 'No se pudo registrar el usuario.', 'unsubscribe');
      }
    });
  }

  onChangeRole(user: UserResponse): void {
    this.editingRoleUser.set({ ...user });
  }

  closeRoleModal(): void {
    this.editingRoleUser.set(null);
  }

  onSaveRole({ userId, role }: RoleSubmitEvent): void {
    this.userService.updateRole(userId, role).subscribe({
      next: (res) => {
        this.closeRoleModal();
        this.userResource.reload();
        this.showToast(res.message || `Rol actualizado a ${res.role}.`, 'success');
      },
      error: (err) => {
        console.error('Error al actualizar rol:', err);
        this.showToast(err?.error?.message || 'No se pudo actualizar el rol.', 'unsubscribe');
      }
    });
  }

  onDelete(user: UserResponse): void {
    this.userService.deleteUser(user.id).subscribe({
      next: (res) => {
        this.userResource.reload();
        this.showToast(res.message || `Usuario "${user.username}" eliminado.`, 'unsubscribe');
      },
      error: (err) => {
        console.error('Error al eliminar usuario:', err);
        this.showToast(err?.error?.message || 'No se pudo eliminar el usuario.', 'unsubscribe');
      }
    });
  }

  dismissToast(): void {
    this.toastMessage.set(null);
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
  }

  private showToast(message: string, type: ToastType): void {
    this.dismissToast();
    this.toastType.set(type);
    this.toastMessage.set(message);

    this.toastTimeout = setTimeout(() => {
      this.toastMessage.set(null);
    }, 3500);
  }

  ngOnDestroy(): void {
    this.dismissToast();
  }
}
