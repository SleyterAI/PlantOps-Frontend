export interface MenuSubItem {
  id: string;
  label: string;
  icon?: string;
  route: string;
  queryParams?: Record<string, string>;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  children?: MenuSubItem[];
}
