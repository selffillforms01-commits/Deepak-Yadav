export type AdminTab =
  | 'dashboard'
  | 'users'
  | 'services'
  | 'forms'
  | 'notifications'
  | 'reports'
  | 'admins'
  | 'settings';

export type UserStatus = 'Active' | 'Blocked' | 'Pending Verification';

export interface AdminUserRecord {
  id: string;
  photoUrl?: string;
  name: string;
  email: string;
  mobile: string;
  status: UserStatus;
  registrationDate: string;
  lastLogin: string;
  aadhaarNumber?: string;
  panNumber?: string;
  district?: string;
  state?: string;
}

export type DocumentCategory =
  | 'Aadhaar'
  | 'PAN'
  | 'Passport Photo'
  | 'Signature'
  | 'Thumb Impression'
  | 'Certificates';

export interface AdminDocumentRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: DocumentCategory;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  uploadDate: string;
  status: 'Verified' | 'Pending Review' | 'Rejected';
}

export interface AdminServiceRecord {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: string;
  processingDays: number;
  fee: string;
  enabled: boolean;
  totalSubmissions: number;
  createdDate: string;
}

export type FormStatus = 'Pending' | 'Approved' | 'Rejected' | 'Under Review';

export interface AdminFormRecord {
  id: string;
  formNumber: string;
  serviceId: string;
  serviceTitle: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantMobile: string;
  submissionDate: string;
  status: FormStatus;
  remarks?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  formData: Record<string, any>;
}

export interface AdminNotificationRecord {
  id: string;
  title: string;
  message: string;
  targetAudience: 'All Users' | 'Selected Users' | 'Admins Only';
  targetUserEmails?: string[];
  priority: 'High' | 'Medium' | 'Low';
  scheduledDate?: string;
  sentDate: string;
  status: 'Sent' | 'Scheduled' | 'Draft';
  createdBy: string;
}

export type AdminRole = 'Super Admin' | 'Admin' | 'Operator' | 'Maintenance';

export interface AdminAccountRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: 'Active' | 'Inactive';
  createdDate: string;
  lastActive: string;
  avatarUrl?: string;
}

export interface AdminSystemSettings {
  appName: string;
  appLogoUrl: string;
  themeMode: 'dark' | 'light' | 'system';
  smtpHost: string;
  smtpPort: string;
  smtpEmail: string;
  emailNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  twoFactorAuthRequired: boolean;
  maintenanceMode: boolean;
  autoBackupInterval: 'Daily' | 'Weekly' | 'Monthly' | 'Disabled';
  lastBackupTimestamp?: string;
}

export interface AdminActivityLog {
  id: string;
  timestamp: string;
  adminName: string;
  adminEmail: string;
  action: string;
  category: 'User' | 'Document' | 'Service' | 'Form' | 'System' | 'Security';
  details: string;
  ipAddress: string;
}
