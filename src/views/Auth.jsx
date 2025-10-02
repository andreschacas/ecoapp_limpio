import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Divider from '@mui/material/Divider';
import logo from '../assets/eco-logo-pro.png';
import { useAuth } from '../context/auth/AuthContext';
import dataService from '../utils/dataService';

const GREEN = '#2AAC26';

const Auth = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('participante');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (isRegisterMode) {
      // Validaciones para registro
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        setLoading(false);
        return;
      }
      if (!firstName.trim() || !lastName.trim()) {
        setError('Nombre y apellido son requeridos');
        setLoading(false);
        return;
      }
      
      // Aquí iría la lógica de registro
      try {
        // Simular registro exitoso
        setTimeout(() => {
          setError('');
          setIsRegisterMode(false);
          setLoading(false);
          // Mostrar mensaje de éxito o redirigir
        }, 2000);
      } catch (err) {
        setError('Error al crear la cuenta');
        setLoading(false);
      }
    } else {
      // Lógica de login existente
      try {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.error);
        }
        // Si es exitoso, el usuario será redirigido automáticamente
      } catch (err) {
        setError('Error inesperado al iniciar sesión');
      } finally {
        setLoading(false);
      }
    }
  };

  // Función para demo con credenciales predefinidas
  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    
    setLoading(true);
    setError('');
    
    try {
      const result = await login(demoEmail, demoPassword);
      if (!result.success) {
        setError(result.error);
      }
    } catch (err) {
      setError('Error inesperado al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  // Función para limpiar el localStorage
  const handleClearStorage = () => {
    try {
      // Limpiar completamente el localStorage
      const keysToRemove = [
        'eco_users', 'eco_projects', 'eco_tasks', 'eco_metrics', 'eco_roles', 
        'eco_positions', 'eco_project_users', 'eco_task_assignments', 
        'eco_metric_types', 'eco_metric_history', 'eco_comments', 
        'eco_attachments', 'eco_project_files', 'eco_budgets', 'eco_expenses', 
        'eco_financial_reports', 'eco_resource_allocations', 'eco_expense_categories',
        'kanban-data', 'kanban_notifications', 'eco_user', 'eco_system_initialized'
      ];
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
      });
      
      // Reinicializar con datos mínimos
      dataService.clearAllData();
      
      setError('');
      alert('✅ Sistema completamente limpiado. Recarga la página para aplicar los cambios.');
      
      // Recargar la página después de un breve delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      setError('Error al limpiar el sistema');
    }
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh', 
      fontFamily: 'Poppins, sans-serif'
    }}>
      {/* Panel izquierdo - Verde con mensaje de bienvenida */}
      <Box sx={{ 
        flex: 1, 
        background: `linear-gradient(135deg, ${GREEN} 0%, #1f9a1f 100%)`,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 6
      }}>
        <Box sx={{ 
          position: 'relative', 
          zIndex: 2, 
          textAlign: 'center', 
          color: '#fff', 
          px: 6,
          py: 8,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          width: '100%'
        }}>
          {/* Logo más grande */}
          <Box sx={{ mb: 8 }}>
            <img src={logo} alt="GreenTech" style={{ width: 80, height: 80, filter: 'brightness(0) invert(1)' }} />
          </Box>

          {/* Título principal más grande */}
          <Typography variant="h1" sx={{ 
            fontWeight: 800, 
            mb: 3, 
            fontFamily: 'Poppins, sans-serif',
            fontSize: { xs: '3.5rem', md: '4.5rem' },
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            textAlign: 'center'
          }}>
            GreenTech
          </Typography>
          
          {/* Subtítulo */}
          <Typography variant="h4" sx={{ 
            fontWeight: 300, 
            mb: 8, 
            fontFamily: 'Poppins, sans-serif',
            fontSize: { xs: '1.4rem', md: '1.6rem' },
            letterSpacing: '0.02em',
            textAlign: 'center',
            opacity: 0.9
          }}>
            Gestión sostenible
          </Typography>
          
          {/* Descripción centrada */}
          <Typography variant="body1" sx={{ 
            fontWeight: 400, 
            opacity: 0.8, 
            fontFamily: 'Poppins, sans-serif',
            fontSize: { xs: '1.1rem', md: '1.2rem' },
            lineHeight: 1.6,
            textAlign: 'center',
            maxWidth: '450px',
            mx: 'auto'
          }}>
            Plataforma integral para la gestión de proyectos ecológicos y sostenibles.
          </Typography>
        </Box>
      </Box>

      {/* Panel derecho - Formulario blanco */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        px: 6, 
        bgcolor: '#fff',
        position: 'relative'
      }}>
        {/* Elementos decorativos - Círculos más grandes */}
        <Box sx={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          bgcolor: '#2AAC26',
          opacity: 0.08,
          zIndex: 1
        }} />
        <Box sx={{
          position: 'absolute',
          top: '80px',
          right: '80px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          bgcolor: '#2AAC26',
          opacity: 0.12,
          zIndex: 1
        }} />
        <Box sx={{
          position: 'absolute',
          top: '140px',
          right: '140px',
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          bgcolor: '#2AAC26',
          opacity: 0.15,
          zIndex: 1
        }} />

        {/* Card gris de fondo */}
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          height: '80%',
          bgcolor: '#f8f9fa',
          borderRadius: '16px',
          zIndex: 1,
          opacity: 0.3
        }} />

        <Box sx={{ width: '100%', maxWidth: 500, position: 'relative', zIndex: 2 }}>
          <Typography variant="h4" sx={{ 
            fontWeight: 800, 
            mb: 1, 
            fontFamily: 'Poppins, sans-serif',
            color: '#333',
            textAlign: 'center',
            fontSize: { xs: '1.8rem', md: '2.2rem' },
            letterSpacing: '0.01em'
          }}>
            {isRegisterMode ? 'Registrarse' : 'Iniciar Sesión'}
          </Typography>
          
          <Typography variant="body2" sx={{ 
            color: '#666', 
            mb: 4, 
            fontFamily: 'Poppins, sans-serif',
            textAlign: 'center',
            fontSize: '1rem',
            lineHeight: 1.6,
            maxWidth: '450px',
            mx: 'auto'
          }}>
            {isRegisterMode 
              ? 'Completa el formulario para unirte como uno de nuestros miembros en GreenTech.' 
              : 'Ingresa tus credenciales para acceder al sistema.'
            }
          </Typography>
            {!isRegisterMode && (
              <>
                <Button 
                  fullWidth 
                  variant="outlined" 
                sx={{ 
                  mb: 1, 
                  textTransform: 'none', 
                  borderColor: '#e0e0e0', 
                  color: '#222', 
                  fontWeight: 600, 
                  fontFamily: 'Poppins, sans-serif', 
                  borderRadius: '8px',
                  height: '48px',
                  '&:hover': { borderColor: GREEN, bgcolor: '#e8f5e9' } 
                }} 
                onClick={() => handleDemoLogin('admin@admin', '12345')}
                  disabled={loading}
                >
                Acceso Administrador
                </Button>
                <Button 
                  fullWidth 
                  variant="outlined" 
                sx={{ 
                  mb: 2, 
                  textTransform: 'none', 
                  borderColor: '#ff9800', 
                  color: '#ff9800', 
                  fontWeight: 600, 
                  fontFamily: 'Poppins, sans-serif', 
                  borderRadius: '8px',
                  height: '48px',
                  '&:hover': { borderColor: '#f57c00', bgcolor: '#fff3e0' } 
                }} 
                onClick={handleClearStorage}
                  disabled={loading}
                >
                🧹 Limpiar Sistema
                </Button>
                <Divider sx={{ my: 2, color: '#e0e0e0' }}>o</Divider>
              </>
            )}
            
            {error && (
            <Alert severity="error" sx={{ mb: 2, fontFamily: 'Poppins, sans-serif', borderRadius: '8px' }}>
                {error}
              </Alert>
            )}
            
            <form onSubmit={handleSubmit}>
              {isRegisterMode && (
                <>
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <TextField
                      fullWidth
                    placeholder="Nombre completo"
                      variant="outlined"
                    sx={{ 
                      fontFamily: 'Poppins, sans-serif',
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        height: '48px',
                        '& fieldset': {
                          borderColor: '#e0e0e0',
                        },
                        '&:hover fieldset': {
                          borderColor: '#2AAC26',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#2AAC26',
                        },
                      }
                    }}
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      disabled={loading}
                      required
                      InputProps={{ style: { fontFamily: 'Poppins, sans-serif' } }}
                    />
                    <TextField
                      fullWidth
                    placeholder="Apellido"
                      variant="outlined"
                    sx={{ 
                      fontFamily: 'Poppins, sans-serif',
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        height: '48px',
                        '& fieldset': {
                          borderColor: '#e0e0e0',
                        },
                        '&:hover fieldset': {
                          borderColor: '#2AAC26',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#2AAC26',
                        },
                      }
                    }}
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      disabled={loading}
                      required
                      InputProps={{ style: { fontFamily: 'Poppins, sans-serif' } }}
                    />
                  </Box>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel sx={{ fontFamily: 'Poppins, sans-serif' }}>Rol</InputLabel>
                    <Select
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      label="Rol"
                    sx={{ 
                      fontFamily: 'Poppins, sans-serif',
                      borderRadius: '8px',
                      height: '48px',
                      '& fieldset': {
                        borderColor: '#e0e0e0',
                      },
                      '&:hover fieldset': {
                        borderColor: '#2AAC26',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#2AAC26',
                      },
                    }}
                  >
                    <MenuItem value="participante" sx={{ fontFamily: 'Poppins, sans-serif' }}>Participante</MenuItem>
                    <MenuItem value="coordinador" sx={{ fontFamily: 'Poppins, sans-serif' }}>Coordinador</MenuItem>
                    <MenuItem value="administrador" sx={{ fontFamily: 'Poppins, sans-serif' }}>Administrador</MenuItem>
                    </Select>
                  </FormControl>
                </>
              )}
              <TextField
                fullWidth
              placeholder={isRegisterMode ? "Dirección de correo electrónico" : "Correo electrónico"}
                variant="outlined"
              sx={{ 
                mb: 2, 
                fontFamily: 'Poppins, sans-serif',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  height: '48px',
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2AAC26',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#2AAC26',
                  },
                }
              }}
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={loading}
                required
                InputProps={{ style: { fontFamily: 'Poppins, sans-serif' } }}
              />
              <TextField
                fullWidth
              placeholder="Contraseña"
                variant="outlined"
                type={showPassword ? 'text' : 'password'}
              sx={{ 
                mb: isRegisterMode ? 2 : 1, 
                fontFamily: 'Poppins, sans-serif',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  height: '48px',
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2AAC26',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#2AAC26',
                  },
                }
              }}
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton 
                        onClick={() => setShowPassword(v => !v)} 
                        edge="end" 
                        size="small"
                        disabled={loading}
                      sx={{ color: '#666' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  style: { fontFamily: 'Poppins, sans-serif' }
                }}
              />
              {isRegisterMode && (
                <TextField
                  fullWidth
                placeholder="Confirmar contraseña"
                  variant="outlined"
                  type={showConfirmPassword ? 'text' : 'password'}
                sx={{ 
                  mb: 1, 
                  fontFamily: 'Poppins, sans-serif',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    height: '48px',
                    '& fieldset': {
                      borderColor: '#e0e0e0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#2AAC26',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#2AAC26',
                    },
                  }
                }}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton 
                          onClick={() => setShowConfirmPassword(v => !v)} 
                          edge="end" 
                          size="small"
                          disabled={loading}
                        sx={{ color: '#666' }}
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    style: { fontFamily: 'Poppins, sans-serif' }
                  }}
                />
              )}
            {!isRegisterMode && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <FormControlLabel
                  control={<Checkbox checked={remember} onChange={e => setRemember(e.target.checked)} sx={{ color: GREEN }} />}
                  label={<span style={{ fontFamily: 'Poppins, sans-serif', fontSize: 14 }}>Recordar</span>}
                />
                <Button variant="text" sx={{ color: '#888', fontSize: 14, textTransform: 'none', fontFamily: 'Poppins, sans-serif' }}>
                  ¿Olvidaste tu contraseña?
                </Button>
              </Box>
            )}
              <Button 
                fullWidth 
                type="submit"
                variant="contained" 
                sx={{ 
                  bgcolor: GREEN, 
                  color: '#fff', 
                  fontWeight: 600, 
                  fontFamily: 'Poppins, sans-serif', 
                  textTransform: 'none', 
                borderRadius: '8px', 
                  boxShadow: 'none', 
                height: '48px', 
                  mb: isRegisterMode ? 1 : 0,
                fontSize: '1rem',
                  ':hover': { bgcolor: '#1f9a1f' },
                  ':disabled': { bgcolor: '#ccc' }
                }} 
                disabled={loading}
              >
              {loading ? <CircularProgress size={20} color="inherit" /> : (isRegisterMode ? 'Registrarse' : 'Iniciar Sesión')}
              </Button>
              
              
               {isRegisterMode && (
                 <Box sx={{ textAlign: 'center', mt: 2 }}>
                   <Typography variant="body2" sx={{ color: '#666', fontFamily: 'Poppins, sans-serif' }}>
                     ¿Ya tienes cuenta?{' '}
                     <Button 
                       variant="text" 
                       onClick={() => {
                         setIsRegisterMode(false);
                         setError('');
                         // Limpiar campos
                         setEmail('');
                         setPassword('');
                         setFirstName('');
                         setLastName('');
                         setConfirmPassword('');
                         setRole('participante');
                       }}
                       sx={{ 
                         color: GREEN, 
                         fontWeight: 600, 
                         fontFamily: 'Poppins, sans-serif', 
                         textTransform: 'none', 
                         p: 0,
                         minWidth: 'auto',
                         fontSize: '0.875rem',
                         ':hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                       }} 
                       disabled={loading}
                     >
                       Iniciar sesión
                     </Button>
                   </Typography>
                 </Box>
               )}
            </form>
        </Box>
      </Box>
    </Box>
  );
};

export default Auth; 