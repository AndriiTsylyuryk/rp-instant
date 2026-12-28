import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Promo sponsor logos come from PocketBase, as in production (deploy/Caddyfile). Before /api.
      "/api/files/quiz_questions": { target: "http://127.0.0.1:8090" },
      // ws: the game's Socket.IO connection (/api/socket.io) upgrades to a websocket.
      "/api": { target: "http://127.0.0.1:3000", ws: true },
      "/pb": {
        target: "http://127.0.0.1:8090",
        rewrite: (path) => path.replace(/^\/pb/, ""),
      },
    },
  },
});
