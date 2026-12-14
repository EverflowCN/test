import {Graph,NodeEvent} from '@antv/g6';
// All layout, drawing, pointer/gesture behavior and viewport operations are G6 APIs.
const layouts={
 network:()=>({type:'d3-force',link:{distance:105},collide:{radius:38},manyBody:{strength:-240}}),
 tree:()=>({type:'dagre',rankdir:'LR',nodesep:32,ranksep:100}),
 radial:root=>({type:'radial',focusNode:root,unitRadius:105,preventOverlap:true,nodeSize:40,nodeSpacing:22}),
};
export function createGraph(container,data,{view='network',dark=false,focus=null,review=false,onSelect}={}){
 const palette=dark?{subject:'#dedede',topic:'#93b7a8',question:'#b2a5cc',resource:'#d3b28a',course:'#9eb7d0'}:{subject:'#303030',topic:'#648a79',question:'#8a7ca8',resource:'#a88a61',course:'#6a8fae'};
 const graph=new Graph({
  container,width:Math.max(180,container.clientWidth),height:Math.max(320,container.clientHeight),autoFit:'view',padding:35,animation:false,
  data:{nodes:data.nodes.map(n=>({id:n.id,data:{...n}})),edges:data.edges.map(e=>({id:e.id,source:e.source,target:e.target,data:{relation:e.relation}}))},
  layout:(layouts[view]||layouts.network)(focus||data.nodes[0]?.id),
  node:{type:'circle',style:{size:d=>d.data.kind==='subject'?37:d.data.kind==='topic'?25:14,fill:d=>review&&d.data.kind==='question'?(d.data.wrong?'#ba665b':dark?'#777777':'#b8b8b8'):palette[d.data.kind],stroke:dark?'#242424':'#ffffff',lineWidth:1.4,labelText:d=>d.data.label,labelPlacement:'bottom',labelFill:dark?'#e6e6e6':'#333333',labelFontSize:11,labelMaxWidth:145},state:{selected:{stroke:dark?'#ffffff':'#222222',lineWidth:3}}},
  edge:{type:'line',style:{stroke:dark?'#616161':'#c9cecb',lineWidth:1,opacity:.75}},
  behaviors:['drag-canvas','zoom-canvas','drag-element','click-select']
 });
 graph.on(NodeEvent.CLICK,event=>onSelect?.(event.target.id));
 return {graph,ready:graph.render()};
}
