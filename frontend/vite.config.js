import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// See GUIDE.md for how VITE_API_URL is used in development vs production
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
