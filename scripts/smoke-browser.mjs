import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const release=JSON.parse(await readFile('dist/release.json','utf8'));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
let server;
const remote=process.env.EVERA_TEST_URL;
if(!remote){
 server=createServer(async(req,res)=>{
  try{const path=new URL(req.url,'http://localhost').pathname;
   if(!path.startsWith('/test/')){res.writeHead(404);return res.end()}
   const file=resolve('dist',path.slice(6)||'index.html');if(!file.startsWith(resolve('dist')+'/'))throw Error('bad path');
   res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));
}
const base=remote||'http://127.0.0.1:'+server.address().port+'/test/';
const url=new URL(base);url.searchParams.set('release',release.commit||release.version);
try{
 if(remote){
  let found=false;
  for(let i=0;i<15;i++){try{const u=new URL('release.json',base);u.searchParams.set('check',Date.now());const response=await fetch(u);const r=await response.json();if(response.ok&&r.version===release.version&&(!release.commit||r.commit===release.commit)){found=true;break}}catch{}await new Promise(r=>setTimeout(r,4000))}
  assert(found,'Online release marker does not match this build');
 }
 for(const [name,engine,viewport] of [['Chromium desktop',chromium,{width:1440,height:900}],['WebKit tablet',webkit,{width:1024,height:768}],['WebKit mobile',webkit,{width:390,height:844}]]){
  if(process.env.EVERA_EXPORT_ONLY&&engine!==chromium)continue;
  const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']}:{})});
  try{
   const page=await browser.newPage({viewport});const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('requestfailed',r=>{if(r.resourceType()==='script'||r.resourceType()==='stylesheet')errors.push(r.url()+' '+r.failure()?.errorText)});
   page.on('response',r=>{if(r.status()>=400&&['script','stylesheet'].includes(r.request().resourceType()))errors.push(r.status()+' '+r.url())});
   const response=await page.goto(url.href,{waitUntil:'load'});assert(response?.ok(),'Page HTTP failed');
   await page.locator('html[data-evera-ready="true"]').waitFor({timeout:20000});
   const intro=page.getByTestId('countdown-intro');
   await intro.waitFor();
   assert(await page.getByTestId('countdown-days').isVisible());
   await page.getByRole('button',{name:'进入学习',exact:false}).click();
   await page.locator('.subject-portal .subject-tile').first().waitFor();
   await page.reload();await page.locator('html[data-evera-ready="true"]').waitFor();
   await intro.waitFor();
   await page.getByLabel('下次不再显示').check();
   await page.getByRole('button',{name:'进入学习',exact:false}).click();
   await page.locator('.subject-portal .subject-tile').first().waitFor();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('evera-next-demo-v1')).countdownEnabled===false);
   await page.reload();await page.locator('html[data-evera-ready="true"]').waitFor();
   assert.equal(await intro.count(),0);
   await page.locator('.subject-portal .subject-tile').first().click();
   if(await page.locator('.dock').isVisible())await page.getByRole('button',{name:'关闭 AI 右栏'}).click();
   await page.getByRole('button',{name:'导出工作室',exact:true}).click();
   await page.getByRole('button',{name:'生成分页预览',exact:true}).click();
   await page.locator('.export-preview[data-export-status="ready"],.export-preview[data-export-status="error"]').waitFor({timeout:85000});
   assert.equal(await page.locator('.export-preview').getAttribute('data-export-status'),'ready',await page.locator('.export-preview').innerText());
   const exportFrame=page.frameLocator('iframe[title="Paged.js 纸张预览"]');
   const pages=await exportFrame.locator('.pagedjs_page').count();assert(pages>0&&pages%2===0);
   assert((await exportFrame.locator('body').innerText()).includes('经典五段流水线'));
   await page.getByRole('button',{name:'答案册',exact:true}).click();
   await page.getByRole('button',{name:'生成分页预览',exact:true}).click();
   await page.locator('.export-preview[data-export-status="ready"],.export-preview[data-export-status="error"]').waitFor({timeout:85000});
   assert.equal(await page.locator('.export-preview').getAttribute('data-export-status'),'ready',await page.locator('.export-preview').innerText());
   assert((await exportFrame.locator('body').innerText()).includes('参考答案与解析'));
   console.log('PASS '+name+' — Paged.js question and answer pagination');
   if(process.env.EVERA_EXPORT_ONLY){assert.deepEqual(errors,[]);continue}
   await page.getByRole('button',{name:'打开全站搜索',exact:true}).click();
   await page.locator('[cmdk-input]').fill('多窗口工作区');
   await page.getByRole('option').filter({hasText:'多窗口工作区'}).click();
   await page.locator('[data-workspace-ready="true"]').waitFor({timeout:20000});
   await page.getByRole('button',{name:'工作区：教材研读',exact:true}).click();
   await page.getByRole('button',{name:'打开工作区：错题复习',exact:true}).click();
   await page.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('evera-next-demo-v1')).workspaceLayouts||{}).some(l=>l.panels&&l.panels.wrong));
   await page.getByRole('button',{name:'我的笔记',exact:true}).click();
   await page.getByRole('button',{name:'新建笔记',exact:true}).click();
   await page.getByLabel('笔记标题').fill('编辑器回归测试');
   await page.locator('.note-content .tiptap').fill('学习记录');
   await page.getByRole('button',{name:'一级标题',exact:true}).click();
   await page.getByRole('button',{name:'保存笔记',exact:true}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('evera-next-demo-v1')).notes.some(n=>n.title==='编辑器回归测试'&&n.doc?.type==='doc'));
   await page.getByRole('button',{name:'知识图谱',exact:true}).click();
   await page.locator('.lens-frame[data-lens-state="ready"],.lens-frame[data-lens-state="error"]').waitFor({timeout:45000});
   const lensState=await page.locator('.lens-frame').getAttribute('data-lens-state');
   if(name==='Chromium desktop'){assert.equal(lensState,'ready',await page.locator('.lens-frame').innerText());assert(await page.frameLocator('iframe[title="Graph Lens Lite 原生图谱工作台"]').locator('canvas').count()>0)}
   else if(lensState==='error')console.log('Graph Lens unavailable on '+name+'; verify G6 fallback');
   await page.getByRole('button',{name:'兼容图谱',exact:true}).click();
   await page.locator('.graph-frame[data-graph-state="ready"]').waitFor({timeout:30000});
   assert(await page.locator('.graph-canvas canvas').count()>0);
   await page.locator('.graph-list-item').filter({hasText:'操作系统'}).first().click();
   await page.getByRole('button',{name:'局部关系',exact:true}).click();
   await page.locator('.graph-frame[data-graph-state="ready"]').waitFor({timeout:30000});
   await page.getByRole('button',{name:'返回全局',exact:true}).click();
   await page.locator('.graph-frame[data-graph-state="ready"]').waitFor({timeout:30000});
   await page.getByRole('button',{name:'打开知识画布',exact:true}).click();
   await page.locator('.canvas-frame[data-canvas-state="ready"],.canvas-frame[data-canvas-state="error"]').waitFor({timeout:30000});assert.equal(await page.locator('.canvas-frame').getAttribute('data-canvas-state'),'ready',await page.locator('.canvas-frame').innerText());
   assert(await page.locator('.react-flow__node').count()>0);
   await page.getByLabel('画布笔记内容').fill('回归测试笔记');
   await page.getByRole('button',{name:'添加笔记节点',exact:true}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('evera-next-demo-v1')).canvasDrafts?.['408']?.nodes.some(n=>n.text==='回归测试笔记'));
   await page.getByRole('button',{name:'返回知识图谱',exact:true}).click();
   await page.getByRole('button',{name:'兼容图谱',exact:true}).click();
   await page.getByRole('button',{name:'打开知识画布',exact:true}).first().click();
   await page.locator('.canvas-frame[data-canvas-state="ready"],.canvas-frame[data-canvas-state="error"]').waitFor({timeout:30000});assert.equal(await page.locator('.canvas-frame').getAttribute('data-canvas-state'),'ready',await page.locator('.canvas-frame').innerText());
   await page.locator('.react-flow__node').filter({hasText:'回归测试笔记'}).waitFor();
   const dl=page.waitForEvent('download');await page.getByRole('button',{name:'导出 Obsidian Canvas',exact:true}).click();assert.equal((await dl).suggestedFilename(),'Everflow-408.canvas');
   await page.getByRole('button',{name:'题库与考场',exact:true}).click();
   await page.getByRole('button',{name:'知识点筛选：全部知识点',exact:true}).click();
   const picker=page.getByRole('dialog',{name:'知识点筛选',exact:true});
   await picker.waitFor();
   await picker.getByRole('button',{name:'下一个选项'}).click();
   await picker.getByRole('button',{name:'确定',exact:true}).click();
   assert(await page.getByRole('button',{name:'知识点筛选：数据结构',exact:true}).isVisible());
   await page.getByRole('button',{name:'知识点筛选：数据结构',exact:true}).click();
   await picker.press('Home');
   await picker.getByRole('button',{name:'确定',exact:true}).click();
   await page.getByRole('button',{name:'模拟题池',exact:true}).click();
   await page.getByLabel('搜索题目').fill('Belady');
   await page.locator('.question-table tbody tr').waitFor();
   assert.equal(await page.locator('.question-table tbody tr').count(),1);
   await page.getByLabel('选择题目 os1').check();
   assert(await page.getByRole('button',{name:'练习所选（1）',exact:true}).isEnabled());
   await page.getByRole('button',{name:'真题面板',exact:true}).click();
   await page.getByRole('button',{name:'练习',exact:true}).first().click();
   await page.locator('.option').first().click();
   await page.getByRole('button',{name:'下一题',exact:true}).click();
   await page.reload();await page.locator('html[data-evera-ready="true"]').waitFor();
   await page.getByRole('button',{name:'继续学习',exact:true}).click();
   await page.locator('.answer-card .answer-cell.current').waitFor();assert.equal(await page.locator('.answer-card .answer-cell.current').innerText(),'2');
   if(await page.locator('.dock').isVisible())await page.getByRole('button',{name:'关闭 AI 右栏'}).click();
   await page.getByRole('button',{name:'返回题库',exact:true}).click();
   await page.getByRole('button',{name:'考场',exact:true}).first().click();
   await page.locator('.examroom').waitFor();assert.equal(await page.locator('.dock').count(),0);
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'交卷',exact:true}).click();await page.locator('.shell').waitFor();
   await page.getByRole('button',{name:'外观与模块',exact:true}).click();
   await page.getByRole('button',{name:'选择主题：Everflow Studio',exact:true}).click();
   const themePicker=page.getByRole('dialog',{name:'选择主题',exact:true});
   await themePicker.getByRole('button',{name:'下一个选项'}).click();
   await themePicker.getByRole('button',{name:'确定',exact:true}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('evera-next-demo-v1')).theme==='ink');
   await page.getByLabel('每次进入网站显示考研倒计时').check();
   await page.getByRole('button',{name:'预览倒计时',exact:true}).click();
   await intro.waitFor();await page.getByRole('button',{name:'进入学习',exact:false}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('evera-next-demo-v1')).countdownEnabled===true);
   await page.reload();await page.locator('html[data-evera-ready="true"]').waitFor();await intro.waitFor();
   assert.deepEqual(errors,[]);console.log('PASS '+name+' '+base+' — mount, subject, practice, resume, exam isolation');
  }finally{await browser.close()}
 }
}finally{if(server)server.close()}
