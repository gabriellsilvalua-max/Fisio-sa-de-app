
export const notificationService = {
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Este navegador não suporta notificações.');
      return false;
    }

    if (Notification.permission === 'granted') return true;

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  },

  async show(title: string, options?: NotificationOptions) {
    if (Notification.permission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    // Tenta mostrar via Service Worker para melhor compatibilidade mobile
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration) {
        registration.showNotification(title, {
          icon: '/assets/Logo app fiso.png',
          badge: '/assets/Logo app fiso.png',
          vibrate: [200, 100, 200],
          ...options
        } as any);
        return;
      }
    }

    // Fallback para notificação padrão
    new Notification(title, options);
  }
};
