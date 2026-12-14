import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({publicDir:false,build:{outDir:'public/canvas',emptyOutDir:true,target:'safari15',lib:{entry:fileURLToPath(new URL('./src/canvas/flow-engine.jsx',import.meta.url)),name:'EverflowCanvas',formats:['iife'],fileName:()=> 'engine-v028.js'}}});
