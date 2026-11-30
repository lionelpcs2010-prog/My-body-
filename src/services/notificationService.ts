export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

class NotificationService {
  private timers = new Map<string, number>();

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  getPermission(): NotificationPermissionState {
    if (!this.isSupported()) return 'unsupported';
    return window.Notification.permission;
  }

  async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) return false;
    if (window.Notification.permission === 'granted') return true;
    if (window.Notification.permission === 'denied') return false;
    try {
      const result = await window.Notification.requestPermission();
      return result === 'granted';
    } catch {
      return false;
    }
  }

  scheduleReminder(key: string, when: Date, title: string, body: string): void {
    this.clearReminder(key);
    const delay = when.getTime() - Date.now();
    if (delay <= 0) return;
    // setTimeout max is 2^31 - 1 (~24.8 days)
    const safeDelay = Math.min(delay, 2_147_483_647);
    const id = window.setTimeout(() => {
      if (delay > 2_147_483_647) {
        this.scheduleReminder(key, when, title, body);
      } else {
        this.showNow(title, body);
      }
    }, safeDelay);
    this.timers.set(key, id);
  }

  clearReminder(key: string): void {
    const existing = this.timers.get(key);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      this.timers.delete(key);
    }
  }

  clearAll(): void {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers.clear();
  }

  showNow(title: string, body: string): boolean {
    if (!this.isSupported() || window.Notification.permission !== 'granted') {
      return false;
    }
    try {
      new window.Notification(title, {
        body,
        tag: 'flow-tracker-reminder',
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const notificationService = new NotificationService();
