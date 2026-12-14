import React from 'react';
import {buildKnowledgeGraph,graphSlice,resolveGraphNode} from './model.js';
import {loadGraphEngine} from './load.js';
import {Button,Heading,Icon} from '../ui/primitives.jsx';
import {ArcSelect} from '../ui/ArcSelect.jsx';
import {makePaper} from '../domain/assessment.js';
import {modules,visible} from '../config/registry.js';
import './graph.css';
const kindNames={subject:'科目',topic:'知识点',question:'试题',resource:'教材',course:'课程'};
const views=[{value:'network',label:'关系网络',icon:'Network'},{value:'tree',label:'知识树',icon:'ListTree'},{value:'radial',label:'径向图',icon:'CircleDot'},{value:'review',label:'错题分布',icon:'RotateCcw'}];
export function KnowledgeGraph({state,patch,go,setContext}){
 const [view,V]=React.useState('network'),[focus,F]=React.useState(null),[selected,S]=React.useState(null),[query,Q]=React.useState(''),[kinds,K]=React.useState(['question','resource','course']),[status,U]=React.useState('loading'),[retry,R]=React.useState(0);
 const host=React.useRef(null),instance=React.useRef(null);
 const data=React.useMemo(()=>buildKnowledgeGraph(state.subject,state.importedResources,state.wrong),[state.subject,state.importedResources,state.wrong]);
 const sliced=React.useMemo(()=>graphSlice(data,focus,kinds,query),[data,focus,kinds,query]);
 const node=data.nodes.find(n=>n.id===selected)||data.nodes[0],ref=resolveGraphNode(node,state.importedResources);
 const related=data.nodes.filter(n=>data.edges.some(e=>(e.source===node?.id&&e.target===n.id)||(e.target===node?.id&&e.source===n.id)));
 const allowed=id=>modules.some(m=>m.id===id&&visible(m,state));
 const select=id=>{const n=data.nodes.find(n=>n.id===id);if(n){S(id);setContext(resolveGraphNode(n,state.importedResources))}};
 const modeDark=state.mode==='dark'||state.mode==='system'&&typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches;
 React.useEffect(()=>{let active=true,g,observer;U('loading');if(!sliced.nodes.length){U('empty');return}
 loadGraphEngine().then(engine=>{if(!active||!host.current)return;const el=host.current;const result=engine.createGraph(el,sliced,{view:view==='review'?'network':view,review:view==='review',dark:modeDark,focus,onSelect:select});g=result.graph;instance.current=g;return result.ready.then(()=>{if(!active)return;U('ready');if(typeof ResizeObserver==='function'){let oldW=el.clientWidth,oldH=el.clientHeight;observer=new ResizeObserver(()=>{if(!active)return;const w=el.clientWidth,h=el.clientHeight;if(w>0&&h>0&&(w!==oldW||h!==oldH)){oldW=w;oldH=h;g.setSize(w,h);Promise.resolve(g.fitView()).catch(()=>{})}});observer.observe(el)}})}).catch(e=>{if(active)U('error:'+String(e.message||e))});
 return()=>{active=false;observer?.disconnect();if(g){try{g.destroy()}catch{}}instance.current=null}
 },[sliced,view,modeDark,retry]);
 const open=()=>{if(!node||!ref)return;if(node.kind==='resource'&&allowed('knowledge')){patch({resume:{page:'knowledge',subject:node.subject,resourceId:node.ref}});go('knowledge')}
 else if(node.kind==='course'&&allowed('courses')){patch({resume:{page:'courses',subject:node.subject,resourceId:node.ref}});go('courses')}
 else if(node.kind==='question'&&allowed('bank')){const paper=makePaper(node.subject,[ref]);patch(s=>({resume:{page:'bank',subject:node.subject},practiceDrafts:{...s.practiceDrafts,[node.subject]:{paper,index:0,answers:{},flags:[],revealed:false}}}));go('bank')}
 else if(node.kind==='topic'&&allowed('bank')){patch({resume:{page:'bank',subject:node.subject,topic:node.topic}});go('bank')}};
 const dest=node?.kind==='resource'?'knowledge':node?.kind==='course'?'courses':['question','topic'].includes(node?.kind)?'bank':null;
 return <div className="graph-page"><Heading eyebrow="EVERFLOW / KNOWLEDGE GRAPH" title="知识图谱" desc="基于 AntV G6 开源引擎 · 当前科目 · 现有模拟资源及本地错题"/>
 <div className="graph-controls">{allowed("canvas")&&<Button onClick={()=>go("canvas")} icon="Network">打开知识画布</Button>}<ArcSelect label="图谱视图" value={view} options={views} onChange={V}/><input aria-label="搜索图谱" placeholder="搜索知识点、教材、题目" value={query} onChange={e=>{Q(e.target.value);F(null)}}/>{focus&&<Button onClick={()=>F(null)}>返回全局</Button>}<Button onClick={()=>{const g=instance.current;if(g)Promise.resolve(g.fitView()).catch(()=>{})}}>适应视图</Button></div>
 <div className="graph-filters">{['question','resource','course'].map(k=><label key={k}><input type="checkbox" checked={kinds.includes(k)} onChange={e=>K(old=>e.target.checked?[...old,k]:old.filter(x=>x!==k))}/>{kindNames[k]}</label>)}<small>{sliced.nodes.length} 节点 · {sliced.edges.length} 关系</small></div>
 <div className="graph-frame" data-graph-state={status.startsWith('error')?'error':status}><div className="graph-canvas" ref={host} aria-label="G6 知识图谱画布"/>{status!=='ready'&&<div className="graph-overlay" role="status">{status==='loading'?'正在加载开源图谱…':status==='empty'?'没有匹配节点':status.slice(6)}{status.startsWith('error')&&<Button onClick={()=>R(x=>x+1)}>重试</Button>}</div>}</div>
 <small className="graph-legend">{view==='review'?'红色试题＝已记录错题；灰色＝没有错题记录，不代表已掌握。':'中心为科目，绿色为考点，其他节点分别为教材、课程与试题。拖动画布、节点或缩放探索。'}</small>
 <div className="graph-details"><section><h3>节点列表</h3><div className="graph-list">{sliced.nodes.map(n=><button key={n.id} className={'graph-list-item '+(node?.id===n.id?'active':'')} onClick={()=>select(n.id)}><small>{kindNames[n.kind]}</small>{n.label}</button>)}</div></section><section><h3>关联详情</h3>{node&&<><small>{kindNames[node.kind]} · {node.topic||node.subject}</small><h2>{ref?.stem||node.label}</h2>{ref?.excerpt&&<p>{ref.excerpt}</p>}<div className="toolbar"><Button onClick={()=>{F(node.id);Q('')}}>局部关系</Button>{dest&&allowed(dest)&&<Button primary onClick={open}>打开{node.kind==='topic'?'专项题库':kindNames[node.kind]}</Button>}{allowed('chat')&&<Button icon="MessageSquare" onClick={()=>{setContext(ref);patch({right:true})}}>询问 AI</Button>}</div><h3>直接关联</h3>{related.map(n=><button className="graph-related" key={n.id} onClick={()=>select(n.id)}><Icon name="Link2" size={15}/>{n.label}</button>)}</>}</section></div>
 <p className="notice">图谱关系来自现有科目、教材清单、课程和题库的真实关联字段。试题及内置资料为模拟内容；不虚构考频、掌握度、前置知识关系。</p></div>
}
