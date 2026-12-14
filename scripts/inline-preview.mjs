import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
let html=await readFile('dist/index.html','utf8');
const source=html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
if(!source)throw Error('Missing Vite entry');
const js=await readFile(resolve('dist',source[1].replace(/^\.\//,'').replace(/^\//,'')),'utf8');
html=html.replace(source[0],()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
const css=html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if(css){const body=await readFile(resolve('dist',css[1].replace(/^\.\//,'').replace(/^\//,'')),'utf8');html=html.replace(css[0],()=>'<style>'+body.replace(/<\/style/gi,'<\\/style')+'</style>')}
await writeFile('dist/Evera_Preview.html',html);
console.log('Created dist/Evera_Preview.html');
