import {questionTypes,subjects} from '../config/registry.js';
import {total,maxScore,rank} from '../domain/assessment.js';
export const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeHtml;
export const defaultExport={paper:'A4',mode:'separate',layout:'spacious',cover:true,source:true,watermark:'彼时流年若水',duplex:true,even:true,quick:true};
export function paperSource(paper,questions){
 const items=paper.items.map(i=>{const q=questions.find(q=>q.id===i.questionId&&q.version===i.version);if(!q)throw Error('题目版本缺失，无法导出');return {...q,points:i.points}});
 return {kind:'paper',title:(subjects.find(s=>s.id===paper.subject)?.name||paper.subject)+' · '+(paper.year?paper.year+' 年结构示例':'专项练习'),items};
}
export function answerText(q){
 if(Array.isArray(q.answer))return q.answer.map(i=>String.fromCharCode(65+i)).join('、');
 if(q.type==='written')return '见参考评分点';
 return String(q.answer??'未提供');
}
function noteBlock(n){
 if(!n||typeof n!=='object')return '';
 if(n.type==='text'){let s=e(n.text);for(const m of n.marks||[]){const tag={bold:'strong',italic:'em',code:'code',strike:'s'}[m.type];if(tag)s='<'+tag+'>'+s+'</'+tag+'>'}return s}
 if(n.type==='hardBreak')return '<br>';
 if(n.type==='horizontalRule')return '<hr>';
 const tag={doc:'div',paragraph:'p',heading:n.attrs?.level===1?'h2':'h3',bulletList:'ul',orderedList:'ol',listItem:'li',taskList:'ul',taskItem:'li',blockquote:'blockquote',codeBlock:'pre'}[n.type]||'div';
 return '<'+tag+'>'+(n.type==='taskItem'?(n.attrs?.checked?'☑ ':'☐ '):'')+(n.content||[]).map(noteBlock).join('')+'</'+tag+'>';
}
const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+e(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function paperBody(source,o,part){
 const qs=source.items;
 const question=(q,i)=>'<section class="question"><div class="question-title"><b>'+ (i+1)+'.</b> '+e(q.stem)+' <span class="points">（'+e(q.points)+' 分）</span></div>'+((q.options||[]).length?'<div class="options">'+q.options.map((x,j)=>'<div>['+String.fromCharCode(65+j)+'] '+e(x)+'</div>').join('')+'</div>':q.type==='fill'?'<div class="fill-line"></div>':'')+(o.source?'<small class="source">'+e(q.source||'来源未标注')+' · '+e(q.topic)+'</small>':'')+(o.layout==='spacious'&&q.type==='written'?'<div class="writing-space"></div>':'')+'</section>';
 const answers=()=>'<h2 class="part-heading">参考答案与解析</h2>'+(o.quick?table(['题号','参考答案'],qs.map((q,i)=>[i+1,answerText(q)])):'')+qs.map((q,i)=>'<section class="question answer"><b>'+ (i+1)+'. '+e(answerText(q))+'</b><p>'+e(q.explanation||'暂无解析')+'</p></section>').join('');
 return part==='answers'?answers():qs.map(question).join('')+(part==='combined'?'<div class="new-page"></div>'+answers():'');
}
function reportBody(r){
 const score=total(r.rows),max=maxScore(r.rows),peers=[.42,.55,.67,.83,.92,1].map(x=>Math.round(x*max));
 return '<p>管理员已审核发布 · V'+e(r.version)+' · '+e(r.submittedAt?.slice(0,10))+'</p><h2 class="score">'+e(score)+' / '+e(max)+'</h2>'+table(['题号','考点','得分'],r.rows.map(row=>[row.number,row.topic,row.earned+'/'+row.points]))+(r.rankPublished?'<h2>同场排名 · 模拟名单</h2><p>模拟同场排名：'+rank(score,peers)+' / '+(peers.length+1)+'</p>'+table(['排名','考生','成绩'],[...peers.map((s,i)=>({s,n:'EF-'+String(i+1).padStart(3,'0')})),{s:score,n:'本人'}].sort((a,b)=>b.s-a.s).map(x=>[rank(x.s,[...peers,score]),x.n,x.s])):'')+'<p>仅为平台模拟成绩，非官方考研成绩证明。</p>';
}
export function documentBody(source,o,part){
 const title=e(source.title),paper=source.kind==='paper';
 const cover=o.cover?'<section class="cover"><div class="imprint">EVERFLOW / PRINT EDITION</div><h1>'+title+'</h1><p>'+ (paper?(part==='answers'?'参考答案册':part==='combined'?'试题与答案':'试题册')+' · '+source.items.length+' 题':'学习文档')+'</p><p class="sub">Everflow · '+(paper?'试题来源以正文标注为准':'学习资料')+'</p></section>':'<h1 class="document-title">'+title+'</h1>';
 return cover+(paper?paperBody(source,o,part):source.kind==='report'?reportBody(source.report):source.note.doc?.type==='doc'?noteBlock(source.note.doc):'<p class="plain">'+e(source.note.text)+'</p>');
}
export function exportCss(o){
 const size=o.paper==='16K'?'185mm 260mm':o.paper==='PAD'?'210mm 280mm':'A4',margin=o.duplex?'@page :left{margin-left:15mm;margin-right:21mm}@page :right{margin-left:21mm;margin-right:15mm}':'';
 const watermark=['彼时流年若水','若水·制','流年若水'].includes(o.watermark)?o.watermark:'';
 return '@page{size:'+size+';margin:18mm 18mm 19mm;@top-left{content:"EVERFLOW";font-size:8pt;color:#666}@top-right{content:"学习资料";font-size:8pt;color:#666}@bottom-center{content:counter(page);font-size:9pt}@bottom-right{content:"'+watermark+'";font-size:8pt;color:#999}}'+margin+
 'html{background:#e6e6e6}body{margin:0;color:#171717;font-family:"Noto Serif CJK SC","Songti SC","SimSun",serif;font-size:11pt;line-height:1.65}.pagedjs_pages{display:flex;flex-direction:column;align-items:center;gap:16px;padding:16px}.pagedjs_page{background:white;box-shadow:0 2px 10px #0002;margin:0!important}.cover{break-after:page;min-height:165mm;padding-top:32mm}.cover h1{font-size:29pt;line-height:1.4;margin:18mm 0 8mm}.imprint,.sub,.source{font-size:9pt;color:#666}.document-title{font-size:22pt;margin:0 0 8mm}.question{break-inside:avoid;margin:0 0 '+(o.layout==='spacious'?'7mm':'3mm')+'}.question-title{font-weight:400;white-space:pre-wrap}.points{color:#666;font-size:9pt}.options{display:grid;grid-template-columns:1fr 1fr;gap:2mm 5mm;margin:2mm 0;white-space:pre-wrap}.source{display:block;margin:1mm 0}.writing-space{height:35mm}.fill-line{border-bottom:1px solid #333;width:65%;height:8mm}.new-page,.blank{break-before:page}.blank{height:1mm}.part-heading{font-size:18pt}.answer p,.plain{white-space:pre-wrap}table{width:100%;border-collapse:collapse;margin:4mm 0}thead{display:table-header-group}tr{break-inside:avoid}th,td{padding:2mm;border-bottom:.5pt solid #bbb;text-align:left}th{background:#eee}h2,h3{break-after:avoid}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f5f5;padding:3mm}blockquote{border-left:2pt solid #888;padding-left:3mm}p{overflow-wrap:anywhere}.score{font-size:36pt}@media print{html{background:white}.pagedjs_pages{display:block;padding:0;gap:0}.pagedjs_page{box-shadow:none;margin:0!important}}';
}
export function exportHtml(source,o,part,engineUrl,blank=false){
 // All user strings are escaped; script URL comes only from the application.
 const body=documentBody(source,o,part)+(blank?'<section class="blank">&nbsp;</section>':'');
 const script='<script>window.PagedConfig={auto:false};</script><script src="'+e(engineUrl)+'"></script><script>window.addEventListener("load",async function(){try{if(!window.PagedPolyfill)throw Error("排版引擎加载失败");const flow=await window.PagedPolyfill.preview();document.documentElement.dataset.pages=String(flow.total);document.documentElement.dataset.exportState="ready"}catch(e){document.documentElement.dataset.exportState="error";document.documentElement.dataset.exportError=String(e.message||e)}});</script>';
 return '<!doctype html><html lang="zh-CN" data-export-state="loading"><head><meta charset="utf-8"><title>'+e(source.title)+'</title><style>'+exportCss(o)+'</style>'+script+'</head><body>'+body+'</body></html>';
}
