/* 操作系统 · 第3章 处理机调度与死锁 —— 按课件顺序补充流程图、算法对比、计算辨析与死锁图解；依据 2025 版课件「补充资料/…/课件/2025/第03章 处理机调度与死锁.pdf」整理
 * （主体与 2014 版「附件/PPT-按章/3-1处理机进程调度(操作系统).pdf」+「3-2处理机进程死锁(操作系统).pdf」一致；
 *  新版在死锁专题前增补 3.4 openEuler 的进程/线程调度：调度策略、CFS、多核调度） */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch3',
  no: '第3章',
  title: '处理机调度与死锁',
  subtitle: '第 3 章 · 处理机调度与死锁',
  lede: `
  本章分<strong>进程调度</strong>与<strong>死锁</strong>两个专题。前半讲三级调度、六种调度算法（FCFS / SJF / FPF / 高响应比 / RR / 多级反馈队列）
        与实时调度（EDF、LLF）；后半讲死锁的定义、产生原因与四个必要条件，以及预防、避免（银行家算法）、检测解除三条应对路线。
        计算题（周转时间、响应比、银行家算法、安全性判定）是期末大题的常客。
`,
  toc: [
    { id: 'sec-ch3-concept', text: '1. 处理机调度的基本概念', level: 2 },
    { id: 'sec-ch3-concept-flow', text: '操作系统分配处理机的基本流程', level: 3 },
    { id: 'sec-ch3-concept-h1', text: '高级、中级、低级三级调度', level: 3 },
    { id: 'sec-ch3-concept-h2', text: '调度队列模型', level: 3 },
    { id: 'sec-ch3-concept-h3', text: '选择调度方式和衡量调度算法的性能', level: 3 },
    { id: 'sec-ch3-algo', text: '2. 调度算法', level: 2 },
    { id: 'sec-ch3-algo-h1', text: '先来先服务调度算法（FCFS）', level: 3 },
    { id: 'sec-ch3-algo-h2', text: '短作业/短进程优先调度算法（SJF/SPF）', level: 3 },
    { id: 'sec-ch3-algo-h3', text: '高优先权优先调度算法（FPF）', level: 3 },
    { id: 'sec-ch3-algo-h4', text: '高响应比优先调度算法', level: 3 },
    { id: 'sec-ch3-algo-h5', text: '时间片轮转调度算法（RR）', level: 3 },
    { id: 'sec-ch3-algo-h6', text: '多级反馈队列调度算法', level: 3 },
    { id: 'sec-ch3-realtime', text: '3. 实时调度', level: 2 },
    { id: 'sec-ch3-openeuler', text: '4. openEuler 的进程/线程调度（新版课件补充）', level: 2 },
    { id: 'sec-ch3-openeuler-h1', text: 'openEuler 进程调度策略', level: 3 },
    { id: 'sec-ch3-openeuler-h2', text: 'CFS 调度算法', level: 3 },
    { id: 'sec-ch3-openeuler-h3', text: '多核调度策略', level: 3 },
    { id: 'sec-ch3-deadlock', text: '5. 死锁的基本概念', level: 2 },
    { id: 'sec-ch3-prevent', text: '6. 预防死锁', level: 2 },
    { id: 'sec-ch3-avoid', text: '7. 避免死锁', level: 2 },
    { id: 'sec-ch3-avoid-h1', text: '安全状态与不安全状态', level: 3 },
    { id: 'sec-ch3-avoid-h2', text: '银行家算法', level: 3 },
    { id: 'sec-ch3-detect', text: '8. 死锁的检测和解除', level: 2 },
    { id: 'sec-ch3-exercise', text: '9. 本章习题', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch3-concept',
      heading: '1. 处理机调度的基本概念',
      blocks: [
        {
          type: 'html',
          html: `

          <h3 id="sec-ch3-concept-flow">操作系统分配处理机的基本流程</h3>
          <p>处理机分配不是简单地“CPU 空闲就随便挑一个进程”，而是先把合适的作业接纳进内存，再从就绪进程中选择一个，最后由分派程序完成处理机交接。进程获得 CPU 后，还会因为时间片用完、I/O 请求或执行结束而进入不同状态。</p>
          <svg class="fig" viewBox="0 0 760 330" role="img" aria-label="作业提交、调度、分派、运行以及阻塞和重新就绪的完整流程">
            <defs>
              <marker id="ch3-flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker>
              <marker id="ch3-flow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker>
            </defs>
            <g font-family="var(--font)" font-size="12" fill="var(--ink)">
              <g stroke="var(--hairline)" fill="var(--panel-2)" stroke-width="1.2">
                <rect x="18" y="26" width="112" height="46" rx="8"/><rect x="164" y="26" width="126" height="46" rx="8"/>
                <rect x="326" y="26" width="116" height="46" rx="8"/><rect x="478" y="26" width="148" height="46" rx="8"/>
                <rect x="478" y="130" width="148" height="52" rx="8"/><rect x="314" y="130" width="126" height="52" rx="8"/>
                <rect x="150" y="130" width="126" height="52" rx="8"/>
                <rect x="18" y="250" width="126" height="48" rx="8"/><rect x="176" y="250" width="126" height="48" rx="8"/>
                <rect x="334" y="250" width="126" height="48" rx="8"/><rect x="510" y="250" width="170" height="48" rx="8"/>
              </g>
              <g text-anchor="middle" font-weight="700">
                <text x="74" y="54">作业提交</text><text x="227" y="54">后备队列（外存）</text>
                <text x="384" y="54">高级调度</text><text x="552" y="54">就绪队列（内存）</text>
                <text x="552" y="151">低级调度</text><text x="552" y="168" font-size="10" font-weight="400">选择下一个进程</text>
                <text x="377" y="151">分派程序</text><text x="377" y="168" font-size="10" font-weight="400">保存/恢复现场</text>
                <text x="213" y="151">CPU 运行</text>
                <text x="81" y="278">完成 / 退出</text><text x="239" y="278">阻塞队列</text>
                <text x="397" y="278">重新就绪</text><text x="595" y="278">挂起队列（外存）</text>
              </g>
              <g stroke="var(--ink-3)" stroke-width="1.6" fill="none" marker-end="url(#ch3-flow-arrow)">
                <path d="M130 49 H164"/><path d="M290 49 H326"/><path d="M442 49 H478"/>
                <path d="M552 72 V130"/><path d="M478 156 H440"/><path d="M314 156 H276"/>
                <path d="M180 182 L105 250"/><path d="M213 182 V250"/><path d="M246 182 L397 250"/>
                <path d="M302 274 H334"/><path d="M460 274 H510"/>
                <path d="M595 250 H710 V49 H626"/>
              </g>
              <g fill="var(--deck-accent)" font-size="10.5" font-weight="700">
                <text x="147" y="39">提交</text><text x="304" y="39">接纳</text><text x="455" y="39">入队</text>
                <text x="562" y="105">进程调度</text><text x="456" y="145">选中进程</text>
                <text x="45" y="214">正常完成</text><text x="221" y="214">I/O 请求</text>
                <text x="315" y="214">时间片用完 / 被抢占</text>
                <text x="314" y="264">I/O 完成</text><text x="466" y="264">中级调度：换出</text>
                <text x="608" y="211">换入后回到就绪队列</text>
              </g>
              <path d="M239 250 V222 H595 V250" stroke="var(--deck-accent)" stroke-width="1.4" stroke-dasharray="4 3" fill="none" marker-end="url(#ch3-flow-accent)"/>
            </g>
          </svg>
          <p class="fig-cap">图示　从作业接纳到 CPU 执行：调度程序负责“选谁”，分派程序负责“把 CPU 交给谁”。挂起队列通过中级调度与内存中的队列交换进程。</p>
          <table class="tbl">
            <thead><tr><th>环节</th><th>核心问题</th><th>主要动作</th><th>结果</th></tr></thead>
            <tbody>
              <tr><td>作业接纳</td><td>哪些作业进入内存？</td><td>高级调度选择后备作业，创建进程并分配初始资源</td><td>进程进入就绪队列</td></tr>
              <tr><td>进程调度</td><td>就绪队列中谁先运行？</td><td>低级调度按照调度算法选出一个进程</td><td>确定本次 CPU 使用者</td></tr>
              <tr><td>进程分派</td><td>怎样真正完成 CPU 交接？</td><td>保存当前进程现场，恢复被选中进程现场，转入其执行位置</td><td>被选中进程开始运行</td></tr>
              <tr><td>运行后处理</td><td>进程接下来处于什么状态？</td><td>根据完成、I/O、时钟中断或抢占事件进行状态转换</td><td>退出、阻塞或重新就绪</td></tr>
            </tbody>
          </table>
          <div class="callout tip"><p class="callout-h">调度程序与分派程序不要混为一谈</p><p><strong>调度程序（scheduler）</strong>作出选择，回答“下一个运行谁”；<strong>分派程序（dispatcher）</strong>执行交接，回答“怎样让它真正运行”。上下文切换属于分派过程，调度算法本身不等于上下文切换。</p></div>
          <h3 id="sec-ch3-concept-h1">高级、中级、低级三级调度</h3>
          <p><strong>(1) 高级调度</strong>（Long-Term Scheduling）：用于决定把外存上处于后备队列中的哪些作业调入内存，并为它们创建进程、分配必要的资源，然后再将新创建的进程排在就绪队列上，准备执行。又称长程调度、作业调度、接纳调度。<strong>对象：作业</strong>。特点：调度频率低（几分钟或几十分钟）；调度算法可以很复杂。</p>
          <p><strong>(2) 低级调度</strong>（Low-Level Scheduling）：用来决定就绪队列中的哪个进程应获得处理机，然后再由分派程序执行把处理机分配给该进程的具体操作。又称进程调度、短程调度。<strong>对象：就绪进程</strong>。特点：调度频率高（几毫秒或几十毫秒）；调度算法通常简单，保证算法执行时间短。</p>
          <p>低级调度的<strong>调度方式</strong>：</p>
          <ul>
            <li><strong>非抢占方式</strong>（非剥夺方式/不可剥夺方式）：当某一进程正在处理机上执行时，即使有某个更为重要或紧迫的进程进入就绪队列，仍然让正在执行的进程继续执行，直到该进程完成或发生某种事件而进入完成或阻塞状态时，才把处理机分配给更为重要或紧迫的进程。简单，系统开销小，实时性差；不安全：霸占 CPU，造成进程「饥饿」。</li>
            <li><strong>抢占方式</strong>（剥夺方式/可剥夺方式）：当一个进程正在处理机上执行时，若有某个更为重要或紧迫的进程需要使用处理机，则立即暂停正在执行的进程，将处理机分配给这个更重要或紧迫的进程。安全：不会霸占 CPU。抢占依据的原则：优先权原则、短作业（进程）优先、时间片原则。</li>
          </ul>
          <p><strong>(3) 中级调度</strong>（Intermediate-Level Scheduling）：主要目的是为了提高内存利用率和系统吞吐量。应使那些暂时不能运行的进程不再占用宝贵的内存资源，而将它们调至外存上去等待，把此时的进程状态称为就绪驻外存状态或挂起状态；当这些进程重又具备运行条件、且内存又稍有空闲时，由中级调度来决定把外存上的哪些进程重新调入内存，并修改其状态为就绪状态，挂在就绪队列上等待进程调度。由此引入了内存就绪（进程在内存中就绪）和外存就绪（进程在外存中就绪）、内存阻塞和外存阻塞的区分。<strong>对象：就绪进程、阻塞进程</strong>。特点：调度频率介于高级调度和低级调度之间；实际就是内存管理的「对换」功能。</p>
          <svg class="fig" viewBox="0 0 660 240" role="img" aria-label="三级调度与进程状态层次图">
            <g font-size="13.5" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--hairline)">
                <rect x="30" y="30" width="130" height="40" rx="10"/>
                <rect x="270" y="30" width="120" height="40" rx="10"/>
                <rect x="500" y="30" width="120" height="40" rx="10"/>
                <rect x="30" y="130" width="130" height="40" rx="10"/>
                <rect x="270" y="130" width="120" height="40" rx="10"/>
                <rect x="500" y="130" width="120" height="40" rx="10"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="95" y="55">后备队列(外存)</text>
                <text x="330" y="55">就绪队列(内存)</text>
                <text x="560" y="55">CPU 运行</text>
                <text x="95" y="155">外存就绪/阻塞</text>
                <text x="330" y="155">内存就绪/阻塞</text>
                <text x="560" y="155">完成/等待事件</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.5" marker-end="url(#a3)" fill="none">
                <path d="M160,50 L270,50"/>
                <path d="M390,50 L500,50"/>
                <path d="M560,70 L560,130"/>
                <path d="M160,150 L270,150"/>
                <path d="M390,150 L500,150"/>
                <path d="M330,130 L330,70"/>
              </g>
              <g style="fill:var(--deck-accent)" font-size="12.5" font-weight="700">
                <text x="215" y="40">高级调度</text>
                <text x="445" y="40">低级调度</text>
                <text x="215" y="176">中级调度（对换）</text>
                <text x="445" y="176">低级调度</text>
              </g>
            </g>
          </svg>
          <p class="fig-cap">图 3-1　高级、中级、低级三级调度的位置与作用</p>

          <table class="tbl">
            <thead><tr><th>比较维度</th><th>高级调度（作业调度）</th><th>中级调度（对换）</th><th>低级调度（进程调度）</th></tr></thead>
            <tbody>
              <tr><td>主要对象</td><td>作业</td><td>暂时不能运行、需要换入换出的进程</td><td>内存中的就绪进程</td></tr>
              <tr><td>典型队列变化</td><td>后备队列 → 内存就绪队列</td><td>内存队列 ↔ 外存挂起队列</td><td>就绪队列 → CPU</td></tr>
              <tr><td>核心目的</td><td>决定接纳哪些作业，控制多道程序度</td><td>释放内存、改善内存利用率与系统吞吐量</td><td>决定当前由哪个进程占用处理机</td></tr>
              <tr><td>发生频率</td><td>低：几分钟或更久</td><td>中：介于高级与低级之间</td><td>高：几毫秒或几十毫秒</td></tr>
              <tr><td>典型结果</td><td>创建进程并进入就绪状态</td><td>进程被挂起或重新调入内存</td><td>发生进程切换，CPU 开始执行新进程</td></tr>
            </tbody>
          </table>
          <div class="callout note"><p class="callout-h">最容易混淆的三个问题</p><p>高级调度决定“<strong>让不让作业进来</strong>”；中级调度决定“<strong>暂时把谁换出去、何时换回来</strong>”；低级调度决定“<strong>现在 CPU 给谁</strong>”。只有低级调度直接决定下一刻由哪个就绪进程使用 CPU。</p></div>
          <h3 id="sec-ch3-concept-h2">调度队列模型</h3>
          <p>三种调度队列模型的核心差别，在于系统是否设置后备队列，以及是否通过中级调度把进程换出内存。</p>

          <svg class="fig" viewBox="0 0 760 390" role="img" aria-label="仅进程调度、两级调度和三级调度的队列模型对比">
            <defs><marker id="ch3-qm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" font-size="13" fill="var(--ink)">
              <text x="18" y="27" font-weight="700">① 仅有进程调度</text>
              <rect x="28" y="42" width="170" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="295" y="42" width="125" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="540" y="42" width="180" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="113" y="68" text-anchor="middle">就绪队列（内存）</text><text x="357" y="68" text-anchor="middle">CPU</text><text x="630" y="68" text-anchor="middle">阻塞队列</text>
              <g stroke="var(--ink-3)" stroke-width="1.7" fill="none" marker-end="url(#ch3-qm-arrow)"><path d="M198 63 H295"/><path d="M420 63 H540"/><path d="M630 84 V102 H113 V84"/></g>
              <text x="458" y="55" font-size="11" fill="var(--ink-3)">I/O 请求</text><text x="376" y="119" font-size="11" fill="var(--ink-3)">I/O 完成后回到就绪队列</text>

              <text x="18" y="155" font-weight="700">② 具有高级调度和低级调度</text>
              <rect x="28" y="170" width="150" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="295" y="170" width="150" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="560" y="170" width="125" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="103" y="196" text-anchor="middle">后备队列（外存）</text><text x="370" y="196" text-anchor="middle">就绪队列（内存）</text><text x="622" y="196" text-anchor="middle">CPU</text>
              <g stroke="var(--ink-3)" stroke-width="1.7" fill="none" marker-end="url(#ch3-qm-arrow)"><path d="M178 191 H295"/><path d="M445 191 H560"/></g>
              <text x="235" y="180" text-anchor="middle" font-size="11" fill="var(--deck-accent)">高级调度</text><text x="502" y="180" text-anchor="middle" font-size="11" fill="var(--deck-accent)">低级调度</text>
              <text x="720" y="196" text-anchor="end" font-size="10" fill="var(--ink-3)">执行</text>

              <text x="18" y="283" font-weight="700">③ 同时具有高级、中级和低级调度</text>
              <rect x="28" y="298" width="130" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="260" y="298" width="140" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="520" y="298" width="125" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="260" y="350" width="140" height="30" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="93" y="324" text-anchor="middle">后备队列</text><text x="330" y="324" text-anchor="middle">内存就绪队列</text><text x="582" y="324" text-anchor="middle">CPU</text><text x="330" y="370" text-anchor="middle" font-size="11">外存挂起队列</text>
              <g stroke="var(--ink-3)" stroke-width="1.7" fill="none" marker-end="url(#ch3-qm-arrow)"><path d="M158 319 H260"/><path d="M400 319 H520"/><path d="M582 340 V364 H400"/><path d="M260 365 H205 V319 H260"/></g>
              <text x="208" y="307" font-size="11" fill="var(--deck-accent)">高级</text><text x="458" y="307" font-size="11" fill="var(--deck-accent)">低级</text><text x="207" y="382" font-size="11" fill="var(--deck-accent)">中级调度：对换</text>
            </g>
          </svg>
          <p class="fig-cap">图示：三种调度队列模型的区别。中级调度通过对换，让暂时不运行的进程离开内存。</p>
          <h3 id="sec-ch3-concept-h3">选择调度方式和衡量调度算法的性能</h3>
          <p><strong>(1) 面向用户的准则</strong>：</p>
          <ul>
            <li><strong>周转时间短</strong>：周转时间是从作业提交给系统开始，到作业完成为止的时间间隔，包括 1) 作业在后备队列的等待时间；2) 进程在就绪队列的等待时间；3) 进程在 CPU 上的执行时间；4) 进程等待 I/O 操作时间。平均周转时间 T̄ = (1/n)·ΣTi（Ti 为第 i 个作业的周转时间）。平均带权周转时间 W̄ = (1/n)·Σ(Ti/Tsi)，其中 Tsi 为第 i 个作业的要求服务时间，通常指题目给定的 CPU 服务时间/运行时间，不把排队等待时间计入分母。</li>
            <li><strong>响应时间快</strong>：响应时间是用户从提交键盘命令开始，到系统首次给出响应为止的时间；</li>
            <li><strong>截止时间保证</strong>：截止时间是作业/进程开始或结束的最晚时间。</li>
          </ul>
          <p><strong>(2) 面向系统的准则</strong>：系统吞吐量高——吞吐量是系统单位时间内完成的作业/进程数量；处理机利用率好；资源利用均衡。</p>

          <table class="tbl">
            <thead><tr><th>指标</th><th>计算 / 定义</th><th>站在谁的角度</th><th>判断时关注什么</th></tr></thead>
            <tbody>
              <tr><td>周转时间 T</td><td>完成时刻 − 提交时刻</td><td>用户</td><td>从提交到完成，所有等待和执行时间都算在内</td></tr>
              <tr><td>带权周转时间 W</td><td>T / 要求服务时间</td><td>用户</td><td>把周转时间按作业本身的服务需求归一化，便于比较不同长度的作业</td></tr>
              <tr><td>响应时间</td><td>首次得到系统响应的时刻 − 提交请求时刻</td><td>交互用户</td><td>第一次反馈快不快，不等于整个任务完成得快不快</td></tr>
              <tr><td>截止时间</td><td>任务允许开始或完成的最晚时刻</td><td>实时任务</td><td>是否赶上时间约束；超时可能意味着任务失效</td></tr>
              <tr><td>吞吐量</td><td>单位时间完成的作业/进程数</td><td>系统</td><td>系统整体完成任务的速度</td></tr>
              <tr><td>CPU 利用率</td><td>CPU 忙碌时间 / 总观察时间</td><td>系统</td><td>处理机是否经常空闲；但利用率高不代表用户响应一定好</td></tr>
              <tr><td>资源利用均衡</td><td>综合观察 CPU、内存、I/O 等资源</td><td>系统</td><td>避免某种资源长期拥塞、其他资源却大量空闲</td></tr>
            </tbody>
          </table>
          <div class="callout tip"><p class="callout-h">周转时间、带权周转时间、响应时间的区别</p><p>一个作业提交后等了 4 分钟，运行 2 分钟，最后完成：周转时间是 6 分钟；若要求服务时间为 2 分钟，带权周转时间是 6/2=3；若系统在提交后 0.2 分钟就给出第一次反馈，响应时间只有 0.2 分钟。<strong>响应快，不代表完成快；完成快，也不代表对长短作业公平。</strong></p><p>平均带权周转时间应先逐个计算每个作业的 T<sub>i</sub>/T<sub>si</sub>，再求算术平均，不能把总周转时间除以总服务时间代替。</p></div>

          `,
        },
      ],
    },
    {
      id: 'sec-ch3-algo',
      heading: '2. 调度算法',
      blocks: [
        {
          type: 'html',
          html: `
          <p>调度算法的实质是一种资源分配——根据系统的资源分配策略所规定的资源分配算法。对于不同的系统和系统目标通常采用不同的调度算法：批处理系统为照顾为数众多的短作业，应采用短作业优先的调度算法；分时系统为保证合理的响应时间，应采用轮转法进行调度。有的算法适用于作业调度，有的适用于进程调度，也有些调度算法两者都可用。</p>
          <h3 id="sec-ch3-algo-h1">先来先服务调度算法（FCFS）</h3>
          <p><strong>基本设计思想</strong>：既可用于作业调度，也可用于进程调度。用于作业调度：每次调度从后备作业队列中选择一个或多个最先进入该队列的作业，将它们调入内存，为它们分配资源、创建进程，然后放入就绪队列。用于进程调度：每次调度从就绪队列中选择一个最先进入队列的进程，为之分配处理机，使之投入运行。</p>
          <p><strong>特点</strong>：本质仅考虑「到达时间」；实现简单；貌似公平；实际上对短作业不公平。</p>
          <h3 id="sec-ch3-algo-h2">短作业/短进程优先调度算法（SJF/SPF）</h3>
          <p><strong>基本设计思想</strong>：既可用于作业调度（SJF），也可用于进程调度（SPF）。用于作业调度：每次调度从后备作业队列中选择一个要求服务时间（执行时间）最短的作业，调入内存、分配资源、创建进程，放入就绪队列。用于进程调度：每次调度从就绪队列中选择一个执行时间最短的进程，为之分配处理机，使之投入运行。</p>
          <p><strong>特点</strong>：本质仅考虑「执行时间」；实现困难——估算执行时间很难；有利于短作业；对长作业不公平。</p>
          <div class="callout key">
            <p class="callout-h">算法对比实例 1</p>
            <p>5 个进程 A、B、C、D、E 分别于 0、1、2、3、4 时刻到达系统，要求服务时间分别为 4、3、5、2、4。请计算：(1) 采用 FCFS 时进程执行顺序和平均周转时间；(2) 采用 SPF 时进程执行顺序和平均周转时间。建议先独立完成，再查看完整演算过程。</p>
            <p><a class="btn primary" href="#/os/chapter/ch8?s=sec-ch8-sched" aria-label="跳转到期末大题精讲中的处理机调度算法完整解答">查看完整解答 <span aria-hidden="true">→</span></a></p>
          </div>

          <p><strong>按本题数据演算（非抢占式 SPF）</strong>：</p>
          <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="FCFS 与 SPF 的甘特图对比">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <text x="16" y="65" font-weight="700">FCFS</text><text x="16" y="145" font-weight="700">SPF</text>
              <g stroke="var(--hairline)" stroke-width="1">
                <path d="M130 38 V180 M190 38 V180 M250 38 V180 M310 38 V180 M370 38 V180 M430 38 V180 M490 38 V180 M550 38 V180 M610 38 V180 M670 38 V180"/>
              </g>
              <g stroke="var(--hairline)" stroke-width="1.2">
                <rect x="130" y="43" width="120" height="34" rx="4" fill="var(--panel-2)"/><rect x="250" y="43" width="90" height="34" rx="4" fill="var(--panel-2)"/><rect x="340" y="43" width="150" height="34" rx="4" fill="var(--panel-2)"/><rect x="490" y="43" width="60" height="34" rx="4" fill="var(--panel-2)"/><rect x="550" y="43" width="120" height="34" rx="4" fill="var(--panel-2)"/>
                <rect x="130" y="123" width="120" height="34" rx="4" fill="var(--panel-2)"/><rect x="250" y="123" width="60" height="34" rx="4" fill="var(--panel-2)"/><rect x="310" y="123" width="90" height="34" rx="4" fill="var(--panel-2)"/><rect x="400" y="123" width="120" height="34" rx="4" fill="var(--panel-2)"/><rect x="520" y="123" width="150" height="34" rx="4" fill="var(--panel-2)"/>
              </g>
              <g text-anchor="middle" font-weight="700"><text x="190" y="65">A</text><text x="295" y="65">B</text><text x="415" y="65">C</text><text x="520" y="65">D</text><text x="610" y="65">E</text><text x="190" y="145">A</text><text x="280" y="145">D</text><text x="355" y="145">B</text><text x="460" y="145">E</text><text x="595" y="145">C</text></g>
              <path d="M130 181 H670" stroke="var(--ink-3)" stroke-width="1.4"/>
              <g text-anchor="middle" font-size="10" fill="var(--ink-3)"><text x="130" y="197">0</text><text x="190" y="197">2</text><text x="250" y="197">4</text><text x="310" y="197">6</text><text x="370" y="197">8</text><text x="430" y="197">10</text><text x="490" y="197">12</text><text x="550" y="197">14</text><text x="610" y="197">16</text><text x="670" y="197">18</text></g>
              <text x="130" y="222" font-size="11">FCFS：平均周转时间 9；平均带权周转时间 2.80</text>
              <text x="130" y="239" font-size="11">SPF：平均周转时间 8；平均带权周转时间 2.12</text>
            </g>
          </svg>
          <p class="fig-cap">图示：同一组到达时间与服务时间，FCFS 按到达顺序执行，SPF 每次从已到达进程中选服务时间最短者。</p>
          <h3 id="sec-ch3-algo-h3">高优先权优先调度算法（FPF）</h3>
          <p><strong>基本设计思想</strong>：既可用于作业调度，也可用于进程调度。用于作业调度时：系统将从后备队列中选择若干个优先权最高的作业装入内存。用于进程调度时：把处理机分配给就绪队列中优先权最高的进程，分为非抢占式优先权算法和抢占式优先权调度算法。</p>
          <p><strong>优先权</strong>：算法的核心，反映作业/进程执行时的迫切程度，是对调度所考虑的实际因素的算法抽象，通常用一个整型数表示。进程的优先权：抢占式优先权（进程调度）——高优先权进程到达时，立刻停止低优先权进程的执行，让高优先权进程执行；非抢占式优先权（进程调度）——高优先权作业进程到达时，须等待低优先权进程执行完毕或主动释放 CPU。</p>
          <p><strong>优先权的确定</strong>：静态优先权——进程创建时确定（根据进程类型、资源需求和用户要求等），直到进程执行结束保持不变；动态优先权——进程创建时确定初始优先权，在进程执行过程中可以发生变化。优先权示例：Windows 2000/XP 的 32 级线程优先权。</p>

          <table class="tbl">
            <thead><tr><th>分类维度</th><th>类型</th><th>判断标准</th><th>常见后果</th></tr></thead>
            <tbody>
              <tr><td rowspan="2">优先权是否变化</td><td>静态优先权</td><td>创建时确定，运行期间不改变</td><td>规则简单；低优先级进程可能长期等待</td></tr>
              <tr><td>动态优先权</td><td>运行期间可按等待时间、资源使用等因素调整</td><td>可以通过等待时间增长（老化）缓解饥饿</td></tr>
              <tr><td rowspan="2">是否允许抢占</td><td>非抢占式</td><td>高优先级进程到达后，等当前进程完成或主动阻塞</td><td>实现简单，但紧急任务响应较慢</td></tr>
              <tr><td>抢占式</td><td>高优先级进程到达后，可以暂停当前进程</td><td>响应更及时，但上下文切换更多</td></tr>
            </tbody>
          </table>
          <div class="callout note"><p class="callout-h">两个分类维度相互独立</p><p>“静态 / 动态”回答优先权会不会变化；“抢占 / 非抢占”回答高优先级进程到达后能不能立即夺取 CPU。不要把静态优先权等同于非抢占式，也不要把动态优先权等同于抢占式。优先权数值越大还是越小代表越高，必须以题目给出的约定为准。</p></div>

          <h3 id="sec-ch3-algo-h4">高响应比优先调度算法</h3>
          <p><strong>基本设计思想</strong>：用于作业调度。系统将从后备队列中选择若干个响应比（优先权）最高的作业装入内存，投入运行。核心：对等待作业以一定速率 a 提高其优先权。</p>
          <div class="formula">响应比 R<sub>p</sub> = 优先权 = <span class="m">（等待时间 + 要求服务时间）／要求服务时间</span> = <span class="m">等待时间／要求服务时间 + 1</span></div>

          <div class="callout tip">
            <p class="callout-h">响应比计算示例</p>
            <p>假设当前时刻为 t=10，三个作业都已到达且尚未运行：</p>
            <table class="tbl">
              <thead><tr><th>作业</th><th>等待时间 W</th><th>要求服务时间 S</th><th>响应比 (W+S)/S</th></tr></thead>
              <tbody><tr><td>J1</td><td>6</td><td>4</td><td>2.5</td></tr><tr><td>J2</td><td>2</td><td>2</td><td>2</td></tr><tr><td>J3</td><td>10</td><td>5</td><td>3</td></tr></tbody>
            </table>
            <p>应选择 <strong>J3</strong>，而不是服务时间最短的 J2。J3 虽然较长，但等待得足够久，响应比已经升到最高。这正是 HRRN 能兼顾短作业与长时间等待作业的原因。</p>
          </div>
          <p><strong>特点</strong>：</p>
          <ul>
            <li>如果作业的等待时间相同，则要求服务的时间愈短，其优先权愈高，因而该算法有利于短作业；</li>
            <li>当要求服务的时间相同时，作业的优先权决定于其等待时间，等待时间愈长，其优先权愈高，因而它实现的是先来先服务；</li>
            <li>对于长作业，作业的优先级可以随等待时间的增加而提高，当其等待时间足够长时，其优先级便可升到很高，从而获得处理机；</li>
            <li>既照顾了短作业，又考虑了作业到达的先后次序，不会使长作业长期得不到服务——该算法实现了一种较好的折衷；</li>
            <li>须做响应比计算，会增加系统开销。</li>
          </ul>
          <h3 id="sec-ch3-algo-h5">时间片轮转调度算法（RR）</h3>
          <p><strong>基本设计思想</strong>：用于作业调度或进程调度。在早期的时间片轮转法中，系统将所有的就绪进程按先来先服务的原则排成一个队列，每次调度时把 CPU 分配给队首进程，并令其执行一个时间片。系统保证就绪队列中的所有进程在一给定的时间内均能获得一个时间片的处理机执行时间——换言之，系统能在给定的时间内响应所有用户的请求。当执行的时间片用完时，由一个计时器发出时钟中断请求，调度程序便据此信号来停止该进程的执行，并将它送往就绪队列的末尾；然后再把处理机分配给就绪队列中新的队首进程，同时也让它执行一个时间片。时间片的大小从几毫秒到几百毫秒。</p>
          <p><strong>时间片（Time Slice）</strong>：时间片选择有固定时间片与可变时间片。时间片大小选择：不可太大——影响最大响应时间（T = n·q，其中 n 为进程数量，q 为时间片大小）；不可太小——调度开销增加周转时间。</p>

          <div class="callout note"><p class="callout-h">时间片 q 怎么影响响应时间？</p><p>若就绪队列中有 n 个进程，忽略上下文切换开销，一轮完整轮转约需要 n×q；一个刚排到队尾的进程，要等前面的进程各运行一个时间片后才轮到自己。q 很大时，轮转效果逐渐接近 FCFS；q 很小时，时钟中断和上下文切换占比上升，真正用于执行用户程序的时间减少。实际响应还受新进程到达位置和切换开销影响。</p></div>


          <svg class="fig" viewBox="0 0 760 205" role="img" aria-label="时间片轮转调度的执行时间轴">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <text x="20" y="27" font-weight="700">示意：时间片 q = 2，A 需 5 个单位、B 需 3 个单位、C 需 1 个单位</text>
              <g stroke="var(--hairline)" stroke-width="1"><path d="M75 48 V142 M185 48 V142 M295 48 V142 M350 48 V142 M460 48 V142 M515 48 V142 M570 48 V142"/></g>
              <g stroke="var(--hairline)" stroke-width="1.2">
                <rect x="75" y="58" width="110" height="42" rx="5" fill="var(--panel-2)"/><rect x="185" y="58" width="110" height="42" rx="5" fill="var(--panel-2)"/><rect x="295" y="58" width="55" height="42" rx="5" fill="var(--panel-2)"/><rect x="350" y="58" width="110" height="42" rx="5" fill="var(--panel-2)"/><rect x="460" y="58" width="55" height="42" rx="5" fill="var(--panel-2)"/><rect x="515" y="58" width="55" height="42" rx="5" fill="var(--panel-2)"/>
              </g>
              <g text-anchor="middle" font-weight="700"><text x="130" y="84">A</text><text x="240" y="84">B</text><text x="322" y="84">C</text><text x="405" y="84">A</text><text x="487" y="84">B</text><text x="542" y="84">A</text></g>
              <path d="M75 119 H570" stroke="var(--ink-3)" stroke-width="1.3"/>
              <g text-anchor="middle" font-size="10" fill="var(--ink-3)"><text x="75" y="136">0</text><text x="185" y="136">2</text><text x="295" y="136">4</text><text x="350" y="136">5</text><text x="460" y="136">7</text><text x="515" y="136">8</text><text x="570" y="136">9</text></g>
              <text x="75" y="169">时间片用完仍未完成：进程被放到就绪队列末尾；完成的进程退出队列。</text>
              <text x="75" y="188" fill="var(--deck-accent)" font-weight="700">轮转的关键：公平分配 CPU 时间，而不是一次运行到结束。</text>
            </g>
          </svg>
          <p class="fig-cap">图示：时间片轮转（RR）中进程按队列顺序轮流执行。</p>
          <h3 id="sec-ch3-algo-h6">多级反馈队列调度算法</h3>
          <p><strong>算法概述</strong>：</p>
          <ul>
            <li>设置多个就绪队列，为各队列赋予不同的优先级。第 1 个队列的优先级最高，其余队列优先权逐个降低；</li>
            <li>赋予各个队列中进程执行时间片的大小各不相同：优先权愈高的队列中，为每个进程所规定的执行时间片就愈小；</li>
            <li>仅当第 1 队列空闲时，调度程序才调度第 2 队列中的进程运行；仅当第 1～(i−1) 队列均空时，才会调度第 i 队列中的进程运行；</li>
            <li>如果处理机正在第 i 队列中为某进程服务时，又有新进程进入优先权较高的队列（第 1～(i−1) 中的任何一个队列），则此时新进程将抢占正在运行进程的处理机（正在运行进程被放回原所在队列末尾）；</li>
            <li>对新创建进程，首先将它放入第 1 队列末尾，按 FCFS 原则排队等待调度。当轮到该进程执行时，如它能在该时间片内完成，则结束；如果未完成，调度程序便将该进程转入第 2 队列的末尾，再同样按 FCFS 原则等待调度执行；如果它在第 2 队列中运行 1 个时间片后仍未完成，再依次将它放入第 3 队列……如此下去，当一个长作业（进程）从第 1 队列依次降到第 n 队列后，在第 n 队列中便采取按时间片轮转的方式运行。</li>
          </ul>
          <p><strong>特点</strong>：</p>
          <ul>
            <li>避免了事先计算各种进程所需的执行时间；</li>
            <li>具有较好的性能，能较好地满足各种类型用户需要：</li>
            <li>终端型作业用户：终端型作业大多属于交互型作业，作业通常较小，系统只要能使这些作业（进程）在第一队列所规定的时间片内完成，便可使终端型作业用户都感到满意；</li>
            <li>短批处理作业用户：对于很短的批处理型作业，开始时像终端型作业一样，如果仅在第一队列中执行一个时间片即可完成，便可获得与终端型作业一样的响应时间；对于稍长的作业，通常也只需在第二队列和第三队列各执行一个时间片即可完成，其周转时间仍然较短；</li>
            <li>长批处理作业用户：对于长作业，它将依次在第 1, 2, …, n 个队列中运行，然后再按轮转方式运行，用户不必担心其作业长期得不到处理。</li>
          </ul>

          <svg class="fig" viewBox="0 0 760 245" role="img" aria-label="多级反馈队列调度流程">
            <defs><marker id="ch3-mfq-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" font-size="12" fill="var(--ink)">
              <text x="18" y="24" font-weight="700">新进程先进入最高优先级队列；用完时间片仍未完成，就逐级下移。</text>
              <rect x="35" y="42" width="230" height="42" rx="7" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="150" y="68" text-anchor="middle" font-weight="700">Q₁：最高优先级，时间片 S₁</text>
              <rect x="35" y="112" width="230" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="150" y="138" text-anchor="middle" font-weight="700">Q₂：中等优先级，时间片 S₂</text>
              <rect x="35" y="182" width="230" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="150" y="208" text-anchor="middle" font-weight="700">Q₃：最低优先级，时间片 S₃ / RR</text>
              <g stroke="var(--ink-3)" stroke-width="1.6" fill="none" marker-end="url(#ch3-mfq-arrow)"><path d="M150 84 V112"/><path d="M150 154 V182"/><path d="M265 63 H420"/><path d="M265 133 H420"/><path d="M265 203 H420"/></g>
              <g fill="var(--ink-3)" font-size="11"><text x="280" y="101">时间片用完仍未完成</text><text x="280" y="171">时间片用完仍未完成</text></g>
              <rect x="420" y="43" width="300" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="420" y="113" width="300" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="420" y="183" width="300" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="570" y="69" text-anchor="middle">仅当 Q₁ 空闲时才调度 Q₂</text><text x="570" y="139" text-anchor="middle">仅当 Q₁、Q₂ 都空闲时才调度 Q₃</text><text x="570" y="209" text-anchor="middle">低优先级队列通常采用时间片轮转</text>
              <path d="M705 42 V28 H35 V42" stroke="var(--deck-accent)" stroke-width="1.4" fill="none" marker-end="url(#ch3-mfq-arrow)"/><text x="520" y="18" fill="var(--deck-accent)" font-size="11">高优先级新进程到达时，可抢占低优先级进程</text>
            </g>
          </svg>
          <p class="fig-cap">图示：多级反馈队列（MFQ）。S₁、S₂、S₃ 表示逐级增大的时间片，具体大小由系统设定。</p>

          <div class="callout tip">
            <p class="callout-h">多级反馈队列演算示例</p>
            <p>设 Q1、Q2、Q3 的时间片分别为 2、4、8；三个进程同时到达，CPU 服务时间为 A=1、B=5、C=12。新进程先进入 Q1，未在本队列时间片内完成就降到下一级队列。</p>
            <svg class="fig" viewBox="0 0 860 170" role="img" aria-label="多级反馈队列示例中三个进程的执行时间轴">
              <g font-family="var(--font)" fill="var(--ink)" font-size="11">
                <text x="18" y="22" font-weight="700">CPU 时间轴（单位：时间单位）</text>
                <g stroke="var(--hairline)" stroke-width="1.1">
                  <rect x="72" y="40" width="42" height="34" rx="4" fill="var(--panel-2)"/><rect x="114" y="40" width="84" height="34" rx="4" fill="var(--panel-2)"/>
                  <rect x="198" y="40" width="84" height="34" rx="4" fill="var(--panel-2)"/><rect x="282" y="40" width="126" height="34" rx="4" fill="var(--panel-2)"/>
                  <rect x="408" y="40" width="168" height="34" rx="4" fill="var(--panel-2)"/><rect x="576" y="40" width="252" height="34" rx="4" fill="var(--panel-2)"/>
                </g>
                <g text-anchor="middle" font-weight="700"><text x="93" y="62">A</text><text x="156" y="62">B</text><text x="240" y="62">C</text><text x="345" y="62">B</text><text x="492" y="62">C</text><text x="702" y="62">C</text></g>
                <path d="M72 82 H828" stroke="var(--ink-3)" stroke-width="1.2"/>
                <g text-anchor="middle" fill="var(--ink-3)" font-size="10"><text x="72" y="98">0</text><text x="114" y="98">1</text><text x="198" y="98">3</text><text x="282" y="98">5</text><text x="408" y="98">8</text><text x="576" y="98">12</text><text x="828" y="98">18</text></g>
                <g fill="var(--deck-accent)" font-size="10"><text x="92" y="124">Q1 完成</text><text x="150" y="140">B 用满 Q1，降入 Q2</text><text x="235" y="124">C 用满 Q1，降入 Q2</text><text x="342" y="140">B 在 Q2 完成</text><text x="488" y="124">C 用满 Q2，降入 Q3</text><text x="690" y="140">C 在 Q3 完成</text></g>
              </g>
            </svg>
            <p>执行顺序：A(0–1) 完成；B(1–3) 用满 Q1，剩余 3，降入 Q2；C(3–5) 用满 Q1，剩余 10，降入 Q2；B(5–8) 在 Q2 完成；C(8–12) 用满 Q2，剩余 6，降入 Q3；C(12–18) 在 Q3 完成。</p>
            <p>这个例子说明：短作业可能在高优先级队列很快结束；较长作业逐级下降，但仍能在低优先级队列继续运行。</p>
          </div>

          <h4>六种调度算法横向比较</h4>
          <table class="tbl">
            <thead><tr><th>算法</th><th>选择依据</th><th>典型方式</th><th>主要优点</th><th>主要局限 / 易错点</th></tr></thead>
            <tbody>
              <tr><td>FCFS</td><td>到达先后</td><td>通常非抢占</td><td>实现简单，按队列顺序服务</td><td>长作业在前会拖慢后续短作业，产生“护航效应”</td></tr>
              <tr><td>SJF / SPF</td><td>预计服务时间最短</td><td>本章例题按非抢占</td><td>有利于短作业，在已知服务时间等理想条件下可降低平均等待时间</td><td>服务时间难以准确预知；长作业可能饥饿。抢占式变体常称最短剩余时间优先</td></tr>
              <tr><td>FPF</td><td>优先权最高</td><td>可抢占，也可非抢占</td><td>能突出紧急任务</td><td>静态优先权可能使低优先级进程饥饿；可用动态优先权/老化缓解</td></tr>
              <tr><td>HRRN</td><td>响应比最高：(等待+服务)/服务</td><td>非抢占，课件用于作业调度</td><td>兼顾短作业与等待较久的长作业</td><td>每次选择前要计算响应比，增加调度开销</td></tr>
              <tr><td>RR</td><td>就绪队列轮转，每次最多运行 q</td><td>时间片抢占</td><td>交互响应较均衡，不易让单个进程长期独占 CPU</td><td>时间片过大退化为 FCFS；过小则切换开销大</td></tr>
              <tr><td>MFQ</td><td>优先选择最高优先级的非空队列</td><td>队列间可抢占，队列内常用 FCFS/RR</td><td>根据运行表现动态调整队列，兼顾交互型与长作业</td><td>规则较复杂；若高优先级队列持续繁忙，低优先级作业等待会变长</td></tr>
            </tbody>
          </table>
          <div class="callout key"><p class="callout-h">看到题目先抓哪个关键词？</p><p>“先到先服务”看 FCFS；“服务时间最短”看 SJF/SPF；“优先级最高”看 FPF；“等待时间也会提高优先级”看 HRRN；“时间片到就换人”看 RR；“新进程先进入高优先级队列、用完时间片逐级下降”看 MFQ。</p></div>

          `,
        },
      ],
    },
    {
      id: 'sec-ch3-realtime',
      heading: '3. 实时调度',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>实时系统中的调度问题</strong>：实时系统中都存在着若干个实时进程或任务，它们用来反应或控制某个（些）外部事件，往往带有某种程度的紧迫性，因而对实时系统中的调度提出了某些特殊要求，前面所介绍的多种调度算法并不能很好地满足实时系统对调度的要求。为此引入一种新的调度，即实时调度。</p>
          <p><strong>3.3.1 实现实时调度的基本条件</strong>——可调度条件：对于 m 个实时任务，处理时间为 Ci，周期时间为 Pi，则系统是可调度的，当且仅当满足：</p>
          <div class="formula"><span class="m">∑<sub>i=1..m</sub> C<sub>i</sub>／P<sub>i</sub> ≤ 1</span></div>

          <div class="callout note"><p class="callout-h">利用率判据的适用前提</p><p>C<sub>i</sub> 表示任务每个周期必须占用 CPU 的执行时间，P<sub>i</sub> 表示任务周期，C<sub>i</sub>/P<sub>i</sub> 是该任务占用处理机的比例。课件中的 ∑C<sub>i</sub>/P<sub>i</sub>≤1 是单处理机、独立周期任务、相对截止时间与周期相同、忽略调度开销和阻塞等理想模型下的利用率判据（对 EDF 尤其适用）；不能不加条件地套用到任意实时系统。若总利用率已经大于 1，说明所需 CPU 工作量超过单个处理机的能力，必然无法全部按期完成。</p><p>例：两个周期任务的执行时间/周期分别为 70ms/1000ms、90ms/1000ms，则 U=0.07+0.09=0.16；若分别为 700ms/1000ms、900ms/1000ms，则 U=1.6，单处理机无法满足全部周期任务。</p></div>

          <p><strong>3.3.2 实时调度算法的分类</strong>：根据实时任务性质——硬实时调度算法（严格实时）、软实时调度算法（非严格实时）；根据调度方式——非抢占调度算法、抢占调度算法；根据调度时间——静态调度（进程执行前调度程序便已经决定了各进程间的执行顺序）、动态调度算法（进程执行过程中由调度程序届时根据情况临时决定将哪一进程投入运行）。</p>

          <table class="tbl">
            <thead><tr><th>分类维度</th><th>类型一</th><th>类型二</th><th>判断重点</th></tr></thead>
            <tbody>
              <tr><td>任务时限要求</td><td><strong>硬实时</strong>：关键任务必须在截止时间前完成，超时可能造成严重后果</td><td><strong>软实时</strong>：偶尔超时可以容忍，但会降低服务质量</td><td>超时是否意味着系统失效</td></tr>
              <tr><td>调度是否抢占</td><td><strong>非抢占</strong>：当前任务运行完或主动阻塞后再切换</td><td><strong>抢占</strong>：更紧急任务到达时可以暂停当前任务</td><td>高优先级任务能否打断当前任务</td></tr>
              <tr><td>决策发生时机</td><td><strong>静态调度</strong>：运行前就确定执行顺序</td><td><strong>动态调度</strong>：运行过程中根据任务状态重新选择</td><td>调度决策是否会随运行状态改变</td></tr>
            </tbody>
          </table>

          <p><strong>(1) 非抢占式调度算法</strong>：</p>
          <ul>
            <li><strong>非抢占式轮转调度算法</strong>：将所有实时任务排列成队列，轮流投入运行；当任务完成，就重新排到队列末尾；调度时选择队首进程；实时响应时间：数秒～数十秒。</li>
            <li><strong>非抢占式优先调度算法</strong>：为所有实时任务设定优先权；高优先权进程到达队列，排到队首，以待当前任务执行完毕；调度时选择队首进程；实时响应时间：数百毫秒～数秒。</li>
          </ul>
          <p><strong>(2) 抢占式调度算法</strong>：</p>
          <ul>
            <li><strong>基于时钟中断的抢占式优先权调度算法</strong>：为所有实时任务设定优先权；高优先权进程到达队列排到队首，待时钟中断到达时调度到 CPU 上执行；调度时选择队首进程；实时响应时间：数毫秒～数十毫秒。</li>
            <li><strong>立即抢占的优先权调度算法</strong>：为所有实时任务设定优先权；高优先权进程到达队列，只要当前进程不在临界区，则立刻抢占 CPU；调度时选择队首进程；实时响应时间：数百微秒～数毫秒。</li>
          </ul>

          <table class="tbl">
            <thead><tr><th>算法类型</th><th>高优先级任务到达时</th><th>CPU 何时切换</th><th>课件给出的响应时间量级</th></tr></thead>
            <tbody>
              <tr><td>非抢占式轮转</td><td>排到队列末尾，等待轮到自己</td><td>当前任务结束后</td><td>数秒～数十秒</td></tr>
              <tr><td>非抢占式优先权</td><td>插入队首，但仍等待当前任务结束</td><td>当前任务结束后</td><td>数百毫秒～数秒</td></tr>
              <tr><td>时钟中断触发的抢占式优先权</td><td>进入高优先级队列</td><td>等下一次时钟中断再切换</td><td>数毫秒～数十毫秒</td></tr>
              <tr><td>立即抢占的优先权</td><td>若当前任务不在临界区，立即抢占</td><td>满足抢占条件后立即切换</td><td>数百微秒～数毫秒</td></tr>
            </tbody>
          </table>
          <div class="callout tip"><p class="callout-h">四种方式的响应速度为什么不同？</p><p>关键在于新任务到达后还要等多久：非抢占式必须等当前任务结束；时钟中断式要等下一个时钟中断；立即抢占式只要不处于临界区就能尽快切换。因此，抢占越及时，响应通常越快，但系统设计和同步保护也越复杂。</p></div>
          <p><strong>3.3.3 两个典型的实时调度算法</strong>：</p>
          <ul>
            <li><strong>最早截止时间优先调度算法（EDF）</strong>：根据任务的开始截止时间来确定任务的优先级，截止时间愈早，其优先级愈高。该算法要求在系统中保持一个实时任务就绪队列，该队列按各任务截止时间的早晚排序，具有最早截止时间的任务排在队列的最前面。调度程序在选择任务时，总是选择就绪队列中的第一个任务，为之分配处理机，使之投入运行。</li>
          </ul>

          <svg class="fig" viewBox="0 0 760 165" role="img" aria-label="最早截止时间优先调度的任务执行顺序示意">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <text x="18" y="24" font-weight="700">每次从就绪队列中选择绝对截止时间最早的任务。</text>
              <text x="18" y="67">CPU</text>
              <g stroke="var(--hairline)" stroke-width="1.2"><rect x="82" y="42" width="130" height="42" rx="5" fill="var(--panel-2)"/><rect x="212" y="42" width="150" height="42" rx="5" fill="var(--panel-2)"/><rect x="362" y="42" width="135" height="42" rx="5" fill="var(--panel-2)"/><rect x="497" y="42" width="115" height="42" rx="5" fill="var(--panel-2)"/></g>
              <g text-anchor="middle" font-weight="700"><text x="147" y="68">任务 1</text><text x="287" y="68">任务 3</text><text x="429" y="68">任务 4</text><text x="554" y="68">任务 2</text></g>
              <path d="M82 103 H612" stroke="var(--ink-3)" stroke-width="1.2"/>
              <g fill="var(--ink-3)" font-size="11"><text x="82" y="122">执行顺序：1 → 3 → 4 → 2</text><text x="82" y="143">任务到达后，按截止时间重新排序；图中块宽仅用于区分任务，不代表课件中的执行时长。</text></g>
            </g>
          </svg>
          <p class="fig-cap">图示：EDF（Earliest Deadline First）根据绝对截止时间动态排序。</p>
          <ul>
            <li><strong>最低松弛度优先调度算法（LLF）</strong>：根据任务的紧急程度（松弛度）来确定任务的优先级——松弛度 = 必须完成时间 − 本身运行时间 − 当前时间。调度程序在选择任务时，总是选择就绪队列中松弛度最小（紧急程度最高）的任务，为之分配处理机，使之投入运行。</li>
          </ul>
          <div class="callout key">
            <p class="callout-h">算法示例</p>
            <p>周期性任务 A 和 B，执行时间分别为 10ms 和 25ms，周期分别为 20ms 和 50ms，用 LLF 决定两个任务的运行次序。</p>
            <p>按「松弛度 = 必须完成时间 − 本身运行时间 − 当前时间」逐时刻计算：0ms 时 A1 = 20−10−0 = 10、B1 = 50−25−0 = 25，先跑 A1；10ms 时 A2 = 40−10−10 = 20、B1 = 50−25−10 = 15，改跑 B1（跑到 30ms）；30ms 时 A2 = 40−10−30 = 0、B1 = 50−5−30 = 15，A2 松弛度为 0（最紧急）立刻抢占；40ms 时 A3 = 60−10−40 = 10、B1 = 50−5−40 = 5，B1 更紧急，B1 继续跑完剩余 5ms。运行次序：A1 → B1（部分）→ A2 → B1 → …（课件分四步画出）。</p>

            <svg class="fig" viewBox="0 0 760 190" role="img" aria-label="LLF 示例前45毫秒的任务调度时间轴">
              <g font-family="var(--font)" fill="var(--ink)" font-size="11">
                <text x="18" y="22" font-weight="700">周期性任务：A 执行 10ms、周期 20ms；B 执行 25ms、周期 50ms。</text>
                <text x="18" y="61">CPU</text>
                <g stroke="var(--hairline)" stroke-width="1.2"><rect x="80" y="42" width="110" height="40" rx="5" fill="var(--panel-2)"/><rect x="190" y="42" width="220" height="40" rx="5" fill="var(--panel-2)"/><rect x="410" y="42" width="110" height="40" rx="5" fill="var(--panel-2)"/><rect x="520" y="42" width="55" height="40" rx="5" fill="var(--panel-2)"/></g>
                <g text-anchor="middle" font-weight="700"><text x="135" y="67">A₁</text><text x="300" y="67">B₁（前 20ms）</text><text x="465" y="67">A₂</text><text x="547" y="67">B₁</text></g>
                <path d="M80 100 H575" stroke="var(--ink-3)" stroke-width="1.2"/>
                <g text-anchor="middle" fill="var(--ink-3)"><text x="80" y="116">0</text><text x="190" y="116">10</text><text x="410" y="116">30</text><text x="520" y="116">40</text><text x="575" y="116">45ms</text></g>
                <text x="80" y="141">t=0：A₁ 松弛度 10，B₁ 为 25 → 运行 A₁</text>
                <text x="80" y="157">t=10：A₂ 为 20，B₁ 为 15 → 运行 B₁；t=30：A₂ 为 0 → 抢占运行 A₂</text>
                <text x="80" y="173">t=40：A₃ 为 10，B₁ 为 5 → B₁ 运行剩余 5ms</text>
              </g>
            </svg>
            <p class="fig-cap">图示：LLF 每次比较当前松弛度，数值越小越紧急；松弛度变化时可能发生抢占。</p>
          </div>

          <table class="tbl">
            <thead><tr><th>比较点</th><th>EDF（最早截止时间优先）</th><th>LLF（最低松弛度优先）</th></tr></thead>
            <tbody>
              <tr><td>优先级依据</td><td>绝对截止时间：截止越早，优先级越高</td><td>松弛度：剩余可等待时间越少，优先级越高</td></tr>
              <tr><td>核心计算</td><td>比较各任务的截止时刻</td><td>L = 截止时刻 − 当前时刻 − 剩余执行时间</td></tr>
              <tr><td>优先级变化</td><td>新任务到达或截止时间变化时重新排序</td><td>即使没有新任务到达，时间流逝也会改变松弛度</td></tr>
              <tr><td>典型特点</td><td>按截止时间排序，规则直观</td><td>更直接反映“还剩多少余量”，但可能频繁改变优先级和发生抢占</td></tr>
            </tbody>
          </table>
          <div class="callout note"><p class="callout-h">EDF 与 LLF 的记忆区别</p><p>EDF 问“谁的截止时间最早”；LLF 问“谁最经不起再等”。LLF 的松弛度必须使用<strong>剩余执行时间</strong>，任务已经运行过的时间不能再次计入。</p></div>
          <p><strong>3.3.4 优先级倒置问题</strong>——<strong>现象</strong>：正常情况下高优先级进程先执行、低优先级进程后执行；特殊情况下低优先级进程反而先执行，高优先级进程的执行被延迟。课件实例：<code>T1(H)</code>、<code>T3(L)</code> 都要先 <code>wait(mutex)</code> 再进入临界区，<code>T2(M)</code> 不进临界区。当 T3 先拿到 mutex 进入临界区、T1 随后在 mutex 上等待时，T2 到达并抢占了 T3 的 CPU——结果是低优先级的 T2 比高优先级的 T1 先执行，T1 的执行被延迟。<strong>解决方法：优先级继承</strong>——当低优先级进程阻塞高优先级进程时，把低优先级进程的优先级提高到「被它阻塞的所有进程中的最高优先级」，使其尽快释放临界资源。</p>

          <svg class="fig" viewBox="0 0 760 235" role="img" aria-label="优先级倒置的三个进程执行时间线">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <text x="18" y="24" font-weight="700">低优先级 T3 持有 mutex；高优先级 T1 被阻塞；中优先级 T2 抢占 T3。</text>
              <g fill="var(--ink-3)"><text x="18" y="72">T1（高）</text><text x="18" y="132">T2（中）</text><text x="18" y="192">T3（低）</text></g>
              <g stroke="var(--hairline)" stroke-width="1"><path d="M130 42 V205 M240 42 V205 M350 42 V205 M460 42 V205 M570 42 V205 M680 42 V205"/></g>
              <g stroke="var(--hairline)" stroke-width="1.2">
                <rect x="240" y="49" width="330" height="34" rx="4" fill="var(--panel-2)"/><rect x="570" y="49" width="110" height="34" rx="4" fill="var(--deck-accent)"/>
                <rect x="350" y="109" width="220" height="34" rx="4" fill="var(--panel-2)"/>
                <rect x="130" y="169" width="220" height="34" rx="4" fill="var(--panel-2)"/><rect x="570" y="169" width="110" height="34" rx="4" fill="var(--panel-2)"/>
              </g>
              <g text-anchor="middle" font-size="11" font-weight="700"><text x="405" y="71">等待 mutex</text><text x="625" y="71" fill="var(--panel-solid)">T1 临界区</text><text x="460" y="131">T2 运行（中优先级）</text><text x="240" y="191">T3 持锁运行</text><text x="625" y="191">T3 释放锁</text></g>
              <path d="M130 211 H680" stroke="var(--ink-3)" stroke-width="1.2"/>
              <g text-anchor="middle" fill="var(--ink-3)" font-size="10"><text x="130" y="226">T3 获锁</text><text x="240" y="226">T1 到达</text><text x="350" y="226">T2 到达</text><text x="570" y="226">T2 结束</text><text x="680" y="226">T1 执行</text></g>
            </g>
          </svg>
          <p class="fig-cap">图示：优先级倒置。优先级继承让持锁的 T3 临时提升优先级，尽快释放 mutex。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch3-openeuler',
      heading: '4. openEuler 的进程/线程调度（新版课件补充）',
      blocks: [
        {
          type: 'html',
          html: `
          <p>前面几节的调度算法都停留在原理层面。新版课件用 openEuler（Linux 内核）把「调度策略 → CFS → 多核迁移」串成一条落地链路，说明通用操作系统在真实多核机器上如何落实这些原理。</p>
          <h3 id="sec-ch3-openeuler-h1">openEuler 进程调度策略</h3>
          <p>openEuler 按进程性质提供多种调度策略：</p>
          <ul>
            <li><strong>限期进程</strong>——对应限期调度策略，选择<strong>截止时间距当前最近</strong>的进程运行（对应本节的 EDF 思想）；</li>
            <li><strong>实时进程</strong>——对应两种实时调度策略：<strong>先进先出</strong>调度策略与<strong>轮转</strong>调度策略；</li>
            <li><strong>普通进程</strong>——对应标准的轮流分时调度策略，采用 <strong>CFS（完全公平调度）</strong>算法。</li>
          </ul>

          <table class="tbl">
            <thead><tr><th>进程类别</th><th>调度策略 / 类别</th><th>主要选择依据</th><th>理解重点</th></tr></thead>
            <tbody>
              <tr><td>限期进程</td><td>限期调度（SCHED_DEADLINE）</td><td>任务的截止时间与运行预算</td><td>强调按时完成，思想上接近 EDF</td></tr>
              <tr><td>实时进程</td><td>SCHED_FIFO / SCHED_RR</td><td>实时优先级；RR 还受时间片约束</td><td>实时优先级高于普通任务，FIFO 不按时间片轮转，RR 按时间片轮转</td></tr>
              <tr><td>普通进程</td><td>CFS（完全公平调度）</td><td>权重与虚拟运行时间 vruntime</td><td>按权重分配 CPU 份额，不是所有进程一律平均分配</td></tr>
            </tbody>
          </table>
          <h3 id="sec-ch3-openeuler-h2">CFS 调度算法</h3>
          <p><strong>CFS 要解决的问题</strong>：普通进程需要一种兼顾公平性与优先级的调度方式。SCHED_FIFO 和 SCHED_RR 属于实时调度策略，不能直接把它们的优先级规则当作普通进程的公平分配规则。CFS 根据进程权重和可运行进程总权重分配 CPU 份额，让普通可运行进程按权重公平地获得处理机时间。</p>
          <p><strong>执行流程</strong>（课件给出四个步骤）：</p>
          <ol>
            <li><strong>计算每个进程的 CPU 处理时间比例</strong>：由权重（由 nice 值决定）占总权重的份额得出；</li>
            <li><strong>确定调度时延</strong>：即轮转周期，周期内每个可运行进程至少被调度一次；</li>
            <li><strong>计算每个进程的虚拟运行时间</strong>：vruntime 按权重缩放后的实际运行时间累加（权重越大，vruntime 增长越慢）；</li>
            <li><strong>计算每个进程的实际运行时间</strong>：调度周期内本进程应分得的时间片。调度器总是挑选 <strong>vruntime 最小</strong> 的进程投入运行，通常用红黑树按其有序组织。</li>
          </ol>


          <div class="formula">Δvruntime = 实际运行时间 × NICE_0_LOAD ／ 进程权重</div>
          <div class="callout tip"><p class="callout-h">CFS 的“公平”不是每人分到一样多</p><p>权重越大，进程应获得的 CPU 份额越多；同样运行 10ms，权重大的进程 vruntime 增长更慢，因此更容易继续成为候选进程。<strong>调度器倾向于选择 vruntime 最小的可运行进程</strong>，让各进程按权重逐步追平虚拟运行时间。nice 值越有利，对应权重越大。该公式用于理解课件中的 CFS 原理模型。</p></div>
          <svg class="fig" viewBox="0 0 760 315" role="img" aria-label="CFS 调度算法计算 CPU 份额和虚拟运行时间的流程">
            <defs><marker id="ch3-cfs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" font-size="12" fill="var(--ink)">
              <rect x="190" y="18" width="380" height="48" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="38" text-anchor="middle" font-weight="700">① 根据 nice 值取得进程权重 wᵢ</text><text x="380" y="54" text-anchor="middle" font-size="11">权重越大，获得的 CPU 份额越多</text>
              <path d="M380 66 V91" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch3-cfs-arrow)"/>
              <rect x="190" y="94" width="380" height="48" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="114" text-anchor="middle" font-weight="700">② 计算 CPU 时间比例</text><text x="380" y="131" text-anchor="middle">Pᵢ = wᵢ / Σwⱼ</text>
              <path d="M380 142 V167" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch3-cfs-arrow)"/>
              <rect x="190" y="170" width="380" height="48" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="190" text-anchor="middle" font-weight="700">③ 计算实际运行时间片</text><text x="380" y="207" text-anchor="middle">Tᵢ = sched_period × Pᵢ</text>
              <path d="M380 218 V243" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch3-cfs-arrow)"/>
              <rect x="190" y="246" width="380" height="48" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="380" y="266" text-anchor="middle" font-weight="700">④ 更新虚拟运行时间并选择最小者</text><text x="380" y="283" text-anchor="middle">Vᵢ = Tᵢ × w₀ / wᵢ；通常由红黑树维护顺序</text>
            </g>
          </svg>
          <p class="fig-cap">图示：CFS 不是简单地让每个进程运行相同时间，而是按权重分配份额，再选择 vruntime 最小的进程。</p>
          <h3 id="sec-ch3-openeuler-h3">多核调度策略</h3>
          <p><strong>问题来源</strong>：多核处理器引入私有 Cache 后，缓存和主存的关系发生变化，系统要面对四类问题——<strong>缓存一致性、缓存亲和性、核间数据共享、负载均衡</strong>。</p>
          <p>现有策略分为两类：<strong>单队列调度策略</strong>与<strong>多队列调度策略</strong>。以 5 个就绪进程 A～E、4 个 CPU 为例：</p>
          <ul>
            <li><strong>单队列·策略一</strong>：每个 CPU 用轮转算法从同一个队列里取下一个进程执行——进程会在不同 CPU 间转移，<strong>违背缓存亲和性</strong>；</li>
            <li><strong>单队列·策略二</strong>：引入亲和度机制，尽量让进程在同一个 CPU 上执行——但牺牲了部分进程的亲和性，且仍然共享一个队列（锁竞争大）；</li>
            <li><strong>多队列策略</strong>（openEuler 采用）：每个 CPU 维护自己的队列——队列 Q0 由 CPU0 维护、Q1 由 CPU1 维护。一段时间后 A、C 两个进程结束，负载失衡，直接把就绪进程跨 CPU 迁移即可：例如把进程 D 从 Q1 迁移到 Q0，两核重新均衡。</li>
          </ul>

          <svg class="fig" viewBox="0 0 760 275" role="img" aria-label="单队列与多队列多核调度策略对比">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <rect x="15" y="12" width="350" height="245" rx="10" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="395" y="12" width="350" height="245" rx="10" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="190" y="34" text-anchor="middle" font-weight="700">单队列：所有 CPU 共享一个就绪队列</text>
              <rect x="55" y="48" width="270" height="36" rx="6" fill="var(--panel-solid)" stroke="var(--hairline)"/><text x="190" y="71" text-anchor="middle">A　B　C　D　E　→　共享队列</text>
              <g stroke="var(--ink-3)" stroke-width="1.3" fill="none"><path d="M90 84 V111"/><path d="M155 84 V111"/><path d="M220 84 V111"/><path d="M285 84 V111"/></g>
              <g><rect x="35" y="112" width="65" height="35" rx="5" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="115" y="112" width="65" height="35" rx="5" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="195" y="112" width="65" height="35" rx="5" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="275" y="112" width="65" height="35" rx="5" fill="var(--panel-solid)" stroke="var(--hairline)"/><text x="67" y="134" text-anchor="middle">CPU0</text><text x="147" y="134" text-anchor="middle">CPU1</text><text x="227" y="134" text-anchor="middle">CPU2</text><text x="307" y="134" text-anchor="middle">CPU3</text></g>
              <text x="190" y="174" text-anchor="middle">进程可能在不同 CPU 间迁移</text><text x="190" y="196" text-anchor="middle" fill="var(--ink-3)">缓存亲和性较差；共享队列竞争较多</text>
              <text x="570" y="34" text-anchor="middle" font-weight="700">多队列：每个 CPU 维护自己的队列</text>
              <rect x="420" y="48" width="135" height="40" rx="6" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="585" y="48" width="135" height="40" rx="6" fill="var(--panel-solid)" stroke="var(--hairline)"/>
              <text x="487" y="64" text-anchor="middle" font-weight="700">Q0 / CPU0</text><text x="487" y="79" text-anchor="middle">A　C</text><text x="652" y="64" text-anchor="middle" font-weight="700">Q1 / CPU1</text><text x="652" y="79" text-anchor="middle">B　D</text>
              <path d="M652 90 V120 H487 V90" stroke="var(--deck-accent)" stroke-width="2" fill="none"/><path d="M487 120 L495 112 M487 120 L479 112" stroke="var(--deck-accent)" stroke-width="2" fill="none"/>
              <text x="570" y="143" text-anchor="middle" fill="var(--deck-accent)" font-weight="700">A、C 完成后，将 D 从 Q1 迁移到 Q0</text>
              <rect x="420" y="163" width="135" height="40" rx="6" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="585" y="163" width="135" height="40" rx="6" fill="var(--panel-solid)" stroke="var(--hairline)"/>
              <text x="487" y="179" text-anchor="middle" font-weight="700">Q0</text><text x="487" y="194" text-anchor="middle">D　（原 A、C 已结束）</text><text x="652" y="179" text-anchor="middle" font-weight="700">Q1</text><text x="652" y="194" text-anchor="middle">B</text>
              <text x="570" y="229" text-anchor="middle" fill="var(--ink-3)">局部队列提高亲和性，迁移用于负载均衡</text>
            </g>
          </svg>
          <p class="fig-cap">图示：单队列与多队列策略。多队列保留 CPU 亲和性，但需要通过进程迁移处理负载不均衡。</p>

          <table class="tbl">
            <thead><tr><th>比较维度</th><th>单队列调度</th><th>多队列调度</th></tr></thead>
            <tbody>
              <tr><td>队列组织</td><td>多个 CPU 共享一个就绪队列</td><td>每个 CPU 维护本地就绪队列</td></tr>
              <tr><td>缓存亲和性</td><td>进程容易在不同 CPU 间迁移，缓存命中优势可能丢失</td><td>进程通常留在原 CPU，缓存局部性更好</td></tr>
              <tr><td>同步开销</td><td>多个 CPU 竞争同一队列锁，争用可能较明显</td><td>本地队列减少共享锁竞争</td></tr>
              <tr><td>负载均衡</td><td>天然从公共队列取任务，负载较容易分散</td><td>各队列可能忙闲不均，需要迁移线程进行负载均衡</td></tr>
              <tr><td>主要权衡</td><td>队列共享方便，但亲和性和锁竞争较难兼顾</td><td>亲和性与扩展性较好，但要处理迁移成本和负载失衡</td></tr>
            </tbody>
          </table>

          <p><strong>迁移的实现</strong>：openEuler 中每个处理器都有一个<strong>迁移线程</strong>（<code>migration/CPU-ID</code>），每个迁移线程都有一个由函数组成的<strong>停机工作队列</strong>（stop work queue）。迁移线程从该队列中依次取出函数执行，只要队列上还有待执行的函数就一直运行；这些函数负责把进程从一个 CPU 迁移到另一个 CPU。迁移线程可以抢占其它所有进程，但其它进程不可抢占迁移线程。</p>
          <p><strong>典型场景</strong>：CPU0 向 CPU1 的停机工作队列添加一个工作函数，并唤醒 CPU1 上的迁移线程 → 迁移线程不会被其它进程抢占，第一时间取出函数执行 → 进程从 CPU1 迁移到 CPU0，实现负载均衡。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch3-deadlock',
      heading: '5. 死锁的基本概念',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>3.5.1 死锁及死锁状态</strong>。四个引入例：</p>
          <ul>
            <li>例 1：交通死锁——四路口车辆互相占据对方要走的路口，谁也无法前进；</li>
            <li>例 2：哲学家进餐——5 位哲学家各拿 1 只筷子互相等待；</li>
            <li>例 3：两进程共享资源——P1 占 R1 申请 R2，P2 占 R2 申请 R1，形成环路；</li>
            <li>例 4：三进程接发消息——P1: Receive(S3), Send(S1)；P2: Receive(S1), Send(S2)；P3: Receive(S2), Send(S3)，三人都在等对方的信件。</li>
          </ul>

          <svg class="fig" viewBox="0 0 760 285" role="img" aria-label="交通死锁、哲学家进餐、资源竞争和消息等待的四种死锁示意">
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <rect x="12" y="12" width="355" height="122" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="393" y="12" width="355" height="122" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <rect x="12" y="150" width="355" height="122" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="393" y="150" width="355" height="122" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="28" y="33" font-weight="700">① 交通死锁</text><rect x="160" y="52" width="60" height="45" rx="4" fill="var(--panel-solid)" stroke="var(--hairline)"/><path d="M190 38 V52 M190 97 V112 M145 75 H160 M220 75 H236" stroke="var(--deck-accent)" stroke-width="5"/><path d="M174 55 L174 70 M206 96 L206 81 M163 64 L177 64 M218 86 L204 86" stroke="var(--ink-3)" stroke-width="1.4"/><text x="255" y="75" fill="var(--ink-3)">路口被占用，互相等待</text>
              <text x="409" y="33" font-weight="700">② 哲学家进餐</text>
              <g stroke="var(--hairline)" stroke-width="1.4" fill="none"><circle cx="570" cy="82" r="40"/><circle cx="570" cy="82" r="18" stroke-dasharray="3 3"/></g>
              <g fill="var(--panel-solid)" stroke="var(--deck-accent)" stroke-width="1.5"><circle cx="570" cy="35" r="11"/><circle cx="615" cy="68" r="11"/><circle cx="598" cy="119" r="11"/><circle cx="542" cy="119" r="11"/><circle cx="525" cy="68" r="11"/></g>
              <g stroke="var(--ink-3)" stroke-width="3"><path d="M591 48 L600 55 M605 91 L608 101 M552 124 L546 133 M531 91 L526 101 M540 48 L531 55"/></g>
              <text x="650" y="85" fill="var(--ink-3)">每人持一把筷子</text>
              <text x="28" y="171" font-weight="700">③ 两进程共享资源</text>
              <circle cx="95" cy="222" r="18" fill="var(--panel-solid)" stroke="var(--hairline)"/><circle cx="275" cy="222" r="18" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="155" y="181" width="60" height="28" rx="4" fill="var(--panel-solid)" stroke="var(--hairline)"/><rect x="155" y="235" width="60" height="28" rx="4" fill="var(--panel-solid)" stroke="var(--hairline)"/>
              <text x="95" y="226" text-anchor="middle">P1</text><text x="275" y="226" text-anchor="middle">P2</text><text x="185" y="199" text-anchor="middle">R1</text><text x="185" y="254" text-anchor="middle">R2</text>
              <g stroke="var(--deck-accent)" stroke-width="1.5" fill="none"><path d="M113 222 H155"/><path d="M215 195 Q250 195 275 204"/><path d="M257 222 H215"/><path d="M155 249 Q120 249 95 240"/></g>
              <text x="28" y="266" fill="var(--ink-3)">P1 持有 R1 等 R2；P2 持有 R2 等 R1</text>
              <text x="409" y="171" font-weight="700">④ 三进程接发消息</text>
              <g fill="var(--panel-solid)" stroke="var(--hairline)"><circle cx="470" cy="224" r="19"/><circle cx="570" cy="224" r="19"/><circle cx="670" cy="224" r="19"/></g>
              <g text-anchor="middle" font-weight="700"><text x="470" y="228">P1</text><text x="570" y="228">P2</text><text x="670" y="228">P3</text></g>
              <g stroke="var(--deck-accent)" stroke-width="1.6" fill="none"><path d="M490 211 Q520 183 550 211"/><path d="M590 211 Q620 183 650 211"/><path d="M650 238 Q560 274 490 238"/></g>
              <text x="470" y="258" text-anchor="middle" fill="var(--ink-3)">等 S3</text><text x="570" y="258" text-anchor="middle" fill="var(--ink-3)">等 S1</text><text x="670" y="258" text-anchor="middle" fill="var(--ink-3)">等 S2</text>
            </g>
          </svg>
          <p class="fig-cap">图示：死锁可以表现为道路互堵、哲学家互等资源、进程互相申请资源或互相等待消息。</p>
          <div class="callout key">
            <p class="callout-h">死锁的定义</p>
            <p><strong>死锁（Deadlock）</strong>：指多个进程在运行过程中因争夺资源而造成的一种僵局。当进程处于这种僵局时，若无外力作用，他们都将无法再向前推进。</p>
            <p><strong>死锁与阻塞的区别</strong>：死锁的进程处于阻塞状态，但仅依靠自己，无法继续运行。</p>
          </div>

          <table class="tbl">
            <thead><tr><th>状态 / 现象</th><th>进程是否在推进</th><th>是否存在相互等待</th><th>关键区别</th></tr></thead>
            <tbody>
              <tr><td>普通阻塞</td><td>当前进程暂时不运行，其他进程仍可推进</td><td>不一定</td><td>等待的事件（如 I/O 完成）发生后，进程可以重新就绪</td></tr>
              <tr><td>死锁</td><td>死锁集合中的进程都无法继续推进</td><td>存在循环等待或等价的资源僵局</td><td>仅靠这些进程自身无法解除僵局，需要外部干预</td></tr>
              <tr><td>饥饿</td><td>系统整体仍在运行，某个进程长期得不到资源/CPU</td><td>不要求形成环路</td><td>常由不公平的优先级或分配策略造成，可用老化等方法缓解</td></tr>
              <tr><td>活锁</td><td>进程不断改变状态、反复尝试，但没有有效进展</td><td>不一定持有资源形成环路</td><td>看起来很忙，却始终没有完成工作；可通过退避和协调避免</td></tr>
            </tbody>
          </table>
          <div class="callout note"><p class="callout-h">判断题陷阱</p><p>“进程处于阻塞状态”不能推出“发生了死锁”；“某个进程一直等不到 CPU”更可能是饥饿；“进程不断重试却没有进展”可能是活锁。死锁强调的是一组进程之间无法自行解除的僵局。</p></div>
          <p><strong>从并发进程的代码看死锁 1</strong>：生产者-消费者问题的错误代码——消费者把 <code>wait(full)</code> 与 <code>wait(mutex)</code> 顺序颠倒（先拿 mutex 再等 full），出现死锁的时机：<code>empty = n and full = 0</code>（缓冲区空时，消费者持有 mutex 等 full，生产者等 mutex）。</p>
          <p><strong>从并发进程的代码看死锁 2</strong>：哲学家进餐问题的错误代码——5 位哲学家各自执行第一个 <code>wait(chopstick[i])</code> 后，每人持有 1 只筷子再等下一只，出现死锁的时机：执行第一个 Wait 后。</p>
          <p><strong>3.5.2 产生死锁的原因</strong>：</p>
          <ul>
            <li><strong>竞争非剥夺性资源</strong>：可剥夺性资源（如 CPU 时间片，必要时可暂停当前进程并转交处理机）；非剥夺性资源（如正在使用的打印机，通常不能在输出中途随意收回）。竞争非剥夺性资源会增加死锁风险，但<strong>仅有资源竞争还不足以构成死锁</strong>，还要结合请求和保持、不剥夺、环路等待等条件判断；</li>
            <li><strong>进程推进顺序非法</strong>：错误的进程推进顺序导致死锁，正确的进程推进顺序不导致死锁（示例：黑板）。</li>
          </ul>

          <table class="tbl">
            <thead><tr><th>资源类型</th><th>含义</th><th>例子</th><th>与死锁的关系</th></tr></thead>
            <tbody>
              <tr><td>可剥夺性资源</td><td>可以在不破坏进程正确性的前提下收回，再分配给其他进程</td><td>CPU 时间片；某些可安全换出的内存页</td><td>通常可以通过暂停、保存现场或换出降低长期占有风险</td></tr>
              <tr><td>不可剥夺性资源</td><td>进程使用期间不能随意强行收回，否则可能破坏操作或结果</td><td>打印机正在执行的打印任务、独占式设备</td><td>进程占有后若继续申请其他不可剥夺资源，可能形成等待链</td></tr>
            </tbody>
          </table>
          <p><strong>3.5.3 产生死锁的必要条件——死锁的特征</strong>：</p>
          <ol>
            <li><strong>互斥条件</strong>：互斥使用资源——资源自身的特点；</li>
            <li><strong>请求和保持条件</strong>：进程占有一个资源的同时，请求另外的资源；</li>
            <li><strong>不剥夺条件</strong>：进程的资源使用完之前，不能被剥夺；</li>
            <li><strong>环路等待条件</strong>：死锁的 n 个进程形成环形的进程-资源链 ⟨P1→P2→…→Pi→…→Pn⟩。</li>
          </ol>

          <svg class="fig" viewBox="0 0 760 205" role="img" aria-label="死锁产生的四个必要条件">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <rect x="16" y="22" width="170" height="112" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="205" y="22" width="170" height="112" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="394" y="22" width="170" height="112" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="583" y="22" width="160" height="112" rx="9" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <g text-anchor="middle"><text x="101" y="52" font-weight="700">互斥条件</text><text x="101" y="77">资源一次只能</text><text x="101" y="94">被一个进程使用</text><text x="290" y="52" font-weight="700">请求和保持</text><text x="290" y="77">占有资源的同时</text><text x="290" y="94">继续申请其他资源</text><text x="479" y="52" font-weight="700">不剥夺条件</text><text x="479" y="77">资源未用完前</text><text x="479" y="94">不能强行收回</text><text x="663" y="52" font-weight="700">环路等待</text><text x="663" y="77">进程与资源形成</text><text x="663" y="94">循环等待链</text></g>
              <g stroke="var(--deck-accent)" stroke-width="1.5" fill="none"><path d="M101 134 V158 H380"/><path d="M290 134 V158 H380"/><path d="M479 134 V158 H380"/><path d="M663 134 V158 H380"/></g>
              <rect x="230" y="158" width="300" height="34" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="380" y="180" text-anchor="middle" font-weight="700">四个条件同时成立，才可能发生死锁</text>
            </g>
          </svg>
          <p class="fig-cap">图示：四个必要条件缺一不可；预防死锁的思路就是破坏其中至少一个条件。</p>

          <table class="tbl">
            <thead><tr><th>必要条件</th><th>直观含义</th><th>典型表现</th><th>预防时的突破口</th></tr></thead>
            <tbody>
              <tr><td>互斥条件</td><td>某类资源同一时刻只能由一个进程使用</td><td>打印机不能让多个进程同时输出互相交错的内容</td><td>若资源允许，可改为可共享访问或通过 SPOOLing 排队；很多设备无法真正取消互斥</td></tr>
              <tr><td>请求和保持条件</td><td>进程至少占有一个资源，同时又申请新资源</td><td>P1 占 R1，再等待 R2</td><td>一次申请所需的全部资源，或申请不到时先释放已占资源</td></tr>
              <tr><td>不剥夺条件</td><td>资源未使用完前不能被强制收回</td><td>进程占有打印机时，其他进程不能直接拿走</td><td>允许在特定条件下收回资源，并支持进程回退/重新执行</td></tr>
              <tr><td>环路等待条件</td><td>存在 P1 等 P2、P2 等 P3、…、Pn 又等 P1 的闭环</td><td>P1 占 R1 等 R2，P2 占 R2 等 R1</td><td>给资源规定全局顺序，所有进程按递增顺序申请</td></tr>
            </tbody>
          </table>
          <div class="callout key"><p class="callout-h">四个条件的逻辑关系</p><p>四个条件必须<strong>同时成立</strong>，死锁才可能发生；预防死锁只需要破坏其中任意一个条件。某一个条件单独成立，并不能直接判定系统已经死锁。</p></div>

          <p><strong>3.5.4 处理死锁的基本方法</strong>：</p>
          <ul>
            <li><strong>预防死锁</strong>：作法——破坏死锁产生的四个必要条件；优点——简单；缺点——资源利用率低，效率低；</li>
            <li><strong>避免死锁</strong>：作法——进程申请资源时，由系统审查申请的合理性，只有不导致死锁的申请才被认可；优点——效率略高；缺点——实现困难：进程对资源的需求不好事先确定；</li>
            <li><strong>检测和解除死锁</strong>：作法——进程申请资源时不作任何限制，仅在系统中定时或资源不足时检查是否有死锁；如果有，解决之；优点——不影响系统执行性能，效率高。</li>
          </ul>

          <table class="tbl">
            <thead><tr><th>处理策略</th><th>何时采取措施</th><th>核心办法</th><th>优点</th><th>代价 / 前提</th></tr></thead>
            <tbody>
              <tr><td>预防死锁</td><td>资源分配规则预先设计</td><td>破坏四个必要条件之一</td><td>从制度上排除死锁发生的条件</td><td>限制资源申请方式，可能降低资源利用率和并发度</td></tr>
              <tr><td>避免死锁</td><td>每次分配资源之前</td><td>检查分配后是否仍处于安全状态</td><td>允许动态申请资源，资源利用率通常好于严格预防</td><td>需要掌握进程最大资源需求，且每次申请都要做安全性检查</td></tr>
              <tr><td>检测与解除</td><td>允许分配后，定时或按需检查</td><td>发现死锁后剥夺资源或撤销进程</td><td>正常情况下限制较少</td><td>死锁可能已经造成进度损失，检测与恢复也有开销</td></tr>
            </tbody>
          </table>

          `,
        },
      ],
    },
    {
      id: 'sec-ch3-prevent',
      heading: '6. 预防死锁',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>3.6.1 预防死锁的基本概念</strong>——基本思路：死锁 → 四个必要条件；逆否命题成立：四个必要条件不同时成立 → 无死锁。作法：破坏死锁产生的四个必要条件。</p>
          <p><strong>3.6.2 破坏「互斥条件」</strong>——作法：不可能。资源的特性决定，否则程序运行结果不可再现。</p>
          <p><strong>3.6.3 破坏「请求和保持条件」</strong>——作法：进程创建时，一次申请所有资源。成功则运行，否则阻塞。优点：简单、易于实现，安全。缺点：资源严重浪费；进程执行进度大大延迟。</p>
          <p><strong>3.6.4 破坏「不剥夺条件」</strong>——作法：进程申请资源时，成功则运行，否则释放所有资源后阻塞。优点：无。缺点：资源严重浪费；代价太大；进程执行进度严重延迟。</p>
          <p><strong>3.6.5 破坏「环路等待条件」</strong>——作法：为所有资源编号，进程申请资源时必须按序申请资源。例如 R1：打印机，R2：磁带机，R3：磁盘，R4：输入机；进程 P1 使用资源顺序为输入机、磁带机、打印机，但是 P1 资源申请顺序必须为 R1, R2, R4（编号序）。优点：资源利用率、系统吞吐量显著提高。缺点：资源还是会浪费；资源编号困难；新资源加入困难。</p>

          <svg class="fig" viewBox="0 0 760 285" role="img" aria-label="预防死锁的四种破坏必要条件的方法">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <g><rect x="16" y="16" width="170" height="82" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="101" y="39" text-anchor="middle" font-weight="700">互斥条件</text><text x="101" y="62" text-anchor="middle">通常不能破坏</text><text x="101" y="80" text-anchor="middle" fill="var(--ink-3)" font-size="10">资源本身决定</text></g>
              <g><rect x="205" y="16" width="170" height="82" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="290" y="39" text-anchor="middle" font-weight="700">请求和保持</text><text x="290" y="62" text-anchor="middle">一次申请全部资源</text><text x="290" y="80" text-anchor="middle" fill="var(--ink-3)" font-size="10">否则不启动</text></g>
              <g><rect x="394" y="16" width="170" height="82" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="479" y="39" text-anchor="middle" font-weight="700">不剥夺条件</text><text x="479" y="62" text-anchor="middle">申请失败则释放</text><text x="479" y="80" text-anchor="middle" fill="var(--ink-3)" font-size="10">已占有的资源</text></g>
              <g><rect x="583" y="16" width="160" height="82" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="663" y="39" text-anchor="middle" font-weight="700">环路等待</text><text x="663" y="62" text-anchor="middle">资源按序编号</text><text x="663" y="80" text-anchor="middle" fill="var(--ink-3)" font-size="10">按编号递增申请</text></g>
              <path d="M290 98 V140 H380 M479 98 V140 H380 M663 98 V140 H380 M101 98 V140 H380" stroke="var(--ink-3)" stroke-width="1.4" fill="none"/>
              <rect x="180" y="140" width="400" height="48" rx="8" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="380" y="160" text-anchor="middle" font-weight="700">破坏任意一个必要条件</text><text x="380" y="177" text-anchor="middle">即可阻止死锁的四个条件同时成立</text>
              <text x="22" y="224" font-weight="700">代价提醒：</text><text x="22" y="246">一次申请全部资源、失败时释放资源，都会降低资源利用率并可能延迟进程。</text><text x="22" y="266">资源有序分配能破坏环路等待，但资源编号和申请顺序需要提前设计。</text>
            </g>
          </svg>
          <p class="fig-cap">图示：预防死锁的四条路线及其代价。互斥条件通常无法通过软件手段消除。</p>

          <table class="tbl">
            <thead><tr><th>破坏哪个条件</th><th>实施办法</th><th>为什么能防止死锁</th><th>主要代价</th></tr></thead>
            <tbody>
              <tr><td>互斥条件</td><td>把可共享资源设计成共享访问；对打印请求可用 SPOOLing 排队</td><td>减少必须独占占有的资源</td><td>并非所有资源都能共享，设备特性可能决定互斥无法消除</td></tr>
              <tr><td>请求和保持</td><td>进程运行前一次申请全部所需资源</td><td>进程不会在占有部分资源时继续等待新资源</td><td>资源可能提前被占用，利用率下降；也可能因资源不足而长时间等待</td></tr>
              <tr><td>不剥夺</td><td>新请求无法满足时，要求进程释放已占资源，之后再重新申请</td><td>不让进程长期占有资源并等待其他资源</td><td>需要保存现场、回退或重新执行；对不可回退的设备操作代价很高</td></tr>
              <tr><td>环路等待</td><td>给资源类型编号，只允许按编号递增顺序申请</td><td>等待边只能沿资源顺序前进，无法形成闭环</td><td>编号和申请顺序难设计；新增资源类型时可能需要调整规则</td></tr>
            </tbody>
          </table>
          <div class="callout note"><p class="callout-h">预防与避免的本质区别</p><p>预防是<strong>事先限制资源申请规则</strong>，让某个必要条件不可能成立；避免是<strong>保留动态申请的灵活性</strong>，但每次分配前判断是否会把系统带入不安全状态。银行家算法属于避免，不属于预防。</p></div>

          `,
        },
      ],
    },
    {
      id: 'sec-ch3-avoid',
      heading: '7. 避免死锁',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>避免死锁的基本思想</strong>：允许系统具备四个必要条件；进程在执行过程中动态地申请和释放资源；每次资源分配时，由系统仔细检查此次资源分配的安全性，只有在安全时才分配，否则不分配，并令进程等待。问题：如何检测资源分配是否导致死锁？</p>
          <h3 id="sec-ch3-avoid-h1">安全状态与不安全状态</h3>
          <p><strong>(1) 安全状态和不安全状态</strong>——假定某系统有 n 个进程并发执行，对于某个时刻 T0，划分系统安全和不安全的标准如下：系统能够按照某种进程顺序 ⟨P1, P2, …, Pn⟩ 执行，当轮到每个进程 Pi 执行时，都能满足该进程对资源的最大需求，则该系统处于安全状态，否则为不安全状态。⟨P1, P2, …, Pn⟩ 称为安全序列。</p>
          <p><strong>(2) 安全状态与不安全状态示例</strong>——某系统 3 个进程 P1、P2、P3 共享 12 台磁带机资源，某时刻 T0 的资源分配状况如下表：</p>
          <table class="tbl">
            <thead><tr><th>进程</th><th>最大需求量</th><th>已分配</th><th>可用</th></tr></thead>
            <tbody>
              <tr><td>P1</td><td>10</td><td>5</td><td>3</td></tr>
              <tr><td>P2</td><td>4</td><td>2</td><td></td></tr>
              <tr><td>P3</td><td>9</td><td>2</td><td></td></tr>
            </tbody>
          </table>
          <p>1) T0 时刻安全性：安全序列 ⟨P2, P1, P3⟩——先满足 P2（还需 2 ≤ 可用 3），P2 完成释放后可用达 5，再满足 P1（还需 5），最后 P3（还需 7 ≤ 5+5）。<strong>安全状态</strong>。</p>
          <p>2) 安全状态转化为不安全状态：此时 P3 请求 1 台磁带机并获准——可用降为 2，P3 已分配升为 3：</p>
          <table class="tbl">
            <thead><tr><th>进程</th><th>最大需求量</th><th>已分配</th><th>可用</th></tr></thead>
            <tbody>
              <tr><td>P1</td><td>10</td><td>5</td><td>2</td></tr>
              <tr><td>P2</td><td>4</td><td>2</td><td></td></tr>
              <tr><td>P3</td><td>9</td><td>3</td><td></td></tr>
            </tbody>
          </table>
          <p>安全序列 ⟨P2, ?, ?⟩ 之后无解——P2 完成后可用 4，P1 还需 5、P3 还需 6，均无法满足：<strong>不安全状态</strong>。</p>
          <p><strong>(3) 安全状态与不安全状态关系</strong>：</p>
          <ul>
            <li>系统处于安全状态，不会死锁；</li>
            <li>系统处于不安全状态，可能死锁；</li>
            <li>系统在安全状态与不安全状态之间不断转换。</li>
          </ul>

          <svg class="fig" viewBox="0 0 620 170" role="img" aria-label="安全状态、不安全状态和死锁状态之间的包含关系">
            <g font-family="var(--font)" font-size="13" text-anchor="middle" fill="var(--ink)">
              <rect x="18" y="18" width="584" height="132" rx="12" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="310" y="38" font-size="11" fill="var(--ink-3)">系统可能出现的状态</text>
              <rect x="42" y="55" width="235" height="75" rx="9" fill="var(--panel-solid)" stroke="var(--deck-accent)" stroke-width="1.7"/>
              <text x="159" y="86" font-weight="700">安全状态</text><text x="159" y="106" font-size="11">一定存在安全序列，不会死锁</text>
              <rect x="343" y="55" width="235" height="75" rx="9" fill="var(--panel-solid)" stroke="var(--hairline)" stroke-width="1.7"/>
              <text x="460" y="75" font-weight="700">不安全状态</text>
              <rect x="390" y="88" width="140" height="30" rx="6" fill="var(--deck-accent)" opacity="0.18" stroke="var(--deck-accent)"/>
              <text x="460" y="108" font-size="11" font-weight="700">死锁状态</text>
              <path d="M280 92 H338 M331 85 L338 92 L331 99 M287 85 L280 92 L287 99" stroke="var(--ink-3)" stroke-width="1.5" fill="none"/>
            </g>
          </svg>
          <p class="fig-cap">图 3-2　安全状态不会死锁；死锁状态属于不安全状态，但不安全状态不一定已经死锁。</p>

          <div class="callout tip"><p class="callout-h">安全状态、不安全状态、死锁状态不是三个并列状态</p><p><strong>安全状态</strong>：至少能找到一个安全序列，系统可以保证所有进程依次完成；<strong>不安全状态</strong>：找不到这样的保证，但当前未必已经死锁；<strong>死锁状态</strong>：已经有一组进程无法继续推进。关系是：安全状态一定不是死锁状态；死锁状态一定属于不安全状态；不安全状态不一定已经死锁。</p></div>

          <h3 id="sec-ch3-avoid-h2">银行家算法</h3>
          <p><strong>1. 问题</strong>：n 个进程 {P1, P2, …, Pn} 共享 m 类资源 {R1, R2, …, Rm}，进程并发执行时，如何避免死锁。</p>
          <p><strong>2. 数据结构设置</strong>：</p>
          <ul>
            <li><strong>可用资源向量</strong> Available，向量长度 m：Available[j] 为资源 Rj 的可用数量；</li>
            <li><strong>最大需求矩阵</strong> Max，n 行 m 列：Max[i][j] 表示进程 Pi 对资源 Rj 的最大需求量；</li>
            <li><strong>分配矩阵</strong> Allocation，n 行 m 列：Allocation[i][j] 表示进程 Pi 已分到资源 Rj 的数量；</li>
            <li><strong>需求矩阵</strong> Need，n 行 m 列：Need[i][j] 表示进程 Pi 对资源 Rj 的需求数量。关系：<strong>Max = Allocation + Need</strong>；</li>
            <li><strong>资源请求向量</strong> Request<sub>i</sub>，向量长度 m：Request<sub>i</sub>[j] 表示进程 Pi 对资源 Rj 的请求数量。</li>
          </ul>

          <table class="tbl">
            <thead><tr><th>变量</th><th>含义</th><th>是否表示真实当前状态</th><th>常见误区</th></tr></thead>
            <tbody>
              <tr><td>Available</td><td>当前系统真正可用的资源数量</td><td>是</td><td>不是系统资源总量；总量还要加上各进程已分配量</td></tr>
              <tr><td>Max</td><td>进程声明的最大资源需求</td><td>需求上界</td><td>不是本次请求，也不是当前已经分配的数量</td></tr>
              <tr><td>Allocation</td><td>当前已经分配给进程的资源</td><td>是</td><td>进程完成后会释放这些资源</td></tr>
              <tr><td>Need</td><td>进程距离最大需求还差多少</td><td>由 Max − Allocation 得出</td><td>Need = Max − Allocation，不等于本次 Request</td></tr>
              <tr><td>Request<sub>i</sub></td><td>进程 i 此刻新提出的请求</td><td>本次申请</td><td>必须先检查 Request ≤ Need，再检查 Request ≤ Available</td></tr>
              <tr><td>Work / Finish</td><td>安全性算法中的模拟可用资源和完成标记</td><td>否，仅用于试算</td><td>Work 增加不代表真实 Available 已经增加，试算完成也不代表进程真的结束</td></tr>
            </tbody>
          </table>
          <p><strong>3. 银行家算法</strong>（Pi 进程提出资源请求 Request<sub>i</sub>）：</p>
          <ol>
            <li>IF Request<sub>i</sub> not ≤ Need<sub>i</sub> THEN 出错；</li>
            <li>IF Request<sub>i</sub> not ≤ Available THEN Pi 等待；</li>
            <li>试分配，修改数据结构 Allocation、Need、Available：Available := Available − Request<sub>i</sub>；Allocation<sub>i</sub> := Allocation<sub>i</sub> + Request<sub>i</sub>；Need<sub>i</sub> := Need<sub>i</sub> − Request<sub>i</sub>；</li>
            <li>执行安全性算法，检查此次资源分配后系统是否处于安全状态；</li>
            <li>IF 安全 THEN 正式分配，ELSE 取消试分配，Pi 等待。</li>
          </ol>

          <svg class="fig" viewBox="0 0 760 300" role="img" aria-label="银行家算法处理资源请求的流程图">
            <defs><marker id="ch3-bank-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <rect x="270" y="12" width="220" height="36" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="35" text-anchor="middle" font-weight="700">进程 Pᵢ 提出 Requestᵢ</text>
              <path d="M380 48 V72" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch3-bank-arrow)"/>
              <polygon points="380,74 485,112 380,150 275,112" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="108" text-anchor="middle">Requestᵢ ≤ Needᵢ ?</text><text x="380" y="124" text-anchor="middle" font-size="10">是否超过声明的最大需求</text>
              <path d="M275 112 H140 V180" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-bank-arrow)"/><text x="205" y="103" font-size="10">否</text>
              <rect x="50" y="181" width="180" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="140" y="207" text-anchor="middle">报错：请求不合法</text>
              <path d="M485 112 H620 V180" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-bank-arrow)"/><text x="548" y="103" font-size="10">是</text>
              <polygon points="620,182 715,218 620,254 525,218" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="620" y="215" text-anchor="middle">Requestᵢ</text><text x="620" y="231" text-anchor="middle">≤ Available ?</text>
              <path d="M525 218 H455 V258" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-bank-arrow)"/><text x="486" y="207" font-size="10">否</text>
              <rect x="365" y="259" width="180" height="32" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="455" y="280" text-anchor="middle">资源不足：等待</text>
              <path d="M620 254 V270 H710" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-bank-arrow)"/><text x="637" y="266" font-size="10">是</text>
              <rect x="20" y="245" width="300" height="42" rx="7" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="170" y="263" text-anchor="middle" font-weight="700">试分配并运行安全性算法</text><text x="170" y="279" text-anchor="middle" font-size="10">安全则正式分配；不安全则回滚并等待</text>
              <path d="M525 270 H320" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-bank-arrow)"/>
            </g>
          </svg>
          <p class="fig-cap">图示：银行家算法必须先检查 Need，再检查 Available；资源够用也不能跳过试分配后的安全性检查。</p>
          <p><strong>4. 安全性算法</strong>：</p>
          <ol>
            <li>设置工作向量 Work，长度 m：Work := Available；</li>
            <li>设置状态向量 Finish，长度 n：Finish := false；</li>
            <li>从进程集合查找满足下列条件的进程 Pk：Finish[k] = false 且 Need<sub>k</sub> ≤ Work；IF 未找到这样的进程 THEN GOTO (5)；</li>
            <li>执行如下操作：Work := Work + Allocation<sub>k</sub>；Finish[k] := true；GOTO (3)；</li>
            <li>IF 所有 Finish[k] = true THEN 安全，ELSE 不安全。</li>
          </ol>

          <svg class="fig" viewBox="0 0 760 260" role="img" aria-label="银行家算法安全性检查的迭代流程">
            <defs><marker id="ch3-safe-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <rect x="18" y="18" width="155" height="50" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="95" y="39" text-anchor="middle" font-weight="700">初始化</text><text x="95" y="55" text-anchor="middle">Work=Available</text>
              <rect x="205" y="18" width="165" height="50" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="287" y="39" text-anchor="middle" font-weight="700">Finish 全部为 false</text><text x="287" y="55" text-anchor="middle">模拟尚未完成的进程</text>
              <path d="M173 43 H205" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-safe-arrow)"/>
              <polygon points="470,15 565,58 470,101 375,58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="470" y="54" text-anchor="middle">找到 i：</text><text x="470" y="69" text-anchor="middle">Finishᵢ=false 且 Needᵢ≤Work</text>
              <path d="M370 43 H375" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-safe-arrow)"/>
              <rect x="390" y="128" width="160" height="48" rx="7" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="470" y="148" text-anchor="middle" font-weight="700">模拟 Pᵢ 完成</text><text x="470" y="164" text-anchor="middle">Work += Allocationᵢ</text>
              <path d="M470 101 V128" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-safe-arrow)"/><text x="482" y="117" font-size="10">找到</text>
              <path d="M390 152 H285 V92 H287 V68" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-safe-arrow)"/><text x="294" y="144" font-size="10">Finishᵢ=true，继续查找</text>
              <rect x="600" y="35" width="145" height="45" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="672" y="54" text-anchor="middle" font-weight="700">没有可完成进程</text><text x="672" y="69" text-anchor="middle">停止迭代</text>
              <path d="M565 58 H600" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-safe-arrow)"/><text x="575" y="48" font-size="10">未找到</text>
              <path d="M672 80 V206 H575" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-safe-arrow)"/>
              <rect x="390" y="207" width="185" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="482" y="224" text-anchor="middle" font-weight="700">检查 Finish</text><text x="482" y="240" text-anchor="middle">全 true → 安全；否则不安全</text>
              <text x="20" y="226" fill="var(--ink-3)">注意：Work 和 Finish 只是模拟变量，不代表真实进程已经执行或释放资源。</text>
            </g>
          </svg>
          <p class="fig-cap">图示：安全性算法反复寻找 Need 不超过 Work 的未完成进程；找到一个就模拟完成并归还其 Allocation。</p>
          <div class="callout key">
            <p class="callout-h">银行家算法算例</p>
            <p>5 个进程 P0～P4、3 类资源 A/B/C，T0 时刻：Available = (3, 3, 2)；Max 与 Allocation 如下表（Need = Max − Allocation）：</p>
            <table class="tbl">
              <thead><tr><th>进程</th><th>Max (A B C)</th><th>Allocation (A B C)</th><th>Need (A B C)</th></tr></thead>
              <tbody>
                <tr><td>P0</td><td>7 5 3</td><td>0 1 0</td><td>7 4 3</td></tr>
                <tr><td>P1</td><td>3 2 2</td><td>2 0 0</td><td>1 2 2</td></tr>
                <tr><td>P2</td><td>9 0 2</td><td>3 0 2</td><td>6 0 0</td></tr>
                <tr><td>P3</td><td>2 2 2</td><td>2 1 1</td><td>0 1 1</td></tr>
                <tr><td>P4</td><td>4 3 3</td><td>0 0 2</td><td>4 3 1</td></tr>
              </tbody>
            </table>
            <p>问题：(1) T0 时刻安全性；(2) P1 请求 Request1(1,0,2)；(3) P4 请求 Request4(3,3,0)；(4) P0 请求 Request0(0,2,0)。以下按课件原题逐问演算。</p>
          </div>

          <h4>算例详解：先理解安全性检查</h4>
          <p>银行家算法不是「有资源就分配」，而是先检查本次请求是否合法、库存是否充足，再试分配并判断未来是否仍能让所有进程完成。Need 是剩余最大需求，Request 只是本次申请。所有向量比较均按 A、B、C <strong>逐分量</strong>进行，不比较总和。</p>
          <p>例如 P1 的 Need = (3,2,2) − (2,0,0) = (1,2,2)。系统资源总量 = Available + 各进程 Allocation 之和 = (10,5,7)。</p>
          <div class="callout key">
            <p class="callout-h">为什么 Work 加 Allocation，而不是 Max？</p>
            <p>假设 P1 获得剩余需求并完成：Work 从 (3,3,2) 减去 Need1(1,2,2)，变为 (2,1,0)；随后归还全部 Max1(3,2,2)，变为 (5,3,2)。净增加的正是 P1 原有的 Allocation1(2,0,0)。</p>
            <div class="formula">Work′ = Work − Need<sub>i</sub> + Max<sub>i</sub> = Work + Allocation<sub>i</sub></div>
            <p>Work 和 Finish 仅用于模拟；模拟完成不代表真实进程已结束，也不会直接改变 Available。</p>
          </div>
          <h4>（1）T0 时刻是否安全？</h4>
          <p>初始化 Work = (3,3,2)，所有 Finish = false。P0 的 A 不足，P2 的 A 不足，P4 的 A 不足；P1 和 P3 的 Need 均不超过 Work，可任选其一。这里先选 P1。每次选中进程后，将它的 Allocation 加入 Work，并标记 Finish = true，再检查剩余进程。</p>
          <table class="tbl"><thead><tr><th>进程</th><th>Work</th><th>Need</th><th>Allocation</th><th>Work + Allocation</th><th>Finish</th></tr></thead><tbody>
              <tr><td>P1</td><td>(3,3,2)</td><td>(1,2,2)</td><td>(2,0,0)</td><td>(5,3,2)</td><td>true</td></tr>
              <tr><td>P3</td><td>(5,3,2)</td><td>(0,1,1)</td><td>(2,1,1)</td><td>(7,4,3)</td><td>true</td></tr>
              <tr><td>P4</td><td>(7,4,3)</td><td>(4,3,1)</td><td>(0,0,2)</td><td>(7,4,5)</td><td>true</td></tr>
              <tr><td>P0</td><td>(7,4,5)</td><td>(7,4,3)</td><td>(0,1,0)</td><td>(7,5,5)</td><td>true</td></tr>
              <tr><td>P2</td><td>(7,5,5)</td><td>(6,0,0)</td><td>(3,0,2)</td><td>(10,5,7)</td><td>true</td></tr>
            </tbody></table>
          <p><strong>结论：</strong>全部 Finish = true，系统安全。一个安全序列为 ⟨P1, P3, P4, P0, P2⟩。安全序列不唯一，找到任意一个完整序列即可。</p>
          <h4>（2）P1 请求 (1,0,2)：可以分配</h4>
          <p>先判断 Request1(1,0,2) ≤ Need1(1,2,2)，成立；再判断 Request1 ≤ Available(3,3,2)，也成立。此时只能试分配，不能直接批准。</p>
          <table class="tbl"><thead><tr><th>变量</th><th>试分配前</th><th>试分配后</th></tr></thead><tbody>
              <tr><td>Available</td><td>(3,3,2)</td><td>(2,3,0)</td></tr>
              <tr><td>Allocation1</td><td>(2,0,0)</td><td>(3,0,2)</td></tr>
              <tr><td>Need1</td><td>(1,2,2)</td><td>(0,2,0)</td></tr>
            </tbody></table>
          <p>以试分配后的 Available 初始化 Work，重新检查安全性：</p>
          <table class="tbl"><thead><tr><th>进程</th><th>Work</th><th>Need</th><th>Allocation</th><th>Work + Allocation</th><th>Finish</th></tr></thead><tbody>
              <tr><td>P1</td><td>(2,3,0)</td><td>(0,2,0)</td><td>(3,0,2)</td><td>(5,3,2)</td><td>true</td></tr>
              <tr><td>P3</td><td>(5,3,2)</td><td>(0,1,1)</td><td>(2,1,1)</td><td>(7,4,3)</td><td>true</td></tr>
              <tr><td>P4</td><td>(7,4,3)</td><td>(4,3,1)</td><td>(0,0,2)</td><td>(7,4,5)</td><td>true</td></tr>
              <tr><td>P0</td><td>(7,4,5)</td><td>(7,4,3)</td><td>(0,1,0)</td><td>(7,5,5)</td><td>true</td></tr>
              <tr><td>P2</td><td>(7,5,5)</td><td>(6,0,0)</td><td>(3,0,2)</td><td>(10,5,7)</td><td>true</td></tr>
            </tbody></table>
          <p><strong>结论：</strong>仍存在安全序列 ⟨P1, P3, P4, P0, P2⟩，批准请求。正式分配后的 Available 为 (2,3,0)，而不是模拟结束的 (10,5,7)。</p>
          <h4>（3）P4 请求 (3,3,0)：资源不足，等待</h4>
          <p>以下按各请求依次到达、其间没有实际进程完成或资源释放的情形演算。P1 上一次请求已获批准，Available = (2,3,0)。Request4(3,3,0) ≤ Need4(4,3,1) 成立，但 A 类请求 3 大于可用的 2，因此 Request4 不满足 ≤ Available。</p>
          <p><strong>结论：</strong>直接等待，无需试分配或安全性检查，系统状态不变。</p>
          <h4>（4）P0 请求 (0,2,0)：有资源，但不安全</h4>
          <p>Request0(0,2,0) ≤ Need0(7,4,3)，且 Request0 ≤ Available(2,3,0)，两个条件都成立。试分配：</p>
          <table class="tbl"><thead><tr><th>变量</th><th>试分配前</th><th>试分配后</th></tr></thead><tbody>
              <tr><td>Available</td><td>(2,3,0)</td><td>(2,1,0)</td></tr>
              <tr><td>Allocation0</td><td>(0,1,0)</td><td>(0,3,0)</td></tr>
              <tr><td>Need0</td><td>(7,4,3)</td><td>(7,2,3)</td></tr>
            </tbody></table>
          <p>令 Work = (2,1,0)，检查所有进程：</p>
          <table class="tbl"><thead><tr><th>进程</th><th>Need</th><th>不能完成的原因</th></tr></thead><tbody>
              <tr><td>P0</td><td>(7,2,3)</td><td>A、B、C 不足</td></tr>
              <tr><td>P1</td><td>(0,2,0)</td><td>B 不足</td></tr>
              <tr><td>P2</td><td>(6,0,0)</td><td>A 不足</td></tr>
              <tr><td>P3</td><td>(0,1,1)</td><td>C 不足</td></tr>
              <tr><td>P4</td><td>(4,3,1)</td><td>A、B、C 不足</td></tr>
            </tbody></table>
          <p>没有任何进程能率先完成，不存在安全序列。<strong>撤销试分配</strong>：Available 恢复为 (2,3,0)，Allocation0 恢复为 (0,1,0)，Need0 恢复为 (7,4,3)，P0 等待。不安全不等于已经死锁。</p>
          <div class="callout key">
            <p class="callout-h">变式：每一问独立基于 T0 时刻</p>
            <p>课件没有明确注明后续请求是否继承上一问；若题目要求每个请求均独立基于原始 T0，则（2）不变，（3）（4）须重新计算。</p>
            <p><strong>P4 请求：</strong>两个前置条件均成立；试分配后 Available=(0,0,2)，Allocation4=(3,3,2)，Need4=(1,0,1)。所有进程均不能满足 Need（P3 缺 B，其余缺 A），故不安全，回滚。注意这与顺序请求时直接资源不足的理由不同。</p>
            <p><strong>P0 请求：</strong>两个前置条件成立；试分配后 Available=(3,1,2)，Allocation0=(0,3,0)，Need0=(7,2,3)。</p>
            <table class="tbl"><thead><tr><th>进程</th><th>Work</th><th>Need</th><th>Allocation</th><th>Work + Allocation</th><th>Finish</th></tr></thead><tbody>
              <tr><td>P3</td><td>(3,1,2)</td><td>(0,1,1)</td><td>(2,1,1)</td><td>(5,2,3)</td><td>true</td></tr>
              <tr><td>P1</td><td>(5,2,3)</td><td>(1,2,2)</td><td>(2,0,0)</td><td>(7,2,3)</td><td>true</td></tr>
              <tr><td>P0</td><td>(7,2,3)</td><td>(7,2,3)</td><td>(0,3,0)</td><td>(7,5,3)</td><td>true</td></tr>
              <tr><td>P2</td><td>(7,5,3)</td><td>(6,0,0)</td><td>(3,0,2)</td><td>(10,5,5)</td><td>true</td></tr>
              <tr><td>P4</td><td>(10,5,5)</td><td>(4,3,1)</td><td>(0,0,2)</td><td>(10,5,7)</td><td>true</td></tr>
            </tbody></table>
            <p>安全序列为 ⟨P3, P1, P0, P2, P4⟩，可以分配。考试应明确写出所依据的初始状态。</p>
          </div>
          <p><strong>考试口诀：</strong>先查需求，再查库存；尝试分配，寻找序列；全部完成，正式分配；找不到可完成进程且仍有未完成者，撤销等待。某一个进程无法完成时，应继续检查其他未完成进程，而不是立即判为不安全。</p>
          <p><strong>5. 银行家算法小结</strong>：提供比死锁预防更好的进程并发度；需要提前预知进程对各类资源的最大需求数量，在很多情况下几乎不可能。</p>
                    <p><strong>6. 思考题</strong>：3 个进程共享资源 A，每个进程最大需求为 2 个，则 A 至少有多少个资源时，才永远不会产生死锁？n 个进程共享资源 A，每个进程最大需求为 x 个，则 A 至少有多少个资源时，才永远不会产生死锁？</p>
          <div class="callout key">
            <p class="callout-h">思考题（1）：3 个进程，每个进程最多需要 2 个 A</p>
            <p><strong>答案：至少需要 4 个 A 类资源。</strong></p>
            <p>先看 3 个资源：最坏情况下，P1、P2、P3 各占有 1 个资源，系统剩余 0 个。每个进程还需要 1 个才能达到最大需求，若它们都继续申请且不释放已有资源，就可能互相等待，形成死锁。因此 3 个资源不能保证安全。</p>
            <p>如果有 4 个资源，即使三个进程各占有 1 个，系统仍剩余 1 个。把这 1 个分给任意一个进程，它就达到最大需求 2，可以执行完并释放自己占有的 2 个资源。随后其余进程也能依次获得所需资源并完成。</p>
            <div class="formula">R<sub>min</sub> = 3 × (2 − 1) + 1 = 4</div>
            <p>所以最少为 4 个。注意：这里讨论的是单类可重用资源，进程完成后会释放所占资源。</p>
          </div>
          <div class="callout key">
            <p class="callout-h">思考题（2）：n 个进程，每个进程最多需要 x 个 A</p>
            <p><strong>答案：至少需要 n(x − 1) + 1 个 A 类资源。</strong></p>
            <p><strong>第一步：构造最坏情况。</strong>每个进程最多需要 x 个资源。若一个进程尚未达到最大需求，它最多可能占有 x − 1 个资源。因此，n 个进程最多可各占有 x − 1 个，即总占用量为 n(x − 1)。</p>
            <p><strong>第二步：再多准备一个资源。</strong>当系统有 n(x − 1) + 1 个资源时，不可能出现所有未完成进程都无法继续的情况。直观地看，即使每个进程都占有 x − 1 个，仍有 1 个空闲资源，可以让一个进程补足最后一个资源并完成，随后释放资源，其他进程便可继续。</p>
            <p><strong>更严谨的证明：</strong>设当前空闲资源数为 A，假设没有任何一个未完成进程能够获得足够资源完成。则每个未完成进程当前占有量 a<sub>i</sub> 都满足 x − a<sub>i</sub> &gt; A，因此 a<sub>i</sub> ≤ x − A − 1。未完成进程数量不超过 n，于是当前已分配资源总量不超过 n(x − A − 1)。</p>
            <div class="formula">R = A + Σa<sub>i</sub> ≤ A + n(x − A − 1) = n(x − 1) − (n − 1)A ≤ n(x − 1)</div>
            <p>这与系统资源总量 R ≥ n(x − 1) + 1 矛盾。因此，必定至少有一个进程能够获得所需资源并完成；它释放资源后，重复这一过程，最终所有进程都能完成。</p>
            <div class="formula">R<sub>min</sub> = n(x − 1) + 1</div>
            <p><strong>为什么这个数也是最少的？</strong>若只有 n(x − 1) 个资源，可以让 n 个进程各占有 x − 1 个，系统没有空闲资源，而每个进程还差 1 个才能完成，因此仍可能死锁。所以不能再少。</p>
          </div>
          <p><strong>推广：</strong>若 n 个进程的最大需求分别为 x<sub>1</sub>、x<sub>2</sub>、…、x<sub>n</sub>，则单类资源下保证不死锁所需的最少资源数为 Σ(x<sub>i</sub> − 1) + 1。该结论以进程完成后释放全部资源为前提。</p>
          <p><strong>考试记忆：</strong>每个进程最多先占有“最大需求 − 1”，再额外留出 1 个资源。公式是 n(x − 1) + 1。不要把“有一个空闲资源”理解成任何状态下都能立即满足任意进程；严格结论来自上面的反证：若没有进程能完成，就会与资源总量下界矛盾。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch3-detect',
      heading: '8. 死锁的检测和解除',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>检测和解除死锁的基本思想</strong>：进程在执行过程中动态地申请和释放资源；每次资源分配时不作任何检查；允许系统产生死锁；定时或按需检查系统是否有处于死锁状态的进程存在；发现死锁，则立即解除所有死锁进程。问题：如何检测处于死锁状态的进程？</p>
          <p><strong>3.8.1 死锁的检测</strong>。</p>
          <p><strong>1. 进程状态的资源分配图描述</strong>：进程 P 与资源 R 结成二部图——<strong>资源申请边</strong>（P→R）与<strong>资源分配边</strong>（R→P）。</p>

          <svg class="fig" viewBox="0 0 760 190" role="img" aria-label="资源分配图中进程结点、资源结点、申请边和分配边的含义">
            <defs><marker id="ch3-rag-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker><marker id="ch3-rag-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <circle cx="95" cy="72" r="25" fill="var(--panel-2)" stroke="var(--hairline)" stroke-width="1.5"/><text x="95" y="76" text-anchor="middle" font-weight="700">P1</text>
              <rect x="270" y="43" width="112" height="58" rx="3" fill="var(--panel-2)" stroke="var(--hairline)" stroke-width="1.5"/><circle cx="305" cy="72" r="8" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="345" cy="72" r="8" fill="var(--panel-solid)" stroke="var(--ink-3)"/><text x="326" y="32" text-anchor="middle" font-weight="700">R1（2 个实例）</text>
              <circle cx="550" cy="72" r="25" fill="var(--panel-2)" stroke="var(--hairline)" stroke-width="1.5"/><text x="550" y="76" text-anchor="middle" font-weight="700">P2</text>
              <path d="M120 72 H270" stroke="var(--deck-accent)" stroke-width="1.8" stroke-dasharray="5 4" fill="none" marker-end="url(#ch3-rag-accent)"/><path d="M382 72 H525" stroke="var(--ink-3)" stroke-width="1.8" fill="none" marker-end="url(#ch3-rag-arrow)"/>
              <text x="190" y="58" text-anchor="middle" fill="var(--deck-accent)">P1 → R1</text><text x="452" y="58" text-anchor="middle">R1 → P2</text>
              <rect x="28" y="132" width="20" height="12" rx="2" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="58" y="143">圆形：进程结点</text>
              <rect x="220" y="132" width="20" height="12" fill="var(--panel-2)" stroke="var(--hairline)"/><circle cx="226" cy="138" r="2.5" fill="var(--ink-3)"/><text x="250" y="143">矩形：资源结点；小圆点：资源实例</text>
              <path d="M500 138 H550" stroke="var(--deck-accent)" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#ch3-rag-accent)"/><text x="560" y="143">申请边（P→R）</text>
              <path d="M500 165 H550" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#ch3-rag-arrow)"/><text x="560" y="170">分配边（R→P）</text>
            </g>
          </svg>
          <p class="fig-cap">图示：资源分配图是进程结点与资源结点组成的有向二部图。注意申请边和分配边的方向相反。</p>
          <p><strong>2. 死锁检测方法</strong>（图化简法）：</p>
          <ol>
            <li>对 T0 时刻资源分配图，寻找一个非阻塞非孤立结点，如找不到，转 (4)；</li>
            <li>删除与该结点相连的所有边；</li>
            <li>GOTO (1)；</li>
            <li>IF 最终的资源分配图中都是孤立结点 THEN T0 时刻资源分配图无死锁，ELSE 有死锁（非孤立结点部分）。</li>
          </ol>

          <svg class="fig" viewBox="0 0 760 225" role="img" aria-label="资源分配图化简法的死锁检测流程">
            <defs><marker id="ch3-reduce-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <rect x="20" y="16" width="145" height="42" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="92" y="41" text-anchor="middle" font-weight="700">当前资源分配图</text>
              <path d="M165 37 H205" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-reduce-arrow)"/>
              <polygon points="300,10 390,54 300,98 210,54" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="300" y="50" text-anchor="middle">是否存在可完成</text><text x="300" y="66" text-anchor="middle">的非孤立进程？</text>
              <path d="M390 54 H440" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-reduce-arrow)"/><text x="410" y="43" font-size="10">有</text>
              <rect x="440" y="22" width="170" height="64" rx="7" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="525" y="45" text-anchor="middle" font-weight="700">模拟该进程完成</text><text x="525" y="63" text-anchor="middle">删除关联边，释放资源</text>
              <path d="M525 22 V8 H92 V16" stroke="var(--ink-3)" stroke-width="1.3" fill="none" marker-end="url(#ch3-reduce-arrow)"/>
              <path d="M300 98 V145 H390" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-reduce-arrow)"/><text x="311" y="118" font-size="10">没有</text>
              <polygon points="490,119 590,164 490,209 390,164" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="490" y="160" text-anchor="middle">是否所有进程</text><text x="490" y="176" text-anchor="middle">都已被化简？</text>
              <path d="M590 164 H640" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ch3-reduce-arrow)"/><text x="610" y="153" font-size="10">是</text>
              <rect x="640" y="142" width="105" height="44" rx="7" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="692" y="160" text-anchor="middle" font-weight="700">无死锁</text><text x="692" y="175" text-anchor="middle" font-size="10">完全可化简</text>
              <path d="M490 209 V218 H300" stroke="var(--ink-3)" stroke-width="1.4" fill="none" marker-end="url(#ch3-reduce-arrow)"/><text x="405" y="215" font-size="10">否</text>
              <text x="20" y="207" fill="var(--deck-accent)" font-weight="700">剩余非孤立进程就是死锁进程（或死锁相关进程）。</text>
            </g>
          </svg>
          <p class="fig-cap">图示：反复寻找能够完成的进程并模拟释放资源；最终不能完全化简，才判定存在死锁。</p>
          <div class="callout key">
            <p class="callout-h">死锁定理</p>
            <p>在本章的资源分配图化简模型中，S 状态为死锁状态<strong>当且仅当</strong>该状态的资源分配图不可完全简化。</p>
          </div>

          <div class="callout note"><p class="callout-h">资源分配图中“有环”不一定等于死锁</p><p>若每类资源都只有<strong>一个实例</strong>，资源分配图出现环路就意味着死锁；若某类资源有<strong>多个实例</strong>，环路只是需要进一步检查的信号，不足以单独证明死锁。环路之外的进程可能先完成并释放同类资源实例，从而让环路中的进程继续执行。</p></div>
          <svg class="fig" viewBox="0 0 760 220" role="img" aria-label="多实例资源分配图中存在环路，但环路外的P3可以先完成并释放R2实例">
            <defs>
              <marker id="ch3-cycle-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker>
              <marker id="ch3-cycle-request" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker>
            </defs>
            <g font-family="var(--font)" font-size="12" fill="var(--ink)">
              <circle cx="170" cy="84" r="25" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="170" y="88" text-anchor="middle" font-weight="700">P1</text>
              <circle cx="585" cy="160" r="25" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="585" y="164" text-anchor="middle" font-weight="700">P2</text>
              <circle cx="585" cy="38" r="25" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="585" y="42" text-anchor="middle" font-weight="700">P3</text>
              <rect x="330" y="15" width="90" height="62" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="10" text-anchor="middle" font-weight="700">R2（两个实例）</text>
              <circle cx="360" cy="46" r="7" fill="var(--deck-accent)"/><circle cx="395" cy="46" r="7" fill="var(--deck-accent)"/>
              <rect x="330" y="135" width="90" height="48" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="130" text-anchor="middle" font-weight="700">R1（一个实例）</text><circle cx="375" cy="159" r="7" fill="var(--deck-accent)"/>
              <g stroke="var(--ink-3)" stroke-width="1.7" fill="none" marker-end="url(#ch3-cycle-arrow)">
                <path d="M420 46 L560 38"/><path d="M420 55 L565 143"/><path d="M330 159 L194 96"/>
              </g>
              <g stroke="var(--deck-accent)" stroke-width="1.7" fill="none" marker-end="url(#ch3-cycle-request)">
                <path d="M194 76 L330 48"/><path d="M560 160 H420"/>
              </g>
              <text x="248" y="34" fill="var(--deck-accent)" font-size="10">P1 请求 R2</text>
              <text x="468" y="104" fill="var(--ink-3)" font-size="10">R2 分配给 P2</text>
              <text x="468" y="25" fill="var(--ink-3)" font-size="10">R2 分配给 P3</text>
              <text x="468" y="184" fill="var(--deck-accent)" font-size="10">P2 请求 R1</text>
              <text x="610" y="42" fill="var(--ok)" font-size="10" font-weight="700">P3 无等待，可先完成</text>
              <text x="380" y="210" text-anchor="middle" fill="var(--deck-accent)" font-weight="700">P3 释放一个 R2 实例 → P1 完成并释放 R1 → P2 完成</text>
            </g>
          </svg>
          <p class="fig-cap">图示：P1 等待 R2、P2 等待 R1，图中虽有环路，但环路外的 P3 可以先完成并释放 R2，随后 P1、P2 依次完成，因此不是死锁。</p>
          <h4>课件中的四个资源分配图示例</h4>
          <p>判断时不要只数环路，而要逐个检查：当前是否存在一个进程，其尚需资源可以由现有空闲实例满足？若可以，就模拟它完成并释放已占有的资源，再继续检查。</p>

          <svg class="fig" viewBox="0 0 760 215" role="img" aria-label="资源分配图例1：可先完成P1，再完成P2">
            <defs><marker id="ch3-e1-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker><marker id="ch3-e1-request" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <text x="18" y="20" font-weight="700">初始 S 状态：R2 有一个空闲实例，P1 可先完成</text>
              <circle cx="375" cy="42" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="46" text-anchor="middle" font-weight="700">P1</text>
              <circle cx="375" cy="176" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="180" text-anchor="middle" font-weight="700">P2</text>
              <rect x="55" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="42" y="118" text-anchor="end" font-weight="700">R1</text><circle cx="88" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="120" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="152" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <rect x="575" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="718" y="118" font-weight="700">R2</text><circle cx="615" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="665" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--deck-accent)" stroke-width="2"/>
              <g stroke="var(--ink-3)" stroke-width="1.6" fill="none" marker-end="url(#ch3-e1-arrow)"><path d="M88 108 Q220 22 352 42"/><path d="M120 108 Q240 12 352 42"/><path d="M152 122 Q245 190 352 176"/><path d="M615 122 Q500 190 398 176"/></g>
              <g stroke="var(--deck-accent)" stroke-width="1.6" stroke-dasharray="5 3" fill="none" marker-end="url(#ch3-e1-request)"><path d="M398 42 Q500 20 575 102"/><path d="M352 176 Q240 210 185 130"/></g>
              <text x="485" y="28" fill="var(--deck-accent)">P1 申请 R2</text><text x="235" y="204" fill="var(--deck-accent)">P2 申请 R1</text><text x="665" y="157" fill="var(--deck-accent)">空闲实例</text>
              <text x="18" y="211" fill="var(--deck-accent)" font-weight="700">化简序列：P1 → P2；S 状态无死锁。</text>
            </g>
          </svg>
          <p class="fig-cap">例 1：R2 尚有空闲实例，P1 可以先获得所需资源并完成；P1 释放 R1 后，P2 也能完成。</p>

          <svg class="fig" viewBox="0 0 760 210" role="img" aria-label="资源分配图例2：P1和P2形成不可化简的死锁">
            <defs><marker id="ch3-e2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker><marker id="ch3-e2-request" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <text x="18" y="20" font-weight="700">初始 S 状态：R1、R2 的实例都已分配，没有可供进程继续执行的空闲资源</text>
              <circle cx="375" cy="42" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="46" text-anchor="middle" font-weight="700">P1</text><circle cx="375" cy="176" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="180" text-anchor="middle" font-weight="700">P2</text>
              <rect x="55" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="42" y="118" text-anchor="end" font-weight="700">R1</text><circle cx="88" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="120" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="152" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <rect x="575" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="718" y="118" font-weight="700">R2</text><circle cx="615" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="665" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <g stroke="var(--ink-3)" stroke-width="1.6" fill="none" marker-end="url(#ch3-e2-arrow)"><path d="M88 108 Q220 22 352 42"/><path d="M120 108 Q240 12 352 42"/><path d="M152 122 Q245 190 352 176"/><path d="M615 122 Q500 190 398 176"/><path d="M665 122 Q520 220 398 176"/></g>
              <g stroke="var(--deck-accent)" stroke-width="1.7" stroke-dasharray="5 3" fill="none" marker-end="url(#ch3-e2-request)"><path d="M398 42 Q500 20 575 102"/><path d="M352 176 Q240 210 185 130"/></g>
              <text x="480" y="28" fill="var(--deck-accent)">P1 等待 R2</text><text x="225" y="204" fill="var(--deck-accent)">P2 等待 R1</text>
              <text x="18" y="207" fill="var(--deck-accent)" font-weight="700">P1、P2 都无法先完成，图不可完全化简：S 状态有死锁。</text>
            </g>
          </svg>
          <p class="fig-cap">例 2：存在循环等待且没有可先完成的进程。注意：判断依据是“不可完全化简”，不能只凭看到环路就下结论。</p>

          <svg class="fig" viewBox="0 0 760 215" role="img" aria-label="资源分配图例3：P3先完成后P1和P2可以依次完成">
            <defs><marker id="ch3-e3-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker><marker id="ch3-e3-request" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <text x="18" y="20" font-weight="700">初始 S 状态：P3 已获得资源且没有继续申请，可以先完成并释放 R2</text>
              <circle cx="375" cy="42" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="46" text-anchor="middle" font-weight="700">P1</text><circle cx="375" cy="185" r="23" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="375" y="189" text-anchor="middle" font-weight="700">P2</text><circle cx="375" cy="112" r="23" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.7"/><text x="375" y="116" text-anchor="middle" font-weight="700">P3</text>
              <rect x="55" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="42" y="118" text-anchor="end" font-weight="700">R1</text><circle cx="88" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="120" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="152" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <rect x="575" y="86" width="130" height="58" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="718" y="118" font-weight="700">R2</text><circle cx="615" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="665" cy="115" r="7" fill="var(--panel-solid)" stroke="var(--deck-accent)" stroke-width="2"/>
              <g stroke="var(--ink-3)" stroke-width="1.5" fill="none" marker-end="url(#ch3-e3-arrow)"><path d="M88 108 Q220 22 352 42"/><path d="M120 108 Q240 12 352 42"/><path d="M152 122 Q245 195 352 185"/><path d="M615 122 Q500 200 398 185"/><path d="M665 122 Q520 122 398 112"/></g>
              <g stroke="var(--deck-accent)" stroke-width="1.6" stroke-dasharray="5 3" fill="none" marker-end="url(#ch3-e3-request)"><path d="M398 42 Q500 20 575 102"/><path d="M352 185 Q240 215 185 130"/></g>
              <text x="18" y="211" fill="var(--deck-accent)" font-weight="700">化简序列：P3 → P1 → P2；S 状态无死锁。</text>
            </g>
          </svg>
          <p class="fig-cap">例 3：先让不再等待资源的 P3 完成，释放 R2；随后 P1、P2 依次获得资源并完成。</p>

          <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="资源分配图例4：三个进程和三类资源形成死锁">
            <defs><marker id="ch3-e4-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker><marker id="ch3-e4-request" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/></marker></defs>
            <g font-family="var(--font)" fill="var(--ink)" font-size="11">
              <text x="18" y="20" font-weight="700">练习：R1、R2 各 1 个实例，R3 有 2 个实例。请判断能否完全化简。</text>
              <circle cx="90" cy="125" r="22" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="90" y="129" text-anchor="middle" font-weight="700">P1</text><circle cx="380" cy="125" r="22" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="129" text-anchor="middle" font-weight="700">P2</text><circle cx="670" cy="125" r="22" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="670" y="129" text-anchor="middle" font-weight="700">P3</text>
              <rect x="160" y="42" width="100" height="42" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="210" y="34" text-anchor="middle" font-weight="700">R1</text><circle cx="210" cy="63" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <rect x="500" y="42" width="100" height="42" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="550" y="34" text-anchor="middle" font-weight="700">R2</text><circle cx="550" cy="63" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <rect x="310" y="190" width="140" height="42" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="184" text-anchor="middle" font-weight="700">R3（2 个实例）</text><circle cx="350" cy="211" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/><circle cx="410" cy="211" r="7" fill="var(--panel-solid)" stroke="var(--ink-3)"/>
              <g stroke="var(--ink-3)" stroke-width="1.7" fill="none" marker-end="url(#ch3-e4-arrow)"><path d="M210 70 Q300 88 358 112"/><path d="M550 70 Q620 90 657 105"/><path d="M350 204 Q210 150 108 132"/><path d="M410 204 Q400 165 380 147"/></g>
              <g stroke="var(--deck-accent)" stroke-width="1.7" stroke-dasharray="5 3" fill="none" marker-end="url(#ch3-e4-request)"><path d="M108 111 Q140 75 160 63"/><path d="M402 112 Q470 78 500 63"/><path d="M650 145 Q550 190 450 211"/></g>
              <text x="110" y="74" fill="var(--deck-accent)">P1 等 R1</text><text x="430" y="83" fill="var(--deck-accent)">P2 等 R2</text><text x="575" y="190" fill="var(--deck-accent)">P3 等 R3</text>
              <text x="18" y="245" fill="var(--deck-accent)" font-weight="700">提示：三个进程都在等待，R1、R2、R3 的实例均已分配，无法找到可先完成的进程。</text>
            </g>
          </svg>
          <p class="fig-cap">例 4：尝试寻找第一个可化简的进程。若一个也找不到，剩余非孤立进程即构成死锁部分。</p>
          <div class="callout key">
            <p class="callout-h">例 4 参考判定</p>
            <p><strong>有死锁，P1、P2、P3 均无法完成。</strong> P1 等待 R1（由 P2 占有）；P2 等待 R2（由 P3 占有）；P3 等待 R3，而 R3 的两个实例分别分配给 P1 和 P2。没有任何一个进程可以先完成并释放资源，因此资源分配图不可完全化简。</p>
          </div>
          <p><strong>3. 思考</strong>：如何写成算法？（把「找非阻塞非孤立结点并删边」实现为迭代程序。）</p>
          <p><strong>3.8.2 死锁的解除</strong>——基本解除策略：(1) 剥夺资源；(2) 撤消进程。撤消时可采用深度或广度搜索策略，寻找代价较小的撤销集合。</p>

          <table class="tbl">
            <thead><tr><th>解除方式</th><th>具体做法</th><th>优势</th><th>主要问题</th></tr></thead>
            <tbody>
              <tr><td>剥夺资源</td><td>选择一个或多个进程，暂时收回其占有的资源，再分配给其他进程</td><td>不一定要终止整个进程</td><td>需要考虑资源能否安全剥夺、进程如何回退，以及是否反复牺牲同一进程</td></tr>
              <tr><td>撤销全部死锁进程</td><td>一次性终止死锁集合中的所有进程</td><td>实现直接，能迅速释放资源</td><td>丢失的计算工作最多，恢复成本可能很高</td></tr>
              <tr><td>逐个撤销进程</td><td>每撤销一个进程就重新检测，直到死锁环被打破</td><td>可能只牺牲少量进程</td><td>需要反复检测；每次撤销后都要重新判断是否已解除</td></tr>
            </tbody>
          </table>
          <p><strong>选择牺牲进程时要综合考虑</strong>：进程优先级和重要程度、已经运行了多久/还剩多少工作、持有和还需要多少资源、撤销后影响多少其他进程、是否支持回滚与重新启动。不能只看“哪个进程占资源最多”。</p>
          <svg class="fig" viewBox="0 0 760 225" role="img" aria-label="通过深度或广度搜索选择撤销进程集合，寻找可解除死锁的状态">
            <g font-family="var(--font)" font-size="11" fill="var(--ink)">
              <rect x="285" y="8" width="190" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="30" text-anchor="middle" font-weight="700">当前死锁状态 S</text>
              <path d="M380 42 V65 M145 65 H615 M145 65 V88 M380 65 V88 M615 65 V88" stroke="var(--ink-3)" stroke-width="1.3" fill="none"/>
              <rect x="70" y="88" width="150" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="305" y="88" width="150" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="540" y="88" width="150" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="145" y="110" text-anchor="middle">尝试撤销 P1</text><text x="380" y="110" text-anchor="middle">尝试撤销 P2</text><text x="615" y="110" text-anchor="middle">尝试撤销 P3</text>
              <path d="M145 122 V150 M380 122 V150 M615 122 V150" stroke="var(--ink-3)" stroke-width="1.3" fill="none"/>
              <rect x="65" y="150" width="160" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="300" y="150" width="160" height="34" rx="7" fill="var(--ok-bg)" stroke="var(--ok)"/><rect x="535" y="150" width="160" height="34" rx="7" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="145" y="172" text-anchor="middle">仍有死锁，继续搜索</text><text x="380" y="172" text-anchor="middle" font-weight="700">可解除死锁状态</text><text x="615" y="172" text-anchor="middle">仍有死锁，继续搜索</text>
              <text x="380" y="211" text-anchor="middle" fill="var(--ink-3)">示意：不同撤销集合会产生不同状态；搜索目标是以尽量小的代价打破死锁</text>
            </g>
          </svg>
          <p class="fig-cap">图示：把“撤销哪些进程”看成状态搜索问题。深度搜索沿一个分支继续尝试，广度搜索按撤销数量逐层扩展。</p>
          <div class="callout note"><p class="callout-h">课件中的搜索复杂度比较</p><p>课件给出的示意为：深度/广度搜索最坏可能达到 O(2<sup>n</sup>)，启发式深度搜索约为 O(n<sup>2</sup>)。这是该搜索模型下的复杂度比较，不是所有操作系统死锁恢复算法的通用复杂度结论。</p></div>


          <svg class="fig" viewBox="0 0 760 190" role="img" aria-label="死锁解除的两类策略">
            <g font-family="var(--font)" fill="var(--ink)" font-size="12">
              <rect x="280" y="12" width="200" height="38" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="36" text-anchor="middle" font-weight="700">检测到死锁</text>
              <path d="M380 50 V76 H190 V102 M380 76 H570 V102" stroke="var(--ink-3)" stroke-width="1.5" fill="none"/>
              <rect x="55" y="103" width="270" height="52" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><rect x="435" y="103" width="270" height="52" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/>
              <text x="190" y="126" text-anchor="middle" font-weight="700">剥夺资源</text><text x="190" y="143" text-anchor="middle">从部分进程收回资源，打破等待</text>
              <text x="570" y="126" text-anchor="middle" font-weight="700">撤销进程</text><text x="570" y="143" text-anchor="middle">选择牺牲进程，释放其全部资源</text>
              <path d="M190 155 V174 H380 M570 155 V174 H380 V184" stroke="var(--ink-3)" stroke-width="1.4" fill="none"/>
              <text x="380" y="187" text-anchor="middle" font-size="10" fill="var(--deck-accent)">恢复系统推进；牺牲者选择需考虑代价与公平性</text>
            </g>
          </svg>
          <p class="fig-cap">图示：死锁解除的两条基本路线：剥夺资源或撤销进程。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch3-exercise',
      heading: '9. 本章习题',
      blocks: [
        {
          type: 'html',
          html: `

          <h3 id="sec-ch3-exercise-h1">课程实际布置作业：第三章（P118—P119）</h3>
          <p><strong>来源：</strong>Google Drive《操作系统第三章作业.pdf》扫描件；作业题号 8、12、13、23、27、31。第 31 题按扫描件中的四类资源数据逐步复核。</p>
          <h4>第 8 题：在抢占调度中，抢占的原则是什么？</h4>
          <p><strong>答案：</strong>常见抢占原则包括<strong>优先权原则、短作业（短进程）优先原则和时间片原则</strong>。</p>
          <ul><li><strong>优先权原则：</strong>当更高优先级的进程到达或进入就绪队列时，可以暂停当前低优先级进程，把 CPU 分配给高优先级进程。</li><li><strong>短作业/短进程优先原则：</strong>当更短的作业或进程到达时，系统可以抢占当前执行者，让预计剩余运行时间更短的任务先运行。典型例子是最短剩余时间优先（SRTF）。</li><li><strong>时间片原则：</strong>当前进程获得 CPU 的时间达到规定时间片后，系统暂停它并重新调度，让其他就绪进程有机会运行。</li></ul>
          <p><strong>解析：</strong>抢占式调度允许系统在进程尚未结束时收回 CPU。抢占的依据必须由调度策略规定，不能理解为“任何新进程到达都立即抢占”。FCFS 和通常的非抢占式 SJF 不会因为新进程到达就强行中断当前进程。</p>
          <h4>第 12 题：试比较 FCFS 和 SJF 两种进程调度算法</h4>
          <table class="tbl"><thead><tr><th>比较项</th><th>FCFS（先来先服务）</th><th>SJF/SPF（短作业/短进程优先）</th></tr></thead><tbody>
            <tr><td>选择依据</td><td>按到达就绪队列的先后顺序选择。</td><td>选择预计运行时间最短的作业或进程。</td></tr>
            <tr><td>是否抢占</td><td>通常为非抢占式。</td><td>经典 SJF/SPF 通常为非抢占式；其抢占式版本是最短剩余时间优先 SRTF。</td></tr>
            <tr><td>优点</td><td>实现简单，按到达顺序服务，易于理解和实现。</td><td>在已知运行时间且作业可同时选择等理想条件下，有利于降低平均等待时间和平均周转时间。</td></tr>
            <tr><td>缺点</td><td>长作业可能使后续短作业等待很久，出现“护航效应”。</td><td>需要估计运行时间；长作业可能长期得不到调度，存在饥饿风险。</td></tr>
            <tr><td>公平性</td><td>更照顾先到达者。</td><td>更照顾短作业，不保证先到达者先执行。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>FCFS 的核心是“到达先后”，SJF 的核心是“预计执行时间”。SJF 能优化平均等待时间的结论依赖于运行时间已知或估计较准确等条件，不能据此认为它在响应、公平性和所有工作负载下都优于 FCFS。</p>
          <h4>第 13 题：在时间片轮转法中，应该如何确定时间片的大小？</h4>
          <p><strong>答案：</strong>时间片既不能过小，也不能过大，应结合进程的典型 CPU 突发时间、上下文切换开销和系统响应时间要求综合确定。</p>
          <ul><li><strong>时间片过小：</strong>进程频繁被剥夺 CPU，切换次数增加，上下文切换开销占比上升，CPU 用于有效计算的时间减少。</li><li><strong>时间片过大：</strong>大多数进程可能在时间片用完前就长期占用 CPU，短进程等待时间变长，轮转调度逐渐接近 FCFS，交互响应变差。</li><li><strong>合理选择：</strong>应让多数短 CPU 突发能够在一个时间片内完成，同时保证时间片明显大于一次上下文切换所需时间。具体数值取决于硬件和负载，不存在适用于所有系统的固定值。</li></ul>
          <p><strong>解析：</strong>时间片体现的是“响应速度与切换开销”的折中。可记忆为：小了切换频繁，大了响应变慢；实际系统通常通过测量和调优选择合适的时间片。</p>
          <h4>第 23 题：何谓优先级倒置现象？采用什么方法来解决？</h4>
          <p><strong>答案：</strong>优先级倒置是指高优先级进程因等待低优先级进程占有的资源而被阻塞，而中优先级进程又抢占低优先级进程，使高优先级进程反而长时间无法运行的现象。</p>
          <p><strong>典型过程：</strong>低优先级 L 获得互斥锁；高优先级 H 到达并申请同一把锁，因此阻塞；中优先级 M 不需要该锁，却不断抢占 L；L 无法及时运行并释放锁，H 也就无法继续运行。表面上 H 的优先级最高，实际却被 L、M 的组合间接拖延。</p>
          <p><strong>解决方法：</strong></p>
          <ol><li><strong>优先级继承协议：</strong>当高优先级任务因锁而阻塞时，临时把锁持有者 L 的优先级提升到 H 的优先级；L 尽快运行并释放锁后，再恢复原优先级。</li><li><strong>优先级天花板协议：</strong>为资源设置优先级上限，进程获得该资源时，将自身优先级提升到相应天花板，降低其他进程造成长时间阻塞的风险。</li></ol>
          <p><strong>易错点：</strong>优先级继承不是把 H 的锁直接交给 L，而是临时提高锁持有者的调度优先级，让它尽快完成临界区并释放资源。</p>
          <h4>第 27 题：何谓死锁？产生死锁的原因和必要条件是什么？</h4>
          <p><strong>死锁定义：</strong>多个进程因竞争资源而形成循环等待；每个进程都在等待其他进程已经占有的资源，若没有外部干预，任何一个进程都无法继续推进。</p>
          <p><strong>产生原因：</strong>一是系统资源数量有限，且部分资源具有互斥、不可剥夺等属性；二是进程推进顺序不当，进程在占有部分资源的同时继续申请其他资源；三是系统对资源的分配和回收策略不合理，使等待关系形成循环。</p>
          <p><strong>四个必要条件：</strong></p>
          <ol><li><strong>互斥条件：</strong>某类资源一次只能被一个进程使用。</li><li><strong>请求和保持条件：</strong>进程已经占有至少一个资源，同时又请求其他资源。</li><li><strong>不剥夺条件：</strong>进程已获得的资源在未使用完之前不能被强行剥夺，只能由进程主动释放。</li><li><strong>环路等待条件：</strong>存在进程—资源的循环等待链，例如 P1 等待 P2 占有的资源、P2 又等待 P1 占有的资源。</li></ol>
          <p><strong>解析：</strong>四个条件必须同时成立，死锁才可能发生；只要破坏其中至少一个必要条件，就可以预防死锁。注意“必要条件”不等于“只要看到其中一个条件就已经死锁”。</p>
          <h4>第 31 题：银行家算法——安全性判定与资源请求</h4>
          <p><strong>题目数据：</strong>资源类型按 R1、R2、R3、R4 排列。当前 Available = (1,6,2,2)，Allocation 与 Need 如下：</p>
          <table class="tbl"><thead><tr><th>进程</th><th>Allocation</th><th>Need</th></tr></thead><tbody>
            <tr><td>P0</td><td>(0,0,3,2)</td><td>(0,0,1,2)</td></tr><tr><td>P1</td><td>(1,0,0,0)</td><td>(1,7,5,0)</td></tr><tr><td>P2</td><td>(1,3,5,4)</td><td>(2,3,5,6)</td></tr><tr><td>P3</td><td>(0,3,3,2)</td><td>(0,6,5,2)</td></tr><tr><td>P4</td><td>(0,0,1,4)</td><td>(0,6,5,6)</td></tr>
          </tbody></table>
          <p><strong>（1）判断 T0 时刻是否安全。</strong></p>
          <p>初始化 Work = Available = (1,6,2,2)。依次寻找满足 Need<sub>i</sub> ≤ Work 的进程；假定该进程执行完毕，将其 Allocation 加回 Work：</p>
          <table class="tbl"><thead><tr><th>完成进程</th><th>执行前 Work</th><th>Need ≤ Work</th><th>释放 Allocation 后 Work</th></tr></thead><tbody>
            <tr><td>P0</td><td>(1,6,2,2)</td><td>(0,0,1,2) ≤ Work</td><td>(1,6,5,4)</td></tr><tr><td>P3</td><td>(1,6,5,4)</td><td>(0,6,5,2) ≤ Work</td><td>(1,9,8,6)</td></tr><tr><td>P4</td><td>(1,9,8,6)</td><td>(0,6,5,6) ≤ Work</td><td>(1,9,9,10)</td></tr><tr><td>P1</td><td>(1,9,9,10)</td><td>(1,7,5,0) ≤ Work</td><td>(2,9,9,10)</td></tr><tr><td>P2</td><td>(2,9,9,10)</td><td>(2,3,5,6) ≤ Work</td><td>(3,12,14,14)</td></tr>
          </tbody></table>
          <p>因此存在安全序列 <strong>⟨P0，P3，P4，P1，P2⟩</strong>，T0 时刻系统处于<strong>安全状态</strong>。</p>
          <p><strong>（2）若 P2 请求 Request2 = (1,2,2,2)，系统能否满足？</strong></p>
          <ol><li>检查请求是否超过声明需求：Request2 = (1,2,2,2) ≤ Need2 = (2,3,5,6)，通过。</li><li>检查请求是否超过当前可用资源：Request2 = (1,2,2,2) ≤ Available = (1,6,2,2)，通过。</li><li>试分配：Available' = (0,4,0,0)；Allocation2' = (2,5,7,6)；Need2' = (1,1,3,4)。</li><li>执行安全性检查。此时 Work = (0,4,0,0)，所有进程的 Need 向量在 R3 分量上都大于 0，因此没有任何一个进程满足 Need ≤ Work，找不到安全序列。</li></ol>
          <p><strong>结论：</strong>虽然该请求没有超过 P2 的最大需求，也没有超过当前 Available，但试分配后系统进入不安全状态，所以<strong>不能立即满足请求</strong>，必须撤销试分配并让 P2 等待。</p>
          <p class="callout key"><strong>银行家算法答题顺序：</strong>先比较 Request 与 Need，再比较 Request 与 Available；通过后只做“试分配”；最后必须执行安全性算法。请求合法且资源当前够用，不代表系统就一定能批准。</p>
          `,
        },
      ],
    },
  ],
};

export default ch;
