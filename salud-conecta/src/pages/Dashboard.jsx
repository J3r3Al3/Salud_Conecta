import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config';
import { signOut } from 'firebase/auth';

const Dashboard = () => {
    const navigate = useNavigate();
    const user = auth.currentUser;

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/');
        } catch (error) {
            console.error("Error al cerrar sesión", error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-xl max-w-4xl w-full p-8 relative overflow-hidden">

                <div className="absolute top-4 right-4 flex items-center gap-3 bg-slate-50 p-1 pr-3 rounded-full border border-slate-200">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold uppercase shadow-sm">
                        {user?.email?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-semibold text-slate-600 hidden sm:block">
                        {user?.email}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-600 transition-colors shadow-sm"
                    >
                        Salir
                    </button>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-10 mt-6 md:mt-0">
                    <div className="w-full md:w-1/2 text-center">
                        <div className="flex items-center justify-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg text-lg">🏥</div>
                            <h1 className="text-2xl font-bold text-slate-800">SaludConecta</h1>
                        </div>
                        <p className="text-blue-600 mb-6 font-medium tracking-widest uppercase text-xs">- Gestión Médica -</p>
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Panel Principal</h2>
                        <img
                            src="https://img.freepik.com/vector-gratis/reserva-citas-mujer-telefono-inteligente_23-2148557484.jpg"
                            alt="Equipo Médico"
                            className="w-full max-w-[300px] mx-auto rounded-2xl"
                        />
                    </div>

                    <div className="w-full md:w-1/2 flex flex-col gap-4">
                        {/* 1. Agendar: Solo aparece si NO es el admin */}
                        {user?.email !== "admin@saludconecta.com" && (
                            <button
                                onClick={() => navigate('/agendar')}
                                className="bg-blue-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all shadow-md active:scale-95"
                            >
                                Agendar Citas
                            </button>
                        )}

                        <button
                            onClick={() => navigate('/mis-citas')}
                            className="bg-sky-400 text-white py-4 rounded-xl font-bold text-lg hover:bg-sky-500 transition-all shadow-md active:scale-95"
                        >
                            Mis Citas
                        </button>

                        {/* 2. ADMIN: Botón centralizado de administración */}
                        {user?.email === "admin@saludconecta.com" && (
                            <button
                                onClick={() => navigate('/admin')}
                                className="bg-slate-800 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-900 transition-all shadow-md border-2 border-slate-700 active:scale-95"
                            >
                                Panel Administrador
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;