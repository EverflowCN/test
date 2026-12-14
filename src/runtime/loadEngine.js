// Shared on-demand loader for isolated Vite library builds.
const pending=new Map();
export function loadEngine({global,path,method}){
 if(typeof window[global]?.[method]==='function')return Promise.resolve(window[global]);
 if(location.protocol==='file:')return Promise.reject(new Error('请使用网站或 HTTP 运行完整构建目录，单独 HTML 不含独立引擎。'));
 if(pending.has(global))return pending.get(global);
 const p=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=new URL(path,document.baseURI).href;script.async=true;
  let timeout;
  function fail(message){clearTimeout(timeout);script.remove();pending.delete(global);reject(new Error(message))}
  script.onload=()=>{clearTimeout(timeout);typeof window[global]?.[method]==='function'?resolve(window[global]):fail('引擎未正确初始化')};
  script.onerror=()=>fail('引擎资源加载失败');
  timeout=setTimeout(()=>fail('引擎加载超时'),25000);
  document.head.appendChild(script);
 });pending.set(global,p);return p;
}
