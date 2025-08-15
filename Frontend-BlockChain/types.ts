
export enum Role {
  Doctor = 'Doctor',
  Pharmacist = 'Pharmacist',
  Admin = 'Admin',
}

export interface User {
  id: string;
  username: string;
  role: Role;
  fullName?: string;
  governmentId?: string;
  email?: string;
  phoneNumber?: string;
  physicalAddress?: string;

  // Doctor-specific
  licenseNumber?: string;
  clinicName?: string;

  // Pharmacist-specific
  pharmacyName?: string;
  pharmacyLicenseNumber?: string;
}

export interface PharmacistRegistrationData extends Omit<User, 'id' | 'role' | 'licenseNumber' | 'clinicName'> {
    password: string;
}

export interface DoctorRegistrationData extends Omit<User, 'id' | 'role' | 'pharmacyName' | 'pharmacyLicenseNumber'> {
    password: string;
}

export interface PrescriptionData {
  medicineNames: string[];
  dosages: string[];
  doctorName: string;
  patientName: string;
  patientAge?: string;
  patientGender?: string;
  date: string;
}

export interface BlockchainRecord {
  hash: string;
  data: PrescriptionData;
  uploaderId: string;
  uploaderRole: Role;
  timestamp: string;
}

export interface IconProps {
  className?: string;
}

export interface QueuedPrescription {
    id?: number;
    file: File;
    uploaderId: string;
    uploaderRole: Role;
    queuedAt: string;
}

// Added for API typings used in services/apiService.ts
export interface Prescription {
  id: string;
  ownerUserId: string;
  fileUrl?: string;
  extractedData?: unknown;
  canonicalString: string;
  sha256Hash: string;
  chainTxHash?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt?: string;
  updatedAt?: string;
}

export interface VerificationResult {
  status: 'VERIFIED' | 'NOT_FOUND' | 'INVALID';
  details?: string;
}