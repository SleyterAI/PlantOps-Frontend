import { Component, input, output } from '@angular/core';

export type ToastType = 'success' | 'unsubscribe';

@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
})
export class ToastComponent {
  message = input<string | null>(null);
  type = input<ToastType>('success');
  title = input<string | null>(null);
  close = output<void>();
}
