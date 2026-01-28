
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config'; 
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from "firebase/firestore";
import { validarCedula, validarTelefono, validarEmail, validarContraseña, obtenerMensajeError } from '../utils/validation';

const RegisterPage = () => {
  const navigate = useNavigate();

  // Estado para manejar los campos del formulario
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    email: '',
    telefono: '',
    password: ''
  });

  const [errores, setErrores] = useState({});
  const [registrando, setRegistrando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Limpiar error del campo si el usuario empieza a escribir
    if (errores[name]) {
      setErrores({
        ...errores,
        [name]: ''
      });
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!formData.nombre.trim()) {
      nuevosErrores.nombre = 'El nombre es requerido';
    }

    if (!formData.cedula.trim()) {
      nuevosErrores.cedula = 'La cédula es requerida';
    } else if (!validarCedula(formData.cedula)) {
      nuevosErrores.cedula = 'Cédula inválida. Debe ser 10 dígitos válidos';
    }

    if (!formData.email.trim()) {
      nuevosErrores.email = 'El correo es requerido';
    } else if (!validarEmail(formData.email)) {
      nuevosErrores.email = 'Correo electrónico inválido';
    }

    if (!formData.telefono.trim()) {
      nuevosErrores.telefono = 'El teléfono es requerido';
    } else if (!validarTelefono(formData.telefono)) {
      nuevosErrores.telefono = 'Teléfono inválido. Formato: 09XXXXXXXX';
    }

    if (!formData.password) {
      nuevosErrores.password = 'La contraseña es requerida';
    } else {
      const validacion = validarContraseña(formData.password);
      if (!validacion.valida) {
        nuevosErrores.password = validacion.mensajes[0];
      }
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!validarFormulario()) {
      return;
    }
  
    setRegistrando(true);

    try {
      // 1. Crear usuario en Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const uid = userCredential.user.uid;

      // 2. Crear documento en Firestore con el mismo UID
      await setDoc(doc(db, "usuarios", uid), {
        nombre: formData.nombre,
        cedula: formData.cedula,
        email: formData.email,
        telefono: formData.telefono,
        rol: "paciente",
        createdAt: new Date()
      });

      alert("¡Cuenta creada exitosamente!");
      navigate('/'); // Regresar al login

    } catch (error) {
      console.error(error);

      if (error.code === 'auth/email-already-in-use') {
        setErrores({ ...errores, email: "Este correo ya está registrado." });
      } else if (error.code === 'auth/weak-password') {
        setErrores({ ...errores, password: "La contraseña debe tener al menos 6 caracteres." });
      } else {
        setErrores({ ...errores, general: "Error al registrar: " + error.message });
      }
    } finally {
      setRegistrando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] shadow-2xl flex max-w-4xl w-full overflow-hidden">
        
        {/* Lado Izquierdo: Ilustración */}
        <div className="hidden md:flex md:w-1/2 p-8 items-center justify-center bg-white border-r border-gray-100">
          <img 
            src="https://img.freepik.com/vector-gratis/hombre-reservando-cita-telefono-inteligente-ilustrado_23-2148562876.jpg" 
            alt="Doctores SaludConecta" 
            className="w-full object-contain"
          />
        </div>

        {/* Lado Derecho: Formulario Completo */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg text-lg">🏥</div>
            <h1 className="text-2xl font-bold text-slate-800">SaludConecta</h1>
          </div>
          <h2 className="text-lg font-semibold text-gray-700 mb-6">Registro de Paciente</h2>

          {errores.general && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">
               {errores.general}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Nombre */}
            <div className={`border-b ${errores.nombre ? 'border-red-500' : 'border-gray-300'}`}>
              <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Nombre Completo</label>
              <input 
                name="nombre"
                type="text" 
                placeholder="Juan Pérez" 
                className="w-full outline-none text-sm py-1 bg-transparent"
                value={formData.nombre}
                onChange={handleChange}
                required 
              />
              {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
            </div>
            
            {/* Cédula */}
            <div className={`border-b ${errores.cedula ? 'border-red-500' : 'border-gray-300'}`}>
              <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Cédula / ID (10 dígitos)</label>
              <input 
                name="cedula"
                type="text" 
                placeholder="1234567890" 
                className="w-full outline-none text-sm py-1 bg-transparent"
                value={formData.cedula}
                onChange={handleChange}
                maxLength="10"
                required 
              />
              {errores.cedula && <p className="text-red-500 text-xs mt-1">{errores.cedula}</p>}
            </div>

            {/* Email */}
            <div className={`border-b ${errores.email ? 'border-red-500' : 'border-gray-300'}`}>
              <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Email</label>
              <input 
                name="email"
                type="email" 
                placeholder="ejemplo@correo.com" 
                className="w-full outline-none text-sm py-1 bg-transparent"
                value={formData.email}
                onChange={handleChange}
                required 
              />
              {errores.email && <p className="text-red-500 text-xs mt-1">{errores.email}</p>}
            </div>

            {/* Teléfono */}
            <div className={`border-b ${errores.telefono ? 'border-red-500' : 'border-gray-300'}`}>
              <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Teléfono (09XXXXXXXX)</label>
              <input 
                name="telefono"
                type="tel" 
                placeholder="0999999999" 
                className="w-full outline-none text-sm py-1 bg-transparent"
                value={formData.telefono}
                onChange={handleChange}
                maxLength="10"
                required 
              />
              {errores.telefono && <p className="text-red-500 text-xs mt-1">{errores.telefono}</p>}
            </div>

            {/* Contraseña */}
            <div className={`border-b ${errores.password ? 'border-red-500' : 'border-gray-300'}`}>
              <label className="block text-[10px] text-gray-400 uppercase tracking-wider">Contraseña</label>
              <input 
                name="password"
                type="password" 
                placeholder="••••••••" 
                className="w-full outline-none text-sm py-1 bg-transparent font-sans"
                value={formData.password}
                onChange={handleChange}
                required 
              />
              {errores.password && <p className="text-red-500 text-xs mt-1">{errores.password}</p>}
              <p className="text-[10px] text-gray-400 mt-1">Min. 6 caracteres, 1 mayúscula, 1 número</p>
            </div>

            <button 
              type="submit" 
              disabled={registrando}
              className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-700 transition-colors mt-6 uppercase text-sm tracking-widest disabled:opacity-50"
            >
              {registrando ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
            
            <p 
              onClick={() => navigate('/')} 
              className="text-center text-xs text-blue-500 mt-4 cursor-pointer hover:underline font-medium"
            >
              ¿Ya tiene una cuenta? Inicie sesión aquí
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
