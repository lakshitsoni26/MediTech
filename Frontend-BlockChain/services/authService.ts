
import type { User, Role, PharmacistRegistrationData, DoctorRegistrationData } from '../types';
import { apiService } from './apiService';
import { Role as RoleEnum } from '../types';

class AuthService {
  async login(username: string, password: string): Promise<User> {
    try {
      const response = await apiService.login(username, password);
      return response.user;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async registerDoctor(data: DoctorRegistrationData): Promise<void> {
    try {
      await apiService.registerDoctor(data);
    } catch (error) {
      console.error('Doctor registration failed:', error);
      throw error;
    }
  }

  async registerPharmacist(data: PharmacistRegistrationData): Promise<void> {
    try {
      await apiService.registerPharmacist(data);
    } catch (error) {
      console.error('Pharmacist registration failed:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear local state even if API call fails
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      return await apiService.getCurrentUser();
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  async getVerifiedDoctors(): Promise<User[]> {
    try {
      return await apiService.getDoctors();
    } catch (error) {
      console.error('Failed to get doctors:', error);
      return [];
    }
  }

  // Check if user is authenticated by trying to get current user
  async isAuthenticated(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user !== null;
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();