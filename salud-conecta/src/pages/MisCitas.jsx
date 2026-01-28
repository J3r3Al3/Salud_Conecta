
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase/config';
import { collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';

const MisCitas = () => {
  const navigate = useNavigate();
  const [citas, setCitas] = useState([]);
  const [citasProximas, setCitasProximas] = useState([]);
  const [citasPasadas, setCitasPasadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [recargar, setRecargar] = useState(false);
  const [mostrarDiagnostico, setMostrarDiagnostico] = useState(false);
  const [diagnosticoSeleccionado, setDiagnosticoSeleccionado] = useState(null);

  useEffect(() => {
    const obtenerCitas = async () => {
      try {
        if (auth.currentUser) {
          const q = query(
            collection(db, "citas"), 
            where("pacienteId", "==", auth.currentUser.uid)
          );
          const querySnapshot = await getDocs(q);
          const listaCitas = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setCitas(listaCitas);
          separarCitas(listaCitas);
        }
      } catch (error) {
        console.error("Error al traer citas:", error);
      } finally {
        setCargando(false);
      }
    };
    obtenerCitas();
  }, [recargar]);

  const separarCitas = (listaCitas) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const proximas = listaCitas.filter(cita => {
      const fechaCita = new Date(cita.fecha);
      fechaCita.setHours(0, 0, 0, 0);
      return fechaCita >= hoy && cita.estado !== "Cancelada";
    }).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    const pasadas = listaCitas.filter(cita => {
      const fechaCita = new Date(cita.fecha);
      fechaCita.setHours(0, 0, 0, 0);
      return fechaCita < hoy || cita.estado === "Cancelada";
    }).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    setCitasProximas(proximas);
    setCitasPasadas(pasadas);
  };

  const cancelarCita = async (id) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas cancelar esta cita?");
    if (confirmar) {
      try {
        await deleteDoc(doc(db, "citas", id));
        alert("Cita cancelada con éxito");
        setRecargar(!recargar);
      } catch (error) {
        alert("Error al cancelar la cita");
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Mis Citas</h1>
            <p className="text-slate-500 text-sm">Gestiona o modifica tus consultas</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 shadow-sm font-medium transition-all">
            ← Volver
          </button>
        </header>

        <div className="space-y-8">
          {cargando ? (
            <p className="text-center text-slate-500 italic">Cargando tus citas...</p>
          ) : (
            <>
              {/* CITAS PRÓXIMAS */}
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">
                  Próximas Citas
                </h2>
                {citasProximas.length === 0 ? (
                  <div className="bg-white p-10 rounded-2xl text-center shadow-sm text-slate-400 border border-dashed border-slate-300">
                    No tienes citas próximas. <button onClick={() => navigate('/agendar')} className="text-blue-500 hover:underline font-semibold">Agendar una</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {citasProximas.map((cita) => (
                      <div key={cita.id} className="bg-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between border-2 border-green-200 hover:border-green-400 transition-colors bg-green-50">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xl shadow-inner">
                            {cita.especialidad === 'Cardiología' ? '❤️' : cita.especialidad === 'Pediatría' ? '👶' : '🦷'}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 text-lg">{cita.doctor}</h3>
                            <p className="text-blue-500 text-xs font-semibold uppercase tracking-tighter">{cita.especialidad}</p>
                          </div>
                        </div>

                        <div className="mt-4 md:mt-0 flex flex-col md:items-end gap-3">
                          <div className="text-slate-600 text-sm font-medium">
                            <span>📅 {cita.fecha}</span> <span className="ml-2">⏰ {cita.hora}</span>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase border ${
                              cita.estado === 'Confirmada' ? 'bg-green-100 text-green-600 border-green-200' :
                              cita.estado === 'Rechazada' ? 'bg-red-100 text-red-600 border-red-200' :
                              'bg-yellow-100 text-yellow-600 border-yellow-200'
                            }`}>
                              {cita.estado}
                            </span>
                            
                            <div className="flex gap-4">
                                <button 
                                  onClick={() => navigate('/agendar', { state: { citaParaEditar: cita } })}
                                  className="text-blue-500 hover:text-blue-700 text-xs font-bold uppercase tracking-wider transition-colors"
                                >
                                  Cambiar
                                </button>

                                <button 
                                  onClick={() => cancelarCita(cita.id)}
                                  className="text-red-400 hover:text-red-600 text-xs font-bold uppercase tracking-wider transition-colors"
                                >
                                  Cancelar
                                </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CITAS PASADAS */}
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">
                  Historial de Citas
                </h2>
                {citasPasadas.length === 0 ? (
                  <div className="bg-white p-10 rounded-2xl text-center shadow-sm text-slate-400 border border-dashed border-slate-300">
                    No tienes citas completadas aún.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {citasPasadas.map((cita) => (
                      <div key={cita.id} className="bg-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between border border-slate-200 hover:border-slate-400 transition-colors opacity-75">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 text-xl shadow-inner">
                            {cita.especialidad === 'Cardiología' ? '❤️' : cita.especialidad === 'Pediatría' ? '👶' : '🦷'}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 text-lg">{cita.doctor}</h3>
                            <p className="text-blue-500 text-xs font-semibold uppercase tracking-tighter">{cita.especialidad}</p>
                          </div>
                        </div>

                        <div className="mt-4 md:mt-0 flex flex-col md:items-end gap-3">
                          <div className="text-slate-600 text-sm font-medium">
                            <span>📅 {cita.fecha}</span> <span className="ml-2">⏰ {cita.hora}</span>
                          </div>
                          
                          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase border ${
                            cita.estado === 'Confirmada' ? 'bg-blue-100 text-blue-600 border-blue-200' :
                            cita.estado === 'Rechazada' ? 'bg-red-100 text-red-600 border-red-200' :
                            cita.estado === 'Cancelada' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {cita.estado}
                          </span>

                          {/* Botón para ver diagnóstico si existe */}
                          {cita.diagnostico && (
                            <button
                              onClick={() => {
                                setDiagnosticoSeleccionado(cita);
                                setMostrarDiagnostico(true);
                              }}
                              className="text-blue-500 hover:text-blue-700 text-xs font-bold uppercase tracking-wider transition-colors"
                            >
                              Ver Diagnóstico
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal para ver diagnóstico */}
        {mostrarDiagnostico && diagnosticoSeleccionado && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 border border-slate-100">
              <div className="mb-6">
                <h3 className="text-3xl font-bold text-slate-800 mb-1">Diagnóstico</h3>
                <p className="text-slate-500 text-sm">Detalles del diagnóstico registrado</p>
              </div>
              
              <div className="bg-blue-50 rounded-2xl p-4 mb-6 border border-blue-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase">Doctor</p>
                    <p className="text-lg font-bold text-slate-800">{diagnosticoSeleccionado.doctor}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase">Fecha</p>
                    <p className="text-lg font-bold text-slate-800">{diagnosticoSeleccionado.fecha}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-semibold text-slate-700 mb-3">Diagnóstico:</p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {diagnosticoSeleccionado.diagnostico}
                  </p>
                </div>
              </div>

              {diagnosticoSeleccionado.fechaDiagnostico && (
                <p className="text-xs text-slate-500 text-center mb-4">
                  Registrado: {diagnosticoSeleccionado.fechaDiagnostico}
                </p>
              )}

              <button
                onClick={() => {
                  setMostrarDiagnostico(false);
                  setDiagnosticoSeleccionado(null);
                }}
                className="w-full bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-xl font-bold transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MisCitas;