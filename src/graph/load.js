let pending;
export function loadGraphEngine(){
 if(window.EverflowGraph?.createGraph)return Promise.resolve(window.EverflowGraph);
 if(location.protocol==='file:')return Promise.reject(new Error('独立 HTML 无图谱引擎文件，请使用网站或完整构建目录。'));
 if(!pending)pending=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=new URL('./graph/engine-v027.js',document.baseURI).href;script.async=true;
  script.onload=()=>window.EverflowGraph?.createGraph?resolve(window.EverflowGraph):fail('图谱引擎未正确初始化');
  function fail(message){script.remove();pending=undefined;reject(new Error(message))}
  script.onerror=()=>fail('图谱资源加载失败');
  document.head.appendChild(script);
 });
 return pending;
}
