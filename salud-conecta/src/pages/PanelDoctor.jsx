

import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase/config';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const PanelDoctor = () => {
    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarModalDiagnostico, setMostrarModalDiagnostico] = useState(false);
    const [mostrarVerDiagnostico, setMostrarVerDiagnostico] = useState(false);
    const [mostrarBuscador, setMostrarBuscador] = useState(false);
    const [citaSeleccionada, setCitaSeleccionada] = useState(null);
    const [diagnostico, setDiagnostico] = useState('');
    const [diagnosticoVer, setDiagnosticoVer] = useState(null);
    const [busquedaPaciente, setBusquedaPaciente] = useState('');
    const [citasPacienteBuscado, setCitasPacienteBuscado] = useState([]);
    const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
    const navigate = useNavigate();

    // En un sistema real, el nombre del doctor vendría del perfil del usuario.
    // Aquí simularemos que el doctor se identifica por su nombre o correo.
    const nombreDoctorLogueado = "Dr. Pérez"; 

    useEffect(() => {
        const obtenerCitasDoctor = async () => {
            try {
                const q = query(
                    collection(db, "citas"),
                    where("doctor", "==", nombreDoctorLogueado)
                );
                const querySnapshot = await getDocs(q);
                const misCitas = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setCitas(misCitas);
            } catch (error) {
                console.error("Error:", error);
            } finally {
                setCargando(false);
            }
        };
        obtenerCitasDoctor();
    }, []);

    const actualizarEstado = async (id, nuevoEstado) => {
        try {
            const citaRef = doc(db, "citas", id);
            await updateDoc(citaRef, { estado: nuevoEstado });
            alert(`Cita ${nuevoEstado}`);
            // Recargar la lista localmente
            setCitas(citas.map(c => c.id === id ? { ...c, estado: nuevoEstado } : c));
        } catch (error) {
            alert("Error al actualizar");
        }
    };

    // Función para registrar diagnóstico del paciente (NUEVO)
    const registrarDiagnostico = async () => {
        if (!diagnostico.trim()) {
            alert("Por favor ingresa un diagnóstico");
            return;
        }

        try {
            const citaRef = doc(db, "citas", citaSeleccionada.id);
            await updateDoc(citaRef, { 
                diagnostico: diagnostico,
                fechaDiagnostico: new Date().toLocaleDateString('es-ES'),
                estadoDiagnostico: 'Completado'
            });
            alert("Diagnóstico registrado exitosamente");
            setDiagnostico('');
            setMostrarModalDiagnostico(false);
            setCitaSeleccionada(null);
            // Recargar citas
            setCitas(citas.map(c => c.id === citaSeleccionada.id ? { ...c, diagnostico: diagnostico } : c));
        } catch (error) {
            console.error("Error al registrar diagnóstico:", error);
            alert("Error al registrar diagnóstico");
        }
    };

    // Función para ver diagnóstico existente
    const verDiagnostico = (cita) => {
        setDiagnosticoVer(cita);
        setMostrarVerDiagnostico(true);
    };

    // Función para buscar paciente por email y ver su historial
    const buscarPaciente = async () => {
        if (!busquedaPaciente.trim()) {
            alert("Por favor ingresa un email del paciente");
            return;
        }

        setCargandoBusqueda(true);
        try {
            const q = query(
                collection(db, "citas"),
                where("pacienteEmail", "==", busquedaPaciente.trim().toLowerCase())
            );
            const querySnapshot = await getDocs(q);
            const citasEncontradas = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setCitasPacienteBuscado(citasEncontradas);
            if (citasEncontradas.length === 0) {
                alert("No se encontraron citas para este paciente");
            }
        } catch (error) {
            console.error("Error al buscar paciente:", error);
            alert("Error al buscar paciente");
        } finally {
            setCargandoBusqueda(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <header className="max-w-5xl mx-auto flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Panel Médico: {nombreDoctorLogueado}</h1>
                    <p className="text-slate-500 text-sm">Gestiona tus citas y horarios</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setMostrarBuscador(true)} 
                        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                    >
                         Buscar Paciente
                    </button>
                    <button 
                        onClick={() => navigate('/doctor-schedule')} 
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                    >
                        Mis Horarios
                    </button>
                    <button 
                        onClick={() => { signOut(auth); navigate('/'); }} 
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            <div className="max-w-5xl mx-auto">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Citas Pendientes de Confirmación</h2>
                <div className="grid gap-4">
                    {cargando ? (
                        <p className="text-center text-slate-500">Cargando agenda...</p>
                    ) : citas.length === 0 ? (
                        <div className="bg-white p-8 rounded-2xl text-center text-slate-400 border border-dashed border-slate-300">
                            No tienes citas agendadas
                        </div>
                    ) : (
                        citas.map(cita => (
                            <div key={cita.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                                <div className="flex-1">
                                    <p className="text-sm text-blue-600 font-bold">{cita.pacienteEmail}</p>
                                    {/* Mostrar fecha y hora de la cita */}
                                    <p className="text-lg font-bold text-slate-700 mt-2">{cita.fecha} - {cita.hora}</p>
                                    {/* Mostrar especialidad requerida */}
                                    <p className="text-sm text-slate-600 mt-1">{cita.especialidad}</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    {/* Badge con estado de la cita - cambia color según estado */}
                                    <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                                        cita.estado === 'Confirmada' ? 'bg-green-100 text-green-600 border-green-200' : 
                                        cita.estado === 'Rechazada' ? 'bg-red-100 text-red-600 border-red-200' : 
                                        'bg-yellow-100 text-yellow-600 border-yellow-200'
                                    }`}>
                                        {cita.estado}
                                    </span>
                                    
                                    {/* Botones de acción para citas pendientes */}
                                    {cita.estado === 'Pendiente' && (
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => actualizarEstado(cita.id, 'Confirmada')}
                                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                                            >
                                                Aceptar
                                            </button>
                                            <button 
                                                onClick={() => actualizarEstado(cita.id, 'Rechazada')}
                                                className="bg-slate-400 hover:bg-slate-500 text-white px-4 py-2 rounded-lg font-bold transition-all"
                                            >
                                                Rechazar
                                            </button>
                                        </div>
                                    )}

                                    {/* Botón para registrar o ver diagnóstico - solo visible en citas confirmadas */}
                                    {cita.estado === 'Confirmada' && (
                                        cita.diagnostico ? (
                                            <button 
                                                onClick={() => verDiagnostico(cita)}
                                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                                            >
                                                Ver Diagnóstico
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => {
                                                    setCitaSeleccionada(cita);
                                                    setMostrarModalDiagnostico(true);
                                                }}
                                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold transition-all"
                                            >
                                                Registrar Diagnóstico
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Modal para registrar diagnóstico*/}
                {mostrarModalDiagnostico && citaSeleccionada && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 border border-slate-100">
                            <div className="mb-6">
                                <h3 className="text-3xl font-bold text-slate-800 mb-1">Registrar Diagnóstico</h3>
                                <p className="text-slate-500 text-sm">Ingresa los detalles del diagnóstico del paciente</p>
                            </div>
                            
                            <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-200">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Paciente</p>
                                        <p className="text-lg font-bold text-slate-800">{citaSeleccionada.pacienteEmail}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Cita</p>
                                        <p className="text-lg font-bold text-slate-800">{citaSeleccionada.fecha} {citaSeleccionada.hora}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-slate-700 mb-3">Diagnóstico</label>
                                <textarea
                                    value={diagnostico}
                                    onChange={(e) => setDiagnostico(e.target.value)}
                                    placeholder="Describe el diagnóstico, síntomas observados, recomendaciones de tratamiento..."
                                    className="w-full p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2 resize-none text-slate-700"
                                    rows="6"
                                />
                                <p className="text-xs text-slate-500">{diagnostico.length} caracteres</p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setDiagnostico('');
                                        setMostrarModalDiagnostico(false);
                                        setCitaSeleccionada(null);
                                    }}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-xl font-bold transition-all duration-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={registrarDiagnostico}
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-lg"
                                >
                                    Guardar Diagnóstico
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Modal para ver diagnóstico registrado */}
                {mostrarVerDiagnostico && diagnosticoVer && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 border border-slate-100">
                            <div className="mb-6">
                                <h3 className="text-3xl font-bold text-slate-800 mb-1">Diagnóstico Registrado</h3>
                                <p className="text-slate-500 text-sm">Historial médico del paciente</p>
                            </div>
                            
                            <div className="bg-green-50 rounded-2xl p-4 mb-6 border border-green-200">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Paciente</p>
                                        <p className="text-lg font-bold text-slate-800">{diagnosticoVer.pacienteEmail}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Fecha Cita</p>
                                        <p className="text-lg font-bold text-slate-800">{diagnosticoVer.fecha} {diagnosticoVer.hora}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Especialidad</p>
                                        <p className="text-lg font-bold text-slate-800">{diagnosticoVer.especialidad}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Fecha Diagnóstico</p>
                                        <p className="text-lg font-bold text-slate-800">{diagnosticoVer.fechaDiagnostico || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <p className="text-sm font-semibold text-slate-700 mb-3">Diagnóstico:</p>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 max-h-64 overflow-y-auto">
                                    <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                                        {diagnosticoVer.diagnostico}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setMostrarVerDiagnostico(false);
                                        setDiagnosticoVer(null);
                                    }}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-xl font-bold transition-all duration-200"
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Modal para buscar paciente y ver su historial */}
                {mostrarBuscador && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-8 border border-slate-100 max-h-[90vh] overflow-y-auto">
                            <div className="mb-6">
                                <h3 className="text-3xl font-bold text-slate-800 mb-1">Buscar Historial de Paciente</h3>
                                <p className="text-slate-500 text-sm">Busca por email para ver todos los diagnósticos del paciente</p>
                            </div>
                            
                            {/* Buscador */}
                            <div className="mb-6 flex gap-2">
                                <input
                                    type="email"
                                    value={busquedaPaciente}
                                    onChange={(e) => setBusquedaPaciente(e.target.value)}
                                    placeholder="Ingresa el email del paciente..."
                                    className="flex-1 p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-slate-700"
                                    onKeyPress={(e) => e.key === 'Enter' && buscarPaciente()}
                                />
                                <button
                                    onClick={buscarPaciente}
                                    disabled={cargandoBusqueda}
                                    className="bg-purple-500 hover:bg-purple-600 disabled:bg-slate-400 text-white px-6 py-3 rounded-xl font-bold transition-all"
                                >
                                    {cargandoBusqueda ? 'Buscando...' : 'Buscar'}
                                </button>
                            </div>

                            {/* Resultados de búsqueda */}
                            {citasPacienteBuscado.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="text-lg font-bold text-slate-800 mb-4">
                                        Citas de {busquedaPaciente} ({citasPacienteBuscado.length})
                                    </h4>
                                    <div className="space-y-3 max-h-96 overflow-y-auto">
                                        {citasPacienteBuscado.map(cita => (
                                            <div key={cita.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-500 uppercase">
                                                            {cita.fecha} - {cita.hora}
                                                        </p>
                                                        <p className="text-md font-bold text-slate-800">{cita.especialidad}</p>
                                                    </div>
                                                    <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                                                        cita.estado === 'Confirmada' ? 'bg-green-100 text-green-600 border-green-200' : 
                                                        cita.estado === 'Rechazada' ? 'bg-red-100 text-red-600 border-red-200' : 
                                                        'bg-yellow-100 text-yellow-600 border-yellow-200'
                                                    }`}>
                                                        {cita.estado}
                                                    </span>
                                                </div>
                                                
                                                {cita.diagnostico ? (
                                                    <div className="bg-white p-3 rounded-lg border-l-4 border-green-500">
                                                        <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Diagnóstico:</p>
                                                        <p className="text-sm text-slate-700">{cita.diagnostico.substring(0, 150)}...</p>
                                                        <button
                                                            onClick={() => {
                                                                verDiagnostico(cita);
                                                                setMostrarBuscador(false);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-800 text-xs font-bold mt-2"
                                                        >
                                                            Ver completo →
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-slate-400 italic">Sin diagnóstico registrado</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={() => {
                                    setMostrarBuscador(false);
                                    setBusquedaPaciente('');
                                    setCitasPacienteBuscado([]);
                                }}
                                className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-xl font-bold transition-all"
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

export default PanelDoctor;