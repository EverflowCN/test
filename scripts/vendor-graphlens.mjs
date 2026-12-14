import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='public/graphlens';
const version='1.18.0',commit='c0834f7bd28bb21ef08bfce038cecfafbc3e1f57';
const url='https://github.com/Delta4AI/GraphLensLite/releases/download/v'+version+'/graph-lens-lite_inline_'+version+'.html';
const digest='668016ee5f897fc71a8c1abe66eb20f666b46bd9b7d6be85e81f54d5c52a9205';
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Graph Lens download '+r.status+' '+url);return Buffer.from(await r.arrayBuffer())}
await mkdir(dir,{recursive:true});
const bytes=await get(url);
if(createHash('sha256').update(bytes).digest('hex')!==digest)throw Error('Graph Lens release checksum mismatch');
let html=bytes.toString('utf8');
if(!/<head\b[^>]*>/i.test(html)||!/<\/body>/i.test(html))throw Error('Unexpected upstream HTML');
const prelude=await readFile('src/graph/lens-prelude.js','utf8'),bridge=await readFile('src/graph/lens-bridge.js','utf8');
const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; style-src \'unsafe-inline\'; img-src data: blob:; font-src data: blob:; connect-src \'none\'; worker-src blob:; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'">';
html=html.replace(/<head\b[^>]*>/i,m=>m+csp+'<script>'+prelude+'</script>').replace(/<\/body>/i,()=>'<script>'+bridge+'</script></body>');
await writeFile(dir+'/index.html',html);
for(const name of ['LICENSE','THIRD_PARTY_NOTICES'])await writeFile(dir+'/'+name+'.txt',await get('https://raw.githubusercontent.com/Delta4AI/GraphLensLite/'+commit+'/'+name));
await writeFile(dir+'/source.json',JSON.stringify({project:'Delta4AI/GraphLensLite',version,commit,upstreamAsset:url,upstreamSHA256:digest,modifications:['local-only sandbox prelude','Everflow message bridge','restrictive CSP']},null,2));
console.log('Graph Lens Lite '+version+' verified and packaged; upstream UI retained.');
