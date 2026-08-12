import {
  AdminUserRecord,
  AdminDocumentRecord,
  AdminServiceRecord,
  AdminFormRecord,
  AdminNotificationRecord,
  AdminAccountRecord,
  AdminSystemSettings,
  AdminActivityLog,
  TransactionRecord,
  MaintenanceTaskRecord,
  MaintenanceStaffRecord,
  MaintenanceTaskStatus,
} from './AdminTypes';
import { db } from '../../lib/firebase';
import { doc, setDoc, getDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

const STORAGE_KEYS = {
  USERS: 'sff_admin_users',
  DOCUMENTS: 'sff_admin_documents',
  SERVICES: 'sff_admin_services',
  FORMS: 'sff_admin_forms',
  NOTIFICATIONS: 'sff_admin_notifications',
  ADMINS: 'sff_admin_accounts',
  SETTINGS: 'sff_admin_settings',
  LOGS: 'sff_admin_activity_logs',
  TRANSACTIONS: 'sff_admin_transactions',
  MAINTENANCE_TASKS: 'sff_admin_maintenance_tasks',
  MAINTENANCE_STAFF: 'sff_admin_maintenance_staff',
};

// Initial default settings if empty
const DEFAULT_SETTINGS: AdminSystemSettings = {
  appName: 'SELF FILL FORMS (SFF)',
  appLogoUrl: '/sff-logo.svg',
  paymentQrUrl: '/phonepe-qr.svg',
  paymentUpiId: 'selffillforms@upi',
  paymentMerchantName: 'DEEPAK YADAV',
  paymentInstructions: 'Scan official PhonePe QR code to complete service charge payment instantly.',
  themeMode: 'dark',
  smtpHost: 'mail.gov.in',
  smtpPort: '587',
  smtpEmail: 'admin-notifications@sff.gov.in',
  emailNotificationsEnabled: true,
  twoFactorAuthRequired: true,
  maintenanceMode: false,
  autoBackupInterval: 'Daily',
  lastBackupTimestamp: new Date().toISOString(),
  splashEnabled: true,
  splashImageUrl: '/sff-logo.svg',
  splashDurationSeconds: 3,
  razorpayEnabled: true,
  razorpayMode: 'test',
  razorpayKeyId: '',
  razorpayKeySecret: '',
  razorpayWebhookSecret: '',
  geminiApiKey: '',
  resendApiKey: '',
  resendFromEmail: 'onboarding@resend.dev',
};

// Default system super admin if none present
const DEFAULT_ADMINS: AdminAccountRecord[] = [
  {
    id: 'ADM-001',
    name: 'Super Administrator',
    email: 'admin@sff.gov.in',
    role: 'Super Admin',
    status: 'Active',
    createdDate: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    lastActive: new Date().toISOString(),
  },
];

// Default System Services
export const DEFAULT_SERVICES: AdminServiceRecord[] = [
  {
    id: 'SRV-001',
    title: 'Income Certificate',
    category: 'Revenue & Certificates',
    description: 'Official Tehsil / Revenue income verification certificate for scholarship and welfare schemes.',
    iconName: 'FileText',
    processingDays: 7,
    fee: '₹30',
    enabled: true,
    totalSubmissions: 42,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-002',
    title: 'Caste Certificate',
    category: 'Revenue & Certificates',
    description: 'Official community category verification certificate (SC/ST/OBC/SEBC/General).',
    iconName: 'FileCheck',
    processingDays: 7,
    fee: '₹30',
    enabled: true,
    totalSubmissions: 38,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-003',
    title: 'Residence Certificate',
    category: 'Revenue & Certificates',
    description: 'Official domicile & permanent resident certificate issued by District Revenue Office.',
    iconName: 'Home',
    processingDays: 7,
    fee: '₹30',
    enabled: true,
    totalSubmissions: 56,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-004',
    title: 'Pan Card',
    category: 'Tax & Identity',
    description: 'New NSDL / UTITSL Permanent Account Number (PAN) Card application and correction.',
    iconName: 'CreditCard',
    processingDays: 10,
    fee: '₹150',
    enabled: true,
    totalSubmissions: 89,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-005',
    title: 'Driving License',
    category: 'Transport & Driving',
    description: 'Learner & Permanent RTO Driving License online application filing and slot booking.',
    iconName: 'Car',
    processingDays: 15,
    fee: '₹30',
    enabled: true,
    totalSubmissions: 27,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-006',
    title: 'Character Certificate',
    category: 'Police & Verification',
    description: 'District Police Verification & Good Conduct Character Certificate.',
    iconName: 'ShieldCheck',
    processingDays: 10,
    fee: '₹100',
    enabled: true,
    totalSubmissions: 19,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-007',
    title: 'Employment Exchange',
    category: 'Employment',
    description: 'State Employment Exchange Registration & Renewal for Job Seekers.',
    iconName: 'Briefcase',
    processingDays: 5,
    fee: '₹50',
    enabled: true,
    totalSubmissions: 34,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-008',
    title: 'Birth Certificate',
    category: 'Civil Registration',
    description: 'Municipal Corporation / Gram Panchayat official Birth registration & certificate.',
    iconName: 'Baby',
    processingDays: 5,
    fee: '₹50',
    enabled: true,
    totalSubmissions: 15,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-009',
    title: 'EWS Certificate',
    category: 'Revenue & Certificates',
    description: 'Economically Weaker Section reservation eligibility certificate for 10% quota.',
    iconName: 'Award',
    processingDays: 7,
    fee: '₹50',
    enabled: true,
    totalSubmissions: 24,
    createdDate: '2026-01-01',
  },
  {
    id: 'SRV-010',
    title: 'Labour Card',
    category: 'Social Welfare',
    description: 'Construction & Unorganized Workers Welfare Board Registration & renewal.',
    iconName: 'HardHat',
    processingDays: 7,
    fee: '₹30',
    enabled: true,
    totalSubmissions: 31,
    createdDate: '2026-01-01',
  },
];

const DEFAULT_MAINTENANCE_STAFF: MaintenanceStaffRecord[] = [];

type StoreListener = () => void;

class AdminStore {
  private listeners: Set<StoreListener> = new Set();
  private lastLocalUpdate: Record<string, number> = {};

  constructor() {
    this.initFirestoreSync();
  }

  private initFirestoreSync(): void {
    try {
      const keysToSync = [
        STORAGE_KEYS.SETTINGS,
        STORAGE_KEYS.NOTIFICATIONS,
        STORAGE_KEYS.FORMS,
        STORAGE_KEYS.USERS,
        STORAGE_KEYS.SERVICES,
        STORAGE_KEYS.DOCUMENTS,
        STORAGE_KEYS.TRANSACTIONS,
      ];

      keysToSync.forEach((key) => {
        onSnapshot(
          doc(db, 'admin_store', key),
          (snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data();
              if (data && data.value) {
                const firestoreTs = data.updatedTimestamp || 0;
                const localTs = this.lastLocalUpdate[key] || 0;
                // Only overwrite local storage if Firestore snapshot is newer or equal
                if (firestoreTs >= localTs) {
                  try {
                    localStorage.setItem(key, JSON.stringify(data.value));
                    this.notify();
                  } catch (e) {
                    console.warn(`Error applying ${key} snapshot:`, e);
                  }
                }
              }
            }
          },
          (err) => {
            console.warn(`Firestore snapshot error on ${key}:`, err);
          }
        );
      });
    } catch (e) {
      console.warn('Failed to initialize Firestore adminStore sync:', e);
    }
  }

  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      const now = Date.now();
      this.lastLocalUpdate[key] = now;
      localStorage.setItem(key, JSON.stringify(value));
      this.notify();
      // Asynchronously sync to Cloud Firestore
      const sanitizedValue = JSON.parse(JSON.stringify(value ?? null));
      setDoc(
        doc(db, 'admin_store', key),
        { value: sanitizedValue, updatedAt: new Date().toISOString(), updatedTimestamp: now },
        { merge: false }
      ).catch((e) => {
        console.warn('Failed to sync adminStore key to Firestore:', key, e);
      });
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  public subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    queueMicrotask(() => {
      this.listeners.forEach((l) => l());
    });
  }

  // --- USERS ---
  public getUsers(): AdminUserRecord[] {
    return this.getItem<AdminUserRecord[]>(STORAGE_KEYS.USERS, []);
  }

  public saveUser(user: AdminUserRecord): void {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === user.id || u.email === user.email);
    if (index >= 0) {
      users[index] = { ...users[index], ...user };
    } else {
      users.unshift(user);
    }
    this.setItem(STORAGE_KEYS.USERS, users);
  }

  public updateUserStatus(userId: string, status: AdminUserRecord['status']): void {
    const users = this.getUsers();
    const updated = users.map((u) => (u.id === userId ? { ...u, status } : u));
    this.setItem(STORAGE_KEYS.USERS, updated);
    this.addLog('User', `Updated status of user ID ${userId} to ${status}`);
  }

  public deleteUser(userId: string): void {
    const targetUser = this.getUsers().find((u) => u.id === userId || u.email === userId || u.mobile === userId);
    const users = this.getUsers().filter((u) => u.id !== userId && u.email !== userId && u.mobile !== userId);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog('User', `Deleted user ID ${userId}`);

    // Permanently remove from Firestore collections and local user caches
    try {
      const keysToDelete = [userId, targetUser?.email, targetUser?.mobile].filter(Boolean) as string[];
      keysToDelete.forEach((key) => {
        deleteDoc(doc(db, 'users', key)).catch(() => {});
        deleteDoc(doc(db, 'user_documents', key)).catch(() => {});
        deleteDoc(doc(db, 'user_profile', key)).catch(() => {});
        const safeKey = key.replace(/[^a-zA-Z0-9_.-]/g, '_').toLowerCase();
        localStorage.removeItem(`sff_user_profile_${safeKey}`);
        localStorage.removeItem(`sff_user_documents_${safeKey}`);
      });
    } catch (e) {
      console.warn('Failed to delete user Firestore documents:', e);
    }
  }

  // --- DOCUMENTS ---
  public getDocuments(): AdminDocumentRecord[] {
    return this.getItem<AdminDocumentRecord[]>(STORAGE_KEYS.DOCUMENTS, []);
  }

  public addDocument(doc: AdminDocumentRecord): void {
    const docs = this.getDocuments();
    docs.unshift(doc);
    this.setItem(STORAGE_KEYS.DOCUMENTS, docs);
  }

  public deleteDocument(docId: string): void {
    const docs = this.getDocuments().filter((d) => d.id !== docId);
    this.setItem(STORAGE_KEYS.DOCUMENTS, docs);
    this.addLog('Document', `Deleted document ID ${docId}`);
  }

  public updateDocumentStatus(docId: string, status: AdminDocumentRecord['status']): void {
    const docs = this.getDocuments();
    const updated = docs.map((d) => (d.id === docId ? { ...d, status } : d));
    this.setItem(STORAGE_KEYS.DOCUMENTS, updated);
    this.addLog('Document', `Updated status of document ID ${docId} to ${status}`);
  }

  // --- SERVICES ---
  public getServices(): AdminServiceRecord[] {
    const services = this.getItem<AdminServiceRecord[]>(STORAGE_KEYS.SERVICES, []);
    let list = services;
    if (!list || list.length === 0) {
      list = DEFAULT_SERVICES;
    }
    // Deduplicate by ID and Title
    const seen = new Set<string>();
    const cleanList: AdminServiceRecord[] = [];
    list.forEach((s) => {
      const key = (s.title || s.id || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        cleanList.push(s);
      }
    });
    return cleanList;
  }

  public resetDefaultServices(): void {
    this.setItem(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
    this.addLog('Service', 'Reset catalog to default system services');
  }

  public saveService(service: AdminServiceRecord): void {
    const services = this.getServices();
    const index = services.findIndex((s) => s.id === service.id);
    if (index >= 0) {
      services[index] = service;
      this.addLog('Service', `Updated service "${service.title}"`);
    } else {
      services.unshift(service);
      this.addLog('Service', `Created new service "${service.title}"`);
    }
    this.setItem(STORAGE_KEYS.SERVICES, services);
  }

  public deleteService(serviceId: string): void {
    const services = this.getServices();
    const target = services.find((s) => s.id === serviceId);
    const filtered = services.filter((s) => s.id !== serviceId);
    this.setItem(STORAGE_KEYS.SERVICES, filtered);
    if (target) {
      this.addLog('Service', `Deleted service "${target.title}"`);
    }
  }

  public toggleServiceStatus(serviceId: string): void {
    const services = this.getServices();
    const updated = services.map((s) =>
      s.id === serviceId ? { ...s, enabled: !s.enabled } : s
    );
    this.setItem(STORAGE_KEYS.SERVICES, updated);
    this.addLog('Service', `Toggled availability status of service ID ${serviceId}`);
  }

  // --- FORMS ---
  public getForms(): AdminFormRecord[] {
    const forms = this.getItem<AdminFormRecord[]>(STORAGE_KEYS.FORMS, []);
    const seen = new Set<string>();
    const cleanForms: AdminFormRecord[] = [];
    forms.forEach((f) => {
      const key = f.id || f.formNumber;
      if (key && !seen.has(key)) {
        seen.add(key);
        cleanForms.push(f);
      }
    });
    return cleanForms.sort((a, b) => {
      const timeA = new Date(a.submissionDate).getTime() || 0;
      const timeB = new Date(b.submissionDate).getTime() || 0;
      return timeB - timeA;
    });
  }

  public saveForm(form: AdminFormRecord): void {
    const forms = this.getForms();
    const index = forms.findIndex((f) => f.id === form.id || f.formNumber === form.formNumber);
    if (index >= 0) {
      forms[index] = form;
    } else {
      forms.unshift(form);
    }
    this.setItem(STORAGE_KEYS.FORMS, forms);
  }

  public updateFormStatus(
    formId: string,
    status: AdminFormRecord['status'],
    remarks?: string,
    reviewedBy: string = 'Super Admin'
  ): void {
    const forms = this.getForms();
    let matchedForm: AdminFormRecord | undefined = undefined;

    const updated = forms.map((f) => {
      if (f.id === formId) {
        matchedForm = {
          ...f,
          status,
          remarks: remarks || f.remarks,
          reviewedBy,
          reviewedAt: new Date().toISOString(),
        };
        return matchedForm;
      }
      return f;
    });
    this.setItem(STORAGE_KEYS.FORMS, updated);
    this.addLog('Form', `Form #${formId} set to status "${status}"`);

    // Create official notification sent by Admin to the user
    if (matchedForm) {
      const recipient = matchedForm.applicantEmail || matchedForm.applicantMobile || matchedForm.applicantId;
      this.saveNotification({
        id: `NTF-STATUS-${Date.now()}`,
        title: `📋 Application Status Update: ${matchedForm.serviceTitle || 'Form Submission'}`,
        message: `Admin (${reviewedBy}) has updated your application #${matchedForm.formNumber || formId} status to "${status}". ${
          remarks ? `Admin Remarks: "${remarks}"` : ''
        }`,
        notificationType: 'Application Status',
        targetAudience: 'Selected Users',
        targetMode: 'Single User',
        targetValue: recipient,
        priority: status === 'Approved' ? 'High' : 'Medium',
        sentDate: new Date().toISOString(),
        status: 'Sent',
        createdBy: reviewedBy,
      });
    }
  }

  public deleteForm(formId: string): void {
    const forms = this.getForms().filter((f) => f.id !== formId);
    this.setItem(STORAGE_KEYS.FORMS, forms);
    this.addLog('Form', `Deleted form submission ID ${formId}`);

    deleteDoc(doc(db, 'forms', formId)).catch(() => {});
    deleteDoc(doc(db, 'form_requests', formId)).catch(() => {});
  }

  public bulkDeleteForms(formIds: string[]): void {
    const idSet = new Set(formIds);
    const forms = this.getForms().filter((f) => !idSet.has(f.id));
    this.setItem(STORAGE_KEYS.FORMS, forms);
    this.addLog('Form', `Bulk deleted ${formIds.length} form submission(s)`);

    formIds.forEach((id) => {
      deleteDoc(doc(db, 'forms', id)).catch(() => {});
      deleteDoc(doc(db, 'form_requests', id)).catch(() => {});
    });
  }

  // --- NOTIFICATIONS ---
  public getNotifications(): AdminNotificationRecord[] {
    return this.getItem<AdminNotificationRecord[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  public saveNotification(notification: AdminNotificationRecord): void {
    const notifications = this.getNotifications();
    const index = notifications.findIndex((n) => n.id === notification.id);
    if (index >= 0) {
      notifications[index] = notification;
      this.addLog('System', `Updated notification "${notification.title}"`);
    } else {
      notifications.unshift(notification);
      this.addLog('System', `Created new notification "${notification.title}"`);
    }
    this.setItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }

  public deleteNotification(id: string): void {
    const notifications = this.getNotifications().filter((n) => n.id !== id);
    this.setItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
    this.addLog('System', `Deleted notification ID ${id}`);

    deleteDoc(doc(db, 'notifications', id)).catch(() => {});
    deleteDoc(doc(db, 'admin_notifications', id)).catch(() => {});
  }

  public bulkDeleteNotifications(ids: string[]): void {
    const idSet = new Set(ids);
    const notifications = this.getNotifications().filter((n) => !idSet.has(n.id));
    this.setItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
    this.addLog('System', `Bulk deleted ${ids.length} notification(s)`);

    ids.forEach((id) => {
      deleteDoc(doc(db, 'notifications', id)).catch(() => {});
      deleteDoc(doc(db, 'admin_notifications', id)).catch(() => {});
    });
  }

  // --- ADMIN ACCOUNTS ---
  public getAdminAccounts(): AdminAccountRecord[] {
    return this.getItem<AdminAccountRecord[]>(STORAGE_KEYS.ADMINS, DEFAULT_ADMINS);
  }

  public saveAdminAccount(account: AdminAccountRecord): void {
    const accounts = this.getAdminAccounts();
    const index = accounts.findIndex((a) => a.id === account.id || a.email === account.email);
    if (index >= 0) {
      accounts[index] = account;
      this.addLog('Security', `Updated admin account ${account.email}`);
    } else {
      accounts.unshift(account);
      this.addLog('Security', `Created new admin account ${account.email} with role ${account.role}`);
    }
    this.setItem(STORAGE_KEYS.ADMINS, accounts);
  }

  public deleteAdminAccount(id: string): void {
    const accounts = this.getAdminAccounts().filter((a) => a.id !== id);
    this.setItem(STORAGE_KEYS.ADMINS, accounts);
    this.addLog('Security', `Deleted admin account ID ${id}`);
  }

  // --- SETTINGS ---
  public getSettings(): AdminSystemSettings {
    return this.getItem<AdminSystemSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  public updateSettings(settings: Partial<AdminSystemSettings>): void {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    this.setItem(STORAGE_KEYS.SETTINGS, updated);
    this.addLog('System', 'Updated system administration configurations');
  }

  // --- TRANSACTIONS / ACCOUNTS ---
  public getTransactions(): TransactionRecord[] {
    const txns = this.getItem<TransactionRecord[]>(STORAGE_KEYS.TRANSACTIONS, []);
    const seen = new Set<string>();
    const cleanTxns: TransactionRecord[] = [];
    txns.forEach((t) => {
      if (t.id && !seen.has(t.id)) {
        seen.add(t.id);
        cleanTxns.push(t);
      }
    });
    return cleanTxns;
  }

  public saveTransaction(txn: TransactionRecord): void {
    const txns = this.getTransactions();
    const idx = txns.findIndex((t) => t.id === txn.id);
    if (idx >= 0) {
      txns[idx] = txn;
    } else {
      txns.unshift(txn);
    }
    this.setItem(STORAGE_KEYS.TRANSACTIONS, txns);
    this.addLog('System', `Recorded ${txn.type} transaction: ₹${txn.amount} - ${txn.description}`);
  }

  public deleteTransaction(id: string): void {
    const txns = this.getTransactions().filter((t) => t.id !== id);
    this.setItem(STORAGE_KEYS.TRANSACTIONS, txns);
    this.addLog('System', `Deleted transaction ID ${id}`);
    deleteDoc(doc(db, 'transactions', id)).catch(() => {});
  }

  public bulkDeleteTransactions(ids: string[]): void {
    const idSet = new Set(ids);
    const txns = this.getTransactions().filter((t) => !idSet.has(t.id));
    this.setItem(STORAGE_KEYS.TRANSACTIONS, txns);
    this.addLog('System', `Bulk deleted ${ids.length} transaction record(s)`);
    ids.forEach((id) => {
      deleteDoc(doc(db, 'transactions', id)).catch(() => {});
    });
  }

  public deleteTransactionsByType(type: 'Credit' | 'Debit'): void {
    const txns = this.getTransactions().filter((t) => t.type !== type);
    this.setItem(STORAGE_KEYS.TRANSACTIONS, txns);
    this.addLog('System', `Cleared all ${type} transaction records`);
  }

  public clearAllTransactions(): void {
    this.setItem(STORAGE_KEYS.TRANSACTIONS, []);
    this.addLog('System', 'Cleared all transaction records from passbook ledger');
  }

  // --- MAINTENANCE STAFF & TASKS ---
  public getMaintenanceStaff(): MaintenanceStaffRecord[] {
    const list = this.getItem<MaintenanceStaffRecord[]>(
      STORAGE_KEYS.MAINTENANCE_STAFF,
      DEFAULT_MAINTENANCE_STAFF
    );
    const demoUsernames = new Set(['rahul123', 'priya123', 'amit123', 'suresh123']);
    const cleanList = list.filter((s) => !demoUsernames.has(s.username?.toLowerCase() || ''));
    if (cleanList.length !== list.length) {
      this.setItem(STORAGE_KEYS.MAINTENANCE_STAFF, cleanList);
    }
    return cleanList;
  }

  public saveMaintenanceStaff(staff: MaintenanceStaffRecord): void {
    const list = this.getMaintenanceStaff();
    const idx = list.findIndex((s) => s.id === staff.id || s.email === staff.email);
    if (idx >= 0) {
      list[idx] = staff;
    } else {
      list.unshift(staff);
    }
    this.setItem(STORAGE_KEYS.MAINTENANCE_STAFF, list);
    this.addLog('System', `Added/Updated maintenance staff member ${staff.name}`);
  }

  public deleteMaintenanceStaff(id: string): void {
    const list = this.getMaintenanceStaff().filter((s) => s.id !== id);
    this.setItem(STORAGE_KEYS.MAINTENANCE_STAFF, list);
    this.addLog('System', `Deleted maintenance staff ID ${id}`);
  }

  public validateMaintenanceStaffLogin(username: string, pass: string): MaintenanceStaffRecord | null {
    const u = username.trim().toLowerCase();
    const p = pass.trim();
    if (!u || !p) return null;

    const list = this.getMaintenanceStaff();
    const found = list.find((staff) => {
      const matchUsername =
        (staff.username && staff.username.trim().toLowerCase() === u) ||
        (staff.email && staff.email.trim().toLowerCase() === u) ||
        (staff.id && staff.id.trim().toLowerCase() === u);

      const matchPassword = staff.password ? staff.password.trim() === p : true;

      return matchUsername && matchPassword;
    });

    return found || null;
  }

  public getMaintenanceTasks(): MaintenanceTaskRecord[] {
    const tasks = this.getItem<MaintenanceTaskRecord[]>(STORAGE_KEYS.MAINTENANCE_TASKS, []);

    // Also collect all user forms & transactions that don't have task records yet
    const forms = this.getForms();
    const txns = this.getTransactions();

    const existingSourceIds = new Set(tasks.map((t) => t.sourceId).filter(Boolean));
    const autoGenerated: MaintenanceTaskRecord[] = [];

    forms.forEach((f) => {
      if (!existingSourceIds.has(f.id) && !existingSourceIds.has(f.formNumber)) {
        autoGenerated.push({
          id: `TASK-F-${f.id}`,
          taskNumber: `MNT-${f.formNumber}`,
          sourceType: 'Form Submission',
          sourceId: f.id,
          title: `Form Processing: ${f.serviceTitle}`,
          applicantName: f.applicantName,
          applicantMobile: f.applicantMobile,
          applicantEmail: f.applicantEmail,
          amount: f.formData?.feePaid || 30,
          status: f.status === 'Approved' ? 'Completed' : 'Pending Assignment',
          adminRemarks: f.remarks || 'New citizen application submitted with payment.',
          createdDate: f.submissionDate,
          priority: 'High',
        });
      }
    });

    txns.forEach((t) => {
      if (t.type === 'Credit' && !existingSourceIds.has(t.id)) {
        autoGenerated.push({
          id: `TASK-T-${t.id}`,
          taskNumber: `MNT-TXN-${t.id.slice(-6)}`,
          sourceType: 'User Payment',
          sourceId: t.id,
          title: `Payment Verification & Service: ${t.description}`,
          applicantName: t.applicantName || 'Citizen',
          applicantMobile: t.applicantMobile || 'N/A',
          amount: t.amount,
          status: 'Pending Assignment',
          adminRemarks: `Payment ₹${t.amount} received via ${t.paymentMethod}. UTR: ${t.utrNumber || 'N/A'}.`,
          createdDate: t.date,
          priority: 'Medium',
        });
      }
    });

    if (autoGenerated.length > 0) {
      const merged = [...tasks, ...autoGenerated];
      this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, merged);
      return merged;
    }

    return tasks;
  }

  public saveMaintenanceTask(task: MaintenanceTaskRecord): void {
    const tasks = this.getItem<MaintenanceTaskRecord[]>(STORAGE_KEYS.MAINTENANCE_TASKS, []);
    const idx = tasks.findIndex((t) => t.id === task.id || t.taskNumber === task.taskNumber);
    if (idx >= 0) {
      tasks[idx] = task;
    } else {
      tasks.unshift(task);
    }
    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, tasks);
  }

  public bulkAssignMaintenanceTasks(
    taskIds: string[],
    staffId: string,
    staffName: string,
    remarks: string,
    priority: 'High' | 'Medium' | 'Low' = 'High'
  ): void {
    const tasks = this.getMaintenanceTasks();
    const now = new Date().toISOString();

    const updated = tasks.map((t) => {
      if (taskIds.includes(t.id)) {
        return {
          ...t,
          assignedStaffId: staffId,
          assignedStaffName: staffName,
          adminRemarks: remarks ? `${t.adminRemarks ? t.adminRemarks + ' | ' : ''}Sent to Maintenance: ${remarks}` : t.adminRemarks,
          status: 'Sent to Maintenance' as MaintenanceTaskStatus,
          assignedDate: now,
          priority,
        };
      }
      return t;
    });

    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, updated);

    // Create Notification record for Admin/Maintenance
    this.saveNotification({
      id: `NOTIF-MNT-${Date.now()}`,
      title: `🛠️ ${taskIds.length} Task(s) Assigned to Maintenance Staff`,
      message: `Admin assigned ${taskIds.length} work items / form applications to ${staffName}. Remark: "${remarks || 'Sent to Maintenance'}".`,
      targetAudience: 'Admins Only',
      priority: 'High',
      sentDate: now,
      status: 'Sent',
      createdBy: 'Super Admin',
    });

    this.addLog(
      'System',
      `Assigned ${taskIds.length} maintenance task(s) to staff member ${staffName} with remark "${remarks}"`
    );
  }

  public updateMaintenanceTaskStatus(
    taskId: string,
    status: MaintenanceTaskStatus,
    staffRemarks?: string
  ): void {
    const tasks = this.getMaintenanceTasks();
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          status,
          staffRemarks: staffRemarks || t.staffRemarks,
          completedDate: status === 'Completed' ? new Date().toISOString() : t.completedDate,
        };
      }
      return t;
    });

    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, updated);
    this.addLog('System', `Updated maintenance task ${taskId} status to "${status}"`);
  }

  public deleteMaintenanceTask(id: string): void {
    const tasks = this.getMaintenanceTasks().filter((t) => t.id !== id);
    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, tasks);
    this.addLog('System', `Deleted maintenance task ID ${id}`);
  }

  public bulkDeleteMaintenanceTasks(ids: string[]): void {
    const tasks = this.getMaintenanceTasks().filter((t) => !ids.includes(t.id));
    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, tasks);
    this.addLog('System', `Bulk deleted ${ids.length} maintenance tasks`);
  }

  public clearDemoMaintenanceTasks(): void {
    // Keep only tasks tied to real form submissions or real user credit payments
    const tasks = this.getMaintenanceTasks().filter(
      (t) => t.sourceType === 'Form Submission' || t.sourceType === 'User Payment'
    );
    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, tasks);
    this.addLog('System', 'Cleared demo/system maintenance tasks, preserved original user submissions');
  }

  public clearAllMaintenanceTasks(): void {
    this.setItem(STORAGE_KEYS.MAINTENANCE_TASKS, []);
    this.addLog('System', 'Cleared all maintenance tasks from queue');
  }

  // --- LOGS ---
  public getLogs(): AdminActivityLog[] {
    return this.getItem<AdminActivityLog[]>(STORAGE_KEYS.LOGS, []);
  }

  public addLog(
    category: AdminActivityLog['category'],
    details: string,
    adminName: string = 'Super Admin',
    adminEmail: string = 'admin@sff.gov.in'
  ): void {
    const logs = this.getLogs();
    const newLog: AdminActivityLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      adminName,
      adminEmail,
      action: details,
      category,
      details,
      ipAddress: '192.168.1.1',
    };
    logs.unshift(newLog);
    // limit to 100 logs
    if (logs.length > 100) logs.pop();
    this.setItem(STORAGE_KEYS.LOGS, logs);
  }

  public clearLogs(): void {
    this.setItem(STORAGE_KEYS.LOGS, []);
  }

  public clearTotalDatabase(): void {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
        try {
          setDoc(doc(db, 'admin_store', key), { value: [], updatedAt: new Date().toISOString() }).catch(() => {});
        } catch (e) {
          // ignore
        }
      });
      localStorage.removeItem('sff_logged_user');
      localStorage.removeItem('sff_user');
      localStorage.removeItem('sff_auth');
      localStorage.removeItem('sff_user_documents');
      localStorage.removeItem('sff_current_user_profile');
      this.notify();
      this.addLog('System', 'TOTAL DATABASE WIPED: All users, forms, documents, and records deleted successfully.');
    } catch (e) {
      console.error('Failed to wipe database:', e);
    }
  }
}

export const adminStore = new AdminStore();
