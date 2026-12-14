import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public/export-engine',{recursive:true});
await copyFile('node_modules/pagedjs/dist/paged.polyfill.js','public/export-engine/paged-0.4.3.js');
