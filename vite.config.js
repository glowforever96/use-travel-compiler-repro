import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// React Compiler is enabled here. That is the whole point of this repro —
// with the compiler OFF, the bug disappears (the in-render read becomes reactive again).
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler", { target: "19" }]],
      },
    }),
  ],
});
