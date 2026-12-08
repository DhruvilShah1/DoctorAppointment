import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'PYTHON_URL')

  return {
    plugins: [
      tailwindcss(),
      react()],
    define: {
      'import.meta.env.PYTHON_URL': JSON.stringify(env.PYTHON_URL),
    },
  }
})
