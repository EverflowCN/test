import {useEffect,useState} from 'react';
const KEY='evera-next-demo-v1';
export const defaults={theme:'ink',mode:'system',radius:8,density:'normal',left:true,right:true,rightWidth:340,subject:'408',modules:{},role:'student',wrong:[],notes:[],messages:[],completed:[],exam:null,report:null};
function read(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return defaults}}
export function useStore(){const [state,set]=useState(read);useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}},[state]);return [state,(patch)=>set(s=>({...s,...(typeof patch==='function'?patch(s):patch)}))]}
