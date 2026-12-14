import React from 'react';
import {Heading,Icon,Button} from '../ui/primitives.jsx';
import {courses,questions,resources} from '../content/demo.js';
import {subjects,modules,visible,subjectIcons} from '../config/registry.js';
export function Home({state,go,patch}){
 const last=state.lastLearning,sub=subjects.find(s=>s.id===last?.subject);
 const canResume=last&&sub&&modules.some(m=>m.id===last.page&&visible(m,state));
 const choose=id=>{patch({subject:id,resume:null});go('subject')};
 return <div className="landing">
 <div className="landing-intro"><small className="eyebrow">EVERFLOW / LEARNING SPACE</small><h1>今天，学些什么？</h1><p>选择一门科目，或从上次学习的位置继续。</p></div>
 {canResume?<section className="resume-panel"><div className="resume-icon"><Icon name={last.page==='bank'?'ClipboardList':last.page==='knowledge'?'BookOpen':'PlayCircle'} size={25}/></div><div className="grow"><small>CONTINUE LEARNING · {sub.name}</small><h2>{last.title}</h2><p>{last.detail||'恢复上次学习位置'}</p></div><Button primary icon="ArrowRight" onClick={()=>{patch({subject:last.subject,resume:last});go(last.page)}}>继续学习</Button></section>:<section className="resume-panel empty-resume"><Icon name="PlayCircle" size={25}/><div><b>从第一次学习开始</b><p>完成一次练习、阅读或课程记录后，此处将显示真实的本地学习进度。</p></div></section>}
 <div className="sectionline landing-label"><h3>选择科目</h3><small>考研学习 · {subjects.length} 门</small></div>
 <div className="subject-portal">{subjects.map((s,i)=><button className="subject-tile" key={s.id} onClick={()=>choose(s.id)}><div className="subject-tile-top"><span className="subject-glyph"><Icon name={subjectIcons[s.id]||'BookOpen'} size={26}/></span><Icon name="ArrowRight" size={17}/></div><small>科目 {String(i+1).padStart(2,'0')}</small><h2>{s.name}</h2><p>{s.topics.join(' · ')}</p><div className="tile-foot"><span>{s.score} 分 · {s.minutes} 分钟</span><span>进入学习</span></div></button>)}</div>
 <div className="landing-footer"><small>模拟数据 · 进度保存在本浏览器</small><button className="text-link" onClick={()=>go('settings')}>外观与模块设置</button></div>
 </div>
}
export function SubjectHome({state,go,patch}){
 const s=subjects.find(x=>x.id===state.subject)||subjects[0],last=state.lastLearning;
 const entries=[['workspace','多窗口工作区','标签页、拖拽分屏、布局恢复','PanelsTopLeft'],['courses','课程学习','按课时推进，记录学习进度','PlayCircle'],['bank','真题与模考','年份、专项练习与独立考场','ClipboardList'],['knowledge','教材与知识库','阅读资料，定位关联知识点','BookOpen'],['graph','知识图谱','浏览科目、考点、教材与试题关系','Network'],['canvas','知识画布','拖拽、连线与个人知识整理','Network'],['export','导出工作室','题册、答案、笔记与成绩单分页预览','Printer'],['wrong','错题复习','回顾作答证据与薄弱点','RotateCcw']].filter(([id])=>modules.some(m=>m.id===id&&visible(m,state)));
 return <><div className="sectionline"><Button icon="ArrowLeft" onClick={()=>go('home')}>全部科目</Button><small>当前学习空间</small></div><Heading eyebrow="SUBJECT WORKSPACE" title={s.name} desc={s.topics.join(' · ')}/>{last?.subject===s.id&&entries.some(e=>e[0]===last.page)&&<section className="resume-panel"><div className="grow"><small>上次学习</small><h2>{last.title}</h2><p>{last.detail}</p></div><Button primary onClick={()=>{patch({resume:last});go(last.page)}}>继续学习</Button></section>}<div className="subject-portal">{entries.map(([id,title,desc,icon])=><button key={id} className="subject-tile" onClick={()=>{patch({resume:null});go(id)}}><div className="subject-tile-top"><Icon name={icon} size={24}/><Icon name="ArrowRight"/></div><h2>{title}</h2><p>{desc}</p></button>)}</div><h3>知识点目录</h3>{s.topics.map(t=><div className="listrow" key={t}><Icon name="BookOpen"/><b className="grow">{t}</b><small>{questions.filter(q=>q.subject===s.id&&q.topic===t).length} 道演示题</small></div>)}</>
}
export function Courses({state,patch,setContext}){
 const pool=courses.filter(c=>c.subject===state.subject),[selected,S]=React.useState(()=>state.resume?.page==='courses'?state.resume.resourceId:null);
 const open=c=>{S(c.id);setContext(c);patch({resume:null,lastLearning:{page:'courses',subject:c.subject,resourceId:c.id,title:c.title,detail:'课时 '+c.lesson+' / '+c.total,at:Date.now()}})};
 React.useEffect(()=>{const c=pool.find(x=>x.id===selected);if(c)setContext(c)},[selected]);
 return <><Heading eyebrow="COURSES" title="课程中心" desc="当前科目课程 · 模拟数据"/>{pool.map(c=><div className={'listrow '+(selected===c.id?'selected-course':'')} key={c.id}><Icon name="PlayCircle" size={26}/><div className="grow"><b>{c.title}</b><small>课时 {c.lesson} / {c.total} · 演示课程</small></div><Button onClick={()=>open(c)}>{selected===c.id?'当前课时':'打开课时'}</Button><Button onClick={()=>{open(c);patch(s=>({completed:[...new Set([...s.completed,c.id])]}))}}>{state.completed.includes(c.id)?'已记录':'记录完成'}</Button></div>)}{!pool.length&&<p className="notice">该科目尚未接入课程资源。</p>}</>
}
