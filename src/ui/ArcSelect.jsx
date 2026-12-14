import React from 'react';
import {Icon} from './primitives.jsx';
import './arc-select.css';
const clamp=(n,len)=>Math.max(0,Math.min(len-1,n));
export function ArcSelect({label,value,options,onChange,icon='SlidersHorizontal'}){
 const [open,O]=React.useState(false),[index,I]=React.useState(0);
 const trigger=React.useRef(null),dialog=React.useRef(null),lastWheel=React.useRef(0),touch=React.useRef(null),suppressClick=React.useRef(false);
 const id=React.useId(),chosen=options.find(o=>o.value===value)||options[0];
 const close=()=>{O(false);requestAnimationFrame(()=>trigger.current?.focus())};
 const confirm=()=>{if(options[index])onChange(options[index].value);close()};
 const step=n=>I(i=>clamp(i+n,options.length));
 React.useEffect(()=>{if(open)dialog.current?.focus()},[open]);
 if(!chosen)return null;
 return <div className="arc-select">
 <button type="button" ref={trigger} className="arc-trigger" aria-label={label+'：'+chosen.label} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>{I(Math.max(0,options.findIndex(o=>o.value===value)));O(true)}}><Icon name={chosen.icon||icon} size={17}/><span className="arc-trigger-label">{chosen.label}</span><Icon name="ChevronDown" size={14}/></button>
 {open&&<div className="arc-backdrop" onClick={close}><div id={id} ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className="arc-dialog" onClick={e=>e.stopPropagation()} onKeyDown={e=>{
 if(e.key==='Escape'){e.preventDefault();close()}
 else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='Home')I(0);else if(e.key==='End')I(options.length-1);else step(e.key==='ArrowDown'?1:-1)}
 else if(e.key==='Enter'&&e.target===dialog.current){e.preventDefault();confirm()}
 else if(e.key==='Tab'){const focusable=Array.from(dialog.current.querySelectorAll('button:not(:disabled)'));const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog.current)){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}
 }}>
 <header className="arc-header"><div><small>EVERFLOW / SELECT</small><h2>{label}</h2></div><button type="button" className="arc-icon-button" aria-label="关闭选择器" onClick={close}><Icon name="X" size={18}/></button></header>
 <div className="arc-wheel" onWheel={e=>{if(Math.abs(e.deltaY)<4)return;const n=Date.now();if(n-lastWheel.current>95){lastWheel.current=n;step(e.deltaY>0?1:-1)}}} onPointerDown={e=>{touch.current={y:e.clientY,id:e.pointerId};suppressClick.current=false}} onPointerCancel={()=>{touch.current=null}} onPointerUp={e=>{if(!touch.current)return;const dy=touch.current.y-e.clientY;touch.current=null;if(Math.abs(dy)>28){suppressClick.current=true;step(Math.sign(dy)*Math.max(1,Math.round(Math.abs(dy)/64)));setTimeout(()=>{suppressClick.current=false},250)}}}>
 <svg className="arc-ticks" viewBox="0 0 76 300" aria-hidden="true">{Array.from({length:19},(_,i)=>{const y=12+i*15.3,x=62-40*Math.sqrt(Math.max(0,1-Math.pow((y-150)/148,2)));return <line key={i} x1={x} y1={y} x2={x+(i%3===0?9:4)} y2={y} stroke="currentColor" strokeOpacity={i%3===0?.5:.24} strokeWidth="1.2"/>})}<path d="M2 143 L13 150 L2 157 Z" fill="currentColor"/></svg>
 <div className="arc-options" role="listbox" aria-label={label+'选项'}>
 {[-2,-1,0,1,2].map(offset=>{const option=options[index+offset];return <div key={offset} className="arc-slot" style={{'--arc-indent':Math.abs(offset)**2*8+'px','--arc-opacity':offset===0?1:Math.abs(offset)===1?.68:.38}}>{option&&<button type="button" role="option" aria-selected={offset===0} className={'arc-option '+(offset===0?'arc-current':'')} onClick={()=>{if(!suppressClick.current)I(index+offset)}}>{option.color?<span className="arc-swatch" style={{background:option.color}}/>:<Icon name={option.icon||icon} size={21}/>}<span>{option.label}</span>{offset===0&&<Icon name="Check" size={16}/>}</button>}</div>})}
 </div></div>
 <div className="arc-footer"><button type="button" className="arc-icon-button" aria-label="上一个选项" disabled={index===0} onClick={()=>step(-1)}><Icon name="ChevronUp"/></button><small>{index+1} / {options.length} · 滚动或滑动</small><button type="button" className="arc-icon-button" aria-label="下一个选项" disabled={index===options.length-1} onClick={()=>step(1)}><Icon name="ChevronDown"/></button><button type="button" className="arc-confirm" onClick={confirm}>确定</button></div></div></div>}
 </div>
}
