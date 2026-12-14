import React from 'react';
import {Heading,Icon,Button} from '../ui/primitives.jsx';
import {questions} from '../content/demo.js';
export function Wrong({state,patch,setContext}){return <><Heading eyebrow="REVIEW QUEUE" title="错题复习" desc="由作答证据生成，打卡不直接等于掌握。"/>{questions.filter(q=>q.subject===state.subject&&state.wrong.includes(q.id)).map(q=><div className="listrow" key={q.id}><Icon name="RotateCcw"/><div className="grow"><b>{q.stem}</b><small>{q.topic}</small></div><Button onClick={()=>setContext(q)}>AI 讲解</Button><Button onClick={()=>patch(s=>({wrong:s.wrong.filter(x=>x!==q.id)}))}>移出队列</Button></div>)}{!questions.some(q=>q.subject===state.subject&&state.wrong.includes(q.id))&&<p className="notice">暂无错题。做一次练习并查看解析后自动记录。</p>}</>}
export {NoteStudio as Notes} from './NoteStudio.jsx';
