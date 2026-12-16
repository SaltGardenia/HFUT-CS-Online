/* 操作系统 · 第2章 进程管理 —— 依据 2025 版课件「补充资料/…/课件/2025/第02章 进程管理.pdf」整理
 * （主体与 2014 版「附件/PPT-按章/2-进程管理.pdf」一致；新版增补 openEuler 进程树与进程状态、
 *  2.3.5 qspinlock、openEuler 管道通信与 openEuler 线程实现） */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch2',
  no: '第2章',
  title: '进程管理',
  subtitle: '第 2 章 · 进程管理',
  lede: `
  本章是全课程的<strong>核心章</strong>：从程序顺序执行与并发执行引入进程概念，讲进程控制、<strong>进程同步（信号量与 PV 原语）</strong>、
        经典同步问题（生产者-消费者、读者-写者、哲学家进餐）、进程通信与线程，最后补充 OS 的运行（特权指令与系统态/用户态）。
        新版课件另穿插 openEuler 的实现细节（进程树与状态、管道通信、NPTL 线程）与 Linux qspinlock 自旋锁。
        期末试卷中信号量编程题、进程状态转换与线程辨析是高频考点。
`,
  toc: [
    { id: 'sec-ch2-concept', text: '1. 进程的基本概念', level: 2 },
    { id: 'sec-ch2-concept-h1', text: '前趋图', level: 3 },
    { id: 'sec-ch2-concept-h2', text: '程序的顺序执行', level: 3 },
    { id: 'sec-ch2-concept-h7', text: '顺序执行与并发执行的时间线对比', level: 3 },
    { id: 'sec-ch2-concept-h3', text: '程序的并发执行', level: 3 },
    { id: 'sec-ch2-concept-h8', text: '语句并发的依赖条件（Bernstein 条件）', level: 3 },
    { id: 'sec-ch2-concept-h4', text: '进程的特征与状态', level: 3 },
    { id: 'sec-ch2-concept-h9', text: '进程实体与 openEuler 进程树', level: 3 },
    { id: 'sec-ch2-concept-h11', text: 'openEuler 进程状态转换图', level: 3 },
    { id: 'sec-ch2-concept-h5', text: '进程控制块（PCB）', level: 3 },
    { id: 'sec-ch2-concept-h10', text: 'PCB 的链接式与索引式组织示意', level: 3 },
    { id: 'sec-ch2-concept-h6', text: 'PCB 的组成与组织方式', level: 3 },
    { id: 'sec-ch2-control', text: '2. 进程控制', level: 2 },
    { id: 'sec-ch2-control-h2', text: '创建与撤销：进程生命周期流程', level: 3 },
    { id: 'sec-ch2-control-h1', text: '阻塞、唤醒、挂起与激活的辨析', level: 3 },
    { id: 'sec-ch2-sync', text: '3. 进程同步', level: 2 },
    { id: 'sec-ch2-sync-h1', text: '进程同步的基本概念：临界资源与临界区', level: 3 },
    { id: 'sec-ch2-sync-h2', text: '临界区访问控制模型与同步原则', level: 3 },
    { id: 'sec-ch2-sync-h3', text: '实现进程同步的早期方法', level: 3 },
    { id: 'sec-ch2-sync-h8', text: '早期互斥算法的对比', level: 3 },
    { id: 'sec-ch2-sync-h4', text: '信号量机制', level: 3 },
    { id: 'sec-ch2-sync-h7', text: '整数型与记录型信号量对比', level: 3 },
    { id: 'sec-ch2-sync-h9', text: '记录型信号量 P/V 操作过程图解', level: 3 },
    { id: 'sec-ch2-sync-h5', text: '信号量的应用：互斥与同步', level: 3 },
    { id: 'sec-ch2-sync-h6', text: 'qspinlock：Linux 排号自旋锁', level: 3 },
    { id: 'sec-ch2-sync-h10', text: 'qspinlock 与信号量、自旋锁的辨析', level: 3 },
    { id: 'sec-ch2-classic', text: '4. 经典进程同步问题', level: 2 },
    { id: 'sec-ch2-classic-h1', text: '生产者-消费者问题', level: 3 },
    { id: 'sec-ch2-classic-h8', text: '广播式消费：一条消息送达每个消费者', level: 3 },
    { id: 'sec-ch2-classic-h2', text: '读者-写者问题', level: 3 },
    { id: 'sec-ch2-classic-h7', text: '读者与写者的并发关系', level: 3 },
    { id: 'sec-ch2-classic-h3', text: '哲学家进餐问题', level: 3 },
    { id: 'sec-ch2-classic-h6', text: '生产者—消费者与哲学家问题图解', level: 3 },
    { id: 'sec-ch2-classic-h4', text: '睡眠理发师问题（课后思考题）', level: 3 },
    { id: 'sec-ch2-classic-h5', text: '信号量集机制', level: 3 },
    { id: 'sec-ch2-ipc', text: '5. 进程通信', level: 2 },
    { id: 'sec-ch2-ipc-h3', text: '消息传递：直接通信与间接通信', level: 3 },
    { id: 'sec-ch2-ipc-h4', text: '消息格式与阻塞/非阻塞收发', level: 3 },
    { id: 'sec-ch2-ipc-h1', text: 'openEuler 的管道（Pipe）通信', level: 3 },
    { id: 'sec-ch2-ipc-h2', text: '共享存储、消息传递与管道对比', level: 3 },
    { id: 'sec-ch2-thread', text: '6. 线程', level: 2 },
    { id: 'sec-ch2-thread-h1', text: '线程的基本概念', level: 3 },
    { id: 'sec-ch2-thread-h2', text: '线程的实现方式', level: 3 },
    { id: 'sec-ch2-thread-h5', text: '用户级、内核级与组合线程模型', level: 3 },
    { id: 'sec-ch2-thread-h3', text: 'openEuler 的线程实现（NPTL）', level: 3 },
    { id: 'sec-ch2-thread-h6', text: 'NPTL 从线程 API 到内核调度', level: 3 },
    { id: 'sec-ch2-thread-h4', text: '进程与线程、用户级与内核级线程辨析', level: 3 },
    { id: 'sec-ch2-osrun', text: '7. 补充材料：OS 的运行', level: 2 },
    { id: 'sec-ch2-osrun-h1', text: '用户态与系统态的切换流程', level: 3 },
    { id: 'sec-ch2-osrun-h2', text: 'x86 的四级特权环', level: 3 },
    { id: 'sec-ch2-exercise', text: '8. 本章习题', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch2-concept',
      heading: '1. 进程的基本概念',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch2-concept-h1">前趋图</h3>
          <p><strong>前趋图</strong>是一个有向无循环图（DAG），用于描述进程之间执行的先后次序。图中：</p>
          <ul>
            <li><strong>结点</strong>：代表一条语句、一段程序或一个进程；</li>
            <li><strong>有向边</strong>：两结点之间存在的先后次序关系；</li>
            <li><strong>初始结点</strong>与<strong>终止结点</strong>分别标识图的起点与终点。</li>
          </ul>
          <p>形式化记法：P = {P1, P2, P3, P4, P5, P6, P7}，E = {(Pi,Pj) | Pi must complete before Pj may start} = {(P1,P2), (P1,P3), (P1,P4), (P2,P5), (P3,P5), (P4,P6), (P5,P7), (P6,P7)}。</p>
          <svg class="fig" viewBox="0 0 640 300" role="img" aria-label="前趋图：P1 到 P7 的执行次序约束">
            <g font-size="14" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--deck-accent)" stroke-width="1.6">
                <circle cx="320" cy="40" r="24"/>
                <circle cx="150" cy="130" r="24"/>
                <circle cx="320" cy="130" r="24"/>
                <circle cx="490" cy="130" r="24"/>
                <circle cx="220" cy="220" r="24"/>
                <circle cx="420" cy="220" r="24"/>
                <circle cx="320" cy="220" r="24"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="320" y="45">P1</text>
                <text x="150" y="135">P2</text>
                <text x="320" y="135">P3</text>
                <text x="490" y="135">P4</text>
                <text x="220" y="225">P5</text>
                <text x="320" y="225">P6</text>
                <text x="420" y="225">P7</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.4" marker-end="url(#arr)" fill="none">
                <path d="M303,55 L167,113"/>
                <path d="M320,64 L320,106"/>
                <path d="M337,55 L473,113"/>
                <path d="M170,150 L208,200"/>
                <path d="M305,150 L238,200"/>
                <path d="M420,200 L337,152"/>
                <path d="M244,220 L296,220"/>
                <path d="M344,220 L396,220"/>
              </g>
              <text x="320" y="286" style="fill:var(--ink-3)" font-size="12.5">P5、P6 完成后 P7 才能开始（汇合），P1 完成后 P2/P3/P4 可并发</text>
            </g>
          </svg>
          <p class="fig-cap">图 2-1　前趋图：结点为进程/语句，有向边表示「必须先完成」的次序约束</p>

          <h3 id="sec-ch2-concept-h2">程序的顺序执行</h3>
          <p><strong>顺序执行的基本概念</strong>：一个程序由若干程序段组成，程序段内又由若干语句构成。程序段级顺序执行：输入程序段 I → 计算程序段 C → 打印程序段 P；语句级顺序执行：S1: a := x + y → S2: b := a − 5 → S3: c := b + 1。</p>
          <p><strong>顺序执行的特征</strong>：</p>
          <ul>
            <li><strong>顺序性</strong>：处理机严格按照程序规定的顺序执行程序；</li>
            <li><strong>封闭性</strong>：程序独占全机资源，不受其他程序的影响；</li>
            <li><strong>可再现性</strong>：程序执行结果 = 初始条件 + 执行时的环境。</li>
          </ul>
          <p><strong>顺序执行存在的问题</strong>：整体资源利用率低；单位时间内算题量少。以 I、C、P 三段为例，输入、计算、打印串行进行，任一时刻只有一种设备在忙。</p>
          <h3 id="sec-ch2-concept-h7">顺序执行与并发执行的时间线对比</h3>
<p>把输入 I、计算 C、打印 P 看作一个作业的三个阶段。顺序执行时，作业 1 完成 I₁→C₁→P₁ 后，作业 2 才开始；并发执行时，不同作业的不同阶段可以交叠，例如作业 1 在 CPU 上计算时，输入设备可以为作业 2 读入数据，打印机也可以输出已经算完的结果。</p>
<svg class="fig" viewBox="0 0 760 320" role="img" aria-label="顺序执行与并发执行的输入、CPU和打印设备时间线对比">
<g style="font-family:var(--font);fill:var(--ink)" font-size="12">
<text x="18" y="30" font-weight="700">顺序执行</text>
<text x="18" y="62">输入设备</text><text x="18" y="100">CPU</text><text x="18" y="138">打印机</text>
<path d="M130 150 H710" style="stroke:var(--ink-3);stroke-width:1.2"/>
<g text-anchor="middle" font-weight="700">
<rect x="140" y="45" width="76" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="178" y="64" fill="white">I₁</text>
<rect x="216" y="83" width="76" height="28" rx="5" style="fill:var(--ok)"/><text x="254" y="102" fill="white">C₁</text>
<rect x="292" y="121" width="76" height="28" rx="5" style="fill:var(--warn)"/><text x="330" y="140" fill="white">P₁</text>
<rect x="368" y="45" width="76" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="406" y="64" fill="white">I₂</text>
<rect x="444" y="83" width="76" height="28" rx="5" style="fill:var(--ok)"/><text x="482" y="102" fill="white">C₂</text>
<rect x="520" y="121" width="76" height="28" rx="5" style="fill:var(--warn)"/><text x="558" y="140" fill="white">P₂</text>
</g>
<text x="18" y="194" font-weight="700">并发执行</text>
<text x="18" y="226">输入设备</text><text x="18" y="264">CPU</text><text x="18" y="302">打印机</text>
<g text-anchor="middle" font-weight="700">
<rect x="140" y="209" width="76" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="178" y="228" fill="white">I₁</text>
<rect x="216" y="209" width="76" height="28" rx="5" style="fill:var(--deck-accent);opacity:.72"/><text x="254" y="228" fill="white">I₂</text>
<rect x="216" y="247" width="76" height="28" rx="5" style="fill:var(--ok)"/><text x="254" y="266" fill="white">C₁</text>
<rect x="292" y="247" width="76" height="28" rx="5" style="fill:var(--ok);opacity:.72"/><text x="330" y="266" fill="white">C₂</text>
<rect x="292" y="285" width="76" height="28" rx="5" style="fill:var(--warn)"/><text x="330" y="304" fill="white">P₁</text>
<rect x="368" y="285" width="76" height="28" rx="5" style="fill:var(--warn);opacity:.72"/><text x="406" y="304" fill="white">P₂</text>
</g>
<g style="fill:var(--ink-3)" font-size="11"><text x="630" y="62">阶段依次完成</text><text x="630" y="246">不同设备阶段交叠</text></g>
</g></svg>
<p class="fig-cap">图 2-2　顺序执行逐段串行；并发执行允许不同作业利用不同设备的空闲时间</p>
<div class="callout note"><p class="callout-h">读图时注意</p><p>图中并发表示多个程序段在一段时间内交替推进、不同设备阶段可以重叠，并不表示单核 CPU 在同一瞬间执行两条指令。实际能否重叠还取决于设备、数据依赖和调度安排。</p></div>

          <h3 id="sec-ch2-concept-h3">程序的并发执行</h3>
          <p><strong>并发执行的基本概念</strong>：多道程序设计技术——把 I1、C1、P1 与 I2、C2、P2 等程序段交错投入，输入设备、处理机、打印机在同一时间段内同时工作。</p>
          <p><strong>并发执行的问题</strong>：程序间共享变量会带来不可再现性。课件例：VAR N : integer = 3，程序 A 循环执行 N := N + 1，程序 B 循环执行 print(N); N := 0。语句执行顺序不同，程序 B 打印结果不同（先执行 A 的加 1 再打印得 4；先打印再清零得 3；先清零再打印得 0）。结论：程序 B 因为受到程序 A 的影响，运行结果出现了不可再现性，即结果不定。</p>
          <p><strong>什么条件下允许程序的并发执行</strong>？考察典型程序段 S1: a := x + 2，S2: b := y + 1，S3: c := a + b，S4: d := c + 6：S1 与 S2 无共同变量、互不依赖，可以并发；S3 依赖 S1、S2 的结果，必须等它们完成；S4 依赖 S3。即<strong>只有不存在依赖关系的语句之间才能并发</strong>（Bernstein 条件的直观表述）。</p>
          <h3 id="sec-ch2-concept-h8">语句并发的依赖条件（Bernstein 条件）</h3>
<p>判断两段语句能否并发，不能只看它们写在程序的不同位置，而要检查它们读写的数据集合。设程序段 S₁ 的读集合、写集合分别为 R₁、W₁，S₂ 的读集合、写集合分别为 R₂、W₂。两段程序可以并发执行的一个经典充分条件是：</p>
<ul>
<li><strong>R₁ ∩ W₂ = ∅</strong>：S₁ 读取的数据不能被 S₂ 写入；</li>
<li><strong>W₁ ∩ R₂ = ∅</strong>：S₁ 写入的数据不能被 S₂ 读取；</li>
<li><strong>W₁ ∩ W₂ = ∅</strong>：两段程序不能同时写同一个数据。</li>
</ul>
<p>直观理解：读读不冲突；只要一方写入的数据会被另一方读取，或双方写同一数据，就存在数据相关，必须通过先后次序、同步或其他保护机制处理。</p>
<table class="tbl"><thead><tr><th>关系</th><th>能否直接并发</th><th>原因</th></tr></thead><tbody>
<tr><td>读—读</td><td>通常可以</td><td>双方只读取，不会互相改变对方看到的数据。</td></tr>
<tr><td>读—写 / 写—读</td><td>不能直接并发</td><td>读取结果可能取决于写入先后，产生数据竞争。</td></tr>
<tr><td>写—写</td><td>不能直接并发</td><td>最终值取决于写入顺序，可能覆盖彼此结果。</td></tr></tbody></table></p>
          <p><strong>并发执行的特征</strong>：</p>
          <ul>
            <li><strong>间断性</strong>：由于资源的共享，程序执行具有「执行-暂停-执行」的特点；</li>
            <li><strong>失去封闭性</strong>：程序不再独占全机资源，运行受到其他程序的影响；</li>
            <li><strong>不可再现性</strong>：程序执行结果受其他程序的影响，结果不定。</li>
          </ul>

          <h3 id="sec-ch2-concept-h4">进程的特征与状态</h3>
          <p><strong>进程概念的产生</strong>：在多道程序环境下，程序的并发执行代替了程序的顺序执行，程序的活动不再处于封闭系统中，从而出现了许多新特征。为此人们引入了新概念——进程。</p>
          <p><strong>对进程的解释</strong>（四种说法）：</p>
          <ul>
            <li>程序在处理机上的一次执行过程；</li>
            <li>可以和别的计算并行执行的计算；</li>
            <li>进程是程序在一个数据集合上运行的过程，是系统进行资源分配和调度的一个独立单位；</li>
            <li>是一个具有一定功能的程序，是关于某个数据集合的一次运行活动。</li>
          </ul>
          <p><strong>进程的定义</strong>：进程实体的运行过程，是系统进行资源分配和调度的独立单位。<strong>进程实体</strong>由程序段、数据段、进程控制块（PCB）三部分组成。</p>
          <h3 id="sec-ch2-concept-h9">进程实体与 openEuler 进程树</h3>
          <svg class="fig" viewBox="0 0 760 230" role="img" aria-label="进程实体由程序段、数据段和进程控制块组成">
          <g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
          <rect x="18" y="50" width="724" height="150" rx="14" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.8"/>
          <text x="380" y="32" font-size="16" font-weight="700">进程实体（Process Image）</text>
          <rect x="42" y="78" width="205" height="86" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="144" y="108" font-size="16" font-weight="700">程序段</text><text x="144" y="132" font-size="12" style="fill:var(--ink-2)">指令代码：进程要执行什么</text>
          <rect x="277" y="78" width="205" height="86" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="379" y="108" font-size="16" font-weight="700">数据段</text><text x="379" y="132" font-size="12" style="fill:var(--ink-2)">变量、数据：进程处理什么</text>
          <rect x="512" y="78" width="205" height="86" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="614" y="108" font-size="16" font-weight="700">PCB</text><text x="614" y="132" font-size="12" style="fill:var(--ink-2)">状态、标识、现场与调度信息</text>
          <text x="380" y="187" font-size="12" style="fill:var(--ink-2)">程序段和数据段描述运行内容；PCB 让操作系统能够识别、控制和恢复该进程</text>
          </g></svg>
          <p class="fig-cap">图 2-3　进程实体由程序段、数据段和 PCB 共同构成</p>
          <p>程序是静态的指令集合；进程是程序在特定数据集合上的一次动态执行活动。同一个可执行程序可以同时对应多个进程，它们执行相同代码，但有各自的数据、状态和 PCB。</p>
          <p><strong>进程的特征</strong>：</p>
          <ul>
            <li><strong>动态性</strong>：是程序的一次执行过程，因而是动态的；</li>
            <li><strong>并发性</strong>：引入进程就是为了和其他程序并发执行，提高资源利用率；</li>
            <li><strong>独立性</strong>：能独立运行的基本单位，也是资源分配和调度的基本单位；</li>
            <li><strong>异步性</strong>：进程以各自独立的、不可预知的速度向前推进；</li>
            <li><strong>结构特征</strong>：程序段、数据段、进程控制块（PCB）。</li>
          </ul>
          <p><strong>进程的三种基本状态</strong>：</p>
          <ol>
            <li><strong>就绪状态</strong>：进程已经获得除处理机之外的所有资源，一旦获得处理机就可以立即执行；</li>
            <li><strong>执行状态</strong>：一个进程已获得了必要的资源，正在处理机上运行；</li>
            <li><strong>阻塞状态</strong>：进程因等待 I/O、数据、资源或某个同步事件而暂时不能继续执行。</li>
          </ol>
          <p>进程并非固定处于某种状态，其状态会随着自身的运行和外界条件的变化而变化。</p>
          <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="进程三种基本状态转换图">
            <g font-size="14" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--deck-accent)" stroke-width="1.8">
                <rect x="70" y="95" width="120" height="60" rx="12"/>
                <rect x="270" y="95" width="120" height="60" rx="12"/>
                <rect x="540" y="95" width="120" height="60" rx="12"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="130" y="130">就绪状态</text>
                <text x="330" y="130">执行状态</text>
                <text x="600" y="130">阻塞状态</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.5" marker-end="url(#arr2)" fill="none">
                <path d="M190,115 L270,115"/>
                <path d="M270,140 L190,140"/>
                <path d="M390,115 L540,115"/>
                <path d="M540,145 L390,145"/>
              </g>
              <g style="fill:var(--ink-2)" font-size="12.5">
                <text x="230" y="105">调度/分派</text>
                <text x="230" y="158">时间片到</text>
                <text x="465" y="105">等待 I/O 等事件</text>
                <text x="465" y="162">I/O 完成等事件发生</text>
                <path d="M330,64 L330,95" style="stroke:var(--ink-3)" stroke-width="1.5" marker-end="url(#arr2)" fill="none" transform="translate(0,0)"/>
                <text x="348" y="80" text-anchor="start">进程创建</text>
                <path d="M330,155 L330,215" style="stroke:var(--ink-3)" stroke-width="1.5" marker-end="url(#arr2)" fill="none"/>
                <text x="348" y="212" text-anchor="start">进程完成/撤销</text>
              </g>
            </g>
          </svg>
          <p class="fig-cap">图 2-4　进程的三种基本状态及其转换</p>
          <div class="callout key">
            <p class="callout-h">辨析</p>
            <p>阻塞状态的进程得不到处理机是因为在等待事件，事件不发生即使给它处理机也无法执行；就绪状态的进程万事俱备、只欠处理机。「阻塞 → 执行」「就绪 → 阻塞」的转换都不存在。</p>
          </div>
          <p><strong>引入挂起状态的进程状态转化</strong>：为满足调试系统、暂停程序执行等需要，把进程换出到外存，状态由「活跃」变为「静止」——活跃就绪 ↔ 静止就绪、活跃阻塞 ↔ 静止阻塞；静止阻塞的进程在等待事件发生后进入静止就绪，静止就绪的进程被激活（activate）后回到活跃就绪。</p>
          <svg class="fig" viewBox="0 0 640 300" role="img" aria-label="引入挂起状态的五状态模型">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--deck-accent)" stroke-width="1.7">
                <rect x="40" y="60" width="110" height="44" rx="10"/>
                <rect x="265" y="60" width="110" height="44" rx="10"/>
                <rect x="490" y="60" width="110" height="44" rx="10"/>
                <rect x="40" y="200" width="110" height="44" rx="10"/>
                <rect x="490" y="200" width="110" height="44" rx="10"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="95" y="87">就绪(活跃)</text>
                <text x="320" y="87">执行</text>
                <text x="545" y="87">阻塞(活跃)</text>
                <text x="95" y="227">静止就绪</text>
                <text x="545" y="227">静止阻塞</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.4" marker-end="url(#arr3)" fill="none">
                <path d="M150,74 L265,74"/>
                <path d="M265,92 L150,92"/>
                <path d="M375,74 L490,74"/>
                <path d="M490,92 L375,92"/>
                <path d="M95,104 L95,200"/>
                <path d="M545,200 L545,104"/>
                <path d="M150,222 L490,222"/>
              </g>
              <g style="fill:var(--ink-2)" font-size="12">
                <text x="205" y="66">调度</text>
                <text x="205" y="108">时间片到</text>
                <text x="432" y="66">等待事件</text>
                <text x="432" y="108">事件发生</text>
                <text x="113" y="156" text-anchor="start">挂起 suspend</text>
                <text x="527" y="156" text-anchor="end">激活 activate / 事件发生</text>
                <text x="320" y="214">事件发生（静止阻塞 → 静止就绪）</text>
                <text x="320" y="34" style="fill:var(--ink-3)" font-size="12.5">外存</text>
                <path d="M25,170 L615,170" stroke-dasharray="6 5" style="stroke:var(--hairline)" stroke-width="1"/>
                <text x="320" y="189" style="fill:var(--ink-3)" font-size="12.5">虚线以上常驻内存，以下换出到外存</text>
              </g>
            </g>
          </svg>
          <p class="fig-cap">图 2-5　引入挂起状态的五状态模型（中级调度/对换在内外存之间移动进程）</p>
          <p><strong>openEuler 的进程状态与进程树</strong>——Linux 内核沿用三态模型但细分得更细：<strong>正在运行态</strong>与<strong>就绪态</strong>之间由「进程调度」与「时间片到」切换；进程因未申请到所需资源进入<strong>可中断等待态</strong>或<strong>不可中断等待态</strong>，资源被满足时被唤醒回到就绪态；另有<strong>停止态</strong>（进程跟踪停止命令）与<strong>僵死态</strong>（进程终止后父进程尚未回收）。</p>
          <h3 id="sec-ch2-concept-h11">openEuler 进程状态转换图</h3>
<svg class="fig" viewBox="0 0 760 250" role="img" aria-label="openEuler进程从创建到就绪、运行、阻塞和终止的六种状态转换">
<defs><marker id="os2-state-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="18" y="88" width="112" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="74" y="120" font-weight="700">创建</text>
<rect x="190" y="88" width="112" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="246" y="120" font-weight="700">就绪</text>
<rect x="366" y="88" width="112" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="422" y="120" font-weight="700">运行</text>
<rect x="566" y="88" width="112" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="622" y="120" font-weight="700">阻塞</text>
<rect x="366" y="184" width="112" height="48" rx="9" style="fill:var(--panel-2);stroke:var(--ink-3)"/><text x="422" y="213" font-weight="700">终止</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#os2-state-arrow)">
<path d="M130 115 H187"/><path d="M302 115 H363"/><path d="M422 88 V42 H246 V85"/><path d="M478 115 H563"/><path d="M622 142 V164 H246 V145"/><path d="M422 142 V181"/>
</g>
<g font-size="11" style="fill:var(--ink-2)">
<text x="158" y="105">1 创建成功</text>
<text x="332" y="105">2 调度</text>
<text x="330" y="32">3 抢占 / 主动让出 CPU</text>
<text x="520" y="105">4 等待 I/O、sleep、join</text>
<text x="436" y="159">5 事件完成 / 被唤醒</text>
<text x="445" y="174">6 exit / 异常退出</text>
</g>
<text x="380" y="246" font-size="10" style="fill:var(--ink-3)">图中 1～6 表示状态转换编号，不是六种不同状态</text>
</g></svg>
<p class="fig-cap">图 2-6　openEuler 进程的创建、调度、阻塞、唤醒与终止过程</p>
<div class="callout note"><p class="callout-h">Linux 内核状态的细分</p><p><code>TASK_RUNNING</code> 覆盖可运行和正在运行的任务；等待状态又区分可中断等待与不可中断等待；此外还有停止态、僵死态等。课件中的创建—就绪—运行—阻塞—终止图是便于理解的抽象状态模型，Linux 内核内部状态名称更细。</p></div>
          <p>openEuler 启动后，用 <code>init_task</code> 创建 <strong>0 号进程</strong>完成内核初始化，再调用 <code>Kernel_thread()</code> 创建 1 号与 2 号进程——此时三个进程都运行在内核态：</p>
          <ul>
            <li><strong>0 号进程</strong>演变为 <strong>idle 进程</strong>（空闲时调度）；</li>
            <li><strong>1 号进程</strong>执行 <code>/sbin/init</code> 成为 <strong>init 进程</strong>（用户态），是之后所有用户进程的祖先，并负责孤儿进程的管理和回收；</li>
            <li><strong>2 号进程</strong>（<code>kthreadd</code> 内核线程）留在内核空间，管理其后创建的所有内核线程。</li>
          </ul>
          <p>各进程按创建的先后顺序组成一棵<strong>进程树</strong>：0 号处在上层，1 号、2 号向下分叉出各自的子进程，init 的分支即全部用户进程。</p>
          <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="openEuler进程树中0号idle、1号init和2号kthreadd的关系">
          <g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
          <rect x="286" y="10" width="188" height="42" rx="9" style="fill:var(--deck-accent);stroke:var(--deck-accent)"/><text x="380" y="36" fill="white" font-weight="700">0 号进程：idle</text>
          <path d="M380 52 V75 H190 V96 M380 75 H570 V96" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
          <rect x="82" y="96" width="216" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="190" y="116" font-weight="700">1 号进程：init</text><text x="190" y="133" font-size="11" style="fill:var(--ink-2)">/sbin/init · 用户进程祖先</text>
          <rect x="462" y="96" width="216" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="570" y="116" font-weight="700">2 号进程：kthreadd</text><text x="570" y="133" font-size="11" style="fill:var(--ink-2)">管理内核线程</text>
          <path d="M190 144 V168 H100 V188 M190 168 H280 V188 M570 144 V188" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
          <rect x="36" y="188" width="128" height="42" rx="7" style="fill:var(--panel);stroke:var(--ok)"/><text x="100" y="214" font-size="12">用户进程 PID 3</text>
          <rect x="216" y="188" width="128" height="42" rx="7" style="fill:var(--panel);stroke:var(--ok)"/><text x="280" y="214" font-size="12">用户进程 PID 4</text>
          <rect x="506" y="188" width="128" height="42" rx="7" style="fill:var(--panel);stroke:var(--warn)"/><text x="570" y="214" font-size="12">内核线程</text>
          <text x="380" y="250" font-size="11" style="fill:var(--ink-3)">简化示意：实际系统还会继续派生更多用户进程和内核线程</text>
          </g></svg>
          <p class="fig-cap">图 2-7　openEuler 启动后形成的初始进程树关系</p>

          <h3 id="sec-ch2-concept-h5">进程控制块（PCB）</h3>
          <p><strong>基本概念</strong>：Process Control Block，PCB——OS 管理进程的数据结构；<strong>进程控制块是进程存在的唯一标志</strong>；位置在操作系统内核。</p>
          <p><strong>PCB 的内容</strong>：</p>
          <ul>
            <li><strong>进程标志符</strong>；</li>
            <li><strong>处理机状态</strong>；</li>
            <li><strong>进程调度信息</strong>；</li>
            <li><strong>进程控制信息</strong>。</li>
          </ul>
          <p><strong>PCB 的组织形式</strong>：</p>
          <ul>
            <li><strong>链接方式</strong>：把具有同一状态的 PCB 链接成队列（就绪队列、阻塞队列等）；</li>
            <li><strong>索引方式</strong>：系统根据所有 PCB 建立索引表，就绪队列、阻塞队列分别由索引表项指向对应 PCB（PCB1…PCBn 存放于 PCB 表）。</li>
          </ul>
          <h3 id="sec-ch2-concept-h10">PCB 的链接式与索引式组织示意</h3>
          <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="PCB链接方式和索引方式的组织结构对比">
          <g style="font-family:var(--font);fill:var(--ink)">
          <text x="190" y="22" text-anchor="middle" font-size="15" font-weight="700">链接方式</text>
          <text x="570" y="22" text-anchor="middle" font-size="15" font-weight="700">索引方式</text>
          <rect x="22" y="42" width="336" height="190" rx="10" style="fill:var(--panel);stroke:var(--line)"/>
          <rect x="402" y="42" width="336" height="190" rx="10" style="fill:var(--panel);stroke:var(--line)"/>
          <g font-size="11" text-anchor="middle">
          <text x="74" y="72">就绪队列</text><rect x="42" y="82" width="58" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="71" y="101">PCB1</text><path d="M100 97 H120" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="120" y="82" width="58" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="149" y="101">PCB3</text><path d="M178 97 H198" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="198" y="82" width="58" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="227" y="101">PCB5</text>
          <text x="74" y="146">阻塞队列</text><rect x="42" y="156" width="58" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="71" y="175">PCB2</text><path d="M100 171 H120" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="120" y="156" width="58" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="149" y="175">PCB4</text>
          <text x="570" y="72">索引队列</text><rect x="422" y="82" width="82" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="463" y="101">[1, 3, 5]</text><path d="M504 97 H525" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="525" y="82" width="190" height="102" rx="6" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="620" y="101" font-weight="700">PCB 表</text><text x="620" y="121">PCB1 · PCB2 · PCB3</text><text x="620" y="139">PCB4 · PCB5 · …</text><text x="620" y="164" style="fill:var(--ink-2)">索引指向表项</text>
          <text x="190" y="215" font-size="10" style="fill:var(--ink-2)">PCB 本身通过指针串成不同状态队列</text><text x="570" y="215" font-size="10" style="fill:var(--ink-2)">队列保存 PCB 的索引/下标，再定位 PCB 表</text>
          </g></g></svg>
          <p class="fig-cap">图 2-8　链接方式直接链接 PCB；索引方式通过索引表定位 PCB 表项</p>
          <h3 id="sec-ch2-concept-h6">PCB 的组成与组织方式</h3>
<p>PCB 不是进程正在执行的程序代码，而是 OS 为管理该进程保存的一组控制信息。进程创建时建立 PCB，进程撤销时回收 PCB；进程切换时，CPU 寄存器等现场信息也会保存到对应 PCB 中。因此，OS 通过 PCB 识别进程、记录状态并恢复执行现场。</p>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="进程控制块PCB的四类主要信息">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="260" y="10" width="240" height="48" rx="10" style="fill:var(--deck-accent);stroke:var(--deck-accent)"/><text x="380" y="40" fill="white" font-size="16" font-weight="700">PCB：进程控制块</text>
<path d="M380 58 V82 M94 82 H666 M94 82 V104 M285 82 V104 M475 82 V104 M666 82 V104" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<g font-size="13">
<rect x="18" y="105" width="152" height="82" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="94" y="132" font-weight="700">进程标识信息</text><text x="94" y="154" font-size="11" style="fill:var(--ink-2)">PID、父进程 ID</text><text x="94" y="171" font-size="11" style="fill:var(--ink-2)">用户 / 组标识</text>
<rect x="209" y="105" width="152" height="82" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="285" y="132" font-weight="700">处理机状态</text><text x="285" y="154" font-size="11" style="fill:var(--ink-2)">寄存器、程序计数器</text><text x="285" y="171" font-size="11" style="fill:var(--ink-2)">栈指针、状态字</text>
<rect x="399" y="105" width="152" height="82" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="475" y="132" font-weight="700">调度信息</text><text x="475" y="154" font-size="11" style="fill:var(--ink-2)">状态、优先级</text><text x="475" y="171" font-size="11" style="fill:var(--ink-2)">队列指针、时间片</text>
<rect x="590" y="105" width="152" height="82" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="666" y="132" font-weight="700">控制信息</text><text x="666" y="154" font-size="11" style="fill:var(--ink-2)">内存 / 文件 / I/O</text><text x="666" y="171" font-size="11" style="fill:var(--ink-2)">资源与通信信息</text>
</g>
<text x="380" y="216" font-size="11" style="fill:var(--ink-3)">PCB 把「是谁、处于什么状态、如何恢复、占有哪些资源」记录在一起</text>
</g></svg>
<p class="fig-cap">图 2-9　PCB 的四类主要信息及其管理作用</p>
<div class="callout key"><p class="callout-h">易错点</p><p>程序是静态指令集合，进程是程序的一次执行过程；PCB 是 OS 管理进程的控制记录。<strong>没有 PCB，OS 就无法可靠地识别和管理这个进程。</strong></p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-control',
      heading: '2. 进程控制',
      blocks: [
        {
          type: 'html',
          html: `
          <h4>进程的创建和撤销</h4>
          <p><strong>进程的创建</strong>——引起进程创建的事件：用户登录；作业调度；提供服务（例如提供打印服务）；应用请求（例如程序自行创建）。进程创建原语 <code>create()</code>。</p>
          <p><strong>进程图（树）</strong>：体现进程的创建关系，父进程创建子进程。</p>
          <p><strong>进程的撤消</strong>——引起进程撤消的事件：正常结束；异常结束；外界干预。进程撤消原语 <code>exit()</code>。撤消进程的流程：</p>
          <ol>
            <li>根据被终止进程的标识符，从 PCB 集合中检索出该进程的 PCB，从中读出该进程的状态；</li>
            <li>若被终止进程正处于执行状态，应立即终止该进程的执行，并置调度标志为真，用于指示该进程被终止后应重新进行调度；</li>
            <li>若该进程还有子孙进程，还应将其所有子孙进程予以终止，以防他们成为不可控的进程；</li>
            <li>将被终止进程所拥有的全部资源，或者归还给其父进程，或者归还给系统；</li>
            <li>将被终止进程（它的 PCB）从所在队列（或链表）中移出，等待其他程序来搜集信息。</li>
          </ol>
          <h4>进程的阻塞与唤醒</h4>
          <p><strong>进程的阻塞</strong>——引起进程阻塞的事件：请求系统服务；请求操作；等待数据、资源；等待工作任务。进程阻塞原语 <code>block()</code>；<strong>进程自己阻塞自己</strong>（用户程序 call block() 进入 OS 内核，把本进程从执行状态改为阻塞状态）。</p>
          <p><strong>进程的唤醒</strong>——引起进程唤醒的事件：允许系统服务；允许操作；数据、资源到达；工作任务到达。进程唤醒原语 <code>wakeup()</code>；由<strong>别的进程唤醒</strong>（合作进程在完成相应工作后调用 wakeup() 把等待者放入就绪队列）。</p>
          <h4>进程的挂起与激活</h4>
          <p><strong>进程的挂起</strong>——引起进程挂起的事件：调试系统；暂停程序执行。进程挂起原语 <code>suspend()</code>。<strong>进程的激活</strong>——引起进程激活的事件：调试系统结束；程序继续执行。进程激活原语 <code>activate()</code>。</p>
          <h3 id="sec-ch2-control-h2">创建与撤销：进程生命周期流程</h3>
<svg class="fig" viewBox="0 0 760 330" role="img" aria-label="进程创建和撤销的主要步骤流程图">
<defs><marker id="os2-control-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="190" y="22" font-size="15" font-weight="700">创建进程 create()</text><text x="570" y="22" font-size="15" font-weight="700">撤销进程 exit()</text>
<rect x="38" y="40" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="190" y="66">用户登录 / 作业调度 / 服务请求 / 应用请求</text>
<rect x="38" y="105" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="190" y="131">分配 PID，建立并初始化 PCB</text>
<rect x="38" y="170" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="190" y="196">分配必要资源，建立运行现场</text>
<rect x="38" y="235" width="304" height="42" rx="8" style="fill:var(--ok);stroke:var(--ok)"/><text x="190" y="261" fill="white" font-weight="700">插入就绪队列，等待调度</text>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none"><path d="M190 82 V102"/><path d="M190 147 V167"/><path d="M190 212 V232"/></g>
<rect x="418" y="40" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="570" y="66">正常结束 / 异常结束 / 外界干预</text>
<rect x="418" y="105" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="570" y="131">定位 PCB，读取进程状态</text>
<rect x="418" y="170" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="570" y="196">必要时停止执行并重新调度</text>
<rect x="418" y="235" width="304" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="570" y="261">终止子孙进程，回收资源</text>
<rect x="418" y="290" width="304" height="32" rx="8" style="fill:var(--warn);stroke:var(--warn)"/><text x="570" y="311" fill="white" font-weight="700">移出队列并回收 PCB</text>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none"><path d="M570 82 V102"/><path d="M570 147 V167"/><path d="M570 212 V232"/><path d="M570 277 V287"/></g>
<text x="380" y="318" font-size="10" style="fill:var(--ink-3)">创建的结果是进入就绪队列；撤销的结果是资源释放、PCB 回收</text>
</g></svg>
<p class="fig-cap">图 2-10　创建与撤销分别建立和销毁进程管理实体</p>
          <h3 id="sec-ch2-control-h1">阻塞、唤醒、挂起与激活的辨析</h3>
<svg class="fig" viewBox="0 0 760 190" role="img" aria-label="进程运行、阻塞、就绪之间的阻塞唤醒与调度转换">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="28" y="62" width="150" height="58" rx="10" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.6"/><text x="103" y="96" font-weight="700">执行状态</text>
<rect x="305" y="62" width="150" height="58" rx="10" style="fill:var(--panel-2);stroke:var(--warn);stroke-width:1.6"/><text x="380" y="96" font-weight="700">阻塞状态</text>
<rect x="582" y="62" width="150" height="58" rx="10" style="fill:var(--panel-2);stroke:var(--ok);stroke-width:1.6"/><text x="657" y="96" font-weight="700">就绪状态</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none"><path d="M178 78 H302"/><path d="M455 104 H579"/><path d="M657 120 V158 H103 V123"/></g>
<g font-size="12" style="fill:var(--ink-2)"><text x="240" y="67">block()</text><text x="517" y="67">wakeup()</text><text x="380" y="178">调度器 dispatch：就绪进程获得 CPU 后进入执行状态</text></g>
</g></svg>
<p class="fig-cap">图 2-11　阻塞由进程等待事件引起，唤醒只把它送回就绪队列，不会直接获得 CPU</p>
<table class="tbl"><thead><tr><th>操作</th><th>状态变化</th><th>触发原因</th><th>关键辨析</th></tr></thead><tbody>
<tr><td><strong>阻塞 block</strong></td><td>执行 → 阻塞</td><td>进程等待 I/O、数据、资源或服务</td><td>通常由进程自己发起；它在等待事件，暂时不能继续执行。</td></tr>
<tr><td><strong>唤醒 wakeup</strong></td><td>阻塞 → 就绪</td><td>等待的事件已经发生</td><td>通常由其他进程或事件处理程序执行；唤醒不等于立即运行。</td></tr>
<tr><td><strong>挂起 suspend</strong></td><td>活动状态 → 静止状态</td><td>调试、暂停、内存压力或管理需要</td><td>强调暂时停止进程并可将其换出内存；不等同于等待某个事件。</td></tr>
<tr><td><strong>激活 activate</strong></td><td>静止状态 → 活动状态</td><td>暂停结束，允许继续运行</td><td>把进程重新纳入活动调度；若原来仍在等待事件，激活后仍可能是阻塞态。</td></tr></tbody></table>
<div class="callout key"><p class="callout-h">一句话区分</p><p><strong>阻塞/唤醒</strong>解决「事件没发生，进程暂时不能继续」；<strong>挂起/激活</strong>解决「系统决定暂时停放或恢复这个进程」。阻塞的进程不一定被换出内存，挂起的进程也不一定正在等待 I/O。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-sync',
      heading: '3. 进程同步',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch2-sync-h1">进程同步的基本概念：临界资源与临界区</h3>
          <p><strong>进程同步问题的产生</strong>：在多道程序的环境中，系统中的多个进程可以并发执行，同时它们又要共享系统中的资源——这些资源有些是可共享使用的（如磁盘），有些是以独占方式使用的（如打印机）。由此将会引起一系列的矛盾，产生错综复杂的相互制约的关系。<strong>两种形式的制约关系</strong>：</p>
          <ul>
            <li><strong>间接相互制约关系</strong>：共享某种系统资源；</li>
            <li><strong>直接相互制约关系</strong>：主要源于进程间合作。</li>
          </ul>
          <p><strong>临界资源</strong>：虽然计算机系统中多个进程可以共享系统中的各种资源，然而有些资源一次只能为一个进程使用。<strong>一次仅能为一个进程所使用的资源称为临界资源</strong>。例子——硬件资源：打印机；软件资源：内存变量、指针、数组。课件以两进程并发入栈为例：Program A 与 Program B 都执行 <code>top := (top+1) mod n; stack[top] := x/y</code>，top 与 stack 即为必须互斥使用的临界资源。</p>
          <p><strong>临界区</strong>：进程中访问临界资源的代码段称为临界区。策略：临界资源访问互斥 ⇒ 临界区访问互斥。</p>
          <h3 id="sec-ch2-sync-h2">临界区访问控制模型与同步原则</h3>
          <p>临界区访问控制模型把进程代码分为四段：</p>
          <pre class="code"><code>repeat
    entry section;        // 进入区
    critical section;     // 临界区
    exit section;         // 退出区
    remainder section;    // 剩余区
until false</code></pre>
          <svg class="fig" viewBox="0 0 760 170" role="img" aria-label="临界区访问的进入区临界区退出区剩余区四阶段">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="13">
<rect x="12" y="36" width="166" height="66" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="95" y="63" font-weight="700">进入区</text><text x="95" y="83" font-size="11" style="fill:var(--ink-2)">申请访问权</text>
<rect x="204" y="36" width="166" height="66" rx="9" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:2"/><text x="287" y="63" font-weight="700">临界区</text><text x="287" y="83" font-size="11" style="fill:var(--ink-2)">访问共享资源</text>
<rect x="396" y="36" width="166" height="66" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="479" y="63" font-weight="700">退出区</text><text x="479" y="83" font-size="11" style="fill:var(--ink-2)">释放访问权</text>
<rect x="588" y="36" width="160" height="66" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="668" y="63" font-weight="700">剩余区</text><text x="668" y="83" font-size="11" style="fill:var(--ink-2)">其他工作</text>
<path d="M178 69 H201 M370 69 H393 M562 69 H585" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
<text x="380" y="139" font-size="12" style="fill:var(--ink-3)">互斥要求只约束临界区：任一时刻至多一个进程处于同一临界资源的临界区</text>
</g></svg>
<p class="fig-cap">图 2-12　临界区访问分为进入、访问、退出和剩余四个阶段</p>
          <div class="callout key">
            <p class="callout-h">同步机制遵循的四条原则</p>
            <ul>
              <li><strong>空闲让进</strong>：当没有进程处于临界区时，请求进入临界区的进程立即进入；</li>
              <li><strong>忙则等待</strong>：当已有进程进入临界区时，其他试图进入临界区的进程须等待；</li>
              <li><strong>有限等待</strong>：对要求访问临界资源的进程，保证能在有限时间内进入临界区；</li>
              <li><strong>让权等待</strong>：当进程不能进入临界区时，应释放处理机。</li>
            </ul>
          </div>
          <h3 id="sec-ch2-sync-h3">实现进程同步的早期方法</h3>
          <p><strong>软件解法 1：按需访问</strong>（资源空闲标志 <code>VAR free:boolean := false</code>，两进程都先检查后占用）——两进程可能同时通过 <code>while(free)</code> 检查并同时进入临界区，<strong>违背「忙则等待」</strong>。</p>
          <p><strong>软件解法 2：轮询</strong>（轮流标志 <code>VAR turn:integer := 1</code>，P1 只能在 turn=1 时进入，进入后置 turn=2）——严格限制资源访问顺序：即使临界区空闲，也必须按 P1→P2→P1 轮流进入，违背「空闲让进」且进程推进顺序被强制固定。</p>
          <p><strong>软件解法 3：访前先看</strong>（<code>pturn/qturn:boolean := false,false</code>，各自先置自己的标志为 true，再等对方标志为 false）——两个进程可能同时置标志 true 并互相等待，谁也进不去，<strong>违背「空闲让进」</strong>。</p>
          <p><strong>软件解法 4：Peterson 算法（1981）</strong>——结合「访前先看」与「轮询」的优点，满足全部原则：</p>
          <pre class="code"><code>#define FALSE 0
#define TRUE  1
#define N     2        // 进程的个数
int turn;              // 轮到谁？
int interested[N];     // 兴趣数组，初始值均为 FALSE

void enter_region(int process)   // process = 0 或 1
{
    int other;                   // 另外一个进程的进程号
    other = 1 - process;
    interested[process] = TRUE;  // 表明本进程感兴趣
    turn = process;              // 设置标志位
    while (turn == process &amp;&amp; interested[other] == TRUE); // 忙等
}

void leave_region(int process)
{
    interested[process] = FALSE; // 本进程已离开临界区
}</code></pre>
          <p><strong>硬件解法 1：TSL 指令</strong>（Test and Set Lock）——「复制锁 lock 的值到 register，并且置 lock 为 1」这一读写-置位动作由一条指令原子完成，用汇编实现 enter_region/leave_region：</p>
          <pre class="code"><code>enter_region:
    TSL register, lock   // 复制锁 lock 的值到 register，并且置 lock 为 1
    CMP register, #0
    JNZ enter_region     // 不是 0（已上锁）就再试
    RET
leave_region:
    MOVE lock, #0
    RET</code></pre>
          <p><strong>硬件解法 2：SWAP 指令</strong>——交换锁 lock 和局部变量 key 的值（<code>tmp := lock; lock := key; key := tmp</code>），enter_region 中 <code>key := true; while(key) SWAP(lock, key)</code>，直到换回 key=false（拿到空闲锁）为止。</p>
          <p><strong>小结</strong>：软件解法——忙等待、实现过于复杂，需要高的编程技巧；硬件解法——简单、有效，特别适用于多处理机，缺点同样是忙等待（不满足「让权等待」）。</p>
          <p>课件此处穿插对 Dijkstra 的介绍：荷兰计算机科学家 Edsger Wybe Dijkstra，1972 年 ACM 图灵奖获得者；贡献包括提出「goto 有害论」、提出信号量和 PV 原语、解决了有趣的「哲学家聚餐」问题、最短路径算法（SPF）的创造者、第一个 Algol 60 编译器的设计者和实现者、THE 操作系统的设计者和开发者。</p>
          <h3 id="sec-ch2-sync-h8">早期互斥算法的对比</h3>
<table class="tbl"><thead><tr><th>方法</th><th>核心思路</th><th>主要问题 / 结论</th></tr></thead><tbody>
<tr><td>按需访问（busy 标志）</td><td>先检查资源是否空闲，再把标志设为占用</td><td>检查与设置不是一个原子动作；两个进程可能同时通过检查，不能保证互斥。</td></tr>
<tr><td>轮询（turn 标志）</td><td>用 turn 强制规定谁先进入</td><td>即使临界区空闲，也可能必须等另一进程轮到自己；违背空闲让进。</td></tr>
<tr><td>访前先看（interest 标志）</td><td>进入前先声明自己有访问意愿，再检查对方</td><td>双方可能同时声明意愿并互相等待，形成死锁。</td></tr>
<tr><td>Peterson 算法</td><td>兴趣标志 + turn 让步变量，协调两个进程</td><td>在两个进程、共享变量读写具有合适原子性与可见性的经典模型下，满足四项原则。</td></tr>
<tr><td>TSL / SWAP 硬件指令</td><td>用硬件原子指令完成检查并占锁</td><td>保证原子互斥，但竞争者忙等，仍可能浪费 CPU，不能让权等待。</td></tr></tbody></table>
<p>这组方法体现了逐步改进：先用软件变量协调访问，再通过 Peterson 算法同时考虑双方意愿和让步，最后借助硬件原子指令把「检查并占有」变成不可分割操作。它们解决的是临界区互斥，不应把「互斥成立」和「没有忙等」混为一谈。</p>
          <h3 id="sec-ch2-sync-h4">信号量机制</h3>
          <p><strong>(1) 整数型信号量</strong>（Dijkstra, 1965）：定义整数信号量 S 与两个原子操作 wait/signal（P/V）：</p>
          <pre class="code"><code>function Wait(var S: integer)     // P 操作
Begin
    while (S &lt;= 0) do no_op();    // 忙等
    S := S - 1;
end

function Signal(var S: integer)   // V 操作
Begin
    S := S + 1;
end</code></pre>
          <p>两个进程以 <code>wait(S); critical section; signal(S)</code> 使用互斥信号量 S（初值 1）即可实现互斥进入临界区。整数型信号量的缺陷是忙等；于是引入记录型信号量。</p>
          <p><strong>(2) 记录型信号量</strong>：信号量 S 是一个记录，含资源数量 value 与阻塞进程队列 L：</p>
          <pre class="code"><code>type semaphore = record
    value: integer;          // 资源数量
    L: list of process;      // 阻塞进程队列
end

function wait(var S: semaphore)          // P 操作
Begin
    S.value := S.value - 1;
    if (S.value &lt; 0) then block(S.L);    // 自我阻塞，插入等待队列
end

function signal(var S: semaphore)        // V 操作
Begin
    S.value := S.value + 1;
    if (S.value &lt;= 0) then wakeup(S.L);  // 仍有等待者则唤醒队首进程
end</code></pre>
          <div class="callout key">
            <p class="callout-h">信号量 S 的物理含义</p>
            <ul>
              <li>对信号量的每次 <strong>wait</strong> 操作，意味着进程请求一个单位的该类资源，因此描述为 S.value := S.value − 1；当 S.value &lt; 0 时，表示该类资源已分配完毕，因此进程应进行自我阻塞，放弃处理机，并插入到信号量链表 S.L 中；</li>
              <li>对信号量的每次 <strong>signal</strong> 操作，表示执行进程释放一个单位资源，故 S.value := S.value + 1 表示资源数目加 1。若加 1 后仍是 S.value ≤ 0，则表示在该信号量链表中仍有等待该资源的进程被阻塞，将 S.L 链表中的第一个等待进程唤醒；</li>
              <li>S.value ≥ 0 时表示可用资源数量；S.value &lt; 0 时，|S.value| 为阻塞进程的数量。</li>
            </ul>
          </div>
          <h3 id="sec-ch2-sync-h7">整数型与记录型信号量对比</h3>
<table class="tbl"><thead><tr><th>比较维度</th><th>整数型信号量</th><th>记录型信号量</th></tr></thead><tbody>
<tr><td>数据结构</td><td>一个整数 S</td><td>value 资源计数 + L 阻塞进程队列</td></tr>
<tr><td>P / wait</td><td>S 大于 0 才减 1；S 不可用时反复检查</td><td>value 减 1；若 value 小于 0，将进程阻塞并加入 L</td></tr>
<tr><td>V / signal</td><td>S 加 1</td><td>value 加 1；若仍有等待者，唤醒队首进程</td></tr>
<tr><td>等待方式</td><td>忙等（不断占用 CPU 检查）</td><td>阻塞等待（放弃 CPU，等待唤醒）</td></tr>
<tr><td>主要问题</td><td>忙等浪费处理机时间</td><td>需要维护等待队列和进程阻塞/唤醒</td></tr></tbody></table>
<p>两种信号量的核心目标都是通过原子 P/V 操作协调资源访问。记录型信号量把「等待资源」转化为进程阻塞，避免进程一直占用 CPU 忙等。按本课件采用的定义，记录型信号量 <code>value &lt; 0</code> 时，绝对值表示等待该资源的进程数。</p>
          <h3 id="sec-ch2-sync-h9">记录型信号量 P/V 操作过程图解</h3>
<svg class="fig" viewBox="0 0 760 260" role="img" aria-label="记录型信号量初值1时两个进程执行P和V操作的过程">
<defs><marker id="os2-sem-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" font-size="12">
<g text-anchor="middle">
<rect x="18" y="18" width="160" height="78" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="98" y="42" font-weight="700">初始状态</text><text x="98" y="63">S.value = 1</text><text x="98" y="81">等待队列为空</text>
<rect x="210" y="18" width="160" height="78" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="290" y="42" font-weight="700">P1 执行 wait(S)</text><text x="290" y="63">1 → 0</text><text x="290" y="81">P1 进入临界区</text>
<rect x="402" y="18" width="160" height="78" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="482" y="42" font-weight="700">P2 执行 wait(S)</text><text x="482" y="63">0 → -1</text><text x="482" y="81">P2 阻塞并排队</text>
<rect x="594" y="18" width="148" height="78" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="668" y="42" font-weight="700">P1 执行 signal(S)</text><text x="668" y="63">-1 → 0</text><text x="668" y="81">唤醒 P2</text>
</g>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none"><path d="M178 57 H207"/><path d="M370 57 H399"/><path d="M562 57 H591"/></g>
<rect x="205" y="142" width="350" height="82" rx="10" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.5"/>
<text x="380" y="167" text-anchor="middle" font-weight="700">P2 从阻塞队列转入就绪队列</text><text x="380" y="190" text-anchor="middle">唤醒 ≠ 立即获得 CPU</text><text x="380" y="209" text-anchor="middle" style="fill:var(--ink-2)">之后由调度程序决定何时继续执行</text>
<path d="M668 96 V124 H380 V139" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<text x="380" y="250" text-anchor="middle" style="fill:var(--ink-3)" font-size="11">按课件的记录型信号量定义：value&lt;0 时，|value| 表示等待进程数</text>
</g></svg>
<p class="fig-cap">图 2-13　P 操作扣减资源并可能阻塞；V 操作释放资源并在有等待者时唤醒一个进程</p>
<div class="callout note"><p class="callout-h">不要把「整数型」理解成只能取 0 或 1</p><p>整数型信号量的 S 可以表示资源计数；互斥锁场景通常初值为 1，资源池场景可以初值为 N。区别重点是<strong>数据结构和等待实现方式</strong>，不是一个只能取 0/1、另一个才能为负数。</p></div>
          <h3 id="sec-ch2-sync-h5">信号量的应用：互斥与同步</h3>
          <p><strong>(1) 信号量用于互斥</strong>——例 1：2 个进程进行堆栈的入栈（临界资源为 top 与 stack）：</p>
          <pre class="code"><code>Parbegin
   VAR top : integer = -1;
       stack: array[0..n-1] of item;
       mutex: semaphore := 1;      // 互斥信号量
   Process P1:
   Begin
       while (TRUE)
           wait(mutex);
           top := (top + 1) mod n;
           stack[top] := x;
           signal(mutex);
       end while
   end
   Process P2:
   Begin
       while (TRUE)
           wait(mutex);
           top := (top + 1) mod n;
           stack[top] := y;
           signal(mutex);
       end while
   End
Parend</code></pre>
          <h4>例 2：过独木桥问题——用互斥信号量保护双向通行</h4>
          <p><strong>问题描述：</strong>一座独木桥连接南、北两岸，行人可能从南岸走向北岸（S2N），也可能从北岸走向南岸（N2S）。题目规定<strong>同一时刻整座桥只能有 1 人通过</strong>，因此无论行人来自哪一岸，只要有人正在桥上，其他行人都必须等待。</p>
          <div class="callout note">
            <p class="callout-h">先把问题翻译成操作系统语言</p>
            <ul>
              <li><strong>临界资源：</strong>整座独木桥。它是两个方向的行人共同争用的资源。</li>
              <li><strong>临界区：</strong>从踏上桥面到完全走下桥面的整个过程。不能只把“走到桥中央”看作临界区。</li>
              <li><strong>互斥要求：</strong>任一时刻最多只有一个行人处于桥面上；S2N 与 N2S 两个方向必须互相排斥。</li>
            </ul>
          </div>
          <p><strong>信号量设置：</strong>设置一个所有行人共同使用的互斥信号量 <code>mutex</code>，初值为 <code>1</code>。它表示桥当前有一个可用通行名额。两个方向不能各自设置独立的互斥信号量，否则南向北和北向南的进程可能分别获得自己的锁，仍然同时上桥。</p>
          <pre class="code"><code>semaphore mutex := 1;   // 两个方向共同使用同一个互斥信号量

Parbegin
   Process S2N:          // 南岸 → 北岸
   Begin
       while (TRUE)
           arrive_at_bridge();
           wait(mutex);  // 申请独木桥；拿到锁后才能踏上桥面
           cross_bridge();
           signal(mutex);// 完全离开桥面后，释放独木桥
       end while
   End

   Process N2S:          // 北岸 → 南岸
   Begin
       while (TRUE)
           arrive_at_bridge();
           wait(mutex);  // 与 S2N 竞争同一个 mutex
           cross_bridge();
           signal(mutex);// 过桥后释放同一个 mutex
       end while
   End
Parend</code></pre>
          <p><strong>执行过程：</strong>假设南岸的行人 P1 先到，北岸的行人 P2 随后到达。按本章记录型信号量的定义，信号量值和进程状态变化如下：</p>
          <table class="tbl">
            <thead><tr><th>时刻</th><th>执行操作</th><th>mutex.value</th><th>进程状态与原因</th></tr></thead>
            <tbody>
              <tr><td>初始</td><td>尚无人申请</td><td>1</td><td>桥空闲，没有等待者。</td></tr>
              <tr><td>①</td><td>P1 执行 <code>wait(mutex)</code></td><td>1 → 0</td><td>P1 成功申请资源，进入桥面；此时桥被占用。</td></tr>
              <tr><td>②</td><td>P2 执行 <code>wait(mutex)</code></td><td>0 → -1</td><td>资源已被 P1 占用，P2 进入信号量等待队列，不能上桥。</td></tr>
              <tr><td>③</td><td>P1 完全离桥，执行 <code>signal(mutex)</code></td><td>-1 → 0</td><td>释放资源并唤醒等待队列中的 P2；P2 转为就绪态。</td></tr>
              <tr><td>④</td><td>P2 从 <code>wait</code> 返回并过桥</td><td>0</td><td>锁的使用权交给被唤醒的 P2；其他新到行人仍不能进入。</td></tr>
              <tr><td>⑤</td><td>P2 完全离桥，执行 <code>signal(mutex)</code></td><td>0 → 1</td><td>没有其他等待者时，信号量恢复为 1，桥重新空闲。</td></tr>
            </tbody>
          </table>
          <div class="callout key">
            <p class="callout-h">为什么能保证互斥？</p>
            <p><code>wait</code> 和 <code>signal</code> 都是原子操作。初值为 1 时，只有第一个执行 <code>wait</code> 的行人能把信号量从 1 减为 0 并进入桥面；其他行人执行 <code>wait</code> 时发现资源已被占用，只能阻塞。持有者必须等到完全离桥后才执行 <code>signal</code>，因此下一个行人才能获得通行权。两个方向使用的是同一个信号量，所以方向不同也无法绕过互斥约束。</p>
          </div>
          <div class="callout warn">
            <p class="callout-h">易错点与适用边界</p>
            <ul>
              <li><strong>不能给两个方向各配一个 mutex：</strong>必须共用同一个信号量，否则两个方向可能同时获得各自的锁。</li>
              <li><strong>signal 不能提前：</strong>必须等行人完全离开桥面后再释放，否则后一个行人可能在前一个人还在桥上时进入。</li>
              <li><strong>忘记 signal 会造成阻塞：</strong>如果行人过桥后不释放信号量，后续行人将一直无法通过。</li>
              <li><strong>互斥不等于公平：</strong>该方案保证同一时刻只有一人过桥，但是否严格按到达顺序通行，还取决于信号量等待队列的调度策略。</li>
              <li><strong>注意题目条件：</strong>这里是“整座桥一次只能过 1 人”。如果改成“允许同方向多人同时通过，但禁止两个方向同时通行”，就需要按通行方向进行更复杂的同步，不能直接把本题的 <code>mutex = 1</code> 方案当成完整答案。</li>
            </ul>
          </div>
          <p><strong>本题归类：</strong>这是<strong>互斥问题</strong>，不是生产者—消费者那样的同步问题。它没有“某个进程必须等待另一个进程先完成某项工作”的数据依赖，核心要求只是保护同一个临界资源，避免多个进程同时进入临界区。</p>
          <p><strong>(2) 信号量用于同步</strong>——例 3：PI、PO 两进程共享缓冲区 B，PI 负责读入数据并保存在 B 中，PO 负责打印 B 中数据，要求每个数据必须且只打印一次，不许漏打或重复打印：</p>
          <pre class="code"><code>Parbegin
   VAR S1, S2 : semaphore = 1, 0;   // S1 缓冲区空，S2 缓冲区有数
   Process PI:
   Begin
       repeat
           read x from I/O;
           wait(S1);
           B := x;
           signal(S2);
       until false
   end
   Process PO:
   Begin
       repeat
           wait(S2);
           y := B;
           signal(S1);
           print(y);
       until false
   End
Parend</code></pre>
          <p>例 4：PI、PE、PO 三进程通过共享缓冲区 B 协作，PI 负责产生随机数并保存在 B 中，当 B 中数据为奇数时由 PO 负责打印，当 B 中数据为偶数时由 PE 负责打印，要求每个数据必须且只打印一次：</p>
          <pre class="code"><code>Parbegin
   var S, SO, SE : semaphore := 1, 0, 0;
   Process PIN:
   Begin
       repeat
           generate x randomly;
           wait(S);
           B := x;
           if (x is odd) signal(SO);
           else signal(SE);
       until false
   end
   Process PE:
   Begin
       repeat
           wait(SE);
           y := B;
           signal(S);
           print(y);
       until false
   End
   Process PO:
   Begin
       repeat
           wait(SO);
           z := B;
           signal(S);
           print(z);
       until false
   End
Parend</code></pre>
          <h3 id="sec-ch2-sync-h6">qspinlock：Linux 排号自旋锁</h3>
          <p><strong>背景</strong>：早期的 Linux 自旋锁（ticket spinlock）在锁竞争激烈时，所有等待的 CPU 都挤在同一个变量上自旋，缓存一致性流量大、公平性差。新版课件补充的 <strong>qspinlock</strong>（queue spinlock，Linux 4.2 起）把它改造为「一个原子字 + 按 CPU 排号的 MCS 队列」。</p>
          <p><strong>结构</strong>：整个锁只占 32 位（<code>val</code>），按字节与位段拆成四个字段：</p>
          <table class="tbl">
            <thead><tr><th>字段</th><th>位宽</th><th>作用</th></tr></thead>
            <tbody>
              <tr><td>locked</td><td>8 bit</td><td>是否已加锁，0 表示未加锁；解锁时只把这一字节置 0</td></tr>
              <tr><td>pending</td><td>8 bit</td><td>第一个前来等待的 CPU 先置 pending 位，后续等待者全部转入 MCS 自旋队列</td></tr>
              <tr><td>tail</td><td>16 bit</td><td>由 <strong>idx</strong>（2 bit，MCS 数组下标）与 <strong>cpu</strong>（14 bit，队尾 CPU 编号 + 1，用来和「无 CPU 排队」区分）构成，标识等待队列的最后一个节点</td></tr>
            </tbody>
          </table>
          <p><strong>加锁流程</strong>——把 (locked, pending, tail) 看作三元组 (x, y, z)，初值 (0,0,0)：</p>
          <ol>
            <li><strong>第一个 CPU 获取锁</strong>：locked 由 0 变 1，三元组变为 (0,0,1)，该 CPU 成为 owner。</li>
            <li><strong>第二个 CPU 获取锁</strong>：在第一个 CPU 未释放前必须等待——设置 pending，(0,0,1) → (0,1,1)，然后在 qspinlock 的 locked 位上自旋；第一个 CPU 释放锁后，(0,1,1) → (0,1,0) → (0,0,1)，锁转给第二个 CPU。</li>
            <li><strong>第 N 个 CPU 获取锁</strong>：当第二个 CPU 还在等待时，第三个 CPU 需新建一个 MCS 节点，tail 指向该节点；N&gt;3 时这些节点串成一个等待队列。队头节点对 qspinlock 的 locked 与 pending 自旋，队中其余节点基于自身节点自旋（各自盯着前驱的 next 标志）。当前面的 CPU 释放锁后，第三个 CPU 结束自旋取得 qspinlock，队中第二个节点也随之结束自身自旋、切换为新的队头。</li>
          </ol>
          <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="qspinlock中持锁CPU、pending等待者和MCS排队等待者的关系">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="380" y="20" font-size="15" font-weight="700">竞争较少：owner + pending</text>
<rect x="30" y="34" width="190" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="125" y="57" font-weight="700">CPU 1：owner</text><text x="125" y="78">locked = 1</text>
<rect x="270" y="34" width="190" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="365" y="57" font-weight="700">CPU 2：pending</text><text x="365" y="78">等待 locked 释放</text>
<path d="M220 65 H267" style="stroke:var(--ink-3);stroke-width:1.4"/>
<text x="380" y="130" font-size="15" font-weight="700">竞争增多：后续等待者进入 MCS 队列</text>
<rect x="30" y="148" width="150" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="105" y="171" font-weight="700">CPU 1</text><text x="105" y="192">持有锁</text>
<rect x="225" y="148" width="130" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="290" y="171" font-weight="700">CPU 2</text><text x="290" y="192">pending</text>
<rect x="400" y="148" width="130" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="465" y="171" font-weight="700">CPU 3</text><text x="465" y="192">MCS 节点</text>
<rect x="575" y="148" width="150" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="650" y="171" font-weight="700">CPU 4 …</text><text x="650" y="192">后续 MCS 节点</text>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none"><path d="M180 179 H222"/><path d="M355 179 H397"/><path d="M530 179 H572"/></g>
<text x="380" y="238" font-size="11" style="fill:var(--ink-2)">队列节点按前驱/后继关系排队，各等待者主要观察自己的节点状态，减少集中争抢同一缓存位置</text>
</g></svg>
<p class="fig-cap">图 2-14　qspinlock 先使用 pending 快速路径，竞争继续增加时把等待者组织为 MCS 队列</p>
          <p><strong>解锁流程</strong>：只需把 locked 字节置 0——等待链由队头节点自己按 MCS 顺序向下传递，避免所有 CPU 争抢同一个缓存行。</p>
          <p><strong>要点</strong>：qspinlock 是把「自旋锁」与「排队机制」结合的产物：用紧凑的 32 位锁字表示持锁状态、pending 状态和队尾信息；高竞争时借助 MCS 队列降低缓存争用。它体现的是内核自旋锁在高竞争场景下的工程优化，不应把它等同于可阻塞等待的记录型信号量。</p>
          <h3 id="sec-ch2-sync-h10">qspinlock 与信号量、自旋锁的辨析</h3>
<table class="tbl"><thead><tr><th>比较</th><th>信号量</th><th>自旋锁 / qspinlock</th></tr></thead><tbody>
<tr><td>等待方式</td><td>资源不足时可阻塞进程、让出 CPU，之后由 signal 唤醒</td><td>竞争者在锁状态或队列节点上循环等待，持续占用 CPU</td></tr>
<tr><td>主要用途</td><td>资源计数、进程同步、互斥访问</td><td>保护很短的临界区，尤其是内核中不能睡眠的场景</td></tr>
<tr><td>资源计数</td><td>可表示多个同类资源的数量</td><td>锁通常表示互斥所有权，不承担通用资源计数</td></tr>
<tr><td>竞争激烈时</td><td>等待者阻塞排队，调度开销较明显</td><td>普通自旋锁可能造成缓存争用；qspinlock 通过 pending 与 MCS 排队降低集中争用</td></tr>
<tr><td>关键代价</td><td>阻塞/唤醒与队列管理成本</td><td>忙等消耗处理机时间，临界区不宜过长</td></tr></tbody></table>
<p>qspinlock 不是另一种信号量，而是 Linux 内核自旋锁的一种实现。它仍然是「拿不到锁就等待」的自旋锁，只是把高竞争时的等待者组织成队列，减少所有 CPU 同时争抢同一缓存位置的开销。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-classic',
      heading: '4. 经典进程同步问题',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch2-classic-h1">生产者-消费者问题</h3>
          <p>多个生产者、多个消费者通过共享含 n 个缓冲区的缓冲池 Buffer 协作：生产者负责生产数据并投入缓冲池，消费者从缓冲池中取数据消费，生产者和消费者每次生产/消费 1 个数据，要求每个数据必须且只被消费一次。</p>
          <p><strong>数据结构</strong>：有界缓冲池组织成循环缓冲区（循环队列），入队操作 <code>Buffer(in) := nextp; in := (in + 1) mod n</code>，出队操作 <code>nextc := Buffer(out); out := (out + 1) mod n</code>。</p>
          <svg class="fig" viewBox="0 0 760 220" role="img" aria-label="生产者消费者共享循环缓冲区以及in和out指针">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle"><text x="380" y="24" font-size="14" font-weight="700">有界循环缓冲区（容量 n）</text><g font-size="12">
<rect x="70" y="62" width="92" height="56" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="116" y="94">槽 0</text>
<rect x="170" y="62" width="92" height="56" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="216" y="94">槽 1</text>
<rect x="270" y="62" width="92" height="56" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="316" y="94">槽 2</text>
<rect x="370" y="62" width="92" height="56" rx="8" style="fill:var(--panel);stroke:var(--ok);stroke-width:2"/><text x="416" y="94">槽 3</text>
<rect x="470" y="62" width="92" height="56" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="516" y="94">槽 4</text>
<rect x="570" y="62" width="92" height="56" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="616" y="94">槽 5</text></g>
<path d="M70 137 H662" style="stroke:var(--ink-3);stroke-width:1.2;fill:none"/><path d="M416 118 V145" style="stroke:var(--ok);stroke-width:2"/><text x="416" y="164" font-size="12" style="fill:var(--ok)">in：下一个写入位置</text><path d="M216 118 V145" style="stroke:var(--deck-accent);stroke-width:2"/><text x="216" y="164" font-size="12" style="fill:var(--deck-accent)">out：下一个读出位置</text>
<rect x="84" y="184" width="170" height="26" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="169" y="202" font-size="11">empty：空槽数量</text><rect x="295" y="184" width="170" height="26" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="380" y="202" font-size="11">full：满槽数量</text><rect x="506" y="184" width="170" height="26" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="591" y="202" font-size="11">mutex：保护缓冲区</text>
</g></svg>
<p class="fig-cap">图 2-15　生产者推进 in 写入，消费者推进 out 读出，empty/full 记录空槽和满槽数量</p>
          <p><strong>进程资源共享关系和同步关系分析</strong>：生产者进程要等待「空缓冲区资源」，消费者进程要等待「满缓冲区资源」；对缓冲池的写入与读出本身还要互斥（mutex）。</p>
          <p><strong>标准程序</strong>：</p>
          <pre class="code"><code>VAR mutex, empty, full : semaphore := 1, n, 0;
    in, out : integer := 0, 0;
    Buffer : array[0..n-1] of item;
Parbegin
  Producer:
  begin
      repeat
          produce an item in nextp;
          wait(empty);        // 申请一个空缓冲区
          wait(mutex);        // 进入缓冲池互斥区
          Buffer(in) := nextp;
          in := (in + 1) mod n;
          signal(mutex);
          signal(full);       // 满缓冲区数加 1
      until false
  end

  Consumer:
  begin
      repeat
          wait(full);         // 申请一个满缓冲区
          wait(mutex);
          nextc := Buffer(out);
          out := (out + 1) mod n;
          signal(mutex);
          signal(empty);      // 空缓冲区数加 1
          consume the item nextc;
      until false
  end
Parend</code></pre>
          <div class="callout warn">
            <p class="callout-h">问题思考（课件逐条讨论的变式）</p>
            <ul>
              <li><strong>单生产者单消费者、多缓冲</strong>：标准程序不变；</li>
              <li><strong>多生产者多消费者、单缓冲</strong>：缓冲区只有 1 个时，读写指针 in/out 恒为 0，生产者与消费者对「缓冲区」本身的读写天然互斥由 empty/full 保证，可去掉 mutex（保留也不影响正确性）；</li>
              <li><strong>单生产者单消费者、单缓冲</strong>：同例 4（S 初值 1、full 初值 0），无需 mutex；</li>
              <li><strong>允许生产者写时消费者可读</strong>：把一个 mutex 拆成 mutexP 与 mutexC 两个互斥信号量（初值均为 1），读写各自互斥、读写之间不互斥；</li>
              <li><strong>缓冲池无限大</strong>：empty 初值可取无穷，wait(empty) 永不阻塞，可省略 empty（保留 full 与 mutex）；</li>
              <li><strong>调整生产者 wait 顺序</strong>（先 wait(mutex) 后 wait(empty)）：若缓冲池已满，生产者持有 mutex 再等待 empty，消费者因拿不到 mutex 而无法消费——<strong>死锁</strong>；</li>
              <li><strong>调整消费者 wait 顺序</strong>（先 wait(mutex) 后 wait(full)）：同理，缓冲池空时消费者持有 mutex 等待 full，生产者无法进入——死锁；</li>
              <li><strong>调整 signal 顺序</strong>：signal 的先后次序只影响等待队列的次序，不影响正确性（signal(mutex) 与 signal(empty/full) 交换无碍）；</li>
              <li><strong>每个消费者消费每个消息 1 次</strong>：这是「广播式消费」，不是多个消费者竞争取走一条消息；需要为每个消费者分别发送消息通知，并等所有消费者完成消费后才能复用缓冲槽，详见下方课后题解。</li>
            </ul>
          </div>
          <div class="callout key">
            <p class="callout-h">课后题解：广播式消费（每条消息送达每个消费者一次）</p>
            <p><strong>题意辨析</strong>：这里不是「多个消费者竞争同一批消息」——一条消息被其中一个消费者取走即可；而是<strong>每条消息都必须分别交给所有消费者，每个消费者恰好处理一次</strong>。因此，不能继续让所有消费者共用一个 <code>full</code> 和一个 <code>out</code>：一次 <code>wait(full)</code> 只会消耗一个满缓冲区计数，共享 <code>out</code> 也只会把该消息分配给一个消费者。</p>
            <p><strong>设计思路</strong>：为每个消费者设置独立的消息计数信号量 <code>items[i]</code>，每生产一条消息，就分别向所有消费者各发送一次通知；每个消费者使用自己的读取指针 <code>out[i]</code>，按顺序读取每条消息。再用 <code>remaining[j]</code> 记录缓冲槽 <code>j</code> 还有多少个消费者尚未完成这条消息的消费，只有计数降为 0，才能把该槽归还给生产者。</p>
            <h3 id="sec-ch2-classic-h8">广播式消费：一条消息送达每个消费者</h3>
<svg class="fig" viewBox="0 0 760 245" role="img" aria-label="生产者把一条消息放入缓冲区并分别通知每个消费者，所有消费者完成后释放槽位">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="18" y="86" width="132" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="84" y="111" font-weight="700">Producer</text><text x="84" y="131">写入消息 A</text>
<rect x="230" y="70" width="180" height="94" rx="10" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.8"/><text x="320" y="98" font-weight="700">共享缓冲槽</text><text x="320" y="121">Buffer[j] = A</text><text x="320" y="143">remaining[j] = M</text>
<path d="M150 117 H227" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
<rect x="520" y="16" width="218" height="50" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="629" y="37" font-weight="700">Consumer 1</text><text x="629" y="54">items[1] · out[1]</text>
<rect x="520" y="96" width="218" height="50" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="629" y="117" font-weight="700">Consumer 2</text><text x="629" y="134">items[2] · out[2]</text>
<rect x="520" y="176" width="218" height="50" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="629" y="197" font-weight="700">Consumer M</text><text x="629" y="214">items[M] · out[M]</text>
<g style="stroke:var(--ok);stroke-width:1.5;fill:none"><path d="M410 95 L517 41"/><path d="M410 117 H517"/><path d="M410 139 L517 201"/></g>
<text x="465" y="34" font-size="10" style="fill:var(--ink-2)">signal(items[1])</text><text x="465" y="110" font-size="10" style="fill:var(--ink-2)">signal(items[2])</text><text x="465" y="224" font-size="10" style="fill:var(--ink-2)">signal(items[M])</text>
<path d="M629 226 V237 H320 V166" style="stroke:var(--warn);stroke-width:1.4;fill:none"/>
<text x="320" y="237" font-size="10" style="fill:var(--warn)">每人完成后 remaining[j]--；降为 0 才 signal(empty)</text>
</g></svg>
<p class="fig-cap">图 2-16　广播式消费需要给每个消费者独立通知，并等待所有消费者完成后才能复用缓冲槽</p>
            <table class="tbl">
              <thead><tr><th>变量 / 信号量</th><th>初值</th><th>作用</th></tr></thead>
              <tbody>
                <tr><td><code>empty</code></td><td><code>N</code></td><td>当前空闲缓冲槽数量</td></tr>
                <tr><td><code>mutex</code></td><td><code>1</code></td><td>保护缓冲区、写入指针和各槽的剩余消费人数</td></tr>
                <tr><td><code>items[i]</code></td><td><code>0</code></td><td>只属于消费者 <code>i</code>，表示它还有多少条消息待消费</td></tr>
                <tr><td><code>remaining[j]</code></td><td>写入时设为 <code>M</code></td><td>缓冲槽 <code>j</code> 尚未完成消费的消费者数量</td></tr>
                <tr><td><code>out[i]</code></td><td><code>0</code></td><td>消费者 <code>i</code> 自己的读取指针；每个消费者各自维护</td></tr>
              </tbody>
            </table>
            <p>设缓冲池容量为 <code>N</code>，消费者数量为 <code>M</code>；<code>Buffer[0..N-1]</code> 是循环缓冲区，<code>in</code> 是生产者写入指针，<code>out[i]</code> 是消费者 <code>i</code> 的私有读取指针。</p>
            <pre class="code"><code>VAR empty, mutex : semaphore := N, 1;
    items : array[0..M-1] of semaphore := 0, ..., 0;
    in : integer := 0;
    out : array[0..M-1] of integer := 0, ..., 0; // 每个消费者只使用自己的 out[i]
    remaining : array[0..N-1] of integer;
    Buffer : array[0..N-1] of item;

Producer:
  repeat
      produce an item in nextp;
      wait(empty);                       // 至少有一个空槽
      wait(mutex);
      slot := in;
      Buffer[slot] := nextp;
      remaining[slot] := M;              // M 个消费者都尚未完成此消息
      in := (in + 1) mod N;
      for i := 0 to M-1 do
          signal(items[i]);              // 给每个消费者各发一份通知
      signal(mutex);
  until false</code></pre>
            <pre class="code"><code>Consumer_i:
  out[i] := 0;
  repeat
      wait(items[i]);                    // 只等待发给自己的消息
      wait(mutex);
      slot := out[i];
      nextc := Buffer[slot];             // 先复制到本消费者的局部变量
      out[i] := (out[i] + 1) mod N;
      signal(mutex);

      consume(nextc);                    // 在互斥区外处理，不阻塞其他消费者

      wait(mutex);
      remaining[slot] := remaining[slot] - 1;
      if (remaining[slot] = 0)
          signal(empty);                 // 所有消费者都完成后才释放槽位
      signal(mutex);
  until false</code></pre>
            <p><strong>为什么能保证「每个消费者、每条消息，恰好一次」？</strong></p>
            <ol>
              <li><strong>不会漏掉消费者</strong>：每生产一条消息，生产者对每个 <code>items[i]</code> 恰好执行一次 <code>signal</code>，所以每个消费者都会得到一个对应的通知。</li>
              <li><strong>不会重复读取</strong>：每个消费者只消费自己的 <code>items[i]</code>，并且只推进自己的 <code>out[i]</code>；每个通知对应读取队列中的下一条消息，不会和其他消费者争抢同一个读取位置。</li>
              <li><strong>不会提前覆盖</strong>：消息写入时 <code>remaining[slot] = M</code>；每个消费者完成处理后只将它减 1。只有最后一个消费者把它减到 0 时，才执行 <code>signal(empty)</code>，生产者才能重新使用该槽。</li>
              <li><strong>并发访问安全</strong>：<code>mutex</code> 保护写入、读取指针相关状态及 <code>remaining</code> 的修改；<code>wait(empty)</code> 和 <code>wait(items[i])</code> 均在申请 <code>mutex</code> 之前，避免持锁等待资源造成死锁。</li>
            </ol>
            <p><strong>举例</strong>：有 3 个消费者 C1、C2、C3，生产者写入消息 A 后令 <code>remaining[A] = 3</code>，并分别通知 C1、C2、C3。C1 完成后计数变为 2，C2 完成后变为 1，C3 完成后变为 0，此时 A 对应的缓冲槽才重新计入 <code>empty</code>。无论三个消费者执行快慢如何，A 都会被三者各处理一次。</p>
            <p><strong>有限消息流的结束</strong>：如果总消息数 <code>K</code> 已知，每个消费者循环恰好 <code>K</code> 次即可；如果消息数未知，则在生产结束时再写入一条结束标记 <code>END</code>，并像普通消息一样令 <code>remaining[slot] = M</code>、分别通知所有消费者。每个消费者收到并确认该标记后退出。</p>
            <p><strong>适用前提</strong>：消费者集合固定，所有消费者都会持续运行并最终完成收到的消息；若允许消费者中途崩溃、动态加入或退出，还需要额外的注册、超时与重试机制，不能只靠上述计数器解决。</p>
          </div>
          <div class="callout key">
            <p class="callout-h">要点</p>
            <p>对资源信号量的 wait 必须放在对互斥信号量（mutex）的 wait <strong>之前</strong>——标准生产者-消费者模型中是 <code>empty/full</code>，本题的广播式消费模型中是 <code>empty/items[i]</code>。先申请资源、后加锁；顺序颠倒会在资源不足时持有锁等待，造成死锁。</p>
          </div>
          <h3 id="sec-ch2-classic-h2">读者-写者问题</h3>
          <p>多个读者、多个写者共享资源（例如文件、数据等）：允许多个读者同时访问资源，写者写时不允许其他进程读或写（互斥访问资源）。</p>
          <p><strong>进程资源共享关系和同步关系分析</strong>：读者进程——读-读允许（不控制）；写者进程——写-读、写-写互斥；读者写者顺序——无特殊约束。</p>
          <h3 id="sec-ch2-classic-h7">读者与写者的并发关系</h3>
<svg class="fig" viewBox="0 0 760 210" role="img" aria-label="多个读者可以同时读取共享文件，写者必须独占访问">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="24" y="20" width="178" height="50" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="113" y="42" font-weight="700">读者 R1</text><text x="113" y="59" font-size="11">读取</text>
<rect x="24" y="82" width="178" height="50" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="113" y="104" font-weight="700">读者 R2</text><text x="113" y="121" font-size="11">读取</text>
<rect x="24" y="144" width="178" height="50" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="113" y="166" font-weight="700">读者 Rm</text><text x="113" y="183" font-size="11">读取</text>
<rect x="288" y="50" width="184" height="112" rx="12" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.8"/><text x="380" y="91" font-size="16" font-weight="700">共享文件 / 数据</text><text x="380" y="116" font-size="12">读者可并发读取</text><text x="380" y="138" font-size="12">写者访问时独占</text>
<rect x="558" y="66" width="178" height="80" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="647" y="96" font-weight="700">写者 W1 / W2</text><text x="647" y="119" font-size="12">写时禁止其他读写</text>
<g style="stroke:var(--ok);stroke-width:1.5;fill:none"><path d="M202 45 H288"/><path d="M202 107 H288"/><path d="M202 169 H288"/></g>
<path d="M558 106 H472" style="stroke:var(--warn);stroke-width:1.8;fill:none"/>
<text x="380" y="202" font-size="11" style="fill:var(--ink-3)">读—读允许并发；读—写、写—读、写—写必须互斥</text>
</g></svg>
<p class="fig-cap">图 2-17　读者之间共享访问，写者必须独占共享资源</p>
          <p>第一次尝试（只设 wmutex）读者也去抢 wmutex，读-读被互斥，什么问题？——并发度低，多个读者无法同时读。第二次尝试（if readcount=0 then wait(wmutex)）问题在于 readcount 的加减本身未受保护，多个读者并发修改 readcount 会出错。于是引入 rmutex 保护 readcount：</p>
          <pre class="code"><code>VAR rmutex, wmutex : semaphore := 1, 1;
    readcount : integer := 0;       // 正在读的读者数
Parbegin
  Reader:
  begin
      repeat
          wait(rmutex);                    // readcount 是临界资源
          if (readcount = 0) wait(wmutex); // 第一个读者为读者群体加锁
          readcount := readcount + 1;
          signal(rmutex);
          perform read operation;
          wait(rmutex);
          readcount := readcount - 1;
          if (readcount = 0) signal(wmutex); // 最后一个读者解锁
          signal(rmutex);
      until false
  end
  Writer:
  begin
      repeat
          wait(wmutex);
          perform write operation;
          signal(wmutex);
      until false
  end
Parend</code></pre>
          <p><strong>标准程序的两个问题</strong>：① 执行 wait 和 signal 的进程——对 wmutex 的 wait/signal 在不同时刻由不同（第 1 个/最后 1 个）读者执行；② 临界区设置——rmutex 保护的是 readcount，wmutex 保护的是文件本体。</p>
          <div class="callout note"><p class="callout-h">当前程序属于读者优先</p><p>只要 <code>readcount</code> 已经大于 0，新读者就可以在 <code>wmutex</code> 被读者群体持有期间继续加入。若读者源源不断，写者可能长期等不到最后一个读者退出，这就是<strong>写者饥饿</strong>。写者优先方案会在有写者等待时暂时关闭新读者入口；公平方案则通常让读者和写者按到达次序排队。</p></div>
          <h3 id="sec-ch2-classic-h3">哲学家进餐问题</h3>
          <p>5 位哲学家围绕圆桌而坐，反复思考和进餐。只有 5 只碗和筷子，只有当哲学家同时拿起碗边的 2 只筷子时才能进餐。<strong>进程资源共享关系和同步关系分析</strong>：哲学家进程对筷子互斥。</p>
          <h3 id="sec-ch2-classic-h6">生产者—消费者与哲学家问题图解</h3>
<svg class="fig" viewBox="0 0 760 300" role="img" aria-label="五位哲学家围桌而坐并共享五只筷子的资源分布">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<circle cx="380" cy="150" r="78" style="fill:var(--panel-2);stroke:var(--line);stroke-width:1.4"/><text x="380" y="145" font-size="15" font-weight="700">圆桌</text><text x="380" y="166" font-size="11" style="fill:var(--ink-2)">共享筷子资源</text>
<g style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.8"><ellipse cx="380" cy="36" rx="46" ry="25"/><ellipse cx="560" cy="112" rx="46" ry="25"/><ellipse cx="490" cy="260" rx="46" ry="25"/><ellipse cx="270" cy="260" rx="46" ry="25"/><ellipse cx="200" cy="112" rx="46" ry="25"/></g>
<g font-size="12" font-weight="700"><text x="380" y="40">哲学家 0</text><text x="560" y="116">哲学家 1</text><text x="490" y="264">哲学家 2</text><text x="270" y="264">哲学家 3</text><text x="200" y="116">哲学家 4</text></g>
<g style="fill:var(--warn);stroke:var(--warn)"><rect x="475" y="45" width="14" height="42" rx="5" transform="rotate(55 482 66)"/><rect x="544" y="190" width="14" height="42" rx="5" transform="rotate(125 551 211)"/><rect x="365" y="224" width="14" height="42" rx="5"/><rect x="203" y="190" width="14" height="42" rx="5" transform="rotate(55 210 211)"/><rect x="272" y="45" width="14" height="42" rx="5" transform="rotate(125 279 66)"/></g>
<g font-size="11" style="fill:var(--ink-2)"><text x="500" y="40">筷子 0</text><text x="595" y="220">筷子 1</text><text x="380" y="292">筷子 2</text><text x="165" y="220">筷子 3</text><text x="260" y="40">筷子 4</text></g>
</g></svg>
<p class="fig-cap">图 2-18　相邻哲学家竞争同一只筷子；每只筷子都是一次只能被一个进程占用的临界资源</p>
<div class="callout warn"><p class="callout-h">为什么「所有人先拿左筷」会死锁？</p><p>如果五位哲学家同时拿到左筷，每个人都持有一项资源并等待右侧资源，形成环路等待。课件的标准解法让最后一位哲学家改变拿筷顺序，打破循环等待；核心不是「谁先吃」，而是<strong>破坏死锁的必要条件之一</strong>。</p></div>
          <p><strong>第一版实现</strong>（问题：正确吗？——当 5 位哲学家同时拿起左边筷子时，所有人都在等右边筷子，<strong>死锁</strong>）：</p>
          <pre class="code"><code>VAR chopsticks : array[0..4] of semaphore := 1,1,1,1,1;
Parbegin
  philosopher_i:
  begin
      repeat
          wait(chopsticks[i]);                 // 先拿左筷
          wait(chopsticks[(i+1) mod 5]);       // 再拿右筷
          eat;
          signal(chopsticks[i]);
          signal(chopsticks[(i+1) mod 5]);
          think
      until false
  end
Parend</code></pre>
          <p><strong>标准程序</strong>：原则——<strong>按序申请资源</strong>。前 4 位哲学家仍先左后右，第 5 位（philosopher4）改为先拿右筷再拿左筷，打破环路等待：</p>
          <pre class="code"><code>philosopher0-3:                          // 先左后右
      repeat
          wait(chopsticks[i]);
          wait(chopsticks[(i+1) mod 5]);
          eat;
          signal(chopsticks[i]);
          signal(chopsticks[(i+1) mod 5]);
          think
      until false

philosopher4:                            // 先右后左
      repeat
          wait(chopsticks[(i+1) mod 5]);
          wait(chopsticks[i]);
          eat;
          signal(chopsticks[i]);
          signal(chopsticks[(i+1) mod 5]);
          think
      until false</code></pre>
          <h3 id="sec-ch2-classic-h4">睡眠理发师问题（课后思考题）</h3>
          <p><strong>问题描述</strong>：理发店有一位理发师、一把理发椅和 n 把等待椅。没有顾客时，理发师在理发椅上睡觉；顾客到来时，如果理发师正在睡觉，就通知并唤醒理发师；如果理发师正在工作且等待椅有空位，顾客坐下等待；如果等待椅已满，顾客离开。要求用信号量实现理发师进程与顾客进程的同步。</p>
          <p><strong>解题思路</strong>：用一个计数信号量记录顾客到达通知，用一个信号量表示理发师已经准备好接待顾客，再用一个互斥信号量保护等待人数。理发师没有顾客时阻塞在顾客通知信号量上，不进行忙等待。</p>
          <p><strong>信号量及变量定义</strong>：</p>
          <pre class="code"><code>semaphore customers = 0;  // 顾客到达通知，初值为 0
semaphore barber = 0;     // 理发师接待许可，初值为 0
semaphore mutex = 1;      // 保护 waiting 的互斥信号量
int waiting = 0;          // 当前等待理发师接待的顾客数
const int N = n;          // 等待椅数量，假设 N &gt; 0</code></pre>
          <table class="tbl">
            <thead><tr><th>变量</th><th>初值</th><th>作用</th></tr></thead>
            <tbody>
              <tr><td><code>customers</code></td><td>0</td><td>顾客每成功进入等待队列就通知一次理发师；理发师对其执行 P 操作，没有顾客时阻塞</td></tr>
              <tr><td><code>barber</code></td><td>0</td><td>理发师准备好接待一位顾客时发出许可；顾客等待该许可后再接受服务</td></tr>
              <tr><td><code>mutex</code></td><td>1</td><td>保证检查 waiting 和修改 waiting 的过程互斥</td></tr>
              <tr><td><code>waiting</code></td><td>0</td><td>等待椅上尚未被理发师接走的顾客数，不包含正在理发的顾客</td></tr>
            </tbody>
          </table>
          <p><strong>理发师进程</strong>：</p>
          <pre class="code"><code>Barber:
while true do
begin
    P(customers);            // 等待顾客到来；没有顾客时睡眠阻塞

    P(mutex);
    waiting := waiting - 1;  // 接走一位等待顾客，空出一把等待椅
    V(mutex);

    V(barber);               // 发出接待许可，通知一位顾客进入理发椅
    cut_hair();              // 为顾客理发
end</code></pre>
          <p><strong>顾客进程</strong>：</p>
          <pre class="code"><code>Customer:
begin
    P(mutex);                 // 进入临界区，检查等待椅数量

    if waiting &lt; N then
    begin
        waiting := waiting + 1; // 占用一把等待椅
        V(customers);           // 通知理发师，有一位顾客到来
        V(mutex);               // 离开临界区

        P(barber);              // 等待理发师发出接待许可
        get_haircut();          // 接受理发服务
    end
    else
    begin
        V(mutex);               // 等待椅已满，也必须释放互斥锁
        leave_shop();           // 没有空位，顾客离开
    end
end</code></pre>
          <p><strong>程序执行过程</strong>：</p>
          <ol>
            <li><strong>没有顾客</strong>：理发师执行 <code>P(customers)</code>。由于 <code>customers = 0</code>，理发师阻塞，相当于睡觉，不会一直占用 CPU。</li>
            <li><strong>顾客到来</strong>：顾客先执行 <code>P(mutex)</code>，检查 <code>waiting &lt; N</code>。有空位就令 <code>waiting++</code>，执行 <code>V(customers)</code> 通知理发师，再释放互斥锁。</li>
            <li><strong>唤醒与接待</strong>：理发师被 <code>V(customers)</code> 唤醒，取走一位等待顾客，使 <code>waiting--</code>，然后执行 <code>V(barber)</code> 发出接待许可。等待许可的顾客被唤醒，进入理发椅接受服务。</li>
            <li><strong>等待椅已满</strong>：如果 <code>waiting = N</code>，新顾客不增加等待人数，释放 <code>mutex</code> 后离开理发店。</li>
            <li><strong>理发完成</strong>：理发师回到循环开头，再次执行 <code>P(customers)</code>。如果还有顾客，就继续接待；如果没有，就再次阻塞睡眠。</li>
          </ol>
          <p><strong>运行示例</strong>：假设等待椅数量 N = 2。</p>
          <table class="tbl">
            <thead><tr><th>事件</th><th>waiting</th><th>结果</th></tr></thead>
            <tbody>
              <tr><td>初始状态</td><td>0</td><td>理发师阻塞睡眠</td></tr>
              <tr><td>A 到来</td><td>1 → 0</td><td>A 通知理发师，理发师接待 A</td></tr>
              <tr><td>B 到来（A 正在理发）</td><td>1</td><td>B 坐在等待椅上</td></tr>
              <tr><td>C 到来</td><td>2</td><td>C 坐在第二把等待椅上</td></tr>
              <tr><td>D 到来</td><td>2</td><td>等待椅已满，D 离开</td></tr>
              <tr><td>A 理发完成</td><td>1</td><td>理发师接走 B，释放一把等待椅</td></tr>
              <tr><td>B 理发完成</td><td>0</td><td>理发师接走 C</td></tr>
              <tr><td>C 理发完成</td><td>0</td><td>没有顾客，理发师再次睡眠</td></tr>
            </tbody>
          </table>
          <div class="callout key">
            <p class="callout-h">三个信号量的分工</p>
            <ul>
              <li><code>customers</code>：顾客通知理发师——解决「有没有顾客」的问题；</li>
              <li><code>barber</code>：理发师通知顾客——解决「理发师是否准备好接待」的问题；</li>
              <li><code>mutex</code>：保护等待人数——解决「多个顾客同时到来时，等待椅数量如何正确维护」的问题。</li>
            </ul>
          </div>
          <p><strong>容易出错的地方</strong>：</p>
          <ol>
            <li><strong>理发师不能先 P(mutex) 再 P(customers)</strong>：如果没有顾客，理发师可能持有 mutex 阻塞；新顾客无法进入临界区登记并通知理发师，造成死锁。应先等待 <code>customers</code>，再短暂申请 <code>mutex</code> 更新 waiting。</li>
            <li><strong>检查和修改 waiting 必须互斥</strong>：否则多个顾客可能同时判断还有空椅，造成等待人数超过 N。</li>
            <li><strong>等待椅满时也必须 V(mutex)</strong>：否则离开的顾客会一直占有互斥锁，其他顾客无法进入临界区。</li>
            <li><strong>customers 与 waiting 不能混为一谈</strong>：<code>customers</code> 是计数信号量，记录待处理的顾客通知；<code>waiting</code> 是等待人数变量，记录等待椅上尚未被接走的顾客数。</li>
          </ol>
          <p><strong>考试总结</strong>：顾客进程执行 <code>P(mutex)</code>，若 <code>waiting &lt; N</code> 则 <code>waiting++</code>、<code>V(customers)</code>、<code>V(mutex)</code>，再 <code>P(barber)</code> 等待接待；若等待椅已满，则释放 <code>mutex</code> 并离开。理发师进程执行 <code>P(customers)</code> 等待顾客，再互斥地执行 <code>waiting--</code>，随后 <code>V(barber)</code> 通知顾客并开始理发。核心是<strong>顾客通知、理发师许可、等待人数互斥保护</strong>。</p>
          <h3 id="sec-ch2-classic-h5">信号量集机制</h3>
          <p><strong>(1) AND 型信号量集机制</strong>——基本思想：</p>
          <ul>
            <li>将进程在整个运行过程中需要的所有资源，一次性全部地分配给进程，待进程使用完后再一起释放；</li>
            <li>对若干个临界资源的分配，采取原子操作方式：要么全部分配到进程，要么一个也不分配；</li>
            <li>为此，在 wait 操作中增加了一个「AND」条件，故称为 AND 同步。</li>
          </ul>
          <pre class="code"><code>function Swait(var S1, S2, …, Sn: semaphore)
Begin
    if (S1 &gt;= 1 and … and Sn &gt;= 1)
        for i := 1 to n do Si := Si - 1;
    else
        Place the process in the queue associated with
        the first Si found with Si &lt; 1, and goto the beginning of Swait.
end

function Ssignal(var S1, S2, …, Sn: semaphore)
Begin
    for i := 1 to n do
        Si := Si + 1;
        Remove all process waiting in the queue associated with Si into the ready queue.
end</code></pre>
          <p><strong>应用示例 1：生产者-消费者问题</strong>——Swait(empty, mutex) 一次性同时申请空缓冲区与缓冲池使用权，避免 wait 顺序错误：</p>
          <pre class="code"><code>Producer:
  repeat
      produce an item in nextp;
      Swait(empty, mutex);
      Buffer(in) := nextp;
      in := (in + 1) mod n;
      Ssignal(mutex, full);
  until false
Consumer:
  repeat
      Swait(full, mutex);
      nextc := Buffer(out);
      out := (out + 1) mod n;
      Ssignal(mutex, empty);
      consume the item nextc;
  until false</code></pre>
          <p><strong>应用示例 2：哲学家进餐问题</strong>——Swait(chopsticks[i], chopsticks[(i+1) mod 5]) 原子地拿两只筷子，杜绝「一人一只」的死锁局面。</p>
          <p><strong>(2) 一般信号量集机制</strong>——基本思想：在 AND 型信号量基础上，<strong>一次可申请多个单位资源</strong>。Swait(S1, t1, d1, …, Sn, tn, dn)：当 Si ≥ ti（i=1..n）时才允许把 Si 减 di；Ssignal(S1, d1, …, Sn, dn) 把 Si 加 di。<strong>应用实例：读者写者问题</strong>——RN 为允许读者进程上限：</p>
          <pre class="code"><code>VAR RN : integer;
    L, mutex : semaphore := RN, 1;
Parbegin
  Reader:
  begin
      repeat
          Swait(L, 1, 1, mutex, 1, 0);   // 读者占 1 个名额；mutex 只做判定(减 0)
          perform read operation;
          Ssignal(L, 1);
      until false
  end
  Writer:
  begin
      repeat
          Swait(mutex, 1, 1, L, RN, 0);  // 有写者时要求读者数为 0(RN 个名额全空)
          perform write operation;
          Ssignal(mutex, 1);
      until false
  end
Parend</code></pre>
          <p>问题分析：可否再简化程序？（L 与 RN 两个信号量的判据可进一步合并——留作思考。）</p>
          <h4>简化方案：合并为一个信号量</h4>
          <p>在<strong>只要求读写互斥、允许多个读者并发，且不额外要求写者优先或严格公平</strong>的前提下，可以只保留一个一般信号量 <code>L</code>，初值设为允许同时读者数 <code>RN</code>。把 <code>RN</code> 个可用名额看作一个资源池：每个读者申请 1 个名额；写者必须一次性申请全部 <code>RN</code> 个名额。</p>
          <pre class="code"><code>VAR L : semaphore := RN;

Parbegin
  Reader:
  begin
      repeat
          Swait(L, 1, 1);       // 申请 1 个读者名额
          perform read operation;
          Ssignal(L, 1);        // 归还 1 个名额
      until false
  end

  Writer:
  begin
      repeat
          Swait(L, RN, RN);     // 原子地申请全部 RN 个名额
          perform write operation;
          Ssignal(L, RN);       // 一次性归还全部名额
      until false
  end
Parend</code></pre>
          <p><strong>为什么可行：</strong></p>
          <ul>
            <li><strong>读者进入</strong>：<code>Swait(L, 1, 1)</code> 只申请 1 个名额，因此最多有 <code>RN</code> 个读者同时执行。</li>
            <li><strong>写者进入</strong>：<code>Swait(L, RN, RN)</code> 要求 <code>L ≥ RN</code>，即全部名额都空闲；一般信号量集的申请与扣减是原子操作，因此写者进入后 <code>L = 0</code>，其他读者和写者都无法进入。</li>
            <li><strong>写者退出</strong>：<code>Ssignal(L, RN)</code> 归还全部名额，之后读者或写者才能继续竞争。</li>
          </ul>
          <p><strong>适用边界：</strong>这个单信号量方案能保证读写互斥和多个读者并发，但不保证写者优先。若读者不断到来，写者可能长期等不到全部 <code>RN</code> 个名额。原方案中的 <code>mutex</code> 还承担了写者等待时关闭读者入口的作用；若题目要求保留这一行为或要求公平性，就不能直接删掉它，应保留入口控制或另加公平排队机制。</p>
          <table class="tbl"><thead><tr><th>机制</th><th>一次申请的条件</th><th>适合解决的问题</th></tr></thead><tbody>
          <tr><td><strong>AND 型信号量集</strong></td><td>要求所有相关信号量都至少有 1 个单位，全部满足才一次性分配</td><td>进程必须同时拿到多种资源，否则任何一种都不能先占有，避免部分持有后互相等待。</td></tr>
          <tr><td><strong>一般信号量集</strong></td><td>对每个资源指定需求阈值 <code>ti</code> 与实际扣减量 <code>di</code>，满足 <code>Si ≥ ti</code> 才原子执行扣减</td><td>一次申请多种资源或同类资源的多个单位，条件比 AND 型更灵活。</td></tr></tbody></table>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-ipc',
      heading: '5. 进程通信',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>进程间通信的基本概念</strong>（Inter Process Communication, IPC）：进程通信指进程之间的信息交换，其所交换的信息量，少者是一个状态或数值，多者则是成千上万个字节。</p>
          <p><strong>高级通信</strong>的三要素：</p>
          <ul>
            <li><strong>通信链路</strong>：点对点/多点/广播；单向/双向；有容量（链路带缓冲区）/无容量（发送方和接收方需自备缓冲区）；</li>
            <li><strong>数据格式</strong>：字节流——各次发送之间的分界在接收时不被保留、没有格式；报文——各次发送之间的分界在接收时被保留，通常有格式（如表示类型），定长/不定长报文，可靠报文/不可靠报文；</li>
            <li><strong>收发操作的同步方式</strong>：发送阻塞（直到被链路容量或接收方所接受）和不阻塞（失败时立即返回）；接收阻塞（直到有数据可读）和不阻塞（无数据时立即返回）；由事件驱动收发——在允许发送或有数据可读时，才做发送和接收操作。</li>
          </ul>
          <h4>共享存储器系统</h4>
          <p><strong>基本思想</strong>：相互通信的进程共享数据结构或共享存储区，进程之间通过这些空间进行通信。<strong>实现过程</strong>：① 进程申请一片内存，拿到内存描述符；② 如果已分配过，直接获得内存描述符；③ 利用内存描述符将内存连接到本进程；④ 读写。<strong>共享存储区的访问同步</strong>：共享存储区的资源共享问题（需进程自行用同步机制保证互斥）。</p>
          <p><strong>分类</strong>：基于共享数据结构的通信方式；基于共享存储区的通信方式。<strong>特点</strong>：适合大量的数据快速交换；程序员负担重。</p>
          <h4>消息通信系统</h4>
          <p><strong>基本思想</strong>：进程间的数据交换，以格式化的消息（message）为单位进行通信。</p>
          <ul>
            <li><strong>直接通信</strong>：信息直接传递给接收方——发送时指定接收方的地址或标识，也可以指定多个接收方或广播式地址；接收时允许接收来自任意发送方的消息，并在读出消息的同时获取发送方的地址。OS 提供两个通信原语：发送进程 <code>Send(receiver, msg)</code>，接收进程 <code>Receive(sender, msg)</code>；</li>
            <li><strong>间接通信</strong>：借助于收发双方进程之外的共享数据结构作为通信中转，如消息队列（信箱 mailbox），通常收方和发方的数目可以是任意的。发送进程 <code>Send(mailbox, msg)</code>，接收进程 <code>Receive(mailbox, msg)</code>。</li>
          </ul>
          <h3 id="sec-ch2-ipc-h3">消息传递：直接通信与间接通信</h3>
<svg class="fig" viewBox="0 0 760 205" role="img" aria-label="直接通信由发送进程指定接收进程，间接通信通过消息邮箱中转">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="180" y="20" font-size="14" font-weight="700">直接通信</text>
<rect x="20" y="46" width="130" height="60" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="85" y="72" font-weight="700">进程 P1</text><text x="85" y="91">Send(P2, msg)</text>
<rect x="230" y="46" width="130" height="60" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="295" y="72" font-weight="700">进程 P2</text><text x="295" y="91">Receive(P1, msg)</text>
<path d="M150 76 H227" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
<text x="570" y="20" font-size="14" font-weight="700">间接通信</text>
<rect x="400" y="46" width="112" height="60" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="456" y="72" font-weight="700">进程 P1</text><text x="456" y="91">Send(M, msg)</text>
<rect x="545" y="46" width="112" height="60" rx="9" style="fill:var(--panel);stroke:var(--warn)"/><text x="601" y="72" font-weight="700">Mailbox M</text><text x="601" y="91">消息队列</text>
<rect x="680" y="46" width="72" height="60" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="716" y="72" font-weight="700">P2</text><text x="716" y="91">Receive</text>
<path d="M512 76 H542 M657 76 H677" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
<text x="380" y="150" font-size="12">直接方式：发送/接收原语指定对端进程标识</text><text x="380" y="174" font-size="12">间接方式：发送方和接收方通过共享信箱或消息队列交换消息</text>
</g></svg>
<p class="fig-cap">图 2-19　直接通信指定进程端点；间接通信借助信箱或消息队列中转</p>
          <h3 id="sec-ch2-ipc-h4">消息格式与阻塞/非阻塞收发</h3>
          <p>消息通常可抽象为<strong>信首 HEAD + 信体 BODY</strong>：信首携带消息类型、长度、发送方/接收方或控制信息；信体携带真正交换的数据。具体字段由操作系统和通信协议决定，不要求所有系统采用完全相同的消息格式。</p>
          <svg class="fig" viewBox="0 0 760 120" role="img" aria-label="消息由信首和信体两部分组成">
          <g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
          <rect x="40" y="25" width="210" height="58" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.5"/><text x="145" y="50" font-weight="700">信首 HEAD</text><text x="145" y="68" font-size="11">类型 · 长度 · 标识 · 控制信息</text>
          <rect x="250" y="25" width="470" height="58" rx="8" style="fill:var(--panel-2);stroke:var(--ok);stroke-width:1.5"/><text x="485" y="50" font-weight="700">信体 BODY</text><text x="485" y="68" font-size="11">消息携带的实际数据内容</text>
          </g></svg>
          <p class="fig-cap">图 2-20　消息结构的概念划分</p>
          <table class="tbl"><thead><tr><th>操作</th><th>阻塞方式</th><th>非阻塞方式</th></tr></thead><tbody>
          <tr><td><strong>发送</strong></td><td>发送方等待消息被接收或被通信链路接受（具体语义由系统定义）</td><td>提交消息后立即返回，后续由系统完成传递</td></tr>
          <tr><td><strong>接收</strong></td><td>没有可接收消息时，接收方等待</td><td>没有消息时立即返回，由程序稍后重试或等待事件通知</td></tr></tbody></table>
          <p>发送与接收可以分别选择阻塞或非阻塞，因而形成不同组合。发送阻塞、接收阻塞时，双方可能在消息交接点进行同步；发送非阻塞、接收阻塞则常见于生产者提交消息、消费者等待消息的模式。</p>
          <p><strong>信箱分类</strong>：公有信箱、私有信箱、共享信箱。<strong>特点</strong>：操作系统隐藏通信细节；通信程序简单；可以跨网络传输；灵活。<strong>进程同步</strong>：发送阻塞、接收阻塞；发送不阻塞、接收阻塞；发送不阻塞、接收不阻塞。（3) 消息缓冲队列通信源于 Hansan 的 RC4000 系统。</p>
          <h4>管道通信系统</h4>
          <p><strong>基本思想</strong>：管道在使用方式上像一个文件式的字节流缓冲区，写端把连续字节写入管道，读端按顺序读出。传统课件用「管道文件」和磁盘示意图帮助理解文件式接口；但在 Linux/openEuler 中，匿名管道由<strong>内核维护的有限缓冲区</strong>实现，并不是把数据持久化写入磁盘的普通文件。UNIX 首创了管道通信机制。</p>
          <p><strong>同步与互斥</strong>：管道为空时，读者可能阻塞等待；管道写满时，写者可能阻塞等待。内核负责保护缓冲区并协调并发读写。读写两端可以并发工作，不能简单理解为「同一时刻只能有一个方向读或写」；具体管道是否单向、是否支持双向通信，取决于系统提供的管道类型。</p>
          <p><strong>Windows 操作系统的管道通信</strong>：Windows Server 2003 提供无名管道和命名管道两种管道机制；利用 CreatePipe 可创建无名管道并得到两个读写句柄；利用 ReadFile 和 WriteFile 可并行无名管道的读写。</p>
          <table class="tbl"><thead><tr><th>类型</th><th>标识方式</th><th>常见通信对象</th></tr></thead><tbody>
          <tr><td><strong>无名管道</strong></td><td>由创建调用返回读写句柄，没有可供任意进程查找的名称</td><td>通常用于有亲缘关系、能够继承句柄的进程</td></tr>
          <tr><td><strong>命名管道</strong></td><td>通过系统命名空间中的名称定位</td><td>可供没有亲缘关系的进程建立通信；具体读写方向和并发能力由系统实现决定</td></tr></tbody></table>
          <h3 id="sec-ch2-ipc-h1">openEuler 的管道（Pipe）通信</h3>
          <p><strong>基本思想</strong>：openEuler/Linux 管道提供文件描述符式的读写接口。匿名管道通常由相关进程继承读写端；命名管道则可通过文件系统中的名称让无亲缘关系的进程建立通信。管道内部由内核维护有限缓冲区，数据按字节流顺序传递。</p>
          <p><strong>实现技术</strong>：进程 A 与进程 B 通过读写端文件描述符访问同一内核管道缓冲区。OS 负责保护缓冲区状态并协调读写：管道为空时读者可能阻塞，管道写满时写者可能阻塞。读端和写端可以并发工作；这里的「互斥」是指内核必须避免缓冲区内部状态被并发操作破坏，而不是要求读、写两个方向只能轮流运行。</p>
          <p>这一设计与 UNIX 的管道一致：管道由内核维护的有限缓冲区实现，读端和写端通过文件描述符引用；具体容量由系统配置，不应把 4 kB 当作所有系统都固定不变的常量。</p>
          <h3 id="sec-ch2-ipc-h2">共享存储、消息传递与管道对比</h3>
<svg class="fig" viewBox="0 0 760 280" role="img" aria-label="共享存储消息传递和管道通信三种进程通信方式">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="380" y="20" font-size="14" font-weight="700">进程间通信的三种典型路径</text>
<g><rect x="20" y="42" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="82" y="71">进程 A</text><rect x="305" y="42" width="150" height="48" rx="8" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="380" y="71">共享内存区</text><rect x="615" y="42" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="677" y="71">进程 B</text><path d="M145 66 H302 M458 66 H612" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/><text x="380" y="108" font-size="11" style="fill:var(--ink-2)">双方直接读写同一片共享区域；同步与互斥通常要另外处理</text></g>
<g><rect x="20" y="130" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="82" y="159">发送进程</text><rect x="305" y="130" width="150" height="48" rx="8" style="fill:var(--panel);stroke:var(--warn);stroke-width:1.7"/><text x="380" y="159">消息队列 / 信箱</text><rect x="615" y="130" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="677" y="159">接收进程</text><path d="M145 154 H302 M458 154 H612" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/><text x="380" y="196" font-size="11" style="fill:var(--ink-2)">OS 负责消息排队、传递和收发同步</text></g>
<g><rect x="20" y="218" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="82" y="247">写进程</text><rect x="305" y="218" width="150" height="48" rx="8" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.7"/><text x="380" y="247">内核管道缓冲区</text><rect x="615" y="218" width="125" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="677" y="247">读进程</text><path d="M145 242 H302 M458 242 H612" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/></g>
</g></svg>
<p class="fig-cap">图 2-21　共享存储由进程直接访问共享区，消息传递和管道则通过 OS 管理的中间机制交换数据</p>
<table class="tbl"><thead><tr><th>方式</th><th>数据如何传递</th><th>同步责任</th><th>适用特点</th></tr></thead><tbody>
<tr><td><strong>共享存储</strong></td><td>双方读写同一片内存区域</td><td>应用通常需要自行设计同步与互斥</td><td>数据量大、交换速度快，但编程责任较重</td></tr>
<tr><td><strong>消息传递</strong></td><td>通过 Send / Receive 发送格式化消息</td><td>OS 可提供阻塞/非阻塞等收发语义</td><td>接口清晰、便于跨主机通信，适合消息式协作</td></tr>
<tr><td><strong>管道</strong></td><td>写端写入字节流，读端按顺序读取</td><td>OS 管理缓冲区；写满等待、读空等待</td><td>适合有先后关系的数据流，常见于父子进程或命令流水线</td></tr></tbody></table>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-thread',
      heading: '6. 线程',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch2-thread-h1">线程的基本概念</h3>
          <p><strong>(1) 线程的引入</strong>——传统进程的两个基本属性：</p>
          <ul>
            <li><strong>拥有资源的独立单位</strong>：每个进程分配一个虚拟地址空间，保存进程映像，控制一些资源（文件、I/O 设备），有状态、优先级；</li>
            <li><strong>调度和分派的基本单位</strong>：分配 CPU。</li>
          </ul>
          <p>导致的不利后果：身形笨重，管理和运行资源开销大；限制并发度，多道程序设计道数不能太高。于是把进程的两个基本属性<strong>分解</strong>：资源独立单位仍归进程，调度分派单位交给线程。</p>
          <p><strong>线程概念</strong>：有时称轻量级进程；进程中的一个轻型运行实体；是一个 CPU 调度和分派的基本单位；可并发执行；共享进程资源。</p>
          <p><strong>(3) 线程的开销</strong>：线程控制块（TCB）；寄存器状态、堆栈、局部变量拷贝；线程运行状态（就绪、阻塞、执行）；可以创建、撤消另一个线程；优先级与信号屏蔽。</p>
          <p><strong>(4) 引入线程的好处</strong>：</p>
          <ul>
            <li>创建一个新线程花费时间少（结束亦如此）；</li>
            <li>两个线程的切换花费时间少；</li>
            <li>同一进程内的线程共享内存和文件，因此它们之间相互通信无须调用内核；</li>
            <li>适合多处理机系统。</li>
          </ul>
          <h3 id="sec-ch2-thread-h2">线程的实现方式</h3>
          <p>三种实现：内核支持线程（Windows 2000/XP、Macintosh 和 OS/2）；用户级线程（一些数据库管理系统如 infomix）；两者结合方法（Solaris、Linux）。</p>
          <h3 id="sec-ch2-thread-h5">用户级、内核级与组合线程模型</h3>
<svg class="fig" viewBox="0 0 760 250" role="img" aria-label="用户级线程、内核级线程和组合线程模型的映射关系">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="11">
<text x="126" y="20" font-size="14" font-weight="700">用户级线程</text>
<rect x="18" y="34" width="216" height="190" rx="9" style="fill:var(--panel);stroke:var(--line)"/>
<rect x="38" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="64" y="72">T1</text><rect x="100" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="126" y="72">T2</text><rect x="162" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="188" y="72">T3</text>
<path d="M64 84 L126 112 M126 84 V112 M188 84 L126 112" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<rect x="70" y="112" width="112" height="34" rx="6" style="fill:var(--warn);opacity:.85"/><text x="126" y="134" fill="white">一个内核调度实体</text><path d="M126 146 V168" style="stroke:var(--ink-3);stroke-width:1.4"/>
<rect x="70" y="168" width="112" height="34" rx="6" style="fill:var(--ok);opacity:.85"/><text x="126" y="190" fill="white">CPU</text><text x="126" y="217" style="fill:var(--ink-2)">内核看不到单个 ULT</text>

<text x="380" y="20" font-size="14" font-weight="700">内核级线程</text>
<rect x="272" y="34" width="216" height="190" rx="9" style="fill:var(--panel);stroke:var(--line)"/>
<rect x="290" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="316" y="72">T1</text><rect x="354" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="380" y="72">T2</text><rect x="418" y="52" width="52" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="444" y="72">T3</text>
<path d="M316 84 V112 M380 84 V112 M444 84 V112" style="stroke:var(--ink-3);stroke-width:1.4"/>
<rect x="290" y="112" width="52" height="34" rx="5" style="fill:var(--warn);opacity:.85"/><text x="316" y="134" fill="white">K1</text><rect x="354" y="112" width="52" height="34" rx="5" style="fill:var(--warn);opacity:.85"/><text x="380" y="134" fill="white">K2</text><rect x="418" y="112" width="52" height="34" rx="5" style="fill:var(--warn);opacity:.85"/><text x="444" y="134" fill="white">K3</text>
<path d="M316 146 V168 M380 146 V168 M444 146 V168" style="stroke:var(--ink-3);stroke-width:1.4"/>
<rect x="290" y="168" width="52" height="34" rx="5" style="fill:var(--ok);opacity:.85"/><text x="316" y="190" fill="white">CPU</text><rect x="354" y="168" width="52" height="34" rx="5" style="fill:var(--ok);opacity:.85"/><text x="380" y="190" fill="white">CPU</text><rect x="418" y="168" width="52" height="34" rx="5" style="fill:var(--ok);opacity:.85"/><text x="444" y="190" fill="white">CPU</text><text x="380" y="217" style="fill:var(--ink-2)">内核逐个感知并调度 KLT</text>

<text x="634" y="20" font-size="14" font-weight="700">组合模型</text>
<rect x="526" y="34" width="216" height="190" rx="9" style="fill:var(--panel);stroke:var(--line)"/>
<rect x="542" y="52" width="48" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="566" y="72">T1</text><rect x="596" y="52" width="48" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="620" y="72">T2</text><rect x="650" y="52" width="48" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="674" y="72">T3</text>
<path d="M566 84 L592 112 M620 84 V112 M674 84 L648 112" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<rect x="562" y="112" width="56" height="34" rx="5" style="fill:var(--warn);opacity:.85"/><text x="590" y="134" fill="white">K1</text><rect x="650" y="112" width="56" height="34" rx="5" style="fill:var(--warn);opacity:.85"/><text x="678" y="134" fill="white">K2</text>
<path d="M590 146 V168 M678 146 V168" style="stroke:var(--ink-3);stroke-width:1.4"/>
<rect x="562" y="168" width="56" height="34" rx="5" style="fill:var(--ok);opacity:.85"/><text x="590" y="190" fill="white">CPU</text><rect x="650" y="168" width="56" height="34" rx="5" style="fill:var(--ok);opacity:.85"/><text x="678" y="190" fill="white">CPU</text><text x="634" y="217" style="fill:var(--ink-2)">多个 ULT 映射到若干 KLT</text>
</g></svg>
<p class="fig-cap">图 2-22　用户级线程由用户库管理；内核级线程由内核调度；组合模型在两层之间建立映射</p>
<p>注意：这是线程实现模型的概念对比。课件所列的历史组合模型不等于现代 Linux 的实现；openEuler 使用 NPTL 内核级线程模型，线程实体由内核参与调度。</p>
          <p><strong>(1) 内核支持线程</strong>：在内核的支持下运行——无论是用户进程中的线程，还是系统进程中的线程，它们的创建、撤消和切换等也依靠内核实现。在内核空间为每一个内核支持线程设置了一个线程控制块，内核是根据该控制块而感知某线程的存在的，并对其加以控制。</p>
          <p>若系统中设置的是内核支持线程，则<strong>以线程为单位进行调度</strong>。在采用轮转法调度时，各个线程轮流执行一个时间片。假定进程 A 中只有一个内核支持线程，而进程 B 中有 100 个内核支持线程，此时进程 B 可以获得的 CPU 时间是进程 A 的 100 倍，且进程 B 可使 100 个系统调用并发工作。</p>
          <ul>
            <li>优点：对多处理器，核心可以同时调度同一进程的多个线程；阻塞是在线程一级完成；核心例程是多线程的；</li>
            <li>缺点：在同一进程内的线程切换调用内核，导致速度下降。</li>
          </ul>
          <p><strong>(2) 用户级线程</strong>：仅存在于用户空间中。对这种线程的创建、撤消、线程之间的同步与通信等功能，都无须利用系统调用来实现；用户级线程的切换通常发生在一个应用进程的诸多线程之间，同样无须内核的支持。可以为一个应用程序建立多个用户级线程，一个系统中用户级线程的数目可达数百个至数千个；由于这些线程的任务控制块都设置在用户空间，线程所执行的操作也无须内核的帮助，<strong>内核完全不知道用户级线程的存在</strong>。</p>
          <p>对于设置了用户级线程的系统，其调度仍以进程为单位进行。在采用轮转调度算法时，假如进程 A 中包含一个用户级线程，而进程 B 中含有 100 个用户级线程，进程 A 中线程的运行时间将是进程 B 中各线程运行时间的 100 倍。</p>
          <ul>
            <li>优点：线程切换不调用核心；调度是应用程序特定的——可以选择最好的算法；ULT 可运行在任何操作系统上（只需要线程库）；</li>
            <li>缺点：大多数系统调用是阻塞的，核心阻塞进程，故进程中所有线程将被阻塞；核心只将处理器分配给进程，同一进程中的两个线程不能同时运行于两个处理器上。</li>
          </ul>
          <h3 id="sec-ch2-thread-h3">openEuler 的线程实现（NPTL）</h3>
          <p>openEuler 采用<strong>内核级线程模型</strong>（与 Linux 相同）：用户空间的线程库是 POSIX 标准线程库 <strong>NPTL</strong>（Native POSIX Thread Library）。</p>
          <h3 id="sec-ch2-thread-h6">NPTL 从线程 API 到内核调度</h3>
<svg class="fig" viewBox="0 0 760 190" role="img" aria-label="pthread_create经NPTL和clone系统调用进入内核创建线程并由调度器分配CPU">
<defs><marker id="os2-nptl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="18" y="46" width="150" height="72" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="93" y="73" font-weight="700">应用程序</text><text x="93" y="95">pthread_create()</text>
<rect x="210" y="46" width="150" height="72" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="285" y="73" font-weight="700">NPTL 线程库</text><text x="285" y="95">准备线程属性/栈</text>
<rect x="402" y="46" width="150" height="72" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="477" y="73" font-weight="700">系统调用</text><text x="477" y="95">clone()</text>
<rect x="594" y="46" width="148" height="72" rx="9" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="668" y="73" font-weight="700">内核调度器</text><text x="668" y="95">创建并调度线程</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#os2-nptl-arrow)"><path d="M168 82 H207"/><path d="M360 82 H399"/><path d="M552 82 H591"/></g>
<text x="380" y="148" font-size="11">线程拥有独立的寄存器现场和栈；同一进程内线程共享地址空间、打开文件等进程资源</text>
<text x="380" y="170" font-size="11" style="fill:var(--ink-2)">pthread_join() 等待线程结束；pthread_exit() 结束当前线程</text>
</g></svg>
<p class="fig-cap">图 2-23　NPTL 提供 POSIX 线程 API，并通过系统调用请求内核创建和调度线程</p>
          <ul>
            <li><strong>调用链</strong>：用户调用 NPTL 提供的 pthread API（<code>pthread_create</code> 等）→ 线程库完成对 openEuler 系统调用接口的调用 → 内核创建/管理内核调度的线程实体（Linux 内核用 <code>clone()</code> 实现，线程与进程共用 task_struct）；</li>
            <li><strong>状态</strong>：线程实体经历创建、就绪、运行、阻塞和终止等状态；课件图中标出的 1～6 是状态转换编号，不是六种不同状态；</li>
            <li><strong>线程库 API 与进程原语的对应</strong>：</li>
          </ul>
          <table class="tbl">
            <thead><tr><th>基本控制</th><th>线程库 API</th><th>进程原语</th></tr></thead>
            <tbody>
              <tr><td>创建</td><td><code>pthread_create()</code></td><td><code>fork()</code> / <code>clone()</code></td></tr>
              <tr><td>终止</td><td><code>pthread_exit()</code></td><td><code>exit()</code></td></tr>
              <tr><td>等待回收</td><td><code>pthread_join()</code></td><td><code>wait()</code></td></tr>
              <tr><td>获取 ID</td><td><code>pthread_self()</code></td><td><code>getpid()</code></td></tr>
            </tbody>
          </table>
          <p>由于是内核级线程，同一进程的多个线程可以被内核同时调度到多个 CPU 上——这正是前面「内核支持线程」一节所说的优点。</p>
          <h3 id="sec-ch2-thread-h4">进程与线程、用户级与内核级线程辨析</h3>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="一个进程内部包含多个共享资源但各自拥有执行现场的线程">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="28" y="18" width="704" height="192" rx="12" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.8"/>
<text x="380" y="43" font-size="15" font-weight="700">进程 P：拥有资源的基本单位</text>
<rect x="54" y="58" width="652" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--line)"/><text x="380" y="87" font-size="12">共享：地址空间 · 代码/数据/堆 · 打开的文件 · 进程资源</text>
<g font-size="12">
<rect x="58" y="126" width="190" height="62" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="153" y="150" font-weight="700">线程 T1</text><text x="153" y="171" font-size="11">PC / 寄存器 / 栈</text>
<rect x="285" y="126" width="190" height="62" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="380" y="150" font-weight="700">线程 T2</text><text x="380" y="171" font-size="11">PC / 寄存器 / 栈</text>
<rect x="512" y="126" width="190" height="62" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="607" y="150" font-weight="700">线程 T3</text><text x="607" y="171" font-size="11">PC / 寄存器 / 栈</text>
</g></g></svg>
<p class="fig-cap">图 2-24　同一进程内线程共享进程资源，但每个线程有自己的执行现场和栈</p>
<table class="tbl"><thead><tr><th>比较</th><th>进程</th><th>线程</th></tr></thead><tbody>
<tr><td>核心定位</td><td>资源分配与保护的基本单位</td><td>CPU 调度和分派的基本单位</td></tr>
<tr><td>资源归属</td><td>拥有独立地址空间和资源集合</td><td>共享所属进程的地址空间和大部分资源</td></tr>
<tr><td>独立执行现场</td><td>有自己的进程状态与上下文</td><td>有自己的程序计数器、寄存器和栈</td></tr>
<tr><td>创建/切换开销</td><td>通常较大，需要建立或切换进程资源环境</td><td>通常较小，同一进程内线程共享资源</td></tr>
<tr><td>故障影响</td><td>地址空间隔离通常更强</td><td>一个线程错误访问共享地址空间，可能影响整个进程</td></tr></tbody></table>
<table class="tbl"><thead><tr><th>比较</th><th>用户级线程 ULT</th><th>内核级线程 KLT</th></tr></thead><tbody>
<tr><td>内核是否感知</td><td>内核通常只看到进程，看不到进程内的 ULT</td><td>内核为线程建立控制信息并参与调度</td></tr>
<tr><td>线程切换</td><td>可在用户态由线程库完成，通常较快</td><td>需要进入内核进行调度，开销相对较大</td></tr>
<tr><td>阻塞系统调用</td><td>可能导致整个进程中的 ULT 一起阻塞</td><td>通常只阻塞发起调用的线程</td></tr>
<tr><td>多核并行</td><td>单个进程中的多个 ULT 通常不能被内核分别调度到多个 CPU</td><td>同一进程的多个 KLT 可以在多个 CPU 上并行执行</td></tr></tbody></table>
<div class="callout key"><p class="callout-h">最重要的记忆句</p><p>进程「拥有资源」，线程「使用 CPU」；线程共享进程资源，但不共享彼此的程序计数器、寄存器和栈。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-osrun',
      heading: '7. 补充材料：OS 的运行',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>(1) 操作系统如何实现对计算机的控制</strong>：计算机系统架构下，程序运行与操作系统运行的关系为：操作系统初始化 → 运行应用程序 → 正常时执行普通代码 → 特殊时调用 OS 代码（如 block()、open() 等系统调用），用户程序通过调用 OS 内核代码获得服务。</p>
          <p><strong>(2) 指令系统</strong>：</p>
          <ul>
            <li>访问存储器指令：处理器和存储器间数据传送；</li>
            <li>I/O 指令：处理器和 I/O 模块间数据传送和命令发送；</li>
            <li>算术逻辑指令（数据处理指令）：执行数据算术和逻辑操作；</li>
            <li>控制转移指令：指定一个新的指令的执行起点；</li>
            <li>处理器控制指令：修改处理器状态，改变处理器工作方式。</li>
          </ul>
          <p><strong>特权指令和非特权指令</strong>：<strong>特权指令</strong>——权限级别较高的指令，只能由操作系统使用，例如 I/O 和处理器控制指令（<code>IN AL, 3FH</code>、<code>OUT 80H, AL</code>）；<strong>非特权指令</strong>——权限级别较低的指令，任何程序都可以使用，例如数据传送指令、算术逻辑运算及跳转指令等。两者构成完整的指令集。<strong>特权指令只允许在系统态执行</strong>：用户态程序若试图执行特权指令，会触发处理器异常并转入内核处理；用户程序正常请求操作系统服务，则通过系统调用/访管指令进入内核。使用多道程序设计技术的计算机指令系统必须区分特权指令和非特权指令。</p>
          <p><strong>(3) 系统态和用户态</strong>：根据运行程序对资源和机器指令的使用权限将处理器设置为不同状态。将处理器工作状态划分为系统态（管态）和用户态（目态）：</p>
          <ul>
            <li><strong>系统态</strong>：操作系统管理程序运行的状态，较高的特权级别，又称为特权态（特态）、核心态、内核态、管态——可以运行所有指令（包括特权指令）；</li>
            <li><strong>用户态</strong>：用户程序运行时的状态，较低的特权级别，又称为普通态（普态）、目态——只可以运行非特权指令。</li>
          </ul>
          <p><strong>状态切换与特权指令的执行</strong>：用户态 → 系统态，执行特殊的<strong>访管（陷入）指令</strong>；系统态 → 用户态，执行特殊指令。特权指令在系统态下执行没有任何问题；在用户态下执行会引起<strong>处理器异常</strong>（处理器由用户态转为系统态），由异常处理程序（属于 OS 内核）接管。</p>
          <h3 id="sec-ch2-osrun-h1">用户态与系统态的切换流程</h3>
<svg class="fig" viewBox="0 0 760 250" role="img" aria-label="用户程序发起系统调用后通过陷入进入内核态，内核服务完成后返回用户态">
<defs><marker id="os2-mode-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="24" y="38" width="190" height="72" rx="10" style="fill:var(--panel-2);stroke:var(--ok);stroke-width:1.5"/><text x="119" y="64" font-weight="700">用户态</text><text x="119" y="86">应用程序执行普通指令</text>
<rect x="286" y="38" width="190" height="72" rx="10" style="fill:var(--panel-2);stroke:var(--warn);stroke-width:1.5"/><text x="381" y="64" font-weight="700">陷入 / 系统调用</text><text x="381" y="86">受控地请求内核服务</text>
<rect x="548" y="38" width="188" height="72" rx="10" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.5"/><text x="642" y="64" font-weight="700">系统态 / 内核态</text><text x="642" y="86">检查参数并执行内核服务</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#os2-mode-arrow)"><path d="M214 74 H283"/><path d="M476 74 H545"/></g>
<path d="M642 110 V166 H119 V113" style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#os2-mode-arrow)"/>
<text x="380" y="151" font-size="11">系统调用返回 / 中断或异常处理结束：恢复用户现场并返回用户态</text>
<rect x="88" y="190" width="584" height="42" rx="8" style="fill:var(--panel);stroke:var(--line)"/><text x="380" y="216">用户态不能直接执行特权指令；异常或外部中断也可使 CPU 转入内核处理</text>
</g></svg>
<p class="fig-cap">图 2-25　系统调用通过受控入口切换到内核态，服务结束后恢复用户态</p>
<p>要区分三种进入内核的原因：<strong>系统调用</strong>是程序主动请求操作系统服务；<strong>异常</strong>由当前指令执行引起，如非法指令或缺页；<strong>中断</strong>通常由外部设备或时钟事件发出。它们的来源不同，但都可能使处理器转入内核态，由内核相应处理程序接管。</p>
          <p><strong>(4) 实例：Intel x86 环保护机制</strong>：x86 提供 Ring0～Ring3 四个特权级，Ring0 权限最高，Ring3 权限最低；各级通过保护检查限制地址访问和 I/O 操作。课件中的典型划分为：Ring0——操作系统核心代码；Ring1——关键设备驱动程序和 I/O 处理例程；Ring2——其他受保护共享代码，如语言系统运行环境；Ring3——普通用户程序。</p>
          <h3 id="sec-ch2-osrun-h2">x86 的四级特权环</h3>
<svg class="fig" viewBox="0 0 760 205" role="img" aria-label="x86 Ring0到Ring3四级特权环，Ring0权限最高，Ring3权限最低">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="70" y="16" width="620" height="174" rx="18" style="fill:var(--panel-2);stroke:var(--ink-3);stroke-width:1.4"/><text x="380" y="43" font-size="15" font-weight="700">Ring 3 · 用户程序 · 最低特权级</text>
<rect x="145" y="58" width="470" height="112" rx="15" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.4"/><text x="380" y="82" font-size="14" font-weight="700">Ring 2 · 受保护共享代码</text>
<rect x="225" y="96" width="310" height="64" rx="12" style="fill:var(--panel-2);stroke:var(--ok);stroke-width:1.4"/><text x="380" y="119" font-size="13" font-weight="700">Ring 1 · 关键设备驱动 / I/O 例程</text>
<rect x="302" y="130" width="156" height="26" rx="7" style="fill:var(--warn);stroke:var(--warn)"/><text x="380" y="148" font-size="12" fill="white" font-weight="700">Ring 0 · OS 核心</text>
</g></svg>
<p class="fig-cap">图 2-26　Ring 0 权限最高，Ring 3 权限最低；权限边界用于隔离不同特权级代码</p>
<table class="tbl"><thead><tr><th>级别</th><th>课件中的典型用途</th><th>权限</th></tr></thead><tbody>
<tr><td>Ring 0</td><td>操作系统核心代码</td><td>最高，可执行特权指令</td></tr>
<tr><td>Ring 1</td><td>关键设备驱动程序和 I/O 处理例程</td><td>低于 Ring 0</td></tr>
<tr><td>Ring 2</td><td>其他受保护共享代码，如语言系统运行环境</td><td>低于 Ring 1</td></tr>
<tr><td>Ring 3</td><td>普通用户程序</td><td>最低，不能执行特权指令</td></tr></tbody></table>
<p>现代通用操作系统通常主要使用 Ring 0 和 Ring 3 两级：内核运行在 Ring 0，普通应用运行在 Ring 3；Ring 1、Ring 2 在很多系统中并未作为常规隔离层使用。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch2-exercise',
      heading: '8. 本章习题',
      blocks: [
        {
          type: 'html',
          html: `
          <p>修订版教材 P68：习题 2、4、6、8、11、17、18、23、25、26、28、33、36、41。</p>

          <h3 id="sec-ch2-exercise-h1">课程实际布置作业：第二章</h3>
          <p><strong>来源：</strong>Google Drive「操作系统」目录中的《操作系统第二章作业.pdf》扫描件。扫描件未标明教材页码，保留原题号 2、6、9、11、19、20、23。</p>
          <h4>第 2 题：试画出下面四条语句的前趋图</h4>
          <pre class="code"><code>S1: a = x + y
S2: b = z + 1
S3: c = a - b
S4: w = c + 1</code></pre>
          <p><strong>答案：</strong>前趋关系为 <code>S1 → S3</code>、<code>S2 → S3</code>、<code>S3 → S4</code>。S1 与 S2 之间没有数据依赖，可以并发执行；S3 必须等待 S1、S2 都完成；S4 必须等待 S3 完成。</p>
          <svg class="fig" viewBox="0 0 720 220" role="img" aria-label="前趋图：S1和S2汇合到S3，再到S4">
            <defs><marker id="ch2-assignment-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" text-anchor="middle" font-size="14" fill="var(--ink)">
              <circle cx="120" cy="55" r="31" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.8"/><text x="120" y="60" font-weight="700">S1</text>
              <circle cx="120" cy="165" r="31" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.8"/><text x="120" y="170" font-weight="700">S2</text>
              <circle cx="365" cy="110" r="31" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.8"/><text x="365" y="115" font-weight="700">S3</text>
              <circle cx="600" cy="110" r="31" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.8"/><text x="600" y="115" font-weight="700">S4</text>
              <path d="M151 63 L333 101 M151 157 L333 119 M396 110 H568" fill="none" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#ch2-assignment-arrow)"/>
              <text x="240" y="66" font-size="11" fill="var(--ink-3)">先完成</text><text x="240" y="157" font-size="11" fill="var(--ink-3)">先完成</text><text x="480" y="96" font-size="11" fill="var(--ink-3)">先完成</text>
            </g>
          </svg>
          <p><strong>解析：</strong>前趋图中的有向边表示“前一个结点必须完成，后一个结点才能开始”。S1 写入变量 a，S2 写入变量 b，二者互不读写对方的数据；S3 同时读取 a、b，所以必须等待 S1 和 S2；S4 读取 c，所以必须等待 S3。不要因为 S1、S2 都在图的左侧就额外画出二者之间的边。</p>
          <h4>第 6 题：试从动态性、并发性和独立性上比较进程和线程</h4>
          <table class="tbl"><thead><tr><th>比较维度</th><th>进程</th><th>线程</th></tr></thead><tbody>
            <tr><td>动态性</td><td>进程是程序的一次执行过程，具有创建、运行、暂停和撤销等生命周期，是资源分配的基本单位。</td><td>线程是进程中的一个执行流程，也具有创建、运行、阻塞和终止等状态，是处理机调度的基本单位。</td></tr>
            <tr><td>并发性</td><td>不同进程可以并发执行；同一进程内的多个线程也可以并发执行。</td><td>同一进程中的多个线程可以交替推进；在多核处理器上，满足条件时还可以真正并行。</td></tr>
            <tr><td>独立性</td><td>进程拥有相对独立的地址空间和资源，进程间隔离较强，通常需要 IPC 进行通信。</td><td>同一进程的线程共享地址空间和大部分资源，线程间通信方便，但一个线程错误地破坏共享数据可能影响其他线程。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>最重要的区分是：<strong>进程主要承担资源分配，线程主要承担执行与调度</strong>。线程并不是一个缩小版的独立进程；它依附于进程存在，共享进程的代码段、数据段和打开的文件等资源，但保留自己的程序计数器、寄存器和栈。</p>
          <h4>第 9 题：进程控制块的组织方式有哪几种？</h4>
          <p><strong>答案：</strong>常见组织方式有<strong>线性方式、链接方式和索引方式</strong>。</p>
          <ol><li><strong>线性方式：</strong>把 PCB 顺序存放在固定或连续的表格中，系统按表项查找进程。实现简单，但查找可能需要扫描较多表项，进程数量较大时效率较低。</li><li><strong>链接方式：</strong>把同一状态或同一类进程的 PCB 通过指针链接成队列，例如就绪队列、阻塞队列。进程状态改变时，把 PCB 从一个队列摘下，再插入另一个队列，便于插入和删除。</li><li><strong>索引方式：</strong>按进程状态、优先级等建立索引表，索引项指向相应 PCB 或 PCB 队列。查找对应状态的进程较快，但需要维护索引结构。</li></ol>
          <p><strong>易错点：</strong>线性、链接、索引描述的是 PCB 的组织/检索方式，不是进程的三种基本状态。</p>
          <h4>第 11 题：试说明进程在三种基本状态之间转换的典型原因</h4>
          <table class="tbl"><thead><tr><th>状态转换</th><th>典型原因</th></tr></thead><tbody>
            <tr><td>就绪 → 执行</td><td>处理机调度程序选中该进程，分配 CPU。</td></tr>
            <tr><td>执行 → 就绪</td><td>时间片用完、被更高优先级进程抢占，或发生需要重新调度的事件。</td></tr>
            <tr><td>执行 → 阻塞</td><td>进程请求 I/O、等待某个事件发生、等待尚不可用的资源或同步条件。</td></tr>
            <tr><td>阻塞 → 就绪</td><td>I/O 完成、等待的事件发生或所需资源变为可用，进程不再等待，但仍需等待 CPU 调度。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>阻塞表示“缺少某个事件或资源，当前不能继续”，就绪表示“除 CPU 外其他运行条件已经具备”。因此，阻塞进程等待的事件完成后通常先进入就绪态，不能直接认为它已经获得 CPU。三状态模型中没有“阻塞 → 执行”的直接转换。</p>
          <h4>第 19 题：为什么要在 OS 中引入线程？</h4>
          <p><strong>参考答案：</strong>引入线程是为了在进程内部实现更细粒度的并发，提高系统并发程度和资源利用率，同时降低程序并发执行的创建、撤销和切换开销。</p>
          <p><strong>解析：</strong>传统进程既是资源分配单位，又是调度单位。若一个应用有多个相互独立的活动，使用多个进程会重复建立地址空间、资源表等管理结构，进程切换也需要保存和恢复较多信息。引入线程后，一个进程可以包含多个执行流：它们共享进程的地址空间和大部分资源，却可以分别调度执行。这样既能让程序内部的多个任务并发推进，又能减少创建和切换的成本。例如浏览器可以让界面响应、网络加载和页面渲染分别由不同线程承担。</p>
          <h4>第 20 题：试说明线程具有哪些属性</h4>
          <ul><li><strong>轻型实体：</strong>线程拥有自己的线程控制块、程序计数器、寄存器集合和栈，但不独占进程的全部资源。</li><li><strong>独立调度和分派的基本单位：</strong>系统可以单独选择一个线程运行，并保存、恢复该线程的执行现场。</li><li><strong>可并发执行：</strong>同一进程中的多个线程可以交替执行；多核环境下还可能并行执行。</li><li><strong>共享进程资源：</strong>同一进程中的线程共享地址空间、代码、数据和打开的文件等资源。</li><li><strong>生命周期相对独立：</strong>线程可以创建、就绪、运行、阻塞和终止；一个线程阻塞不必然使同一进程中的其他线程全部阻塞，具体取决于线程实现方式。</li></ul>
          <p><strong>解析：</strong>回答线程属性时，要同时写出“共享什么”和“各自独有什么”：共享进程资源，但每个线程有自己的执行现场和栈。只写“线程共享资源”不够完整。</p>
          <h4>第 23 题：何谓用户级线程和内核支持线程？</h4>
          <table class="tbl"><thead><tr><th>比较项</th><th>用户级线程 ULT</th><th>内核支持线程 KLT</th></tr></thead><tbody>
            <tr><td>管理者</td><td>由用户空间的线程库创建、撤销、调度和切换，内核通常不知道线程的存在。</td><td>由操作系统内核管理，内核能够识别每个线程并进行调度。</td></tr>
            <tr><td>切换开销</td><td>通常较小，可在用户态完成线程切换，不必每次都陷入内核。</td><td>通常较大，线程管理和调度需要内核参与，可能发生模式切换。</td></tr>
            <tr><td>阻塞影响</td><td>若采用多对一映射，一个线程执行阻塞系统调用可能使整个进程阻塞。</td><td>一个线程阻塞时，内核仍可调度同一进程中的其他可运行线程。</td></tr>
            <tr><td>多处理机并行</td><td>纯用户级多对一模型通常不能把同一进程的多个线程同时分配到多个 CPU。</td><td>内核可把同一进程的多个线程分配到不同 CPU 上并行执行。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>判断 ULT/KLT 的关键是<strong>谁负责线程管理与调度</strong>，而不是线程运行在用户程序还是内核代码中。ULT 管理开销低、切换快，但内核看不见单个线程；KLT 能获得内核调度和多核并行支持，但管理开销较大。现代系统也可能采用用户线程库与内核线程结合的多对多实现。</p>
          <p class="callout key"><strong>本章作业总复习：</strong>前趋图考数据依赖；PCB 组织考“线性、链接、索引”；三状态转换要分清“等待事件”和“等待 CPU”；进程与线程重点记住资源分配单位与调度单位；ULT/KLT 重点比较管理者、切换开销、阻塞影响和多核并行能力。</p>
          `,
        },
      ],
    },
  ],
};

export default ch;
