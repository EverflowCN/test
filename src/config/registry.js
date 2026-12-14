// All menus, capabilities, subjects and themes have one source of truth.
export const modules=[
 {id:'home',name:'选择科目',icon:'House',group:'学习'},
 {id:'courses',name:'课程中心',icon:'PlayCircle',group:'学习'},
 {id:'bank',name:'题库与考场',icon:'ClipboardList',group:'学习'},
 {id:'knowledge',name:'知识库与教材',icon:'BookOpen',group:'学习'},
 {id:'graph',name:'知识图谱',icon:'Network',group:'学习'},
 {id:'wrong',name:'错题复习',icon:'RotateCcw',group:'学习'},
 {id:'workspace',name:'多窗口工作区',icon:'PanelsTopLeft',group:'工作区'},
 {id:'chat',name:'AI 助手',icon:'MessageSquare',group:'工作区'},
 {id:'canvas',name:'知识画布',icon:'Network',group:'工作区'},
 {id:'export',name:'导出工作室',icon:'Printer',group:'工作区'},
 {id:'notes',name:'我的笔记',icon:'NotebookPen',group:'工作区'},
 {id:'settings',name:'外观与模块',icon:'Settings',group:'管理',required:true},
 {id:'admin',name:'考试管理',icon:'ShieldCheck',group:'管理',admin:true,required:true}
];
export const subjects=[
 {id:'408',name:'408 计算机',score:150,minutes:180,sections:[['单项选择题',40],['综合应用题',7]],topics:['数据结构','计算机组成','操作系统','计算机网络']},
 {id:'math2',name:'数学二',score:150,minutes:180,sections:[['选择题',10],['填空题',6],['解答题',6]],topics:['高等数学','线性代数']},
 {id:'english2',name:'英语二',score:100,minutes:180,sections:[['完形填空',20],['阅读理解',25],['翻译',1],['写作',2]],topics:['阅读理解','词汇与语法','写作']},
 {id:'politics',name:'政治',score:100,minutes:180,sections:[['单项选择题',16],['多项选择题',17],['分析题',5]],topics:['马克思主义基本原理','思想道德与法治']}
];
export const subjectIcons={'408':'Layers',math2:'Calculator',english2:'Languages',politics:'Scale'};
export const themes={
 studio:{name:'Everflow Studio',accent:'#282828',light:['#ffffff','#fafafa','#f0f0f0','#202020','#e9e9e9'],dark:['#222222','#1b1b1b','#303030','#ededed','#393939']},
 ink:{name:'Everflow Ink',accent:'#426d61',light:['#ffffff','#f4f6f4','#e8efeb','#263630','#dce4df'],dark:['#1d2420','#171d1a','#29342e','#e4ece7','#3c4a42']},
 classic:{name:'Everflow Classic',accent:'#b83842',light:['#fff','#f7f5f5','#f6e9ea','#30282a','#e6dfe0'],dark:['#242021','#1e191b','#372a2e','#f3e6e8','#514046']},
 graphite:{name:'Graphite',accent:'#535b6a',light:['#fff','#f5f5f7','#eceef1','#262a32','#e1e3e8'],dark:['#22242a','#191b21','#30343e','#e8e9ee','#434750']},
 paper:{name:'Paper',accent:'#986b50',light:['#fcfaf5','#f1eee6','#eee6da','#39362f','#ded5c8'],dark:['#26231e','#1e1b18','#373027','#eee5d5','#52483b']}
};
export const questionTypes={single:{label:'单选题',auto:true},multiple:{label:'多选题',auto:true},fill:{label:'填空题',auto:true},written:{label:'主观题',auto:false}};
export const visible=(m,s)=> (m.required||s.modules[m.id]!==false)&&(!m.admin||s.role==='admin');
