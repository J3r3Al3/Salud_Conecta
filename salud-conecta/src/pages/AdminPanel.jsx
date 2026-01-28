import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [especialidad, setEspecialidad] = useState('');
    const [doctores, setDoctores] = useState([]);
    const [mostrarBuscador, setMostrarBuscador] = useState(false);
    const [busquedaPaciente, setBusquedaPaciente] = useState('');
    const [citasPacienteBuscado, setCitasPacienteBuscado] = useState([]);
    const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
    const [diagnosticoVer, setDiagnosticoVer] = useState(null);
    const [mostrarVerDiagnostico, setMostrarVerDiagnostico] = useState(false);

    // Cargar doctores existentes
    const obtenerDoctores = async () => {
        const q = query(collection(db, "usuarios"), where("rol", "==", "doctor"));
        const snapshot = await getDocs(q);
        setDoctores(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    };

    useEffect(() => { obtenerDoctores(); }, []);

    const handleCrearDoctor = async (e) => {
        e.preventDefault();
        try {
            // Nota: Esto solo crea el perfil en la DB. 
            // El doctor deberá registrarse con este mismo email para activarlo.
            await addDoc(collection(db, "usuarios"), {
                nombre, email, especialidad, rol: 'doctor', createdAt: new Date()
            });
            alert("Perfil de doctor creado. Pídale al médico que se registre con este email.");
            setNombre(''); setEmail(''); setEspecialidad('');
            obtenerDoctores();
        } catch (err) { alert("Error al guardar"); }
    };

    const eliminarDoctor = async (id) => {
        if (window.confirm("¿Seguro que desea eliminar a este médico?")) {
            await deleteDoc(doc(db, "usuarios", id));
            obtenerDoctores();
        }
    };

    // Función para buscar paciente por email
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

    // Función para ver diagnóstico
    const verDiagnostico = (cita) => {
        setDiagnosticoVer(cita);
        setMostrarVerDiagnostico(true);
    };

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-10">
                    <h1 className="text-3xl font-bold text-slate-800">Panel Administrativo</h1>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setMostrarBuscador(true)}
                            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl font-bold transition-all"
                        >
                            Buscar Paciente
                        </button>
                        <button onClick={() => navigate('/dashboard')} className="bg-white px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50 transition-all">
                            ← Dashboard
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Formulario de Registro */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <h2 className="text-xl font-bold text-slate-700 mb-6">Registrar Médico</h2>
                        <form onSubmit={handleCrearDoctor} className="space-y-4">
                            <input type="text" placeholder="Nombre completo" value={nombre} onChange={e => setNombre(e.target.value)} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" required />
                            <input type="email" placeholder="Correo electrónico" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" required />
                            <select value={especialidad} onChange={e => setEspecialidad(e.target.value)} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" required>
                                <option value="">Seleccionar especialidad...</option>
                                <option value="Cardiología">Cardiología</option>
                                <option value="Pediatría">Pediatría</option>
                                <option value="Odontología">Odontología</option>
                            </select>
                            <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg">Crear Perfil</button>
                        </form>
                    </div>

                    {/* Gestión y Acceso a Reportes */}
                    <div className="lg:col-span-2 space-y-6">
                        <button 
                            onClick={() => navigate('/reportes')}
                            className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 p-6 rounded-3xl text-white shadow-lg hover:scale-[1.01] transition-transform flex justify-between items-center"
                        >
                            <div className="text-left">
                                <h3 className="text-2xl font-bold">Módulo de Reportes</h3>
                                <p className="opacity-80">Ver estadísticas y gráficas generales</p>
                            </div>
                            <span className="text-3xl">→</span>
                        </button>

                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                            <h2 className="text-xl font-bold text-slate-700 mb-6">Doctores Registrados</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-slate-400 text-sm border-b uppercase">
                                            <th className="pb-4 text-left">Médico</th>
                                            <th className="pb-4 text-left">Especialidad</th>
                                            <th className="pb-4 text-right">Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {doctores.map(d => (
                                            <tr key={d.id} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                                                <td className="py-4 font-semibold text-slate-700">{d.nombre}</td>
                                                <td className="py-4 text-slate-500">{d.especialidad}</td>
                                                <td className="py-4 text-right">
                                                    <button onClick={() => eliminarDoctor(d.id)} className="text-red-400 hover:text-red-600 font-bold">Eliminar</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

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
                                                            {cita.fecha} - {cita.hora} • {cita.doctor}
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
                                        <p className="text-xs text-slate-500 font-semibold uppercase">Doctor</p>
                                        <p className="text-lg font-bold text-slate-800">{diagnosticoVer.doctor}</p>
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
            </div>
        </div>
    );
};

export default AdminPanel;