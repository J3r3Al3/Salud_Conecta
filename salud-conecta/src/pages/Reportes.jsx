import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase/config'; // Importamos seguridad y base de datos
import { collection, getDocs } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Reportes = () => {
  const navigate = useNavigate();
  
  // 1. Definir quién es el administrador 
  const ADMIN_EMAIL = "admin@saludconecta.com"; 

  // Estados para datos reales
  const [datosMedicos, setDatosMedicos] = useState([]);
  const [datosFechas, setDatosFechas] = useState([]);
  const [totalCitas, setTotalCitas] = useState(0);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // 2. Protección de Ruta: Si no es admin, fuera.
    if (!auth.currentUser || auth.currentUser.email !== ADMIN_EMAIL) {
      alert("Acceso restringido: Solo para administradores.");
      navigate('/dashboard');
      return;
    }

    const cargarDatosReales = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "citas"));
        const citasFirebase = querySnapshot.docs.map(doc => doc.data());

        // Calcular Total
        setTotalCitas(citasFirebase.length);

        // Procesar Citas por Médico (Conteo)
        const conteoMedicos = citasFirebase.reduce((acc, cita) => {
          acc[cita.doctor] = (acc[cita.doctor] || 0) + 1;
          return acc;
        }, {});
        
        setDatosMedicos(Object.keys(conteoMedicos).map(dr => ({
          name: dr,
          citas: conteoMedicos[dr]
        })));

        // Procesar Citas por Fecha
        const conteoFechas = citasFirebase.reduce((acc, cita) => {
          acc[cita.fecha] = (acc[cita.fecha] || 0) + 1;
          return acc;
        }, {});

        setDatosFechas(Object.keys(conteoFechas).sort().map(f => ({
          fecha: f.split('-')[2], // Solo el día para que se vea limpio
          citas: conteoFechas[f]
        })));

      } catch (error) {
        console.error("Error al obtener reportes:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosReales();
  }, [navigate]);

  if (cargando) return <div className="min-h-screen flex items-center justify-center font-bold text-slate-600">Generando Reportes Reales...</div>;

  return (
    <div className="min-h-screen bg-slate-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-6xl w-full p-10 relative">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl">S</div>
            <h1 className="text-2xl font-bold text-slate-700">SaludConecta</h1>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="bg-cyan-400 text-white px-6 py-2 rounded-full font-semibold hover:bg-cyan-500 transition-all shadow-md"
          >
            Panel Control
          </button>
        </div>

        <h2 className="text-4xl font-bold text-center text-slate-800 mb-12">Reportes Estadísticos</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Columna 1: Total de Citas Real */}
          <div className="flex flex-col">
            <h3 className="text-slate-500 font-semibold mb-4 text-lg">Total de Citas</h3>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-6xl font-black text-blue-600">{totalCitas}</span>
              <span className="text-blue-400 text-2xl">📈</span>
            </div>
            <div className="space-y-3 border-t pt-4 text-sm">
              {datosMedicos.map((item, index) => (
                <div key={index} className="flex justify-between text-slate-600 font-medium">
                  <span>{item.name}:</span>
                  <span className="text-blue-600 font-bold">{item.citas}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Columna 2: Gráfico de Barras Dinámico */}
          <div className="h-64">
            <h3 className="text-slate-500 font-semibold mb-4 text-center">Citas por Médico</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datosMedicos}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={10} />
                <YAxis hide />
                <Tooltip />
                <Bar dataKey="citas" fill="#22d3ee" radius={[5, 5, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Columna 3: Gráfico de Líneas Dinámico */}
          <div className="h-64">
            <h3 className="text-slate-500 font-semibold mb-4 text-center">Citas por Fecha (Día)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datosFechas}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="fecha" fontSize={10} />
                <YAxis hide />
                <Tooltip />
                <Line type="monotone" dataKey="citas" stroke="#22d3ee" strokeWidth={4} dot={{ r: 6, fill: '#22d3ee' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Paginación visual decorativa */}
        <div className="flex justify-center gap-2 mt-12">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i === 2 ? 'bg-blue-500' : 'bg-blue-200'}`}></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reportes;