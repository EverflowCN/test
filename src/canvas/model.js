// Personal arrangement and annotations only. Canonical resource nodes remain in graph/model.js.
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1000000;
const coord=n=>finite(n)?n:0;
export function initialCanvas(graph){
 return {nodes:graph.nodes.map((n,i)=>({id:n.id,x:(i%4)*245,y:Math.floor(i/4)*112})),edges:graph.edges.map(e=>({id:e.id,source:e.source,target:e.target,label:e.relation}))};
}
export function normalizeCanvas(saved,graph){
 if(!saved||!Array.isArray(saved.nodes)||!Array.isArray(saved.edges))return initialCanvas(graph);
 const known=new Set(graph.nodes.map(n=>n.id)),ids=new Set(),nodes=[];
 for(const n of saved.nodes.slice(0,500)){
  if(!n||typeof n.id!=='string'||n.id.length>200||ids.has(n.id)||(!known.has(n.id)&&!n.id.startsWith('note:')))continue;
  ids.add(n.id);nodes.push({id:n.id,x:coord(n.x),y:coord(n.y),...(n.id.startsWith('note:')?{text:typeof n.text==='string'?n.text.slice(0,2000):'学习笔记'}:{})});
 }
 const edgeIds=new Set(),edges=[];
 for(const e of saved.edges.slice(0,1500)){
  if(!e||typeof e.id!=='string'||e.id.length>250||edgeIds.has(e.id)||!ids.has(e.source)||!ids.has(e.target)||e.source===e.target)continue;
  edgeIds.add(e.id);edges.push({id:e.id,source:e.source,target:e.target,label:typeof e.label==='string'?e.label.slice(0,100):''});
 }
 return {nodes,edges};
}
export function toJsonCanvas(saved,graph){
 const data=normalizeCanvas(saved,graph),refs=new Map(graph.nodes.map(n=>[n.id,n]));
 return {nodes:data.nodes.map(n=>({id:n.id,type:'text',text:n.text??refs.get(n.id)?.label??n.id,x:Math.round(n.x),y:Math.round(n.y),width:200,height:n.id.startsWith('note:')?100:72})),edges:data.edges.map(e=>({id:e.id,fromNode:e.source,toNode:e.target,fromSide:'bottom',toSide:'top',toEnd:'arrow',...(e.label?{label:e.label}:{})}))};
}
