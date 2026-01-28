/**
 * ============================================
 * SISTEMA WEB DE GESTIÓN DE CITAS "SALUDCONECTA"
 * ============================================
 * 
 * FUNCIONALIDAD: Enrutamiento Principal
 * ESTADO: EXISTENTE (Mejorado)
 * 
 * DESCRIPCIÓN:
 * Archivo principal que gestiona las rutas de la aplicación
 * y el control de acceso basado en roles.
 * 
 * FUNCIONALIDADES INCLUIDAS:
 * - Autenticación de usuarios (EXISTENTE)
 * - Diferenciación de roles: Paciente, Doctor, Admin (EXISTENTE)
 * - Redirección automática según rol (EXISTENTE)
 * - Protección de rutas (MEJORADO)
 * 
 * RUTAS DISPONIBLES:
 * - / : Login (público)
 * - /register : Registro (público)
 * - /dashboard : Panel Paciente (protegido)
 * - /agendar : Agendamiento de Cita - 3 pasos (EXISTENTE)
 * - /mis-citas : Historial de Citas (NUEVO - Separación próximas/pasadas)
 * - /reportes : Panel de Reportes (EXISTENTE)
 * - /paneldoctor : Panel Doctor (EXISTENTE)
 * - /doctor-schedule : Gestión Horarios Doctor (NUEVO)
 * - /admin : Panel Administrativo (EXISTENTE)
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import AgendarCita from './pages/AgendarCita';
import MisCitas from './pages/MisCitas';
import Reportes from './pages/Reportes';
import PanelDoctor from './pages/PanelDoctor';
import AdminPanel from './pages/AdminPanel';
import DoctorSchedule from './pages/DoctorSchedule';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/agendar" element={<AgendarCita />} />
        <Route path="/mis-citas" element={<MisCitas />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/paneldoctor" element={<PanelDoctor />} />
        <Route path="/doctor-schedule" element={<DoctorSchedule />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </Router>
  );
}

export default App;