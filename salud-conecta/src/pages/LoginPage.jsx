import React, { useState } from 'react'; // 1. Añadimos useState
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config'; // 2. Importamos la configuración
import { signInWithEmailAndPassword } from 'firebase/auth'; // 3. Importamos la función de login
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const LoginPage = () => {
  const navigate = useNavigate();
  
  // Estados para capturar el correo y la clave
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    // Iniciar sesión
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Buscar el usuario en Firestore
    const userRef = doc(db, "usuarios", uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      alert("Tu cuenta no tiene información en la base de datos.");
      return;
    }

    const data = userSnap.data();

    // Redirección según rol
    if (data.rol === "doctor") {
      navigate("/paneldoctor");
    } else if (data.rol === "paciente") {
      navigate("/dashboard");
    } else if (data.rol === "admin") {
      navigate("/admin");
    } else {
      alert("Tu rol no está configurado correctamente.");
    }

  } catch (error) {
    console.error(error.code);

    if (error.code === "auth/invalid-credential") {
      alert("Correo o contraseña incorrectos.");
    } else if (error.code === "auth/user-not-found") {
      alert("Este usuario no existe.");
    } else {
      alert("Error al intentar entrar: " + error.message);
    }
  }
};


  return (
    <div className="min-h-screen bg-slate-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] shadow-2xl flex max-w-4xl w-full overflow-hidden min-h-[500px]">
        
        {/* Lado Izquierdo: Ilustración */}
        <div className="hidden md:flex md:w-1/2 p-8 items-center justify-center bg-white">
          <img 
            src="https://img.freepik.com/vector-gratis/reserva-citas-telefono-inteligente_23-2148566451.jpg" 
            alt="Doctores" 
            className="w-full object-contain"
          />
        </div>

        {/* Lado Derecho: Formulario */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
               <span className="text-white text-lg">🏥</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">SaludConecta</h1>
          </div>
          <p className="text-blue-600 font-medium mb-8 text-sm">Citas Médicas</p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="border-b border-gray-300 pb-1">
              <label className="block text-xs text-gray-400 uppercase tracking-wider">Correo</label>
              <input 
                type="email" 
                placeholder="ingresar" 
                className="w-full outline-none text-gray-600 py-1 bg-transparent" 
                required 
                onChange={(e) => setEmail(e.target.value)} // Guardamos el correo
              />
            </div>
            
            <div className="border-b border-gray-300 pb-1">
              <label className="block text-xs text-gray-400 uppercase tracking-wider">Contraseña</label>
              <input 
                type="password" 
                placeholder="ingresar" 
                className="w-full outline-none text-gray-600 py-1 bg-transparent" 
                required 
                onChange={(e) => setPassword(e.target.value)} // Guardamos la clave
              />
            </div>

            <button type="submit" className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-700 transition-colors mt-4">
              INICIAR SESIÓN
            </button>
          </form>

          <p 
            onClick={() => navigate('/register')} 
            className="text-center text-xs text-blue-500 mt-6 cursor-pointer hover:underline"
          >
            ¿No tienes cuenta? Regístrate aquí
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;