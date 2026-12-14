import React from 'react';
import {useEditor,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import {Heading,Button,Icon} from '../ui/primitives.jsx';
import './note-studio.css';
const plainDoc=text=>({type:'doc',content:String(text||'').split('\n').map(line=>({type:'paragraph',...(line?{content:[{type:'text',text:line}]}:{})}))});
const noteTitle=n=>n.title||String(n.text||'').trim().split('\n')[0].slice(0,42)||'未命名笔记';
const tools=[
 {name:'一级标题',label:'H1',active:e=>e.isActive('heading',{level:1}),run:e=>e.chain().focus().toggleHeading({level:1}).run()},
 {name:'二级标题',label:'H2',active:e=>e.isActive('heading',{level:2}),run:e=>e.chain().focus().toggleHeading({level:2}).run()},
 {name:'粗体',icon:'Bold',active:e=>e.isActive('bold'),run:e=>e.chain().focus().toggleBold().run()},
 {name:'斜体',icon:'Italic',active:e=>e.isActive('italic'),run:e=>e.chain().focus().toggleItalic().run()},
 {name:'行内代码',icon:'Code',active:e=>e.isActive('code'),run:e=>e.chain().focus().toggleCode().run()},
 {name:'无序列表',icon:'List',active:e=>e.isActive('bulletList'),run:e=>e.chain().focus().toggleBulletList().run()},
 {name:'有序列表',icon:'ListOrdered',active:e=>e.isActive('orderedList'),run:e=>e.chain().focus().toggleOrderedList().run()},
 {name:'任务清单',icon:'ListChecks',active:e=>e.isActive('taskList'),run:e=>e.chain().focus().toggleTaskList().run()},
 {name:'引用块',icon:'Quote',active:e=>e.isActive('blockquote'),run:e=>e.chain().focus().toggleBlockquote().run()},
 {name:'代码块',icon:'CodeXml',active:e=>e.isActive('codeBlock'),run:e=>e.chain().focus().toggleCodeBlock().run()},
 {name:'分隔线',icon:'Minus',run:e=>e.chain().focus().setHorizontalRule().run()},
 {name:'撤销',icon:'Undo2',run:e=>e.chain().focus().undo().run()},
 {name:'重做',icon:'Redo2',run:e=>e.chain().focus().redo().run()}
];
function Editor({note,onSave,onDirty,subject}){
 const [title,T]=React.useState(note?.title||''),[dirty,D]=React.useState(false);
 const editor=useEditor({extensions:[StarterKit,TaskList,TaskItem.configure({nested:true})],content:note?.doc?.type==='doc'?note.doc:plainDoc(note?.text),editorProps:{attributes:{'aria-label':'学习笔记正文',role:'textbox','aria-multiline':'true'}},onUpdate:()=>{D(true);onDirty(true)}});
 const save=()=>{if(!editor||(!title.trim()&&editor.isEmpty))return;onSave({id:note?.id||('note-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),subject:note?.subject||subject,title:title.trim()||editor.getText().split('\n')[0].slice(0,60)||'未命名笔记',doc:editor.getJSON(),text:editor.getText(),updated:Date.now(),pinned:!!note?.pinned});D(false);onDirty(false)};
 const words=editor?.getText().length||0;
 return <div className="note-editor"><div className="note-titlebar"><input aria-label="笔记标题" placeholder="未命名笔记" value={title} onChange={e=>{T(e.target.value);D(true);onDirty(true)}}/><Button primary onClick={save} disabled={!editor}>保存笔记</Button></div><div className="note-toolbar" aria-label="富文本编辑工具">{tools.map(t=><button key={t.name} type="button" title={t.name} aria-label={t.name} aria-pressed={t.active?!!editor&&t.active(editor):undefined} disabled={!editor} onMouseDown={e=>e.preventDefault()} onClick={()=>editor&&t.run(editor)}>{t.icon?<Icon name={t.icon} size={16}/>:t.label}</button>)}</div><EditorContent editor={editor} className="note-content"/><div className="note-meta"><span>{words} 字符 · Tiptap / ProseMirror</span><span>{dirty?'有未保存修改':'本地保存'}</span></div></div>
}
export function NoteStudio({state,patch}){
 const [id,I]=React.useState(null),[search,S]=React.useState(''),[dirty,D]=React.useState(false),[fresh,F]=React.useState(0);
 const items=state.notes.filter(n=>n&&(!n.subject||n.subject===state.subject)&&[noteTitle(n),n.text||''].join(' ').toLowerCase().includes(search.toLowerCase())).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(Number(b.updated)||0)-(Number(a.updated)||0));
 const selected=state.notes.find(n=>n.id===id);
 const change=next=>{if(dirty&&!confirm('当前笔记尚未保存，是否放弃修改？'))return;D(false);I(next);F(x=>x+1)};
 const save=n=>{patch(s=>({notes:[n,...s.notes.filter(x=>x.id!==n.id)]}));I(n.id);D(false)};
 return <div className="note-studio"><Heading eyebrow="EVERFLOW / NOTE STUDIO" title="学习笔记" desc="富文本、任务清单、代码块与本地笔记管理。"/>
 <div className="note-workbench"><aside className="note-index"><div className="note-index-head"><b>我的笔记</b><Button icon="Plus" aria-label="新建笔记" onClick={()=>change(null)}/></div><input aria-label="搜索笔记" placeholder="搜索标题与正文" value={search} onChange={e=>S(e.target.value)}/><div className="note-list">{items.map(n=><div key={n.id} className={'note-row '+(id===n.id?'active':'')}><button className="note-row-title" type="button" onClick={()=>change(n.id)}><b>{noteTitle(n)}</b><small>{n.subject?'当前科目':'旧版未分类'} · {String(n.text||'').slice(0,34)}</small></button><button className="note-action" type="button" title={n.pinned?'取消置顶':'置顶笔记'} aria-label={n.pinned?'取消置顶':'置顶笔记'} onClick={()=>patch(s=>({notes:s.notes.map(x=>x.id===n.id?{...x,pinned:!x.pinned}:x)}))}><Icon name="Pin" size={14}/></button><button className="note-action" type="button" aria-label={'删除笔记：'+noteTitle(n)} onClick={()=>{if(confirm('删除这篇本地笔记？')){patch(s=>({notes:s.notes.filter(x=>x.id!==n.id)}));if(id===n.id){I(null);D(false);F(x=>x+1)}}}}><Icon name="Trash2" size={14}/></button></div>)}</div>{!items.length&&<p className="notice">没有匹配笔记。</p>}</aside>
 <Editor key={fresh} note={selected} subject={state.subject} onSave={save} onDirty={D}/></div></div>
}
