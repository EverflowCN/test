// Graph Lens Lite native payload contract, using only documented fields.
const types={subject:'科目',topic:'考点',question:'试题',resource:'教材',course:'课程'};
const colors={subject:'#4b5058',topic:'#659988',question:'#8c83b1',resource:'#b59363',course:'#6e93b8'};
const relations={contains:'包含',assesses:'考查',explains:'讲解',teaches:'课程'};
export function toLensGraph(graph){
 return {nodes:graph.nodes.map(n=>({id:n.id,label:n.label,description:types[n.kind]+' · '+(n.topic||n.subject),type:n.kind==='subject'?'hexagon':n.kind==='topic'?'circle':n.kind==='resource'?'rect':n.kind==='course'?'diamond':'circle',style:{size:n.kind==='subject'?28:n.kind==='topic'?20:12,fill:n.wrong?'#ba665b':colors[n.kind]||'#888888',labelFontSize:n.kind==='topic'?14:11,labelMaxWidth:150,labelWordWrap:true},D4Data:{'Node filters':{'学习资源':{'类别':types[n.kind]||n.kind,'学科':n.subject,'考点':n.topic||'科目总览',...(n.kind==='question'?{'复习记录':n.wrong?'已记录错题':'暂无错题记录'}:{})}}}})),edges:graph.edges.map(e=>({id:e.id,source:e.source,target:e.target,label:relations[e.relation]||e.relation,type:'line',style:{stroke:'#89939d80',lineWidth:1,endArrow:true},D4Data:{'Edge filters':{'关联':{'关系类型':relations[e.relation]||e.relation}}}}))};
}
