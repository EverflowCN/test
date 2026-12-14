import React from 'react';
import {createPortal} from 'react-dom';
import {Button} from '../ui/primitives.jsx';
import {ExportStudio} from './ExportStudio.jsx';
export function ExportButton({getSource,label='导出',disabled=false}){
 const [source,S]=React.useState(null);
 React.useEffect(()=>{if(!source)return;const f=e=>{if(e.key==='Escape')S(null)};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[source]);
 return <><Button icon="Printer" disabled={disabled} onClick={()=>{try{S(getSource())}catch(e){alert(e.message)}}}>{label}</Button>{source&&createPortal(<div className="export-modal" role="dialog" aria-modal="true" aria-label="导出工作室" onClick={e=>{if(e.target===e.currentTarget)S(null)}}><ExportStudio source={source} embedded onClose={()=>S(null)}/></div>,document.querySelector('.app')||document.body)}</>
}
