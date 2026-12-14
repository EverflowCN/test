import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
class StartupBoundary extends React.Component{
 constructor(props){super(props);this.state={error:null}}
 static getDerivedStateFromError(error){return {error}}
 componentDidCatch(error){console.error('Evera render error',error)}
 render(){if(this.state.error)return <main style={{maxWidth:520,margin:'60px auto',padding:24,fontFamily:'system-ui'}}><h1>Evera 加载遇到问题</h1><p>应用启动时发生错误。重新加载不会删除你的学习记录。</p><p style={{overflowWrap:'anywhere',fontSize:12}}>{String(this.state.error.message||this.state.error)}</p><button onClick={()=>location.reload()}>重新加载</button></main>;return this.props.children}
}
const root=document.getElementById('root');createRoot(root).render(<StartupBoundary><App/></StartupBoundary>);
