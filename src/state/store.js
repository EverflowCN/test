import {useEffect,useState} from 'react';
const KEY='evera-next-demo-v1';
export const defaults={theme:'ink',mode:'system',radius:8,density:'normal',left:true,right:typeof matchMedia==='function'?!matchMedia('(max-width:800px)').matches:true,rightWidth:340,subject:'408',modules:{},role:'student',wrong:[],notes:[],messages:[],completed:[],importedResources:[],exam:null,report:null,lastLearning:null,resume:null,practiceDrafts:{}};
function read(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return defaults}}
export function useStore(){const [state,set]=useState(read);useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}},[state]);return [state,(patch)=>set(s=>({...s,...(typeof patch==='function'?patch(s):patch)}))]}
