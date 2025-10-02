// Servicio para manejar notificaciones del sistema
class NotificationService {
  constructor() {
    this.storageKey = 'kanban_notifications';
  }

  // Obtener todas las notificaciones
  getAll() {
    try {
      const notifications = localStorage.getItem(this.storageKey);
      return notifications ? JSON.parse(notifications) : [];
    } catch (error) {
      console.error('Error al obtener notificaciones:', error);
      return [];
    }
  }

  // Crear una nueva notificación
  create(notification) {
    try {
      const notifications = this.getAll();
      const newNotification = {
        id: Date.now() + Math.random(),
        ...notification,
        created_at: new Date().toISOString(),
        read: false
      };
      
      notifications.unshift(newNotification);
      this.save(notifications);
      return newNotification;
    } catch (error) {
      console.error('Error al crear notificación:', error);
      return null;
    }
  }

  // Marcar notificación como leída
  markAsRead(notificationId) {
    try {
      const notifications = this.getAll();
      const updatedNotifications = notifications.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      );
      this.save(updatedNotifications);
      return true;
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
      return false;
    }
  }

  // Marcar todas las notificaciones como leídas
  markAllAsRead() {
    try {
      const notifications = this.getAll();
      const updatedNotifications = notifications.map(notification => ({
        ...notification,
        read: true
      }));
      this.save(updatedNotifications);
      return true;
    } catch (error) {
      console.error('Error al marcar todas las notificaciones como leídas:', error);
      return false;
    }
  }

  // Eliminar notificación
  delete(notificationId) {
    try {
      const notifications = this.getAll();
      const updatedNotifications = notifications.filter(
        notification => notification.id !== notificationId
      );
      this.save(updatedNotifications);
      return true;
    } catch (error) {
      console.error('Error al eliminar notificación:', error);
      return false;
    }
  }

  // Eliminar todas las notificaciones
  deleteAll() {
    try {
      this.save([]);
      return true;
    } catch (error) {
      console.error('Error al eliminar todas las notificaciones:', error);
      return false;
    }
  }

  // Obtener notificaciones no leídas
  getUnread() {
    try {
      const notifications = this.getAll();
      return notifications.filter(notification => !notification.read);
    } catch (error) {
      console.error('Error al obtener notificaciones no leídas:', error);
      return [];
    }
  }

  // Obtener notificaciones no leídas de un usuario específico
  getUnreadByUser(userId) {
    try {
      const notifications = this.getAll();
      return notifications.filter(notification => 
        notification.user_id === userId && !notification.read
      );
    } catch (error) {
      console.error('Error al obtener notificaciones no leídas del usuario:', error);
      return [];
    }
  }

  // Obtener contador de notificaciones no leídas
  getUnreadCount() {
    return this.getUnread().length;
  }

  // Obtener contador de notificaciones no leídas de un usuario específico
  getUnreadCountByUser(userId) {
    return this.getUnreadByUser(userId).length;
  }

  // Guardar notificaciones en localStorage
  save(notifications) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(notifications));
    } catch (error) {
      console.error('Error al guardar notificaciones:', error);
    }
  }

  // Enviar notificación a usuarios específicos
  sendToUsers(userIds, notification) {
    try {
      const notifications = this.getAll();
      const newNotifications = userIds.map(userId => ({
        id: Date.now() + Math.random() + userId,
        ...notification,
        user_id: userId,
        created_at: new Date().toISOString(),
        read: false
      }));
      
      notifications.unshift(...newNotifications);
      this.save(notifications);
      return newNotifications;
    } catch (error) {
      console.error('Error al enviar notificaciones a usuarios:', error);
      return [];
    }
  }

  // Enviar notificación a todos los usuarios de un proyecto
  sendToProject(projectId, notification) {
    try {
      // Obtener usuarios del proyecto desde dataService
      const dataService = require('./dataService');
      const projects = dataService.getAll('projects');
      const project = projects.find(p => p.id === projectId);
      
      if (!project) {
        console.error('Proyecto no encontrado:', projectId);
        return [];
      }

      // Obtener todos los usuarios asignados al proyecto
      const userIds = [...new Set([
        ...project.assigned_users,
        ...project.coordinators
      ])];

      return this.sendToUsers(userIds, {
        ...notification,
        project_id: projectId,
        project_name: project.name
      });
    } catch (error) {
      console.error('Error al enviar notificación al proyecto:', error);
      return [];
    }
  }

  // Las notificaciones se crearán dinámicamente por el sistema
}

export default new NotificationService();
