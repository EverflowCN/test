import {readFile,writeFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
const names=['@antv/g6','@xyflow/react','dockview-react','cmdk','@tiptap/react','@tiptap/pm','@tiptap/starter-kit','@tiptap/extension-task-list','@tiptap/extension-task-item','@tanstack/react-table','pagedjs','react','react-dom','lucide-react','core-js'];
let out='Evera · direct dependency license notices\n';
for(const name of names){const dir=join('node_modules',name);const pkg=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));out+='\n=== '+name+' '+pkg.version+' ('+String(pkg.license)+') ===\n';for(const f of await readdir(dir)){if(/^(licen[cs]e|notice|copying)(\.|$)/i.test(f))out+=await readFile(join(dir,f),'utf8')+'\n'}}
await writeFile('dist/THIRD_PARTY_NOTICES.txt',out);
