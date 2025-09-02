/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Asegurarse de que las variables de entorno estén disponibles
  env: {
    // Este bloque permite pasar variables de entorno de sistema al runtime
    // No definimos valores aquí, se tomarán de .env/.env.local/variables de entorno del sistema
  },
  
  // Configurar para ver mensajes de debug en servidor
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

module.exports = nextConfig;

