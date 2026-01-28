import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC3jZ45nVBoIWGcrpQZKeR1tT3jrSUm7R8",
  authDomain: "saludconecta-b1252.firebaseapp.com",
  projectId: "saludconecta-b1252",
  storageBucket: "saludconecta-b1252.firebasestorage.app",
  messagingSenderId: "715596717168",
  appId: "1:715596717168:web:b0273d1ef1d7e304ab28b5",
  measurementId: "G-JRV860LM2E"
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);

// Exportamos las herramientas que vamos a usar
export const auth = getAuth(app);      // Para Login/Registro
export const db = getFirestore(app);   // Para guardar las citas