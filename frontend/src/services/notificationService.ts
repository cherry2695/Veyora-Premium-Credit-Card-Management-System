import { apiRequest, GATEWAY_ROUTES } from './api';

export interface AppNotification {
  id: number;
  userId: number;
  title: string;
  message: string;
  notificationType: string;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export async function getNotifications(page = 0, size = 20): Promise<{ content: AppNotification[]; totalElements: number }> {
  return apiRequest<{ content: AppNotification[]; totalElements: number }>(
    `${GATEWAY_ROUTES.notifications}?page=${page}&size=${size}`
  );
}

export async function getUnreadNotifications(): Promise<AppNotification[]> {
  return apiRequest<AppNotification[]>(GATEWAY_ROUTES.notificationsUnread);
}

export async function markNotificationRead(id: number): Promise<AppNotification> {
  return apiRequest<AppNotification>(GATEWAY_ROUTES.markNotificationRead(id), { method: 'PATCH' });
}

export async function markAllNotificationsRead(): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>(GATEWAY_ROUTES.markAllNotificationsRead, {
    method: 'PATCH',
  });
}
