

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const DoctorSchedule = () => {
  const navigate = useNavigate();
  const [horarios, setHorarios] = useState({
    lunes: { inicio: '08:00', fin: '17:00', activo: true },
    martes: { inicio: '08:00', fin: '17:00', activo: true },
    miercoles: { inicio: '08:00', fin: '17:00', activo: true },
    jueves: { inicio: '08:00', fin: '17:00', activo: true },
    viernes: { inicio: '08:00', fin: '17:00', activo: true },
    sabado: { inicio: '09:00', fin: '13:00', activo: false },
    domingo: { inicio: '00:00', fin: '00:00', activo: false },
  });
  const [duracionCita, setDuracionCita] = useState(30);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarHorarios();
  }, []);

  const cargarHorarios = async () => {
    try {
      if (auth.currentUser) {
        const docRef = doc(db, 'doctorSchedules', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setHorarios(data.horarios || horarios);
          setDuracionCita(data.duracionCita || 30);
        }
      }
    } catch (error) {
      console.error('Error al cargar horarios:', error);
      setMensaje('Error al cargar horarios');
    } finally {
      setCargando(false);
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    
    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'doctorSchedules', auth.currentUser.uid), {
          horarios,
          duracionCita,
          updatedAt: new Date(),
          doctorId: auth.currentUser.uid
        });
        setMensaje(' Horarios guardados correctamente');
        setTimeout(() => setMensaje(''), 3000);
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      setMensaje(' Error al guardar horarios');
    } finally {
      setGuardando(false);
    }
  };

  const handleDiaChange = (dia, campo, valor) => {
    setHorarios(prev => ({
      ...prev,
      [dia]: { ...prev[dia], [campo]: valor }
    }));
  };

  const dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

  if (cargando) {
    return (
      <div className="min-h-screen bg-slate-100 p-6 flex items-center justify-center">
        <p className="text-slate-600">Cargando horarios...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/paneldoctor')}
          className="mb-6 text-slate-600 flex items-center gap-2 hover:text-blue-500 transition-colors"
        >
          ← Volver al Panel Médico
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Gestionar Horarios</h1>
          <p className="text-slate-500 mb-8">Configura tus horarios de atención disponibles</p>

          {mensaje && (
            <div className="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
              {mensaje}
            </div>
          )}

          <form onSubmit={handleGuardar} className="space-y-8">
            {/* Duración de cita */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
              <label className="block text-sm font-bold text-slate-700 mb-3">
                ⏱️ Duración de cada cita (minutos)
              </label>
              <div className="flex gap-4">
                <input
                  type="number"
                  min="15"
                  max="120"
                  step="15"
                  value={duracionCita}
                  onChange={(e) => setDuracionCita(parseInt(e.target.value))}
                  className="p-3 border border-blue-300 rounded-lg focus:border-blue-500 outline-none w-32"
                />
                <div className="flex items-center text-sm text-slate-600">
                  <p>Recomendado: 30-45 minutos</p>
                </div>
              </div>
            </div>

            {/* Horarios por día */}
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-slate-800"> Horarios semanales</h2>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                {dias.map((dia, index) => (
                  <div
                    key={dia}
                    className={`flex items-center justify-between gap-4 p-4 ${
                      index !== dias.length - 1 ? 'border-b border-slate-200' : ''
                    }`}
                  >
                    {/* Nombre del día */}
                    <div className="w-24">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={horarios[dia].activo}
                          onChange={(e) => handleDiaChange(dia, 'activo', e.target.checked)}
                          className="w-5 h-5 rounded cursor-pointer"
                        />
                        <span className="font-semibold text-slate-700 capitalize cursor-pointer">
                          {dia}
                        </span>
                      </label>
                    </div>

                    {/* Horarios */}
                    <div className="flex-1 flex items-center gap-4">
                      {horarios[dia].activo ? (
                        <>
                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={horarios[dia].inicio}
                              onChange={(e) => handleDiaChange(dia, 'inicio', e.target.value)}
                              className="p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none"
                            />
                            <span className="text-slate-500 font-bold">-</span>
                            <input
                              type="time"
                              value={horarios[dia].fin}
                              onChange={(e) => handleDiaChange(dia, 'fin', e.target.value)}
                              className="p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none"
                            />
                          </div>
                          <span className="text-xs text-slate-500 min-w-[80px]">
                            {horarios[dia].inicio} - {horarios[dia].fin}
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-400 italic">Día no disponible</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resumen */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-bold text-green-900 mb-3"> Resumen de horarios</h3>
              <ul className="text-sm text-green-800 space-y-1">
                {dias
                  .filter(dia => horarios[dia].activo)
                  .map(dia => (
                    <li key={dia}>
                      {dia.charAt(0).toUpperCase() + dia.slice(1)}: {horarios[dia].inicio} - {horarios[dia].fin}
                    </li>
                  ))}
              </ul>
              {dias.filter(dia => horarios[dia].activo).length === 0 && (
                <p className="text-amber-600"> No tienes días disponibles configurados</p>
              )}
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50 uppercase tracking-wide"
            >
              {guardando ? '💾 Guardando...' : '💾 Guardar Cambios'}
            </button>
          </form>
        </div>

        {/* Información útil */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-bold text-blue-900 mb-3">💡 Recomendaciones</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li>✓ Establece un descanso para almuerzo en tus horarios</li>
            <li>✓ La duración de cita debe ser mayor que tu duración de consulta real</li>
            <li>✓ Puedes cambiar tus horarios en cualquier momento</li>
            <li>✓ Los cambios se aplicarán a futuras citas</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DoctorSchedule;
