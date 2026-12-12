import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
 plugins:[react(),tailwind()],
 build:{rollupOptions:{output:{manualChunks(id){
   if(/node_modules\/(recharts|d3-[^/]+|react-smooth|recharts-scale|victory-vendor|decimal\.js-light)\//.test(id))return 'charts'
 }}}}
})
