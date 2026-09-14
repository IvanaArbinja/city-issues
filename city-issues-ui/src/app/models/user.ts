export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  roleId: number;
  roleName: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserCreateRequest {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  roleId: number;
}

export interface UserUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  roleId: number;
  active: boolean;
}