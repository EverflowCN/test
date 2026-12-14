import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({base:'./',build:{target:['es2017','safari12'],modulePreload:{polyfill:false},cssTarget:'safari12',rollupOptions:{input:fileURLToPath(new URL('./app.html',import.meta.url)),output:{inlineDynamicImports:true}}}});