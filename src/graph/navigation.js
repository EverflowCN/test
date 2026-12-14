import {makePaper} from '../domain/assessment.js';
export const destination=n=>n?.kind==='resource'?'knowledge':n?.kind==='course'?'courses':['question','topic'].includes(n?.kind)?'bank':null;
export function openGraphNode(node,ref,patch,go){
 if(!node||!ref)return;
 if(node.kind==='resource'||node.kind==='course'){const page=destination(node);patch({resume:{page,subject:node.subject,resourceId:node.ref}});go(page)}
 else if(node.kind==='question'){const paper=makePaper(node.subject,[ref]);patch(s=>({resume:{page:'bank',subject:node.subject},practiceDrafts:{...s.practiceDrafts,[node.subject]:{paper,index:0,answers:{},flags:[],revealed:false}}}));go('bank')}
 else if(node.kind==='topic'){patch({resume:{page:'bank',subject:node.subject,topic:node.topic}});go('bank')}
}
