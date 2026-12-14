// Opaque sandbox origin: only ephemeral preferences; no access to Evera storage.
(function(){
 function memory(){const values=new Map();return {get length(){return values.size},key:i=>Array.from(values.keys())[i]??null,getItem:k=>values.has(String(k))?values.get(String(k)):null,setItem:(k,v)=>values.set(String(k),String(v)),removeItem:k=>values.delete(String(k)),clear:()=>values.clear()}}
 for(const key of ['localStorage','sessionStorage']){try{window[key].getItem('__gll_probe')}catch{try{Object.defineProperty(window,key,{value:memory(),configurable:true})}catch{}}}
 // Static-host integration deliberately disables upstream remote ingest.
 try{Object.defineProperty(window,'EventSource',{value:undefined,configurable:true})}catch{}
})();
