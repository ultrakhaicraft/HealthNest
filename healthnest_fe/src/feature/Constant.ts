import { IncidentRecordCountPerYear } from "./API/DashboardService";

import avatarImage from '../../public/DefaultUserPfp.jpg';

export const FALLBACK_AVATAR = avatarImage;


//Store Constant Value in Application Level
export enum UserRole {
  Parent = 'Parent',
  Student = 'Student',
  Nurse = 'SchoolNurse',
  Admin = 'Admin',
}



export const MedicineRequestStatuses: string[] = ["Pending", "Approved", "Rejected", "Deleted"];
export const RecordStatuses: string[] = ['Active', 'Inactive'];
export type RecordStatus = 'Active' | 'Inactive' | '';
export type LinkRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';


export const NURSE_NAV_ROUTES: { label: string; path: string }[] = [
  { label: 'Home', path: '/nurse' },
  { label: 'User Profile', path: '/nurse/user-profile' },
  { label: 'Medicine', path: '/nurse/medicines' },
  { label: 'Incident Report', path: '/nurse/incidents' },
  { label: 'Medicine Request', path: '/nurse/medicine-requests' },
  { label: 'Medical Supply', path: '/nurse/medical-supplies' },
  { label: 'Student Health Record', path: '/nurse/student-health-record' },
  { label: 'Vaccine Record', path: '/nurse/vaccine-record' },
  { label: 'Treatment Record', path: '/nurse/treatment-record' },
  { label: 'Student Link Request', path: '/nurse/student-link-request' },
  { label: 'Vaccine Event', path: '/nurse/vaccine-event' },

];

export const PARENT_NAV_ROUTES: { label: string; path: string }[] = [
  { label: 'Home', path: '/parent' },
  { label: 'Medicine Request', path: '/parent/medicine-request' },
  { label: 'Student Health Record', path: '/parent/student-health-record' },
  { label: 'User Profile', path: '/parent/user-profile' },
  { label: 'Student', path: '/parent/student' },
  { label: 'Health Checkup Event', path: '/parent/health-checkup-event-sign-up' },
  { label: 'Vaccine Event', path: '/parent/vaccine-event-sign-up' },

];

export const ADMIN_NAV_ROUTES: { label: string; path: string }[] = [
  { label: 'Home', path: '/admin' },
  { label: 'User Management', path: '/admin/user-management' },
   { label: 'User Profile', path: '/admin/user-profile' },
  { label: 'Health Checkup', path: '/admin/health-checkup-event' },
  { label: 'Vaccine Event', path: '/admin/vaccine-event' },
];

export const STUDENT_NAV_ROUTES: { label: string; path: string }[] = [
  { label: 'Home', path: '/student' },
  { label: 'Student Health Record', path: '/student/student-health-record' },

];


export const MONTHS: { key: keyof Omit<IncidentRecordCountPerYear, 'year'>; label: string }[] = [
  { key: 'january', label: 'Jan' },
  { key: 'february', label: 'Feb' },
  { key: 'march', label: 'Mar' },
  { key: 'april', label: 'Apr' },
  { key: 'may', label: 'May' },
  { key: 'june', label: 'Jun' },
  { key: 'july', label: 'Jul' },
  { key: 'august', label: 'Aug' },
  { key: 'september', label: 'Sep' },
  { key: 'october', label: 'Oct' },
  { key: 'november', label: 'Nov' },
  { key: 'december', label: 'Dec' },
];

export const RELATIONSHIP_STATUS_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
export const INCOME_LEVEL_OPTIONS = ['Low', 'Middle', 'High'];
export const STUDENT_HEALTH_STATUS_OPTIONS = ['Healthy', 'Minor', 'Critical', 'Recovering']; // must match StudentHealthStatus enum
export type Gender = 'Male' | 'Female' | 'Other';

export type EditableField = 'fullName' | 'email' | 'phoneNumber' | 'address' | 'gender' | 'dateOfBirth' | 'description'

export const USER_PROFILE_FIELDS: { name: EditableField; label: string; type: 'text' | 'email' | 'tel' | 'date'; fullWidth?: boolean }[] = [
  { name: 'fullName', label: 'Full Name', type: 'text' },
  { name: 'email', label: 'Email Address', type: 'email' },
  { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
  { name: 'gender', label: 'Gender', type: 'text' },
  { name: 'address', label: 'Address', type: 'text', fullWidth: true },
  { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
  { name: 'description', label: 'User Description', type: 'text', fullWidth: true },

];


