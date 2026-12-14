import React from 'react';
import {createRoot} from 'react-dom/client';
import {ReactFlow,Controls,MiniMap,Background,useNodesState,useEdgesState,addEdge,MarkerType} from '@xyflow/react';
import flowCss from '@xyflow/react/dist/style.css?inline';
import {normalizeCanvas} from './model.js';
let next=0;
const makeId=()=> 'note:'+Date.now().toString(36)+'-'+(++next).toString(36)+'-'+Math.random().toString(36).slice(2,7);
function Editor({graph,initial,dark,onChange,onSelect,onReady}){
 const lookup=new Map(graph.nodes.map(n=>[n.id,n]));
 const start=React.useMemo(()=>normalizeCanvas(initial,graph),[]);
 const [nodes,setNodes,onNodesChange]=useNodesState(start.nodes.map(n=>({id:n.id,position:{x:n.x,y:n.y},data:{label:n.text??lookup.get(n.id)?.label??n.id},style:{width:200,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}})));
 const [edges,setEdges,onEdgesChange]=useEdgesState(start.edges.map(e=>({...e,markerEnd:{type:MarkerType.ArrowClosed}})));
 const [selected,S]=React.useState(null),[text,T]=React.useState('');
 const snapshot=()=>({nodes:nodes.map(n=>({id:n.id,x:n.position.x,y:n.position.y,...(n.id.startsWith('note:')?{text:String(n.data.label)}:{})})),edges:edges.map(e=>({id:e.id,source:e.source,target:e.target,label:typeof e.label==='string'?e.label:''}))});
 React.useEffect(()=>onChange(snapshot()),[nodes,edges]);
 const addNote=()=>{if(nodes.length>=500)return;const id=makeId();setNodes(old=>[...old,{id,position:{x:40+(old.length%4)*245,y:Math.floor(old.length/4)*112+20},data:{label:text.trim()||'学习笔记'},style:{width:200,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}]);S(id);T('');onSelect(id)};
 const addResource=id=>{const n=lookup.get(id);if(!n||nodes.some(x=>x.id===id)||nodes.length>=500)return;setNodes(old=>[...old,{id,position:{x:(old.length%4)*245,y:Math.floor(old.length/4)*112},data:{label:n.label},style:{width:200}}])};
 const remove=()=>{if(!selected)return;setNodes(old=>old.filter(n=>n.id!==selected));setEdges(old=>old.filter(e=>e.source!==selected&&e.target!==selected));S(null);onSelect(null)};
 return <div className="flow-editor"><div className="flow-toolbar"><input aria-label="画布笔记内容" value={text} maxLength={2000} onChange={e=>T(e.target.value)} placeholder="输入学习笔记"/><button type="button" onClick={addNote}>添加笔记节点</button><button type="button" disabled={!selected?.startsWith('note:')} onClick={()=>{setNodes(old=>old.map(n=>n.id===selected?{...n,data:{label:text.trim()||'学习笔记'}}:n));T('')}}>更新笔记</button><button type="button" disabled={!selected} onClick={remove}>删除选中节点</button><select aria-label="添加已有知识资源" value="" onChange={e=>addResource(e.target.value)}><option value="">添加已有知识资源</option>{graph.nodes.filter(n=>!nodes.some(x=>x.id===n.id)).map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></div><div className="flow-surface"><ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={c=>setEdges(old=>old.length<1500?addEdge({...c,markerEnd:{type:MarkerType.ArrowClosed}},old):old)} onNodeClick={(_,n)=>{S(n.id);T(n.id.startsWith('note:')?String(n.data.label):'');onSelect(n.id)}} onPaneClick={()=>{S(null);onSelect(null)}} onInit={onReady} colorMode={dark?'dark':'light'} fitView minZoom={0.08} maxZoom={2} deleteKeyCode={['Backspace','Delete']}><Background/><Controls/><MiniMap pannable zoomable/></ReactFlow></div></div>
}
export function mountCanvas(host,options){
 const style=document.createElement('style');style.textContent=flowCss;host.appendChild(style);const target=document.createElement('div');host.appendChild(target);
 const root=createRoot(target);
 class Boundary extends React.Component{constructor(p){super(p);this.state={failed:false}}static getDerivedStateFromError(){return {failed:true}}componentDidCatch(e){options.onError(String(e.message||e))}render(){return this.state.failed?null:this.props.children}}
 root.render(<Boundary><Editor {...options}/></Boundary>);
 return ()=>{root.unmount();target.remove();style.remove()};
}
