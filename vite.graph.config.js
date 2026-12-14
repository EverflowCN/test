import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({publicDir:false,build:{outDir:'public/graph',emptyOutDir:true,target:'safari15',lib:{entry:fileURLToPath(new URL('./src/graph/g6-engine.js',import.meta.url)),name:'EverflowGraph',formats:['iife'],fileName:()=> 'engine-v027.js'}}});
