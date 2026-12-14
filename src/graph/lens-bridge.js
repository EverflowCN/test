// Bridge to the documented native renderGraphData API, not a graph implementation.
(function(){
 if(window.parent===window)return;
 let active=false,previous='',busy=false;
 const send=(type,data={})=>window.parent.postMessage({channel:'everflow-graphlens-v1',type,...data},'*');
 const supported=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}};
 window.addEventListener('message',async e=>{
  if(e.source!==window.parent||e.data?.channel!=='everflow-graphlens-v1'||e.data?.type!=='load'||busy)return;
  const data=e.data.graph;if(!data||!Array.isArray(data.nodes)||!Array.isArray(data.edges)||data.nodes.length>10000||data.edges.length>30000)return;
  if(typeof window.renderGraphData!=='function'){send('error',{message:'原生图谱接口不可用'});return}
  busy=true;active=false;
  try{const ok=await window.renderGraphData(data);if(!ok)throw Error('Graph Lens 未完成渲染');active=true;previous='';send('rendered',{nodes:data.nodes.length,edges:data.edges.length})}
  catch(err){send('error',{message:String(err?.message||err).slice(0,250)})}finally{busy=false}
 });
 const ready=()=>{if(!supported())send('unsupported');else if(typeof window.renderGraphData==='function')send('ready');else send('error',{message:'原生 Graph Lens 初始化失败'})};
 if(document.readyState==='complete')setTimeout(ready,0);else window.addEventListener('load',ready,{once:true});
 setInterval(()=>{if(!active)return;const selected=window.cache?.selectedNodes;const id=Array.isArray(selected)?selected[0]:selected instanceof Set?Array.from(selected)[0]:null;const next=typeof id==='string'?id:'';if(next!==previous){previous=next;send('selection',{id:next||null})}},200);
})();
