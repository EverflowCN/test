// Original demonstration questions, not real past-paper reproductions.
const q=(id,subject,topic,type,stem,options,answer,explanation,points=2)=>({id,subject,topic,type,stem,options,answer,explanation,points,version:1,source:'原创模拟数据'});
export const questions=[
 q('co1','408','计算机组成','single','经典五段流水线采用常规转发机制时，紧邻的 load-use 数据相关通常需要暂停几个周期？',['0','1','2','3'],[1],'Load 指令在 MEM 结束后才得到数据，下一条指令的 EX 需要该数据，故需插入一个停顿。'),
 q('os1','408','操作系统','single','页面置换算法中，哪一种算法可能出现 Belady 异常？',['LRU','OPT','FIFO','理想栈算法'],[2],'FIFO 不具备栈性质，增加页框数可能反而增加缺页次数。'),
 q('ds1','408','数据结构','single','含 n 个结点的非空二叉树，采用二叉链表存储时，空指针域数目为？',['n−1','n','n+1','2n'],[2],'共有 2n 个指针域，其中 n−1 个连接孩子，因此空指针域为 n+1。'),
 q('cn1','408','计算机网络','single','TCP 通过什么机制限制发送方在网络中尚未确认的数据量？',['只依靠端口号','流量控制与拥塞控制','DNS 缓存','ARP 查询'],[1],'发送窗口受接收窗口及拥塞窗口约束。'),
 q('os2','408','操作系统','written','简述 Clock 页面置换算法利用访问位选择淘汰页的过程。',[],null,'评分点：循环扫描；访问位为 1 时清零并继续；为 0 时选择该页；说明近似近期使用情况。',8),
 q('m1','math2','高等数学','single','函数 f(x)=x² 在 x=2 处的导数为？',['2','4','6','8'],[1],'f′(x)=2x，代入 x=2 得 4。',5),
 q('m2','math2','线性代数','fill','二阶单位矩阵的秩为多少？',[],'2','单位矩阵的两行线性无关。',5),
 q('m3','math2','高等数学','written','求 ∫₀¹ 2x dx，并写出计算过程。',[],null,'原函数 x²；代入上下限，结果 1。',10),
 q('e1','english2','阅读理解','single','Read: Regular practice helps learners identify gaps. What is the main idea?',['Practice exposes gaps.','Practice is unnecessary.','Learning requires no feedback.','Gaps cannot be identified.'],[0],'原句明确说明规律练习帮助学习者识别不足。',2),
 q('e2','english2','词汇与语法','single','Choose the closest meaning of “consistent”.',['constant','rare','random','brief'],[0],'consistent 在此表示持续、稳定。',2),
 q('e3','english2','写作','written','Write a short paragraph about your study plan.',[],null,'评价任务完成度、结构、语法和词汇。',10),
 q('p1','politics','马克思主义基本原理','single','认识的基础是？',['实践','抽象想象','个人偏好','纯粹直觉'],[0],'实践是认识的基础。',1),
 q('p2','politics','马克思主义基本原理','multiple','关于实践与认识的关系，下列正确的是？',['实践是认识的来源','实践是检验真理的标准','认识与实践无关','实践推动认识发展'],[0,1,3],'A、B、D 正确。',2),
 q('p3','politics','思想道德与法治','written','结合学习生活，简述诚信的重要性。',[],null,'结合诚信的规范意义和具体实践展开。',10)
];
export const resources=[
 {id:'os-demo',subject:'408',title:'操作系统 · 自编示例讲义',edition:'2026 DEMO',chapter:'内存管理 / 页面置换',topic:'操作系统',page:1,excerpt:'页面置换发生在需要调入新页面而没有可用页框时。Clock 算法循环扫描访问位，对近期访问过的页面给予第二次机会。',rights:'自编示例',format:'text'},
 {id:'co-demo',subject:'408',title:'组成原理 · 自编示例讲义',edition:'2026 DEMO',chapter:'指令流水线 / 数据冒险',topic:'计算机组成',page:1,excerpt:'转发能够把已生成的结果提前送到后继指令。Load-use 情况下，数据生成时间晚于下一条指令正常所需时间，因此通常需要停顿。',rights:'自编示例',format:'text'},
 {id:'math-demo',subject:'math2',title:'高等数学 · 自编示例讲义',edition:'2026 DEMO',chapter:'导数与积分',topic:'高等数学',page:1,excerpt:'导数描述函数的局部变化率，定积分可以利用原函数的上下限差计算。',rights:'自编示例',format:'text'}
];
export const courses=[{id:'c1',subject:'408',title:'指令流水线',topic:'计算机组成',lesson:12,total:18},{id:'c2',subject:'408',title:'操作系统 · 内存管理',topic:'操作系统',lesson:4,total:9},{id:'c3',subject:'math2',title:'高等数学 · 积分',topic:'高等数学',lesson:3,total:12}];
