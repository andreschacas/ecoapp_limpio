// Utilidad para limpiar completamente el localStorage del sistema
// Útil para resetear el sistema a su estado inicial

import dataService from './dataService';

const clearAllStorage = () => {
  try {
    // Usar la función del dataService para limpiar todo
    const success = dataService.clearAllData();
    
    if (success) {
      console.log('✅ Sistema completamente limpiado y reinicializado.');
      return true;
    } else {
      console.error('❌ Error al limpiar el sistema.');
      return false;
    }
  } catch (error) {
    console.error('❌ Error al limpiar localStorage:', error);
    return false;
  }
};

// Función para verificar si el sistema está en estado inicial
const isSystemEmpty = () => {
  const projects = JSON.parse(localStorage.getItem('eco_projects') || '[]');
  const users = JSON.parse(localStorage.getItem('eco_users') || '[]');
  const tasks = JSON.parse(localStorage.getItem('eco_tasks') || '[]');
  
  // El sistema está vacío si solo tiene el usuario administrador y no hay proyectos ni tareas
  const hasOnlyAdmin = users.length === 1 && users[0]?.email === 'admin@admin';
  return hasOnlyAdmin && projects.length === 0 && tasks.length === 0;
};

// Función para inicializar el sistema en estado limpio
const initializeCleanSystem = () => {
  clearAllStorage();
  
  // Recargar la página para reinicializar el dataService
  window.location.reload();
};

// Exportar funciones para uso en desarrollo
if (typeof window !== 'undefined') {
  window.clearAllStorage = clearAllStorage;
  window.isSystemEmpty = isSystemEmpty;
  window.initializeCleanSystem = initializeCleanSystem;
}

export { clearAllStorage, isSystemEmpty, initializeCleanSystem };
