import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
let html=await readFile('dist/index.html','utf8');
const source=html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
if(!source)throw Error('Missing Vite entry');
const js=await readFile(resolve('dist',source[1].replace(/^\.\//,'').replace(/^\//,'')),'utf8');
if(/\bimport\.meta\b/.test(js))throw Error('Build contains import.meta; classic inline script is unsafe');
html=html.replace(source[0],'');
html=html.replace('</body>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>');
const css=html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if(css){const body=await readFile(resolve('dist',css[1].replace(/^\.\//,'').replace(/^\//,'')),'utf8');html=html.replace(css[0],()=>'<style>'+body.replace(/<\/style/gi,'<\\/style')+'</style>')}
if(/<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/i.test(html))throw Error('External entry remains');
await writeFile('dist/Evera_Preview.html',html);
await writeFile('dist/index.html',html);
console.log('Created self-contained index.html and Evera_Preview.html');
