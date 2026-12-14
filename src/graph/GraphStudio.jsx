import React from 'react';
import {KnowledgeGraph as BasicGraph} from './KnowledgeGraph.jsx';
import {buildKnowledgeGraph,resolveGraphNode} from './model.js';
import {toLensGraph} from './lens-model.js';
import {destination,openGraphNode} from './navigation.js';
import {Button,Heading} from '../ui/primitives.jsx';
import {modules,visible} from '../config/registry.js';
import './lens.css';
const kinds={subject:'科目',topic:'考点',question:'试题',resource:'教材',course:'课程'};
function Lens({state,patch,go,setContext}){
 const [status,S]=React.useState('loading'),[selected,A]=React.useState(null),[rev,R]=React.useState(0);
 const iframe=React.useRef(null);
 const graph=React.useMemo(()=>buildKnowledgeGraph(state.subject,state.importedResources,state.wrong),[state.subject,state.importedResources,state.wrong]);
 const payload=React.useMemo(()=>toLensGraph(graph),[graph]);
 const latest=React.useRef(payload);latest.current=payload;
 const node=graph.nodes.find(n=>n.id===selected),ref=resolveGraphNode(node,state.importedResources);
 const dest=destination(node),allowed=id=>modules.some(m=>m.id===id&&visible(m,state));
 React.useEffect(()=>{S('loading');A(null);let timeout=setTimeout(()=>S('timeout'),35000);
 const receive=e=>{if(e.source!==iframe.current?.contentWindow||e.origin!=='null'||e.data?.channel!=='everflow-graphlens-v1')return;
 if(e.data.type==='ready'){S('rendering');iframe.current.contentWindow.postMessage({channel:'everflow-graphlens-v1',type:'load',graph:latest.current},'*')}
 if(e.data.type==='rendered'){clearTimeout(timeout);S('ready')}
 if(e.data.type==='unsupported'){clearTimeout(timeout);S('unsupported')}
 if(e.data.type==='error'){clearTimeout(timeout);S('error:'+String(e.data.message||'加载失败'))}
 if(e.data.type==='selection')A(typeof e.data.id==='string'?e.data.id:null);
 };window.addEventListener('message',receive);return()=>{clearTimeout(timeout);window.removeEventListener('message',receive)}},[rev,state.subject]);
 const fileUrl='./graphlens/index.html?v=1.18.0';
 const download=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Everflow-'+state.subject+'-graph.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const error=status==='timeout'||status==='unsupported'||status.startsWith('error');
 return <><div className="lens-toolbar"><small>{graph.nodes.length} 节点 · {graph.edges.length} 关系 · 原生 Graph Lens Lite 1.18.0</small><Button onClick={()=>R(x=>x+1)}>重新载入科目数据</Button><Button onClick={download}>导出原始图谱 JSON</Button>{allowed('canvas')&&<Button onClick={()=>go('canvas')}>打开知识画布</Button>}</div>
 <div className="lens-frame" data-lens-state={error?'error':status}><iframe key={state.subject+':'+rev} ref={iframe} src={fileUrl} title="Graph Lens Lite 原生图谱工作台" sandbox="allow-scripts allow-downloads" referrerPolicy="no-referrer"/>{status!=='ready'&&<div className="lens-loading" role="status">{error?<><b>{status==='unsupported'?'当前浏览器不支持 WebGL2':status==='timeout'?'图谱启动超时':status.slice(6)}</b><p>可切换上方兼容图谱，或重新载入。</p><Button onClick={()=>R(x=>x+1)}>重试</Button></>:<span>{status==='rendering'?'正在载入学习节点…':'正在加载原生工作台…'}</span>}</div>}</div>
 <div className="lens-inspector"><div className="grow"><small>EVERFLOW / 学习资源关联</small><b>{node?node.label:'在工作台选择知识节点'}</b><p>{node?(kinds[node.kind]+' · '+(node.topic||node.subject)):'原生属性、样式、查询、布局和导出工具保留在上方。'}</p></div>{node&&dest&&allowed(dest)&&<Button primary onClick={()=>openGraphNode(node,ref,patch,go)}>打开学习资源</Button>}{node&&allowed('chat')&&<Button onClick={()=>{setContext(ref);patch({right:true})}}>询问 AI</Button>}</div>
 <p className="notice">Graph Lens 使用隔离沙箱，无外部网络请求或共享账户存储。图谱内编辑属于临时工作副本，可用原生导出保存；不会修改题库或教材。原生界面目前保留英文，内置学习数据仍为模拟内容。</p></>
}
export function GraphStudio(props){
 const [mode,M]=React.useState('lens');
 return <div className="graph-studio"><Heading eyebrow="EVERFLOW / GRAPH STUDIO 2.0" title="知识图谱工作台" desc="复用完整开源图谱应用，而不是自制渲染界面。"/>
 <div className="lens-mode" role="group" aria-label="图谱引擎"><Button primary={mode==='lens'} onClick={()=>M('lens')}>专业工作台</Button><Button primary={mode==='basic'} onClick={()=>M('basic')}>兼容图谱</Button><a href="https://graphrag-workbench-web.vercel.app/" target="_blank" rel="noopener noreferrer">Galaxy 原项目预览 ↗</a></div>
 {mode==='lens'?<Lens {...props}/>:<BasicGraph {...props}/>}</div>
}
