import React from 'react';
import {countdown,DEFAULT_EXAM_DATE} from '../config/countdown.js';
import './countdown.css';
const center=200;
const point=(radius,angle)=>[center+radius*Math.sin(angle*Math.PI/180),center-radius*Math.cos(angle*Math.PI/180)];
function fan(radius,start,end){
 if(end<=start)return '';
 const stop=Math.min(start+359.999,end),a=point(radius,start),b=point(radius,stop);
 return 'M '+center+' '+center+' L '+a.join(' ')+' A '+radius+' '+radius+' 0 '+(stop-start>180?1:0)+' 1 '+b.join(' ')+' Z';
}
const pad=n=>String(n).padStart(2,'0');
export function CountdownFace({remaining}){
 const layers=[{n:remaining.hours/24,r:149,label:'小时'},{n:remaining.minutes/60,r:126,label:'分钟'},{n:remaining.seconds/60,r:101,label:'秒'}];
 return <svg className="countdown-face" viewBox="0 0 400 400" role="img" aria-label="环形刻度展示剩余小时、分钟和秒数">
 <circle cx="200" cy="200" r="168" fill="none" stroke="currentColor" strokeOpacity=".06"/>
 {[60,101,126,149].map(r=><circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeOpacity=".045"/>)}
 {Array.from({length:120},(_,i)=>{const a=i*3,p=point(i%5===0?162:165,a),q=point(171,a);return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="currentColor" strokeOpacity={i%30===0?.38:i%5===0?.20:.085} strokeWidth={i%30===0?1.3:1}/>})}
 {[['00',0],['06',90],['12',180],['18',270]].map(([t,a])=>{const p=point(186,a);return <text key={t} x={p[0]} y={p[1]} dominantBaseline="middle" textAnchor="middle" className="countdown-dial-label">{t}</text>})}
 {layers.map((l,i)=>{const end=l.n*360;return <g key={l.label}>
 {[1,.84,.68].map((f,j)=><path key={j} d={fan(l.r*(1-j*.115),0,end*f)} fill="currentColor" opacity={.07+j*.035}/>)}
 <path d={fan(l.r*.94,Math.max(0,end-24),end)} fill="currentColor" opacity=".07"/>
 <path d={fan(l.r*.94,Math.max(0,end-16),end)} fill="none" stroke="currentColor" strokeOpacity={.55-i*.1} strokeWidth="1"/>
 </g>})}
 <circle cx="200" cy="200" r="15" fill="var(--count-paper)"/><circle cx="200" cy="200" r="4" fill="currentColor"/>
 </svg>
}
export function CountdownIntro({date=DEFAULT_EXAM_DATE,dark,onClose}){
 const [now,setNow]=React.useState(Date.now()),[skip,setSkip]=React.useState(false);
 React.useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(t)},[]);
 const left=countdown(date,now);
 return <main className={'countdown-screen '+(dark?'countdown-dark':'')} data-testid="countdown-intro">
 <header className="countdown-header"><span className="countdown-brand">evera<span>.</span></span><span>EVERFLOW / EXAM COUNTDOWN</span><button className="countdown-skip" onClick={()=>onClose(skip)}>跳过 <span aria-hidden="true">↗</span></button></header>
 <div className="countdown-center">
 <div className="countdown-copy"><p className="countdown-kicker">THE DAYS AHEAD / 考研倒计时</p><h1>{left.ended?'目标日期已到':'距离考研初试'}</h1><p className="countdown-target">{date} · 08:30（北京时间）{date===DEFAULT_EXAM_DATE?' · 预计日期':' · 自定义目标'}</p></div>
 <div className="countdown-composition"><CountdownFace remaining={left}/><div className="countdown-values"><div className="countdown-days"><strong data-testid="countdown-days">{left.days}</strong><span>天 / DAYS</span></div><div className="countdown-subtime" aria-label="剩余时分秒">{[[left.hours,'时'],[left.minutes,'分'],[left.seconds,'秒']].map(([v,l])=><div key={l}><strong>{pad(v)}</strong><small>{l}</small></div>)}</div><p className="countdown-caption">同心扇区 · 剩余时 / 分 / 秒</p></div></div>
 <div className="countdown-actions"><button className="countdown-enter" autoFocus onClick={()=>onClose(skip)}>进入学习 <span aria-hidden="true">→</span></button><label className="countdown-opt"><input type="checkbox" checked={skip} onChange={e=>setSkip(e.target.checked)}/> 下次不再显示</label></div>
 </div><footer className="countdown-footer"><span>时间在走，学习继续。</span><span>可在「外观与模块」中重新开启</span></footer>
 </main>
}
