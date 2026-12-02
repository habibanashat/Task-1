import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Keep relative asset URLs so the production build works on static hosts,
// including GitHub Pages project sites. HashRouter handles client-side routes.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
