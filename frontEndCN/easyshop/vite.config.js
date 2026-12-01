import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { demoApi } from './demoApi.js'

export default defineConfig({
  base: './',
  plugins: [react(), demoApi()],
})
