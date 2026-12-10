import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { InitialsPipe } from '../../core/pipes/initials.pipe';
import { SidebarMenuService } from '../services/sibear-menu.service';
import { AuthCookieService } from '../../features/user/services/auth-cookie.service';
import { MenuItem } from './sidebar.interface';
import { UserRole } from '../../features/user/models/user.interface';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, InitialsPipe],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  private readonly authCookieService = inject(AuthCookieService);
  private readonly sidebarState = inject(SidebarMenuService);
  private readonly router = inject(Router);

  isUserMenuOpen = signal<boolean>(false);
  isMobileMenuOpen = this.sidebarState.isMobileMenuOpen;

  // Controla qué ítem con submenú está abierto (por defecto 'produc-lotes' si está activo)
  expandedMenuId = signal<string | null>('inicio');

  user = signal({
    name: this.authCookieService.getEmail(),
    role: this.authCookieService.userRole(),
    avatarInitials: this.authCookieService.getEmail(),
  });

  private readonly adminMenu: MenuItem[] = [
    { id: 'inicio', label: 'Inicio', icon: 'home', route: '/start' },
    { id: 'dashboard', label: 'Dashboard General', icon: 'dashboard', route: '/dashboard' },
    { id: 'produc-lotes', label: 'Producción y Lotes', icon: 'precision_manufacturing',
      children: [
        {
          id: 'sub-lotes',
          label: 'Lotes',
          icon: 'qr_code_2',
          route: '/batchs',
          queryParams: { tab: 'lotes' },
        },
        {
          id: 'sub-ordenes',
          label: 'Ordenes de Producción',
          icon: 'factory',
          route: '/production-orders',
          queryParams: { tab: 'ordenes' },
        },
        {
          id: 'sub-productos',
          label: 'Productos',
          icon: 'inventory_2',
          route: '/products',
          queryParams: { tab: 'productos' },
        },
      ],
    },
    { id: 'inventario-fefo', label: 'Inventario / FEFO', icon: 'inventory',
      children: [
        {
          id: 'sub-hd-inventory',
          label: 'Inventario',
          icon: 'warehouse',
          route: '/hq-inventory',
          queryParams: { tab: 'inventario' },
        },
        {
          id: 'sub-inven-movement',
          label: 'Movimientos',
          icon: 'swap_horiz',
          route: '/inventory-movements',
          queryParams: { tab: 'movimientos' },
        },
      ],
    },
    { id: 'control-calidad', label: 'Control de Calidad', icon: 'verified', route: '/quality-inspection' },
    { id: 'despacho-mapa', label: 'Despachos y Mapa', icon: 'map',
      children: [
        {
          id: 'sub-locaciones',
          label: 'Locaciones',
          icon: 'location_on',
          route: '/location',
          queryParams: { tab: 'locaciones' },
        },
        {
          id: 'sub-despachos',
          label: 'Mapa de despachos',
          icon: 'route',
          route: '/dispatch',
          queryParams: { tab: 'despachos' },
        },
      ],
    },
    { id: 'reclamaciones', label: 'Reclamaciones', icon: 'support_agent', route: '/claims' },
    { id: 'reportesPDF/XLS', label: 'Reportes PDF/XLS', icon: 'assessment', route: '/reports' },
    { id: 'usuarios', label: 'Usuarios', icon: 'person', route: '/my-perfil' },
  ];

  private readonly qualityMenu: MenuItem[] = [
    { id: 'inicio', label: 'Inicio', icon: 'home', route: '/start' },
    { id: 'control-calidad', label: 'Control de Calidad', icon: 'verified', route: '/quality-inspection' },
    { id: 'reclamaciones', label: 'Reclamaciones', icon: 'support_agent', route: '/claims' },
  ];

  private readonly operatorMenu: MenuItem[] = [
    { id: 'inicio', label: 'Inicio', icon: 'home', route: '/start' },
    { id: 'produc-lotes', label: 'Producción y Lotes', icon: 'precision_manufacturing',
      children: [
        {
          id: 'sub-lotes',
          label: 'Lotes',
          icon: 'qr_code_2',
          route: '/batchs',
          queryParams: { tab: 'lotes' },
        },
        {
          id: 'sub-ordenes',
          label: 'Ordenes de Producción',
          icon: 'factory',
          route: '/production-orders',
          queryParams: { tab: 'ordenes' },
        },
        {
          id: 'sub-productos',
          label: 'Productos',
          icon: 'inventory_2',
          route: '/products',
          queryParams: { tab: 'productos' },
        },
      ],
    },
    { id: 'inventario-fefo', label: 'Inventario / FEFO', icon: 'inventory',
      children: [
        {
          id: 'sub-hd-inventory',
          label: 'Inventario',
          icon: 'warehouse',
          route: '/hq-inventory',
          queryParams: { tab: 'inventario' },
        },
        {
          id: 'sub-inven-movement',
          label: 'Movimientos',
          icon: 'swap_horiz',
          route: '/inventory-movements',
          queryParams: { tab: 'movimientos' },
        },
      ],
    },
    { id: 'despacho-mapa', label: 'Despachos y Mapa', icon: 'map',
      children: [
        {
          id: 'sub-locaciones',
          label: 'Locaciones',
          icon: 'location_on',
          route: '/location',
          queryParams: { tab: 'locaciones' },
        },
        {
          id: 'sub-despachos',
          label: 'Mapa de despachos',
          icon: 'route',
          route: '/dispatch',
          queryParams: { tab: 'despachos' },
        },
      ],
    },
  ];

  gestionMenu = computed<MenuItem[]>(() => {
    const role = this.user().role;
    switch (role) {
      case UserRole.ADMIN:
        return this.adminMenu;

      case UserRole.OPERARIO:
        return this.operatorMenu;

      case UserRole.CALIDAD:
        return this.qualityMenu;

      default:
        return [];
  }
  });

  toggleSubmenu(menuId: string) {
    this.expandedMenuId.update(current => (current === menuId ? null : menuId));
  }

  isSubmenuOpen(menuId: string): boolean {
    return this.expandedMenuId() === menuId || this.isParentRouteActive(menuId);
  }

  // Mantiene visualmente marcado el padre si el usuario está en /production
  isParentRouteActive(menuId: string): boolean {
    if (menuId === 'produc-lotes') {
      return this.router.url.startsWith('/production');
    }
    return false;
  }

  toggleUserMenu() {
    this.isUserMenuOpen.update(open => !open);
  }

  logout() {
    this.authCookieService.logout();
    this.router.navigate(['/login']);
  }

  closeMenu(): void {
    this.isUserMenuOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile')) {
      this.closeMenu();
    }
  }

  closeMobileMenu() {
    this.sidebarState.closeMobileMenu();
  }
}
