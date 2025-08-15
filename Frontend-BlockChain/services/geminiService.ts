import type { PrescriptionData } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

export const geminiService = {
  extractPrescriptionData: async (
    imageFile: File
  ): Promise<PrescriptionData> => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await fetch(`${API_BASE_URL}/ai/extract-prescription`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('medi_chain_auth_token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to extract prescription data');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("Error processing prescription:", error);
      throw new Error("Failed to analyze prescription. The image might be unclear or the format is not supported.");
    }
  },
};