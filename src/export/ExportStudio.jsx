import React from 'react';
import {Button,Heading} from '../ui/primitives.jsx';
import {subjects} from '../config/registry.js';
import {questions} from '../content/demo.js';
import {defaultExport,exportHtml} from './model.js';
import './export.css';
const formats=[['A4','A4 · 210 × 297 mm'],['16K','16 开 · 185 × 260 mm'],['PAD','Pad · 210 × 280 mm']];
export function ExportStudio({source,embedded=false,onClose}){
 const [opts,O]=React.useState(defaultExport),[part,P]=React.useState('questions'),[job,J]=React.useState(null),[status,S]=React.useState('idle'),[count,C]=React.useState(0),[error,E]=React.useState('');
 const frame=React.useRef(null),token=React.useRef(0);
 const set=(k,v)=>{O(o=>({...o,[k]:v}));J(null);S('idle');C(0)};
 const actual=source.kind==='paper'?(opts.mode==='combined'?'combined':opts.mode==='answers'?'answers':opts.mode==='questions'?'questions':part):'document';
 const create=()=>{if(location.protocol==='file:'){S('error');E('单文件离线预览不含排版引擎，请使用完整网站。');return}const url=new URL('./export-engine/paged-0.4.3.js',document.baseURI).href;J({html:exportHtml(source,opts,actual,url),blank:false,id:++token.current,url,opts,actual,source});S('loading');C(0);E('')};
 React.useEffect(()=>{if(!job)return;let ticks=0;const t=setInterval(()=>{let root;try{root=frame.current?.contentDocument?.documentElement}catch{}const st=root?.dataset.exportState;if(st==='ready'){const pages=Number(root.dataset.pages);clearInterval(t);if(!Number.isFinite(pages)||pages<1){S('error');E('未生成有效页面');return}
 if(job.opts.even&&pages%2&&!job.blank){J({...job,blank:true,id:++token.current,html:exportHtml(job.source,job.opts,job.actual,job.url,true)});return}
 if(job.opts.even&&pages%2){S('error');E('偶数页补齐未通过，请关闭该选项或调整版式。');return}C(pages);S('ready')
 }else if(st==='error'||++ticks>180){clearInterval(t);S('error');E(root?.dataset.exportError||'排版超时，请重新生成。')}},200);return()=>clearInterval(t)},[job]);
 React.useEffect(()=>{J(null);S('idle');C(0)},[source]);
 const print=()=>{if(status==='ready'){const win=frame.current?.contentWindow;win?.focus();win?.print()}};
 return <section className="export-studio">{embedded?<div className="sectionline"><h2>导出工作室</h2><Button onClick={onClose}>关闭</Button></div>:<Heading eyebrow="EVERFLOW / PUBLISHING" title="导出工作室" desc="Paged.js 原生分页排版 · 纸张预览 · 浏览器保存 PDF"/>}
 <div className="export-layout"><aside className="export-options"><small>当前文档</small><h3>{source.title}</h3>{source.kind==='paper'&&<small>{source.items.length} 题 · 原创模拟题</small>}
 <label>纸张规格<select aria-label="导出纸张" value={opts.paper} onChange={e=>set('paper',e.target.value)}>{formats.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 {source.kind==='paper'&&<><label>导出内容<select aria-label="导出内容" value={opts.mode} onChange={e=>set('mode',e.target.value)}><option value="separate">试题与答案分册</option><option value="questions">仅试题</option><option value="answers">仅答案</option><option value="combined">试题与答案合订</option></select></label><label>排版<select value={opts.layout} onChange={e=>set('layout',e.target.value)}><option value="spacious">留空</option><option value="dense">密集</option></select></label></>}
 <label>水印<select value={opts.watermark} onChange={e=>set('watermark',e.target.value)}>{['彼时流年若水','若水·制','流年若水',''].map(x=><option key={x} value={x}>{x||'关闭'}</option>)}</select></label>
 {[[ 'cover','封面'],['duplex','奇偶页镜像边距'],['even','补齐偶数页'],...(source.kind==='paper'?[['source','标注题目来源'],['quick','答案快对表']]:[])].map(([k,t])=><label key={k} className="export-toggle"><input type="checkbox" checked={opts[k]} onChange={e=>set(k,e.target.checked)}/>{t}</label>)}
 {source.kind==='paper'&&opts.mode==='separate'&&<div className="toolbar">{[['questions','试题册'],['answers','答案册']].map(([k,t])=><Button key={k} primary={part===k} onClick={()=>{P(k);J(null);S('idle')}}>{t}</Button>)}</div>}
 <Button primary onClick={create} disabled={source.kind==='paper'&&!source.items.length}>生成分页预览</Button><Button icon="Printer" onClick={print} disabled={status!=='ready'}>打印 / 保存 PDF</Button><p className="notice">当前为网页出版模板，不是原 Everflow LaTeX/Typst 母版；打印时选择保存为 PDF，关闭浏览器自带页眉页脚。</p></aside>
 <div className="export-preview" data-export-status={status}><div className="export-preview-head"><b>纸张预览</b><small>{status==='ready'?count+' 页 · '+opts.paper:status==='loading'?'正在分页…':'尚未生成'}</small></div>{job&&<iframe key={job.id} ref={frame} title="Paged.js 纸张预览" srcDoc={job.html} sandbox="allow-same-origin allow-scripts allow-modals"/>}{status!=='ready'&&<div className="export-placeholder" role="status">{status==='error'?error:status==='loading'?'Paged.js 正在生成印刷页面…':'调整导出选项，然后生成预览。'}</div>}</div></div></section>
}
export function ExportCenter({state}){
 const [kind,K]=React.useState('paper'),[topic,T]=React.useState('all'),[noteId,N]=React.useState('');
 const subject=subjects.find(s=>s.id===state.subject)||subjects[0],notes=state.notes.filter(n=>!n.subject||n.subject===subject.id),note=notes.find(n=>n.id===noteId)||notes[0];
 const source=React.useMemo(()=>kind==='notes'?note?{kind:'note',title:note.title||'学习笔记',note}:null:kind==='report'?state.report?.published?{kind:'report',title:'模拟考试成绩单',report:state.report}:null:{kind:'paper',title:subject.name+' · '+(kind==='wrong'?'错题册':'专项题册'),items:questions.filter(q=>q.subject===subject.id&&(topic==='all'||q.topic===topic)&&(kind!=='wrong'||state.wrong.includes(q.id)))},[kind,topic,subject,note,state.report,state.wrong]);
 return <><div className="export-source toolbar" aria-label="导出来源">{[['paper','科目题库'],['wrong','错题册'],['notes','学习笔记'],...(state.report?.published?[['report','已发布成绩单']]:[])].map(([k,t])=><Button key={k} primary={kind===k} onClick={()=>K(k)}>{t}</Button>)}{['paper','wrong'].includes(kind)&&<select aria-label="导出考点" value={topic} onChange={e=>T(e.target.value)}><option value="all">全部考点</option>{subject.topics.map(t=><option key={t}>{t}</option>)}</select>}{kind==='notes'&&<select aria-label="选择导出笔记" value={note?.id||''} onChange={e=>N(e.target.value)}>{notes.map(n=><option key={n.id} value={n.id}>{n.title||'未命名笔记'}</option>)}</select>}</div>{source?<ExportStudio source={source}/>:<p className="notice">当前没有可导出的文档。</p>}</>
}
