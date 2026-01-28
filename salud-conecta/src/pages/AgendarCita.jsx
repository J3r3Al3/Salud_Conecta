

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; 
import { db, auth } from '../firebase/config';
import { collection, addDoc, doc, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { validarFechaFutura, validarFechaValida } from '../utils/validation';

const AgendarCita = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Verificamos si recibimos una cita para editar a través del estado de la navegación
    const citaParaEditar = location.state?.citaParaEditar;

    const [especialidad, setEspecialidad] = useState(citaParaEditar?.especialidad || '');
    const [doctor, setDoctor] = useState(citaParaEditar?.doctor || '');
    const [fecha, setFecha] = useState(citaParaEditar?.fecha || '');
    const [hora, setHora] = useState(citaParaEditar?.hora || '');
    const [horariosDisponibles, setHorariosDisponibles] = useState(["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"]);
    const [horasOcupadas, setHorasOcupadas] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const horarios = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];

    // Obtener horas ocupadas cuando cambia la fecha o el doctor
    useEffect(() => {
        if (fecha && doctor) {
            verificarHorasDisponibles();
        }
    }, [fecha, doctor]);

    const verificarHorasDisponibles = async () => {
        try {
            setCargando(true);
            // Buscar todas las citas del doctor en esa fecha (excepto la que estamos editando)
            const q = query(
                collection(db, "citas"),
                where("doctor", "==", doctor),
                where("fecha", "==", fecha),
                where("estado", "!=", "Cancelada")
            );

            const querySnapshot = await getDocs(q);
            const ocupadas = [];
            
            querySnapshot.forEach(doc => {
                // Si estamos editando, no contar la cita actual como ocupada
                if (!citaParaEditar || doc.id !== citaParaEditar.id) {
                    ocupadas.push(doc.data().hora);
                }
            });

            setHorasOcupadas(ocupadas);
        } catch (error) {
            console.error("Error al verificar horas:", error);
        } finally {
            setCargando(false);
        }
    };

    const handleAgendar = async (e) => {
        e.preventDefault();
        setError('');

        // Validaciones
        if (!especialidad || !doctor || !fecha || !hora) {
            setError('Por favor completa todos los campos');
            return;
        }

        if (!validarFechaValida(fecha)) {
            setError('No puedes agendar citas en fechas pasadas');
            return;
        }

        if (horasOcupadas.includes(hora) && (!citaParaEditar || citaParaEditar.hora !== hora)) {
            setError('Este horario ya está ocupado. Por favor elige otro');
            return;
        }

        try {
            const usuarioId = auth.currentUser ? auth.currentUser.uid : "usuario_anonimo";
            const usuarioEmail = auth.currentUser ? auth.currentUser.email : "sin_email";

            const datosCita = {
                pacienteId: usuarioId,
                pacienteEmail: usuarioEmail,
                especialidad: especialidad,
                doctor: doctor,
                fecha: fecha,
                hora: hora,
                estado: citaParaEditar ? citaParaEditar.estado : 'Pendiente',
            };

            if (citaParaEditar) {
                // --- LÓGICA PARA ACTUALIZAR (EDITAR) ---
                const citaRef = doc(db, "citas", citaParaEditar.id);
                await updateDoc(citaRef, {
                    ...datosCita,
                    updatedAt: new Date() // Guardamos fecha de modificación
                });
                alert("¡Cita modificada con éxito!");
            } else {
                // Crear nueva cita
                await addDoc(collection(db, "citas"), {
                    ...datosCita,
                    createdAt: new Date()
                });
                alert("¡Cita agendada y guardada con éxito!");
            }

            navigate('/mis-citas');
        } catch (error) {
            console.error("Error en la operación: ", error);
            setError("Hubo un error. Intenta de nuevo.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-8">
            <button
                onClick={() => navigate('/dashboard')}
                className="mb-6 text-slate-600 flex items-center gap-2 hover:text-blue-500 transition-colors"
            >
                ← Volver al Dashboard
            </button>

            <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">

                {/* Lado Izquierdo: Resumen Dinámico */}
                <div className="bg-slate-800 md:w-1/3 p-8 text-white">
                    <h2 className="text-2xl font-bold mb-6 text-blue-400">
                        {citaParaEditar ? 'Modificar Cita' : 'Tu Cita'}
                    </h2>
                    <div className="space-y-4">
                        <div className="bg-slate-700/50 p-3 rounded-lg border border-slate-600">
                            <p className="text-xs text-slate-400 uppercase">Especialidad</p>
                            <p className="font-medium">{especialidad || 'No seleccionada'}</p>
                        </div>
                        <div className="bg-slate-700/50 p-3 rounded-lg border border-slate-600">
                            <p className="text-xs text-slate-400 uppercase">Médico</p>
                            <p className="font-medium">{doctor || 'No seleccionado'}</p>
                        </div>
                        <div className="bg-slate-700/50 p-3 rounded-lg border border-slate-600">
                            <p className="text-xs text-slate-400 uppercase">Fecha y Hora</p>
                            <p className="font-medium">{fecha ? `${fecha} - ${hora}` : 'Pendiente'}</p>
                        </div>
                    </div>
                </div>

                {/* Lado Derecho: Formulario */}
                <div className="md:w-2/3 p-8">
                    <h1 className="text-2xl font-bold text-slate-700 mb-6">
                        {citaParaEditar ? 'Editar Detalles de Cita' : 'Agendar Nueva Cita'}
                    </h1>

                    <form onSubmit={handleAgendar} className="space-y-6">
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                                ⚠️ {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Especialidad</label>
                                <select
                                    value={especialidad}
                                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                                    onChange={(e) => setEspecialidad(e.target.value)}
                                    required
                                >
                                    <option value="">Seleccione...</option>
                                    <option value="Cardiología">Cardiología</option>
                                    <option value="Pediatría">Pediatría</option>
                                    <option value="Odontología">Odontología</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Médico</label>
                                <select
                                    value={doctor}
                                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                                    onChange={(e) => setDoctor(e.target.value)}
                                    disabled={!especialidad}
                                    required
                                >
                                    <option value="">Seleccione Médico...</option>
                                    <option value="Dra. García">Dra. García</option>
                                    <option value="Dr. Pérez">Dr. Pérez</option>
                                    <option value="Dr. Ruiz">Dr. Ruiz</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">Elegir Fecha</label>
                            <input
                                type="date"
                                value={fecha}
                                className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                                onChange={(e) => setFecha(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                            {fecha && !validarFechaValida(fecha) && (
                                <p className="text-red-500 text-xs mt-1">La fecha no puede ser anterior a hoy</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-3">
                                Horarios Disponibles {cargando && <span className="text-xs text-blue-500">(Verificando...)</span>}
                            </label>
                            {horasOcupadas.length > 0 && (
                                <p className="text-xs text-amber-600 mb-2">⚠️ {horasOcupadas.length} hora(s) ocupada(s) en esta fecha</p>
                            )}
                            <div className="grid grid-cols-3 gap-2">
                                {horarios.map((h) => {
                                    const estaOcupada = horasOcupadas.includes(h);
                                    const estaSeleccionada = hora === h;
                                    
                                    return (
                                        <button
                                            key={h}
                                            type="button"
                                            onClick={() => !estaOcupada && setHora(h)}
                                            disabled={estaOcupada && !estaSeleccionada}
                                            className={`p-2 text-sm rounded-lg border transition-all ${
                                                estaSeleccionada
                                                    ? 'bg-blue-500 text-white border-blue-500 shadow-md'
                                                    : estaOcupada
                                                    ? 'bg-red-100 text-red-600 border-red-300 cursor-not-allowed opacity-50'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                                            }`}
                                            title={estaOcupada ? 'Esta hora está ocupada' : ''}
                                        >
                                            {h} {estaOcupada && !estaSeleccionada && '✕'}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`w-full py-3 rounded-xl font-bold transition-all shadow-lg mt-4 uppercase ${
                                citaParaEditar ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'
                            }`}
                            disabled={cargando}
                        >
                            {cargando ? 'Verificando...' : citaParaEditar ? 'Guardar Cambios' : 'Confirmar Cita'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AgendarCita;