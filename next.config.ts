import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera un servidor autocontenido: la imagen de Docker queda mucho más chica.
  output: "standalone",

  async redirects() {
    // La prueba antes vivía en /test. Los enlaces viejos siguen funcionando.
    return [{ source: "/test", destination: "/prueba", permanent: true }];
  },
};

export default nextConfig;
