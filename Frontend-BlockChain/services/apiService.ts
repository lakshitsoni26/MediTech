import type { User, PharmacistRegistrationData, DoctorRegistrationData, Prescription, VerificationResult } from '../types';
import { Role } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getAuthToken();
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    
    const config: RequestInit = {
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  private getAuthToken(): string | null {
    return sessionStorage.getItem('medi_chain_auth_token');
  }

  private setAuthToken(token: string): void {
    sessionStorage.setItem('medi_chain_auth_token', token);
  }

  private removeAuthToken(): void {
    sessionStorage.removeItem('medi_chain_auth_token');
  }

  // Auth endpoints
  async login(username: string, password: string): Promise<{ user: User; token: string }> {
    const response = await this.request<{ accessToken: string; refreshToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    // Normalize the role from backend (UPPERCASE) to frontend format (PascalCase)
    const normalizedUser = {
      ...response.user,
      role: this.normalizeRole(response.user.role)
    };
    
    this.setAuthToken(response.accessToken);
    return { user: normalizedUser, token: response.accessToken };
  }

  async registerDoctor(data: DoctorRegistrationData): Promise<void> {
    await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...data, role: 'doctor' }),
    });
  }

  async registerPharmacist(data: PharmacistRegistrationData): Promise<void> {
    await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...data, role: 'pharmacist' }),
    });
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.warn('Logout request failed, but clearing local token');
    } finally {
      this.removeAuthToken();
    }
  }

  async getCurrentUser(): Promise<User> {
    return await this.request<User>('/auth/me');
  }

  // Prescription endpoints
  async uploadPrescription(file: File, metadata: any): Promise<Prescription> {
    const formData = new FormData();
    formData.append('prescription', file);
    formData.append('metadata', JSON.stringify(metadata));

    return await this.request<Prescription>('/prescriptions/upload', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  }

  async getPrescriptions(): Promise<Prescription[]> {
    return await this.request<Prescription[]>('/prescriptions');
  }

  async verifyPrescription(prescriptionId: string): Promise<VerificationResult> {
    // Note: This endpoint expects a hash, not prescriptionId
    // The frontend should pass the prescription hash instead
    return await this.request<VerificationResult>(`/verify?hash=${prescriptionId}`, {
      method: 'GET',
    });
  }

  // AI endpoints
  async generatePrescription(patientData: any): Promise<{ prescription: string }> {
    return await this.request<{ prescription: string }>('/ai/generate-prescription', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  }

  // User management
  async getUsers(): Promise<User[]> {
    return await this.request<User[]>('/users');
  }

  async getDoctors(): Promise<User[]> {
    return await this.request<User[]>('/users/doctors');
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return await fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`).then(res => res.json());
  }

  // Note: Backend returns roles in UPPERCASE (e.g., "DOCTOR", "PHARMACIST")
  // Normalize to the Role enum
  private normalizeRole(roleFromBackend: string): Role {
    const upper = (roleFromBackend || '').toUpperCase();
    switch (upper) {
      case 'DOCTOR':
        return Role.Doctor;
      case 'PHARMACIST':
        return Role.Pharmacist;
      case 'ADMIN':
        return Role.Admin;
      default:
        return Role.Doctor;
    }
  }
}

export const apiService = new ApiService();
