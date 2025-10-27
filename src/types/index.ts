// User Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}

export interface UserFormData {
  first_name: string;
  last_name: string;
  email: string;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  token: string | null;
  user: User | null;
}

// User State Types
export interface UsersState {
  allUsers: User[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  perPage: number;
  total: number;
}

// API Response Types
export interface ApiUsersResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}

export interface ApiUserResponse {
  id?: number;
  first_name?: string;
  last_name?: string;
  name?: string;
  email: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Redux Store Type
export interface RootState {
  auth: AuthState;
  users: UsersState;
}

// Component Props Types
export interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export interface UserModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: UserFormData) => void;
  user: User | null;
  mode: 'create' | 'edit';
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
}

// Pagination Types
export interface PaginationInfo {
  paginatedUsers: User[];
  totalPages: number;
  total: number;
}

// View Mode Type
export type ViewMode = 'table' | 'card';