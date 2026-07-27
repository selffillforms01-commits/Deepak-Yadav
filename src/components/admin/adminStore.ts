import {
  AdminUserRecord,
  AdminDocumentRecord,
  AdminServiceRecord,
  AdminFormRecord,
  AdminNotificationRecord,
  AdminAccountRecord,
  AdminSystemSettings,
  AdminActivityLog,
} from './AdminTypes';

const STORAGE_KEYS = {
  USERS: 'sff_admin_users',
  DOCUMENTS: 'sff_admin_documents',
  SERVICES: 'sff_admin_services',
  FORMS: 'sff_admin_forms',
  NOTIFICATIONS: 'sff_admin_notifications',
  ADMINS: 'sff_admin_accounts',
  SETTINGS: 'sff_admin_settings',
  LOGS: 'sff_admin_activity_logs',
};

// Initial default settings if empty
const DEFAULT_SETTINGS: AdminSystemSettings = {
  appName: 'SELF FILL FORMS (SFF)',
  appLogoUrl: '/sff-logo.svg',
  themeMode: 'dark',
  smtpHost: 'mail.gov.in',
  smtpPort: '587',
  smtpEmail: 'admin-notifications@sff.gov.in',
  emailNotificationsEnabled: true,
  smsNotificationsEnabled: true,
  twoFactorAuthRequired: true,
  maintenanceMode: false,
  autoBackupInterval: 'Daily',
  lastBackupTimestamp: new Date().toISOString(),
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

type StoreListener = () => void;

class AdminStore {
  private listeners: Set<StoreListener> = new Set();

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
      localStorage.setItem(key, JSON.stringify(value));
      this.notify();
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  public subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((l) => l());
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
    const users = this.getUsers().filter((u) => u.id !== userId);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog('User', `Deleted user ID ${userId}`);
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
    return this.getItem<AdminServiceRecord[]>(STORAGE_KEYS.SERVICES, []);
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
    return this.getItem<AdminFormRecord[]>(STORAGE_KEYS.FORMS, []);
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
    const updated = forms.map((f) =>
      f.id === formId
        ? {
            ...f,
            status,
            remarks: remarks || f.remarks,
            reviewedBy,
            reviewedAt: new Date().toISOString(),
          }
        : f
    );
    this.setItem(STORAGE_KEYS.FORMS, updated);
    this.addLog('Form', `Form #${formId} set to status "${status}"`);
  }

  public deleteForm(formId: string): void {
    const forms = this.getForms().filter((f) => f.id !== formId);
    this.setItem(STORAGE_KEYS.FORMS, forms);
    this.addLog('Form', `Deleted form submission ID ${formId}`);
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
}

export const adminStore = new AdminStore();
