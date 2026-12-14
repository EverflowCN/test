import React from 'react';
import {House,PlayCircle,ClipboardList,BookOpen,RotateCcw,MessageSquare,NotebookPen,Settings,ShieldCheck,PanelLeftClose,PanelLeft,PanelRight,ArrowRight,ArrowLeft,ArrowUp,Link2,FileQuestion,Flag,Timer,FileCheck,Printer,X,Circle} from 'lucide-react';
const icons={House,PlayCircle,ClipboardList,BookOpen,RotateCcw,MessageSquare,NotebookPen,Settings,ShieldCheck,PanelLeftClose,PanelLeft,PanelRight,ArrowRight,ArrowLeft,ArrowUp,Link2,FileQuestion,Flag,Timer,FileCheck,Printer,X,Circle};
export function Icon({name,size=18}){const C=icons[name]||icons.Circle;return <C size={size} strokeWidth={1.7} aria-hidden="true"/>}
export function Button({children,icon,onClick,primary=false,...props}){return <button className={'btn '+(primary?'primary':'')} onClick={onClick} {...props}>{icon&&<Icon name={icon}/>} {children}</button>}
export function Heading({eyebrow,title,desc,children}){return <header className="heading"><div><small className="eyebrow">{eyebrow}</small><h1>{title}</h1><p>{desc}</p></div>{children}</header>}
