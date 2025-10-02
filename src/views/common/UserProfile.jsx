import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmailIcon from '@mui/icons-material/Email';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FolderIcon from '@mui/icons-material/Folder';
import AssignmentIcon from '@mui/icons-material/Assignment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import HistoryIcon from '@mui/icons-material/History';
// Eliminado: gráficos no usados en esta versión
import { motion } from 'framer-motion';
import { useAuth } from '../../context/auth/AuthContext';
import dataService from '../../utils/dataService';
import cacheService from '../../utils/cacheService';
import activityService from '../../utils/activityService';

// (Registro de ChartJS removido junto con los gráficos)

const GREEN = '#2AAC26';

const UserProfile = ({ userId, onBack, onNavigate }) => {
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [userProjects, setUserProjects] = useState([]);
  const [userTasks, setUserTasks] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taskFilter, setTaskFilter] = useState('all'); // all | pending | inProgress | completed
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [userKpis, setUserKpis] = useState({ activeTasks: 0, activeProjects: 0, completedProjects: 0 });
  const [projectsFilter, setProjectsFilter] = useState('all'); // all | inProgress | completed
  const [lastLogin, setLastLogin] = useState(null);

  useEffect(() => {
    if (userId) {
      loadUserData();
    }
  }, [userId]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // Cargar datos del usuario
      const userData = dataService.getById('users', parseInt(userId));
      if (!userData) {
        throw new Error('Usuario no encontrado');
      }
      setUser(userData);

      // Cargar proyectos y tareas del usuario
      const [allProjects, allTasks] = await Promise.all([
        cacheService.getProjects(),
        cacheService.getTasks()
      ]);

      // Determinar rol del usuario (string) y filtrar proyectos según rol
      let projects = [];
      const roleName = userData.role || dataService.getById('roles', userData.role_id)?.name;
      if (roleName === 'Coordinador') {
        projects = allProjects.filter(p => p.creator_id === userData.id);
      } else if (roleName === 'Participante') {
        const projectUsers = dataService.getAll('project_users');
        const userProjectIds = projectUsers
          .filter(pu => pu.user_id === userData.id)
          .map(pu => pu.project_id);
        projects = allProjects.filter(p => userProjectIds.includes(p.id));
      } else if (roleName === 'Administrador') {
        projects = allProjects; // Admin puede ver todos
      }

      // Filtrar tareas del usuario
      const tasks = userData.role === 'Coordinador' 
        ? allTasks.filter(t => projects.some(p => p.id === t.project_id))
        : allTasks.filter(t => t.assigned_users && t.assigned_users.includes(userData.id));

      setUserProjects(projects);
      setUserTasks(tasks);

      // Calcular estadísticas
      const stats = calculateUserStats(userData, projects, tasks);
      setUserStats(stats);

      // Actividad reciente del usuario (últimas 5 acciones)
      const activities = activityService.getUserActivities(userData.id, 5);
      setRecentActivities(activities);
      setUpcomingTasks(getUpcomingTasks(tasks));

      // KPIs de cabecera reales
      const { inProgress, completed } = getProjectsBreakdown(projects);
      setUserKpis({
        activeTasks: tasks.filter(t => t.status !== 'Completada').length,
        activeProjects: inProgress,
        completedProjects: completed
      });

      // Última conexión (último USER_LOGIN)
      const allActivities = activityService.getAllActivities();
      const lastLoginActivity = allActivities
        .filter(a => a.userId === userData.id && a.activityType === activityService.ACTIVITY_TYPES.USER_LOGIN)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
      setLastLogin(lastLoginActivity ? activityService.getRelativeTime(lastLoginActivity.timestamp) : null);

    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateUserStats = (userData, projects, tasks) => {
    const completedTasks = tasks.filter(t => t.status === 'Completada').length;
    const inProgressTasks = tasks.filter(t => t.status === 'En progreso').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pendiente').length;
    
    const completedProjects = projects.filter(p => p.status === 'Completado').length;
    const activeProjects = projects.filter(p => p.status === 'En progreso').length;
    
    const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
    
    // Calcular productividad por mes (últimos 6 meses)
    const productivity = calculateMonthlyProductivity(tasks);
    
    return {
      totalProjects: projects.length,
      completedProjects,
      activeProjects,
      totalTasks: tasks.length,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      completionRate,
      productivity,
      joinDate: userData.created_at || '2024-01-01',
      lastActivity: getLastActivity(tasks)
    };
  };

  const calculateMonthlyProductivity = (tasks) => {
    // Últimos 6 meses desde el actual
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: d.getFullYear() + '-' + (d.getMonth() + 1), label: d.toLocaleString('es-ES', { month: 'short' }) });
    }

    return months.map(({ key, label }) => {
      const [year, month] = key.split('-').map(n => parseInt(n));
      const completed = tasks.filter(t => (
        (t.status === 'Completada') &&
        isInYearMonth(t.updated_at || t.created_at, year, month)
      )).length;

      const total = tasks.filter(t => isInYearMonth(t.created_at, year, month)).length;

      return { month: capitalize(label), completed, total };
    });
  };

  const isInYearMonth = (dateStr, y, m) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    return d.getFullYear() === y && (d.getMonth() + 1) === m;
  };

  const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  const getDaysInCompany = (joinDate) => {
    if (!joinDate) return 0;
    const start = new Date(joinDate);
    const now = new Date();
    const diffTime = now - start;
    return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  };

  const getProjectsBreakdown = (projects) => {
    return {
      inProgress: projects.filter(p => p.status === 'En progreso').length,
      completed: projects.filter(p => p.status === 'Completado').length
    };
  };

  const getUpcomingTasks = (tasks) => {
    const now = new Date();
    return tasks
      .filter(t => t.due_date && new Date(t.due_date) >= now)
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
  };

  const getLastActivity = (tasks) => {
    if (tasks.length === 0) return 'Sin actividad reciente';
    
    const latestTask = tasks
      .filter(t => t.updated_at || t.created_at)
      .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))[0];
    
    if (!latestTask) return 'Sin actividad reciente';
    
    const activityDate = new Date(latestTask.updated_at || latestTask.created_at);
    const now = new Date();
    const diffDays = Math.floor((now - activityDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return activityDate.toLocaleDateString('es-ES');
  };

  const getTasksChartData = () => {
    if (!userStats) return null;

    return {
      labels: ['Completadas', 'En Progreso', 'Pendientes'],
      datasets: [{
        data: [userStats.completedTasks, userStats.inProgressTasks, userStats.pendingTasks],
        backgroundColor: [GREEN, '#ff9800', '#f44336'],
        borderWidth: 0
      }]
    };
  };

  const getProductivityChartData = () => {
    if (!userStats?.productivity) return null;

    return {
      labels: userStats.productivity.map(p => p.month),
      datasets: [{
        label: 'Tareas Completadas',
        data: userStats.productivity.map(p => p.completed),
        backgroundColor: GREEN + '80',
        borderColor: GREEN,
        borderWidth: 2
      }, {
        label: 'Total Asignadas',
        data: userStats.productivity.map(p => p.total),
        backgroundColor: '#e0e0e0',
        borderColor: '#bdbdbd',
        borderWidth: 2
      }]
    };
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Administrador': return '#f44336';
      case 'Coordinador': return '#ff9800';
      case 'Participante': return '#2196f3';
      default: return '#666';
    }
  };

  const getFilteredTasks = () => {
    switch (taskFilter) {
      case 'pending':
        return userTasks.filter(t => t.status === 'Pendiente');
      case 'inProgress':
        return userTasks.filter(t => t.status === 'En progreso');
      case 'completed':
        return userTasks.filter(t => t.status === 'Completada');
      default:
        return userTasks;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completado':
      case 'Completada': return '#4caf50';
      case 'En progreso': return '#ff9800';
      case 'Pendiente': return '#f44336';
      default: return '#666';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif' }}>
          Cargando perfil...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', color: '#f44336' }}>
          Usuario no encontrado
        </Typography>
      </Box>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box sx={{ px: 0, py: 3, fontFamily: 'Poppins, sans-serif' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, maxWidth: '100%' }}>
          <IconButton 
            onClick={onBack}
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: 'Poppins, sans-serif' }}>
            Perfil de Usuario
          </Typography>
        </Box>

        {/* Bloque de cabecera - ocupa 100% del ancho (contenedor responsive amplio) */}
        <Grid container spacing={0} alignItems="stretch" sx={{ mb: 2 }}>
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 8px 24px rgba(0,0,0,0.06)', width: '100%' }}>
              <CardContent sx={{ p: 2.5, width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                  <Avatar src={user.avatar} alt={user.name} sx={{ width: 84, height: 84, border: `4px solid ${GREEN}20` }} />
                  <Box sx={{ minWidth: 220 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1 }}>
                      {user.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Chip label={user.role} size="small" sx={{ bgcolor: `${getRoleBadgeColor(user.role)}20`, color: getRoleBadgeColor(user.role), fontWeight: 600 }} />
                      <Typography variant="caption" sx={{ color: '#666' }}>Miembro desde {new Date(userStats?.joinDate).toLocaleDateString('es-ES')}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 16, color: '#666' }} />
                      <Typography variant="caption" sx={{ color: '#666' }}>{user.email}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#999', display: 'block', mt: 0.5 }}>
                      Última conexión: {lastLogin || 'N/D'} · Última actividad: {userStats?.lastActivity}
                    </Typography>
                  </Box>

                  {/* Indicadores rápidos funcionales */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <Button onClick={() => setProjectsFilter('all')} sx={{ p: 0, minWidth: 0 }}>
                      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: '#f7fdf7', minWidth: 160, textAlign: 'center' }}>
                        <Typography variant="overline" sx={{ color: '#607d8b' }}>Tareas activas</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: GREEN }}>{userKpis.activeTasks}</Typography>
                      </Box>
                    </Button>
                    <Button onClick={() => setProjectsFilter('inProgress')} sx={{ p: 0, minWidth: 0 }}>
                      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: '#f6f9ff', minWidth: 160, textAlign: 'center' }}>
                        <Typography variant="overline" sx={{ color: '#607d8b' }}>Proyectos activos</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: '#2196f3' }}>{userKpis.activeProjects}</Typography>
                      </Box>
                    </Button>
                    <Button onClick={() => setProjectsFilter('completed')} sx={{ p: 0, minWidth: 0 }}>
                      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: '#fff8e1', minWidth: 160, textAlign: 'center' }}>
                        <Typography variant="overline" sx={{ color: '#8d6e63' }}>Completados</Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: '#ff9800' }}>{userKpis.completedProjects}</Typography>
                      </Box>
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Bloque inferior: expandimos columnas para usar el ancho disponible */}
        <Grid container spacing={2} alignItems="stretch" sx={{ maxWidth: '100%' }}>
          {/* KPIs / Estadísticas */}
          <Grid item xs={12} md={4} lg={4}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', height: '100%' }}>
              <CardContent sx={{ p: 2, minHeight: 260 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Estadísticas</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#f7fdf7', borderRadius: 2 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: GREEN }}>
                      {userStats?.totalProjects || 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>Proyectos</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#f6f9ff', borderRadius: 2 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#2196f3' }}>
                      {userStats?.totalTasks || 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>Tareas</Typography>
                  </Box>
                </Box>
                <Box sx={{ mt: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ color: '#666' }}>Completado</Typography>
                    <Typography variant="caption" sx={{ color: GREEN, fontWeight: 700 }}>{userStats?.completionRate || 0}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={userStats?.completionRate || 0} sx={{ height: 6, borderRadius: 4, bgcolor: '#eceff1', '& .MuiLinearProgress-bar': { bgcolor: GREEN } }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Proyectos actuales (filtrables) */}
          <Grid item xs={12} md={4} lg={4}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', height: '100%' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Proyectos ({userProjects.length})</Typography>
                  <TrendingUpIcon sx={{ color: GREEN }} />
                </Box>
                {userProjects.length > 0 ? (
                  <List sx={{ maxHeight: 300, overflow: 'auto', pt: 0 }}>
                    {userProjects
                      .filter(p => projectsFilter === 'all' ? true : projectsFilter === 'inProgress' ? p.status === 'En progreso' : p.status === 'Completado')
                      .slice(0, 8)
                      .map((project, index) => (
                      <React.Fragment key={project.id}>
                        <ListItem sx={{ px: 0, py: 0.5, cursor: 'pointer', '&:hover': { bgcolor: '#f7f7f7' } }} onClick={() => onNavigate('project-detail', { projectId: project.id })}>
                          <ListItemIcon><FolderIcon sx={{ color: GREEN }} /></ListItemIcon>
                          <ListItemText
                            primaryTypographyProps={{ noWrap: true }}
                            primary={project.name}
                            secondary={
                              <Chip label={project.status} size="small" sx={{ bgcolor: `${getStatusColor(project.status)}20`, color: getStatusColor(project.status), fontSize: '10px', height: 18 }} />
                            }
                          />
                        </ListItem>
                        {index < Math.min(userProjects.length - 1, 7) && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <FolderIcon sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
                    <Typography variant="caption" sx={{ color: '#666' }}>Sin proyectos</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Actividad reciente */}
          <Grid item xs={12} md={4} lg={4}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', height: '100%' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Actividad Reciente</Typography>
                  <HistoryIcon sx={{ color: GREEN }} />
                </Box>
                {recentActivities.length > 0 ? (
                  <List sx={{ maxHeight: 300, overflow: 'auto', pt: 0 }}>
                    {recentActivities.map((a, index) => (
                      <React.Fragment key={a.id}>
                        <ListItem sx={{ px: 0, py: 0.5 }}>
                          <ListItemText
                            primaryTypographyProps={{ noWrap: true }}
                            primary={activityService.getActivityDescription(a)}
                            secondary={activityService.getRelativeTime(a.timestamp)}
                          />
                        </ListItem>
                        {index < recentActivities.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="caption" sx={{ color: '#666' }}>Sin actividad reciente</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Widgets removidos: Agenda Próxima, Distribución de Tareas, Productividad */}
        </Grid>
      </Box>
    </motion.div>
  );
};

export default UserProfile;
