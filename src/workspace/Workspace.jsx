import React from 'react';
import {DockviewReact,themeLight,themeDark} from 'dockview-react';
import 'dockview-react/dist/styles/dockview.css';
import {Heading,Button,Icon} from '../ui/primitives.jsx';
import {modules,visible} from '../config/registry.js';
import './workspace.css';
const Context=React.createContext(null);
const panelIds=['knowledge','bank','notes','graph','canvas','courses','wrong'];
const presets=[{id:'read',label:'教材研读',icon:'BookOpen',panels:['knowledge','notes']},{id:'practice',label:'刷题对照',icon:'ClipboardList',panels:['bank','knowledge']},{id:'map',label:'知识整理',icon:'Network',panels:['graph','canvas']}];
function Panel({params,api}){
 const ctx=React.useContext(Context);const kind=params?.kind||api.id;
 if(!ctx)return null;
 const m=modules.find(m=>m.id===kind);const Component=ctx.views[kind];
 if(!m||!visible(m,ctx.state)||!Component)return <div className="workspace-empty">该模块已关闭。<button onClick={()=>api.close()}>关闭标签页</button></div>;
 return <div className="workspace-panel" data-panel-kind={kind}><Component {...ctx.props}/></div>
}
const components={learning:Panel};
export function Workspace({state,patch,go,setContext,dark,views}){
 const [api,A]=React.useState(null),[direction,D]=React.useState('within'),[compact,C]=React.useState(()=>window.innerWidth<1050),[layoutError,E]=React.useState('');
 const host=React.useRef(null),sub=React.useRef(null),timer=React.useRef(null);
 const key=state.subject+(compact?':compact':':desktop');
 const allowed=panelIds.filter(id=>modules.some(m=>m.id===id&&visible(m,state)));
 const available=React.useRef(allowed);available.current=allowed;
 const current=React.useRef({state,patch,key});current.current={state,patch,key};
 React.useEffect(()=>{const f=()=>C(window.innerWidth<1050);window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f)},[]);
 const title=id=>modules.find(m=>m.id===id)?.name||id;
 const add=(dock,id,dir='within')=>{
  if(!available.current.includes(id))return;
  const old=dock.getPanel(id);if(old){old.api.setActive();return}
  const reference=dock.activePanel;
  dock.addPanel({id,component:'learning',title:title(id),params:{kind:id},renderer:'always',minimumWidth:160,minimumHeight:140,...(reference?{position:{referencePanel:reference.id,direction:compact?'within':dir}}:{})});
 };
 const apply=(dock,items,dir='right')=>{dock.clear();const ids=items.filter(id=>available.current.includes(id));if(!ids.length&&available.current.length)ids.push(available.current[0]);ids.forEach((id,i)=>add(dock,id,i?dir:'within'))};
 const save=dock=>{clearTimeout(timer.current);const k=current.current.key;timer.current=setTimeout(()=>{try{const layout=dock.toJSON();current.current.patch(s=>({workspaceLayouts:{...s.workspaceLayouts,[k]:layout}}))}catch{}},120)};
 const restore=(dock)=>{
  const layout=current.current.state.workspaceLayouts?.[current.current.key];
  if(layout&&layout.panels&&typeof layout.panels==='object'&&Object.keys(layout.panels).every(id=>available.current.includes(id))){try{dock.fromJSON(layout);return}catch{E('旧布局不兼容，已恢复默认工作区。')}}
  apply(dock,['knowledge','notes'],compact?'within':'right');
 };
 const onReady=event=>{const dock=event.api;A(dock);restore(dock);sub.current=dock.onDidLayoutChange(()=>save(dock));save(dock)};
 React.useEffect(()=>{if(!api)return;restore(api);save(api)},[key]);
 React.useEffect(()=>()=>{clearTimeout(timer.current);sub.current?.dispose()},[]);
 const ctx={state,views,props:{state,patch,go,setContext}};
 return <div className="workspace-studio"><div className="workspace-head"><div><small className="eyebrow">EVERFLOW / FLEXIBLE WORKSPACE</small><h1>学习工作区</h1><p>像 Obsidian 一样打开多个学习视图，拖动标签完成分屏。</p></div><div className="workspace-status"><span className="workspace-dot"/> 本地布局自动保存</div></div>
 <div className="workspace-presets">{presets.map(p=><button key={p.id} type="button" aria-label={'工作区：'+p.label} onClick={()=>api&&apply(api,p.panels,compact?'within':'right')}><Icon name={p.icon}/><b>{p.label}</b></button>)}</div>
 <div className="workspace-tools"><div className="workspace-open"><small>打开视图</small>{allowed.map(id=><Button key={id} disabled={!api} icon={modules.find(m=>m.id===id)?.icon} onClick={()=>add(api,id,direction)} aria-label={'打开工作区：'+title(id)}>{title(id)}</Button>)}</div><div className="workspace-layout-controls"><small>新视图位置</small>{[['within','标签页','Layers'],['right','右侧分屏','PanelRight'],['below','下方分屏','PanelBottom']].map(([id,t,icon])=><Button key={id} primary={direction===id} disabled={compact&&id!=='within'} onClick={()=>D(id)} icon={icon}>{t}</Button>)}<Button onClick={()=>api&&apply(api,['knowledge','notes'])} icon="RotateCcw">重置布局</Button></div></div>
 {layoutError&&<p className="notice">{layoutError}</p>}
 {compact&&<p className="workspace-hint">窄屏默认使用标签页；桌面端支持自由分屏。</p>}
 <Context.Provider value={ctx}><div className="workspace-host" ref={host} data-workspace-ready={api?'true':'false'}><DockviewReact components={components} onReady={onReady} theme={dark?themeDark:themeLight} defaultRenderer="always" className="everflow-dockview"/></div></Context.Provider>
 <div className="workspace-footer"><span>Dockview 开源布局引擎</span><span>拖动标签 · 拖动分隔线 · 关闭与恢复视图</span></div></div>
}
