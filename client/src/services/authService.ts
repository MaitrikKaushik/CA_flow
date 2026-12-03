import { apiRequest, setAuthToken } from './apiClient';

export interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  businesses: {
    id: string;
    name: string;
    legalName: string;
    gstin: string;
    pan: string;
    city: string;
    state: string;
    role: 'OWNER' | 'ACCOUNTANT' | 'REVIEWER';
    permissions: any;
  }[];
  token: string;
}

export class AuthService {
  static async login(email: string, password = 'Password123!'): Promise<LoginResponse> {
    const data = await apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.token);
    return data;
  }

  static async getMe() {
    return apiRequest<{ user: any; businesses: any[] }>('/auth/me');
  }

  static logout() {
    setAuthToken(null);
  }
}
