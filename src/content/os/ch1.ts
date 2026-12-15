/* 操作系统 · 第1章 操作系统引论 —— 依据 2025 版课件「补充资料/…/课件/2025/第01章 操作系统引论.pdf」整理
 * （主体与 2014 版「课件/PPT-按章/第1章 操作系统引论.pdf」一致，新版末尾增补 openEuler 家族材料）；
 * 早期版本内容与旧版「课件/PPT-按章/」同名 PDF 对照亦一致。 */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch1',
  no: '第1章',
  title: '操作系统引论',
  subtitle: '第 1 章 · 操作系统引论',
  lede: `
  本章回答「什么是操作系统」。操作系统是一组<strong>管理和控制计算机软硬件资源</strong>、合理组织计算机系统工作流程、
        方便用户使用的软件集合。内容沿「目标与作用 → 发展历程（无操作系统 → 批处理 → 分时 → 实时）→ 四大基本特征 →
        五大功能 → 四种结构」推进；新版课件在「操作系统动物园」之后增补了国产 <strong>openEuler</strong> 家族的起源、版本演化与定位。
`,
  toc: [
    { id: 'sec-ch1-what', text: '1. 什么是操作系统', level: 2 },
    { id: 'sec-ch1-what-h1', text: '从应用程序到硬件：OS 如何提供服务', level: 3 },
    { id: 'sec-ch1-goal', text: '2. OS 的目标和作用', level: 2 },
    { id: 'sec-ch1-goal-h1', text: '操作系统的目标', level: 3 },
    { id: 'sec-ch1-goal-h2', text: '操作系统的作用', level: 3 },
    { id: 'sec-ch1-goal-h3', text: '目标、作用与评价指标的关系', level: 3 },
    { id: 'sec-ch1-history', text: '3. OS 的发展过程', level: 2 },
    { id: 'sec-ch1-history-h1', text: '无操作系统时代（1945—1950 年中期）', level: 3 },
    { id: 'sec-ch1-history-h2', text: '批处理操作系统', level: 3 },
    { id: 'sec-ch1-history-h6', text: '单道与多道批处理：CPU 为什么能更忙', level: 3 },
    { id: 'sec-ch1-history-h3', text: '分时操作系统', level: 3 },
    { id: 'sec-ch1-history-h4', text: '实时操作系统', level: 3 },
    { id: 'sec-ch1-history-h5', text: '操作系统的动物园（UNIX 与 Windows 家族）', level: 3 },
    { id: 'sec-ch1-history-h7', text: '无 OS、批处理、分时与实时系统对比', level: 3 },
    { id: 'sec-ch1-feature', text: '4. 操作系统的基本特征', level: 2 },
    { id: 'sec-ch1-feature-h1', text: '并发与并行：时间段与同一时刻', level: 3 },
    { id: 'sec-ch1-feature-h2', text: '共享：互斥访问与同时访问', level: 3 },
    { id: 'sec-ch1-feature-h3', text: '虚拟：把物理资源抽象成逻辑资源', level: 3 },
    { id: 'sec-ch1-feature-h4', text: '异步性：进程为什么会停停走走', level: 3 },
    { id: 'sec-ch1-func', text: '5. 操作系统的主要功能', level: 2 },
    { id: 'sec-ch1-func-h1', text: '五类功能如何协同工作', level: 3 },
    { id: 'sec-ch1-struct', text: '6. 操作系统结构', level: 2 },
    { id: 'sec-ch1-struct-h1', text: '无结构操作系统', level: 3 },
    { id: 'sec-ch1-struct-h2', text: '模块化操作系统结构', level: 3 },
    { id: 'sec-ch1-struct-h3', text: '分层式操作系统结构', level: 3 },
    { id: 'sec-ch1-struct-h4', text: '微内核操作系统结构', level: 3 },
    { id: 'sec-ch1-struct-h5', text: '四类操作系统结构的横向对比', level: 3 },
    { id: 'sec-ch1-openeuler', text: '7. openEuler 家族（新版课件补充）', level: 2 },
    { id: 'sec-ch1-openeuler-h1', text: '从 EulerOS 到 openEuler', level: 3 },
    { id: 'sec-ch1-openeuler-h2', text: '版本演化与定位', level: 3 },
    { id: 'sec-ch1-openeuler-h3', text: '版本演进时间线', level: 3 },
    { id: 'sec-ch1-exercise', text: '8. 本章作业与解析', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch1-what',
      heading: '1. 什么是操作系统',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>操作系统的定义</strong>（Operating System, OS）：操作系统是一组管理和控制计算机软件和硬件资源，合理组织计算机系统工作流程，以及方便用户使用的软件集合。</p>
          <p>定义的核心分两层：</p>
          <ul>
            <li><strong>计算机的管理者和控制者</strong>——管理和控制计算机软硬件资源；合理组织计算机系统工作流程；</li>
            <li><strong>其他软件的运行平台和服务接口</strong>——提供系统服务，作为用户使用接口。</li>
          </ul>
          <p>课件用「操作系统 vs. 政府」类比 OS 提供服务的方式：用户程序通过系统调用请求 OS 服务（如 <code>cout &lt;&lt; buff[0]</code>、<code>new</code>/<code>delete</code> 申请与释放内存），就像市民拨打 110 请求政府服务一样——由 OS/政府调动资源完成任务。</p>
          <h3 id="sec-ch1-what-h1">从应用程序到硬件：操作系统如何提供服务</h3>
<p>应用程序通常不直接管理磁盘磁道、内存物理地址或设备控制器寄存器。它通过库函数、API 或系统调用表达需求，操作系统再检查权限、组织资源并驱动硬件完成操作。可以把这条路径理解为「应用提出请求—OS 统一管理—硬件执行—结果返回」。</p>
<svg class="fig" viewBox="0 0 760 420" role="img" aria-label="应用程序通过系统调用请求操作系统服务，操作系统管理硬件资源">
<defs><marker id="os1-service-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g text-anchor="middle" style="font-family:var(--font);fill:var(--ink)">
<rect x="90" y="18" width="580" height="52" rx="12" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.8"/><text x="380" y="40" font-size="16" font-weight="700">用户与应用程序</text><text x="380" y="58" font-size="12" style="fill:var(--ink-2)">浏览器、编辑器、数据库、游戏等</text>
<rect x="90" y="104" width="580" height="52" rx="12" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.8"/><text x="380" y="126" font-size="16" font-weight="700">库函数与 API</text><text x="380" y="144" font-size="12" style="fill:var(--ink-2)">printf / new / open / read 等便于程序调用的接口</text>
<rect x="90" y="190" width="580" height="52" rx="12" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.8"/><text x="380" y="212" font-size="16" font-weight="700">系统调用接口</text><text x="380" y="230" font-size="12" style="fill:var(--ink-2)">把受控的服务请求交给操作系统内核</text>
<rect x="90" y="276" width="580" height="82" rx="12" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:2"/><text x="380" y="298" font-size="16" font-weight="700">操作系统</text>
<g font-size="12" style="fill:var(--ink-2)">
<rect x="108" y="310" width="126" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="171" y="331">处理机管理</text>
<rect x="246" y="310" width="126" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="309" y="331">存储器管理</text>
<rect x="384" y="310" width="126" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="447" y="331">文件管理</text>
<rect x="522" y="310" width="126" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="585" y="331">设备管理</text>
</g>
<rect x="90" y="378" width="580" height="34" rx="10" style="fill:var(--panel-2);stroke:var(--ink-3);stroke-width:1.4"/><text x="380" y="400" font-size="14" font-weight="700">硬件资源：CPU · 主存 · 磁盘 · 网络 · 输入输出设备</text>
</g>
<g style="stroke:var(--ink-3);stroke-width:1.6;fill:none" marker-end="url(#os1-service-arrow)"><path d="M380 70 V101"/><path d="M380 156 V187"/><path d="M380 242 V273"/><path d="M380 358 V375"/></g>
</svg>
<p class="fig-cap">图 1-1　应用程序通过接口请求 OS 服务，OS 再统一管理和控制底层硬件</p>
<div class="callout key"><p class="callout-h">抓住定义中的两个身份</p><p>向下看，OS 是<strong>资源管理者和控制者</strong>；向上看，OS 是<strong>服务提供者和运行平台</strong>。它既要管好硬件，也要让上层程序不必关心硬件细节。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-goal',
      heading: '2. OS 的目标和作用',
      blocks: [
        { type: 'html', html: `<h3 id="sec-ch1-goal-h1">操作系统的目标</h3>
          <ul>
            <li><strong>方便性</strong>——配置 OS 以使计算机更加容易使用；</li>
            <li><strong>有效性</strong>——配置 OS 以使计算机更加高效。</li>
          </ul>
          <h3 id="sec-ch1-goal-h2">操作系统的作用</h3>
          <ul>
            <li>OS 作为<strong>用户与计算机硬件系统之间的接口</strong>；</li>
            <li>OS 作为<strong>计算机系统资源的管理者</strong>；</li>
            <li>OS 用作<strong>扩充机器</strong>（计算机资源抽象，一层一层的抽象）。</li>
          </ul>
          <p>「扩充机器」的含义：在裸机上覆盖一层 OS（或更高层的软件），把裸机改造成功能更强、使用更方便的机器；层层抽象后，用户看到的是一台比一台更容易使用的虚拟机。</p>
          <h3 id="sec-ch1-goal-h3">目标、作用与评价指标的关系</h3>
<table class="tbl"><thead><tr><th>目标</th><th>核心问题</th><th>直观表现</th></tr></thead><tbody>
<tr><td><strong>方便性</strong></td><td>用户是否容易使用计算机？</td><td>提供文件、目录、命令、图形界面和程序接口，隐藏复杂硬件细节。</td></tr>
<tr><td><strong>有效性</strong></td><td>系统资源是否得到充分利用？</td><td>合理分配 CPU、内存和 I/O 设备，提高吞吐量，减少无谓等待。</td></tr></tbody></table>
<p>注意区分：<strong>目标</strong>回答「为什么要配置操作系统」，<strong>作用</strong>回答「操作系统具体承担什么角色」。资源管理者、用户接口和扩充机器是三种作用，不是三个与方便性、有效性并列的目标。</p>
<p>方便性与有效性通常需要权衡：交互系统希望用户请求尽快得到响应，批处理系统更关注单位时间内完成多少作业，实时系统则必须优先满足规定的截止时间。不同类型的 OS 会根据使用场景调整设计重点。</p>` },
      ],
    },
    {
      id: 'sec-ch1-history',
      heading: '3. OS 的发展过程',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>推动操作系统发展的主要动力</strong>：提高资源利用率；方便用户；器件的更新换代；计算机体系结构的发展；新的应用需求。</p>
          <h3 id="sec-ch1-history-h1">无操作系统时代（1945—1950 年中期）</h3>
          <p>1940 年代末，现代计算机系统（冯·诺依曼结构）出现，软件概念尚未真正形成。程序员将存储程序和数据的纸带/卡片装入纸带输入机/读卡机，启动它们将程序和数据输入计算机，然后启动计算机运行；运行结束后再启动设备把结果输出到纸带/卡片。一个程序运行完毕才允许下一个用户上机运行。</p>
          <ul>
            <li><strong>工作方式</strong>：计算机专注于单个用户及程序（one user/programmer）；程序员人工操作 Programming、Debugging、Loading。</li>
            <li><strong>优点</strong>：交互性（Interactive）好，用户能立即得到响应。</li>
            <li><strong>缺点</strong>：昂贵的机器资源（CPU、内存、各 I/O 设备）在大多数时间内处于空闲状态——「人-机矛盾、CPU-I/O 矛盾」，原因在于人工操作很慢、用户独占全机。</li>
          </ul>
          <h3 id="sec-ch1-history-h2">批处理操作系统</h3>
          <p><strong>什么是批处理系统</strong>（Batch Processing System）：在计算机上加载一个专门监控软件，在其控制下，计算机能够自动地、成批地处理一个或多个用户的一批作业。特点：系统吞吐量大；资源利用率高；平均周转时间短；无交互能力。</p>
          <p>为缓解主机与慢速 I/O 的矛盾，出现了<strong>脱机输入/输出</strong>（Off-line I/O）方式：外围机先把卡片上的作业输入到磁带上，主机从磁带读入作业，结果也先写到磁带，再由外围机输出——IBM 1401（外围机）+ IBM 7094（主机）+ 磁带是典型配置（FMS 系统）。</p>
          <p><strong>(1) 单道批处理系统</strong>（Simple Batch Processing System）：用户提交描述任务的卡片（作业控制说明书），由常驻的监控程序排队；可使用磁带完成批量输入和 SPOOLing 输出；一次只调入一个作业到内存中运行。</p>
          <ul>
            <li>优点：计算机系统自动连续运转；</li>
            <li>缺点：无交互性，I/O 与 CPU 的矛盾仍然严重；</li>
            <li>特点：自动性、顺序性、单道性；</li>
            <li>代表性系统：1960 年代的 FMS。</li>
          </ul>
          <p><strong>SPOOLing（假脱机技术）补充理解</strong>：SPOOLing 是 Simultaneous Peripheral Operations On-Line 的缩写。它利用磁盘等高速存储设备作为缓冲区，把输入任务预先排队、把输出结果暂存排队，使慢速外围设备可以与主机计算并行工作。打印任务进入打印队列就是常见例子：程序不必一直占着 CPU 等打印机真正打印完。</p>
<div class="callout note"><p class="callout-h">不要混淆两个概念</p><p><strong>脱机 I/O</strong>强调借助外围机和磁带等设备，把输入/输出工作从主机计算过程中分离；<strong>SPOOLing</strong>强调用磁盘缓冲和排队，让外围操作与主机运行在逻辑上同时进行。二者都用于缓解 CPU 与慢速 I/O 设备之间的速度矛盾，但实现方式和强调重点不同。</p></div>
          <p><strong>(2) 多道程序设计技术</strong>：单道批处理下资源得不到有效利用（窝工问题严重）；引入流水线式的高效协作后，<strong>同时在内存中驻留多道程序</strong>，从而提高系统的整体资源利用率。</p>
          <p><strong>(3) 多道批处理系统</strong>（Multiprogrammed Batch Processing System）：由不同用户提交的多个作业同时常驻主存运行。</p>
          <ul>
            <li>优点：计算机系统始终保持忙碌状态；</li>
            <li>缺点：无交互性；</li>
            <li>特点：多道性、无序性、调度性；</li>
            <li>代表性系统：1960 年代，IBM OS/360。</li>
          </ul>
          <h3 id="sec-ch1-history-h6">单道与多道批处理：CPU 为什么能更忙</h3>
<p>单道批处理一次只让一个作业驻留内存。该作业发出 I/O 请求后，CPU 往往只能等待；多道程序设计允许多个作业同时驻留内存，当作业 A 因 I/O 阻塞时，调度程序可以让作业 B 使用 CPU。这样实现的是<strong>CPU 计算与 I/O 操作的重叠</strong>，不是单个 CPU 在同一瞬间执行多条指令。</p>
<svg class="fig" viewBox="0 0 760 280" role="img" aria-label="单道批处理与多道批处理的CPU时间利用对比">
<g style="font-family:var(--font);fill:var(--ink)" font-size="13">
<text x="18" y="58" font-weight="700">单道</text><text x="18" y="174" font-weight="700">多道</text><text x="170" y="22" style="fill:var(--ink-2)">时间向右推进</text><path d="M160 34 H720" style="stroke:var(--ink-3);stroke-width:1.3"/>
<g text-anchor="middle">
<rect x="160" y="38" width="150" height="48" rx="7" style="fill:var(--deck-accent);opacity:.88"/><text x="235" y="67" fill="white" font-weight="700">作业 A：CPU</text>
<rect x="310" y="38" width="230" height="48" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><text x="425" y="67">等待 I/O：CPU 空闲</text>
<rect x="540" y="38" width="150" height="48" rx="7" style="fill:var(--deck-accent);opacity:.88"/><text x="615" y="67" fill="white" font-weight="700">作业 A：CPU</text>
<rect x="160" y="150" width="140" height="48" rx="7" style="fill:var(--deck-accent);opacity:.88"/><text x="230" y="179" fill="white" font-weight="700">作业 A</text>
<rect x="300" y="150" width="130" height="48" rx="7" style="fill:var(--ok);opacity:.85"/><text x="365" y="179" fill="white" font-weight="700">作业 B</text>
<rect x="430" y="150" width="120" height="48" rx="7" style="fill:var(--warn);opacity:.85"/><text x="490" y="179" fill="white" font-weight="700">作业 C</text>
<rect x="550" y="150" width="140" height="48" rx="7" style="fill:var(--deck-accent);opacity:.88"/><text x="620" y="179" fill="white" font-weight="700">作业 A</text>
</g>
<text x="160" y="112" style="fill:var(--ink-2)">CPU</text><text x="160" y="224" style="fill:var(--ink-2)">CPU</text>
<text x="160" y="258" style="fill:var(--ink-3)" font-size="12">上方：A 等待 I/O 时 CPU 没有其他作业可运行；下方：A 等待时切换到 B、C，减少 CPU 空闲。</text>
</g></svg>
<p class="fig-cap">图 1-2　多道程序设计通过切换就绪作业，尽量填补 CPU 等待 I/O 的空档</p>
<div class="callout tip"><p class="callout-h">多道批处理的三个关键词</p><p><strong>多道性</strong>：内存中同时驻留多个作业；<strong>无序性</strong>：作业完成顺序不一定等于提交顺序；<strong>调度性</strong>：作业何时进入内存、何时获得 CPU，需要由系统进行选择和控制。</p></div>
          <h3 id="sec-ch1-history-h3">分时操作系统</h3>
          <p><strong>分时系统</strong>：一台计算机能连接多个用户终端，用户可通过各自的终端使用和控制计算机。<strong>分时技术</strong>：把处理机的响应时间分成大小相等（或不相等）的时间片，所有终端用户依次轮流获得一个时间片运行程序，时间片用完则暂停运行，等待下一次运行。分时系统诞生的背景是人机交互与共享主机。</p>
          <p>分时系统的关键问题是<strong>及时接收与及时处理</strong>，采用分时处理技术解决。<strong>分时操作系统的特点</strong>：</p>
          <ul>
            <li><strong>多路性</strong>：众多联机用户可以同时使用同一台计算机；</li>
            <li><strong>独立性</strong>：各终端用户感觉到自己独占了计算机；</li>
            <li><strong>及时性</strong>：用户的请求能在很短时间内得到响应；</li>
            <li><strong>交互性</strong>：用户与计算机之间可进行「会话」。</li>
          </ul>
          <svg class="fig" viewBox="0 0 760 190" role="img" aria-label="分时操作系统把CPU时间切分为时间片并轮流分配给多个用户">
<g style="font-family:var(--font);fill:var(--ink)" font-size="13"><text x="18" y="36" font-weight="700">CPU</text><g text-anchor="middle" font-weight="700">
<rect x="110" y="16" width="92" height="48" rx="7" style="fill:var(--deck-accent)"/><text x="156" y="45" fill="white">用户 A</text>
<rect x="202" y="16" width="92" height="48" rx="7" style="fill:var(--ok)"/><text x="248" y="45" fill="white">用户 B</text>
<rect x="294" y="16" width="92" height="48" rx="7" style="fill:var(--warn)"/><text x="340" y="45" fill="white">用户 C</text>
<rect x="386" y="16" width="92" height="48" rx="7" style="fill:var(--deck-accent)"/><text x="432" y="45" fill="white">用户 A</text>
<rect x="478" y="16" width="92" height="48" rx="7" style="fill:var(--ok)"/><text x="524" y="45" fill="white">用户 B</text>
<rect x="570" y="16" width="92" height="48" rx="7" style="fill:var(--warn)"/><text x="616" y="45" fill="white">用户 C</text></g>
<path d="M110 82 H662" style="stroke:var(--ink-3);stroke-width:1.3"/>
<g style="fill:var(--ink-2)" text-anchor="middle" font-size="12"><text x="156" y="103">t1</text><text x="248" y="103">t2</text><text x="340" y="103">t3</text><text x="432" y="103">t4</text><text x="524" y="103">t5</text><text x="616" y="103">t6</text></g>
<text x="386" y="145" text-anchor="middle" font-size="13">时间片用完 → 保存现场 → 选择下一个就绪用户 → 再次分配 CPU</text>
<text x="386" y="170" text-anchor="middle" font-size="12" style="fill:var(--ink-3)">每个用户获得短暂但反复的处理机时间，形成「仿佛独占」的交互体验</text></g></svg>
<p class="fig-cap">图 1-3　分时系统通过短时间片轮转，让多个联机用户共享处理机</p>
          <p><strong>代表性系统</strong>：CTSS（Compatible Time Sharing System，1962，MIT，IBM 7094）；Multics（多路存取计算机系统，1964，GE-645）。</p>
          <h3 id="sec-ch1-history-h4">实时操作系统</h3>
          <p><strong>实时系统诞生背景</strong>：60 年代初，计算机开始应用到生产过程控制、工业控制、防空系统、信息处理等，在这些应用中不但要解决计算问题，还要求在规定的时间内完成计算，即实时处理；实时处理中的一个核心问题就是响应时间问题。</p>
          <p><strong>实时操作系统</strong>（Real-Time OS）：对外部的请求，实时操作系统能够在规定的时间内处理完毕。特点：</p>
          <ul>
            <li><strong>实时性</strong>：计算机对用户请求能足够快地进行处理并做出反应，要求毫秒、微秒级；</li>
            <li><strong>高可靠性和安全性</strong>：效率则放在第二位；</li>
            <li><strong>系统整体性强</strong>；</li>
            <li><strong>不要求很强的「会话」能力</strong>。</li>
          </ul>
          <p><strong>代表性系统</strong>：WinCE、嵌入式 Linux、ucOSII、VxWorks 等。</p>
          <div class="callout note"><p class="callout-h">补充理解：硬实时与软实时</p><p>课件强调「在规定时间内处理完毕」。进一步区分时：<strong>硬实时</strong>要求关键任务必须在截止时间前完成，超时可能导致系统失效（如飞行控制、汽车安全控制）；<strong>软实时</strong>允许偶尔超时，但超时会降低服务质量（如视频播放、在线音视频）。这组分类用于帮助理解实时性，不改变课件对实时 OS 的基本定义。</p></div>
          <h3 id="sec-ch1-history-h5">操作系统的动物园（UNIX 与 Windows 家族）</h3>
          <p>The Operating System Zoo：课件给出两大家族谱系图——<strong>UNIX 家族</strong>（从 CTSS、Multics 演化出 UNIX，再分出 BSD、System V，进而到 Solaris、Linux、Mac OS、AIX、HP-UX 等）与 <strong>Windows 家族</strong>（从 MS-DOS 演化出 Windows 9x/Me 与 Windows NT 系列，再到 Windows 2000/XP 等）。注意：这里展示的是操作系统家族的历史谱系，不是批处理、分时、实时这类运行方式分类。</p>
          <h3 id="sec-ch1-history-h7">无 OS、批处理、分时与实时系统对比</h3>
<table class="tbl"><thead><tr><th>类型</th><th>组织方式</th><th>交互能力</th><th>主要追求</th><th>典型局限/特点</th></tr></thead><tbody>
<tr><td>无操作系统</td><td>用户人工装入、启动和结束程序，一次服务一个用户</td><td>人工操作时响应直接</td><td>完成单个用户的计算任务</td><td>人工操作慢，CPU、内存和 I/O 设备大量空闲</td></tr>
<tr><td>单道批处理</td><td>监控程序自动、顺序处理作业，一次一个作业驻留内存</td><td>无</td><td>自动连续运行，减少人工干预</td><td>作业等待 I/O 时 CPU 仍可能空闲</td></tr>
<tr><td>多道批处理</td><td>多个作业同时驻留内存，由系统调度 CPU</td><td>无</td><td>提高 CPU 利用率和系统吞吐量</td><td>用户不能直接与运行中的作业会话</td></tr>
<tr><td>分时系统</td><td>多个联机用户轮流获得短时间片</td><td>强</td><td>快速响应与交互体验</td><td>需要合理设置时间片并进行频繁切换</td></tr>
<tr><td>实时系统</td><td>按外部事件和任务时限组织处理</td><td>不以会话能力为重点</td><td>在规定期限内完成关键任务</td><td>可靠性、确定性通常比单纯吞吐量更重要</td></tr></tbody></table>
<div class="callout key"><p class="callout-h">一眼辨析</p><p>批处理重在<strong>自动成批处理作业</strong>；分时重在<strong>多个用户交互共享</strong>；实时重在<strong>任务必须满足时间约束</strong>。多道批处理和分时系统都可以让多个程序/用户共享 CPU，但目标和交互方式不同。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-feature',
      heading: '4. 操作系统的基本特征',
      blocks: [
        {
          type: 'html',
          html: `
          <p>OS 有四个基本特征：<strong>并发（Concurrency）、共享（Sharing）、虚拟（Virtual）、异步性（Asynchronism）</strong>。</p>
          <h3 id="sec-ch1-feature-h1">并发与并行：时间段与同一时刻</h3>
          <p><strong>并发</strong>：并发指两个或多个事件在<strong>同一时间段内</strong>发生；并行指两个或多个事件在<strong>同一时刻</strong>发生。计算机系统中的并发运行：在多道程序环境下，指在一段时间内，宏观上有多个程序在同时运行；但在单处理机系统中，每一时刻仅能有一道程序运行——微观上这些程序只能是分时的交替执行。</p>
          <svg class="fig" viewBox="0 0 760 230" role="img" aria-label="单处理机并发交替执行与多处理机并行执行的区别">
<g style="font-family:var(--font);fill:var(--ink)" font-size="13"><text x="18" y="45" font-weight="700">单处理机</text><text x="18" y="145" font-weight="700">多处理机</text><g text-anchor="middle" font-weight="700">
<rect x="160" y="20" width="150" height="44" rx="7" style="fill:var(--deck-accent)"/><text x="235" y="47" fill="white">P1</text>
<rect x="310" y="20" width="150" height="44" rx="7" style="fill:var(--ok)"/><text x="385" y="47" fill="white">P2</text>
<rect x="460" y="20" width="150" height="44" rx="7" style="fill:var(--deck-accent)"/><text x="535" y="47" fill="white">P1</text>
<rect x="160" y="112" width="450" height="42" rx="7" style="fill:var(--deck-accent);opacity:.9"/><rect x="160" y="164" width="450" height="42" rx="7" style="fill:var(--ok);opacity:.9"/>
<text x="385" y="138" fill="white">CPU 1：P1 持续执行</text><text x="385" y="190" fill="white">CPU 2：P2 同时执行</text></g>
<text x="385" y="86" text-anchor="middle" style="fill:var(--ink-2)" font-size="12">同一时刻只有一个进程占用该 CPU，但一段时间内多个进程都在推进</text>
<text x="385" y="224" text-anchor="middle" style="fill:var(--ink-3)" font-size="12">多处理机可让不同进程在同一时刻真正并行运行</text></g></svg>
<p class="fig-cap">图 1-4　并发强调「一段时间内交替推进」，并行强调「同一时刻同时执行」</p>
<div class="callout key"><p class="callout-h">考试常见判断</p><p>单核 CPU 可以支持多进程并发，但不能在同一时刻真正并行执行多个进程；多核 CPU 可以并行执行多个进程。<strong>并行一定属于并发场景中的同时执行，但并发不一定并行。</strong></p></div>
          <h3 id="sec-ch1-feature-h2">共享：互斥访问与同时访问</h3>
          <p><strong>共享</strong>：指多个计算任务（或多道程序）对系统资源共同使用。资源共享方式有两种：</p>
          <ul>
            <li><strong>互斥共享方式</strong>：如打印机；</li>
            <li><strong>同时访问方式</strong>：如磁盘、内存。</li>
          </ul>
          <table class="tbl"><thead><tr><th>方式</th><th>含义</th><th>典型例子</th><th>为什么需要控制</th></tr></thead><tbody>
<tr><td><strong>互斥共享</strong></td><td>同一时刻只允许一个进程使用资源；一个进程使用完并释放后，其他进程才能使用。</td><td>打印机、某些独占设备</td><td>避免多个输出任务同时操作同一设备，造成内容交错或状态破坏。</td></tr>
<tr><td><strong>同时访问</strong></td><td>在一段时间内允许多个进程并发访问同一类资源。</td><td>磁盘、主存等可共享资源</td><td>仍需通过权限、地址空间、队列或同步机制保证访问安全。</td></tr></tbody></table>
<p>「同时访问」不等于不加限制地同时改写同一份数据。它表示资源可以被多个任务共同使用；具体访问是否冲突、能否并发读写，仍要由 OS 的保护和同步机制决定。</p>
          <h3 id="sec-ch1-feature-h3">虚拟：把物理资源抽象成逻辑资源</h3>
          <p><strong>虚拟</strong>：指通过某种技术把一个物理实体变为若干个逻辑上的对应物。物理实体是实际存在的，「虚拟」物是虚的、用户感觉到的东西。操作系统中利用了多种虚拟技术，分别实现虚拟处理机、虚拟内存、虚拟文件、虚拟设备和虚拟信道等。</p>
          <table class="tbl"><thead><tr><th>虚拟对象</th><th>物理基础</th><th>用户看到的逻辑效果</th></tr></thead><tbody>
<tr><td>虚拟处理机</td><td>CPU 时间由调度程序分配</td><td>多个进程仿佛各自拥有处理机</td></tr>
<tr><td>虚拟内存</td><td>物理内存与外存等存储层次</td><td>进程拥有独立、连续的逻辑地址空间</td></tr>
<tr><td>虚拟文件</td><td>磁盘块、目录项和文件系统</td><td>用户按文件名和目录操作数据，不必关心具体磁盘位置</td></tr>
<tr><td>虚拟设备/信道</td><td>真实设备、驱动程序和通信链路</td><td>通过统一接口使用设备或进行数据传输</td></tr></tbody></table>
<p>虚拟化的关键不是凭空增加硬件，而是通过<strong>分时复用、空间映射、缓冲与抽象</strong>等技术，让有限的物理资源呈现出更方便、更丰富的逻辑资源。</p>
          <h3 id="sec-ch1-feature-h4">异步性：进程为什么会停停走走</h3>
          <p><strong>异步性</strong>：在多道程序环境下，允许多个进程并发执行，但只有进程获得所需的资源后方能执行。由于资源等因素的限制，进程的执行通常都不是「一气呵成」的，而是「停停走走」；进程以人们不可预知的速度向前推进，即进程的「异步性」。</p>
          <p>例如，进程 A 运行一段时间后请求磁盘 I/O，便会暂时等待；进程 B 获得 CPU 后继续运行；I/O 完成后，A 才重新进入就绪队列，等待下一次调度。因此，程序每次运行时，进程获得 CPU 的时刻和推进速度可能不同。</p>
<div class="callout tip"><p class="callout-h">四个基本特征之间的联系</p><ul><li><strong>并发</strong>是多个程序共同推进的基础；</li><li><strong>共享</strong>是并发环境下资源能够共同使用的方式，同时也带来互斥与同步问题；</li><li><strong>虚拟</strong>通过抽象和复用，让有限物理资源呈现为更多逻辑资源；</li><li><strong>异步</strong>是并发进程受调度和资源条件影响而交替推进的表现。</li></ul><p>可以记成：并发让多个任务一起推进，共享让它们共同使用资源，虚拟让资源看起来更充足，异步说明它们推进的节奏并不确定。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-func',
      heading: '5. 操作系统的主要功能',
      blocks: [
        {
          type: 'html',
          html: `
          <p>从资源管理和用户接口的角度看，操作系统具备<strong>处理机管理、存储器管理、文件管理、设备管理、用户接口</strong>五类功能：</p>
          <table class="tbl">
            <thead><tr><th>功能域</th><th>包含内容</th></tr></thead>
            <tbody>
              <tr><td>处理机管理</td><td>进程控制、进程同步、进程通信、调度</td></tr>
              <tr><td>存储器管理</td><td>内存分配、内存保护、地址映射、内存扩充</td></tr>
              <tr><td>设备管理</td><td>缓冲管理、设备分配、设备处理</td></tr>
              <tr><td>文件管理</td><td>文件存储空间的管理、目录管理、文件的读写管理和保护</td></tr>
              <tr><td>用户接口</td><td>命令接口、图形接口、程序接口</td></tr>
            </tbody>
          </table>
          <svg class="fig" viewBox="0 0 760 180" role="img" aria-label="操作系统的五类主要功能">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="286" y="8" width="188" height="42" rx="10" style="fill:var(--deck-accent);stroke:var(--deck-accent)"/><text x="380" y="34" fill="white" font-size="16" font-weight="700">操作系统</text>
<path d="M380 50 V74 M84 74 H680 M84 74 V91 M234 74 V91 M384 74 V91 M534 74 V91 M680 74 V91" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<g font-size="12" font-weight="700">
<rect x="18" y="92" width="132" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="84" y="118">处理机管理</text><text x="84" y="138" font-size="10" style="fill:var(--ink-2)">进程与调度</text>
<rect x="168" y="92" width="132" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="234" y="118">存储器管理</text><text x="234" y="138" font-size="10" style="fill:var(--ink-2)">分配与保护</text>
<rect x="318" y="92" width="132" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="384" y="118">文件管理</text><text x="384" y="138" font-size="10" style="fill:var(--ink-2)">组织与存取</text>
<rect x="468" y="92" width="132" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="534" y="118">设备管理</text><text x="534" y="138" font-size="10" style="fill:var(--ink-2)">I/O 与驱动</text>
<rect x="618" y="92" width="124" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="680" y="118">用户接口</text><text x="680" y="138" font-size="10" style="fill:var(--ink-2)">命令/API/GUI</text></g></g></svg>
<p class="fig-cap">图 1-5　操作系统的五类主要功能共同支撑用户程序运行</p>
          <h3 id="sec-ch1-func-h1">五类功能如何协同工作</h3>
<p>五类功能不是互相孤立的：处理机管理决定谁获得 CPU，存储器管理为程序提供受保护的运行空间，设备管理负责 I/O，文件管理组织持久化数据，用户接口则把这些能力以命令、图形界面和系统调用的方式提供给用户。</p>
<ul>
<li><strong>处理机管理</strong>：创建、撤销和控制进程；协调进程同步与通信；按照调度算法决定谁先获得 CPU。</li>
<li><strong>存储器管理</strong>：记录内存使用情况，完成分配与回收；隔离不同进程的地址空间；完成逻辑地址到物理地址的转换。</li>
<li><strong>设备管理</strong>：管理设备控制器和驱动程序；进行设备分配、缓冲和 I/O 调度；处理设备中断。</li>
<li><strong>文件管理</strong>：组织文件与目录；管理外存空间；完成文件创建、删除、读写、共享和访问权限控制。</li>
<li><strong>用户接口</strong>：命令接口供用户输入命令，图形接口提供窗口和图标，程序接口（系统调用）供应用程序请求 OS 服务。</li>
</ul>
<div class="callout tip"><p class="callout-h">用「读取文件」串起五类功能</p><p>用户通过接口发起读取请求；文件管理定位文件；设备管理驱动磁盘；存储器管理提供缓冲区；处理机管理安排进程运行。一个看似简单的操作，背后可能由多个子系统协同完成。</p></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-struct',
      heading: '6. 操作系统结构',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>引子：操作系统软件规模的演变</strong>——1963 年 CTSS 为 32000 个 36 位字；1960 年代初 OS/360 为 100 万条机器指令；1975 年 Multics 为 2000 万条机器指令；1990 年代 Windows NT 4.0 为 1600 万条代码；2000 年 Windows 2000 比 Windows NT 4.0 增长 2 倍；2020 年 Linux 5.8 为 2200 万行代码。规模膨胀推动 OS 结构不断演进。</p>
          <h3 id="sec-ch1-struct-h1">无结构操作系统</h3>
          <p>操作系统内部无明显的结构特征，设计者只关心功能的实现和高的执行效率，缺乏首尾一致的设计思想。优缺点：操作系统庞大杂乱，缺乏清晰的程序结构；操作系统的编写、调试、维护复杂，保证操作系统程序的正确困难。</p>
          <h3 id="sec-ch1-struct-h2">模块化操作系统结构</h3>
          <p>使用结构化程序设计思想，划分系统模块，模块之间直接根据功能要求互相调用。优缺点：</p>
          <ul>
            <li>提高 OS 设计的正确性、可理解性和可维护性；</li>
            <li>增强 OS 的可移植性，加速 OS 的开发过程；</li>
            <li>结构划分和接口设计困难；</li>
            <li>模块之间调用关系复杂，牵一发而动全身。</li>
          </ul>
          <h3 id="sec-ch1-struct-h3">分层式操作系统结构</h3>
          <p>在模块化结构基础上，将模块分为若干层。层内模块之间可以互相随意调用；层间模块的调用遵循<strong>单向调用原则</strong>——高层模块可以调用低层模块，反之不可以。</p>
          <p><strong>层次划分原则</strong>：程序嵌套、运行频率、公用模块、用户接口。将最靠近硬件的低层 OS 部分称为<strong>操作系统内核</strong>（Kernel），内核通常常驻主存。优缺点：</p>
          <ul>
            <li>提高 OS 设计的正确性、可理解性和可维护性；</li>
            <li>增强 OS 的可移植性；</li>
            <li>OS 开发调试效率提高：逐层开发和调试；</li>
            <li>降低模块之间耦合度。</li>
          </ul>
          <h3 id="sec-ch1-struct-h4">微内核操作系统结构</h3>
          <p><strong>微内核</strong>（MicroKernel）：精心设计的、能实现现代 OS 核心功能的小型内核，比一般的 OS 更小更精炼，运行在核心态且开机后常驻内存，不会因为内存紧张而被换出内存。</p>
          <p><strong>微内核技术</strong>将 OS 分为两个部分：</p>
          <ul>
            <li>提供各类服务的一组<strong>服务器进程</strong>；</li>
            <li><strong>内核</strong>，只提供客户-服务器通信机制和与硬件紧密相关的较基本的功能。</li>
          </ul>
          <p>OS 采用客户机-服务器工作模式提供各类操作系统服务：用户进程（客户）向文件服务、打印服务、时钟服务等服务器进程发出「请求-服务」消息，服务器进程完成服务后应答；内核与服务器进程之间的分界线即微内核边界。</p>
          <svg class="fig" viewBox="0 0 760 250" role="img" aria-label="微内核客户机服务器请求与应答流程">
<defs><marker id="os1-micro-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="20" y="82" width="150" height="72" rx="10" style="fill:var(--panel-2);stroke:var(--deck-accent);stroke-width:1.6"/><text x="95" y="111" font-weight="700">用户进程</text><text x="95" y="132" font-size="12" style="fill:var(--ink-2)">客户 / 请求方</text>
<rect x="215" y="82" width="150" height="72" rx="10" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:2"/><text x="290" y="111" font-weight="700">微内核</text><text x="290" y="132" font-size="12" style="fill:var(--ink-2)">IPC、调度等核心机制</text>
<rect x="430" y="14" width="140" height="58" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="500" y="39" font-weight="700">文件服务器</text><text x="500" y="57" font-size="11" style="fill:var(--ink-2)">文件读写服务</text>
<rect x="430" y="88" width="140" height="58" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="500" y="113" font-weight="700">设备服务器</text><text x="500" y="131" font-size="11" style="fill:var(--ink-2)">设备与打印服务</text>
<rect x="430" y="162" width="140" height="58" rx="9" style="fill:var(--panel-2);stroke:var(--line)"/><text x="500" y="187" font-weight="700">时钟服务器</text><text x="500" y="205" font-size="11" style="fill:var(--ink-2)">定时与时钟服务</text>
<rect x="625" y="82" width="118" height="72" rx="10" style="fill:var(--panel-2);stroke:var(--ink-3)"/><text x="684" y="111" font-weight="700">硬件</text><text x="684" y="132" font-size="12" style="fill:var(--ink-2)">设备控制</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#os1-micro-arrow)"><path d="M170 105 H212"/><path d="M365 98 L427 43"/><path d="M365 118 H427"/><path d="M365 138 L427 191"/><path d="M570 117 H622"/></g>
<text x="190" y="94" font-size="11" style="fill:var(--ink-2)">请求</text><text x="395" y="28" font-size="11" style="fill:var(--ink-2)">消息</text><text x="395" y="108" font-size="11" style="fill:var(--ink-2)">消息</text><text x="395" y="214" font-size="11" style="fill:var(--ink-2)">消息</text>
<text x="380" y="242" font-size="11" style="fill:var(--ink-3)">服务完成后，服务器通过消息返回结果；内核负责受控通信与必要的底层机制</text>
</g></svg><p class="fig-cap">图 1-6　微内核通过消息传递协调客户进程与用户态服务器</p>
          <div class="callout tip">
            <p class="callout-h">优缺点</p>
            <ul>
              <li>提高 OS 的灵活性、可移植性和可扩充性；</li>
              <li>OS 内核更小、更加稳定，可靠性高；</li>
              <li>可运行于分布式系统；</li>
              <li>操作系统运行效率较低。</li>
            </ul>
          </div>
          <h3 id="sec-ch1-struct-h5">四类操作系统结构的横向对比</h3>
<table class="tbl"><thead><tr><th>结构</th><th>组织与调用关系</th><th>主要优点</th><th>主要问题</th></tr></thead><tbody>
<tr><td><strong>无结构</strong></td><td>功能代码缺少清晰划分，组织关系混杂</td><td>早期设计可能直接、执行路径短</td><td>系统庞大杂乱，编写、调试、维护和验证困难</td></tr>
<tr><td><strong>模块化</strong></td><td>划分功能模块，模块按需要直接相互调用</td><td>结构更清楚，便于开发、理解、维护和移植</td><td>模块划分与接口设计困难，调用关系可能复杂</td></tr>
<tr><td><strong>分层式</strong></td><td>按层组织，层内可调用，层间原则上高层调用低层</td><td>层次清晰，耦合度较低，便于逐层开发和调试</td><td>层次划分不容易；跨层服务可能增加调用开销</td></tr>
<tr><td><strong>微内核</strong></td><td>内核只保留少量核心机制，文件、设备等服务由服务器提供</td><td>内核小，灵活、可扩充、可移植，可靠性较好</td><td>客户与服务器之间需要消息通信，可能降低运行效率</td></tr></tbody></table>
<div class="callout key"><p class="callout-h">最容易混淆的两组</p><ul><li><strong>模块化 vs. 分层式</strong>：模块化允许模块按接口需要直接调用；分层式强调严格的层次边界和单向调用关系。</li><li><strong>分层式 vs. 微内核</strong>：分层式强调系统内部的层次组织；微内核强调把内核缩小，许多服务移到独立服务器进程，通过消息通信。</li></ul></div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-openeuler',
      heading: '7. openEuler 家族（新版课件补充）',
      blocks: [
        {
          type: 'html',
          html: `
          <p>2025 版课件在「The Operating System Zoo」的 UNIX 家族、Windows 家族之后，补充了第三张谱系图：<strong>openEuler 家族</strong>。后面各章（进程管理、处理机调度、文件管理、操作系统接口）的 openEuler 实现细节都建立在这一节之上。</p>
          <h3 id="sec-ch1-openeuler-h1">从 EulerOS 到 openEuler</h3>
          <p><strong>EulerOS 的定位</strong>：一款基于 Linux 内核的服务器操作系统，支持 x86 和 ARM 等多种处理器架构，适用于数据库、大数据、云计算、人工智能等应用场景。</p>
          <ul>
            <li>随着云计算的兴起和鲲鹏芯片的发展，EulerOS 成为与鲲鹏芯片配套最合适的软件基础设施；</li>
            <li>为推动鲲鹏生态的发展、繁荣国内和全球的计算产业，2019 年底 EulerOS 被正式推送到开源社区，命名为 <strong>openEuler</strong>。</li>
          </ul>
          <p><strong>演进时间线</strong>（课件按年份给出各阶段的应用落地）：</p>
          <ul>
            <li><strong>2010</strong>：高性能计算项目立项；</li>
            <li><strong>2013—2016</strong>：EulerOS 1.x 开始在华为企业存储、无线控制器、Cloud Edge 等产品上应用——落地存储全系列产品、无线控制器、Cloud Edge 管理面，并参与国内金融联合创新项目；</li>
            <li><strong>2016—2019</strong>：EulerOS 2.x 开始在华为消费者云、公有云/私有云、NFV、分布式存储、服务器、云核心网解决方案中应用——上线德电、法电、西班牙电信、华为云，ARM64 版本落地华为云数据中心，昆仑 32 路高端服务器竞争力业界领先，业界首款 ARM 芯片的企业级存储使成本下降 25%；</li>
            <li><strong>2018</strong>：openEuler 社区运营启动；</li>
            <li><strong>2019</strong>：EulerOS 开源。</li>
          </ul>
          <h3 id="sec-ch1-openeuler-h2">版本演化与定位</h3>
          <table class="tbl">
            <thead><tr><th>时间</th><th>版本节点</th></tr></thead>
            <tbody>
              <tr><td>2019.09</td><td>EulerOS 宣布开源</td></tr>
              <tr><td>2019.12</td><td>代码开源上线，命名为 openEuler</td></tr>
              <tr><td>2020.03</td><td>首个 LTS 版本发布（基础版本）</td></tr>
              <tr><td>2020.09</td><td>创新版本（多样性算力释放）</td></tr>
              <tr><td>2021.03</td><td>创新版本（内核创新）</td></tr>
              <tr><td>2021.09</td><td>创新版本（服务器、云计算、边缘计算、嵌入式全场景支持）</td></tr>
              <tr><td>2022.03</td><td>LTS 版本（全场景融合）</td></tr>
            </tbody>
          </table>
          <h3 id="sec-ch1-openeuler-h3">版本演进时间线</h3>
<svg class="fig" viewBox="0 0 760 180" role="img" aria-label="openEuler从EulerOS开源到LTS和创新版本的演进时间线">
<g style="font-family:var(--font);fill:var(--ink)"><path d="M70 82 H690" style="stroke:var(--ink-3);stroke-width:3;fill:none"/><g text-anchor="middle">
<circle cx="90" cy="82" r="9" style="fill:var(--deck-accent)"/><text x="90" y="45" font-size="13" font-weight="700">2019.09</text><text x="90" y="120" font-size="11">EulerOS 宣布开源</text>
<circle cx="205" cy="82" r="9" style="fill:var(--deck-accent)"/><text x="205" y="45" font-size="13" font-weight="700">2019.12</text><text x="205" y="120" font-size="11">openEuler 上线</text>
<circle cx="320" cy="82" r="9" style="fill:var(--ok)"/><text x="320" y="45" font-size="13" font-weight="700">2020.03</text><text x="320" y="120" font-size="11">首个 LTS</text>
<circle cx="435" cy="82" r="9" style="fill:var(--warn)"/><text x="435" y="45" font-size="13" font-weight="700">2020—2021</text><text x="435" y="120" font-size="11">创新版本迭代</text>
<circle cx="550" cy="82" r="9" style="fill:var(--ok)"/><text x="550" y="45" font-size="13" font-weight="700">2022.03</text><text x="550" y="120" font-size="11">全场景融合 LTS</text>
<circle cx="670" cy="82" r="9" style="fill:var(--deck-accent)"/><text x="670" y="45" font-size="13" font-weight="700">持续演进</text><text x="670" y="120" font-size="11">社区协同发展</text></g>
<text x="380" y="160" text-anchor="middle" font-size="11" style="fill:var(--ink-3)">按课件列出的版本节点整理；此图用于记忆演进顺序</text></g></svg>
<p class="fig-cap">图 1-7　EulerOS 开源并演进为 openEuler 社区发行版的关键节点</p>
          <p><strong>openEuler 的定位</strong>：</p>
          <ul>
            <li>面向<strong>数字基础设施</strong>的开源操作系统，支持服务器、云计算、边缘计算、嵌入式等应用场景，支持多样性计算，致力于提供安全、稳定、易用的操作系统；</li>
            <li>通过为应用提供确定性保障能力，支持 OT 领域应用及 OT 与 ICT 的融合；</li>
            <li>是<strong>自主演进的根操作系统</strong>，不基于其他任何 OS 二次开发——这是它与其他国产 OS 的主要差异。</li>
          </ul>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-exercise',
      heading: '8. 本章作业与解析',
      blocks: [{ type: 'html', html: `

          <h3 id="sec-ch1-exercise-h1">课程实际布置作业：第一章</h3>
          <p><strong>来源：</strong>Google Drive「操作系统」目录中的《操作系统第一章作业.pdf》扫描件。原扫描件未标明教材页码，以下保留原题号 6、14、20。</p>
          <h4>第 6 题：试说明推动分时系统形成和发展的主要动力是什么？</h4>
          <p><strong>参考答案：</strong>推动分时系统形成和发展的主要动力是<strong>用户对计算机系统使用方式的需求</strong>，尤其是希望获得方便、及时的人机交互能力，以及多个用户共享一台计算机的能力。</p>
          <p><strong>解析：</strong>批处理系统虽然能自动处理作业，但用户提交作业后通常要等待系统处理完成，难以在程序运行过程中及时输入信息、修改参数或获得中间结果。随着计算机应用普及，用户希望像使用个人设备一样，通过终端随时与计算机交互；同时，多用户希望共享昂贵的主机资源。分时系统把 CPU 时间划分为很短的时间片，轮流分配给多个用户程序，使每个用户都能在较短时间内得到响应，从使用体验上形成“独占计算机”的感觉。因此，核心动力是<strong>交互式使用需求与主机共享需求</strong>，时间片轮转是实现这一目标的关键技术。</p>
          <p class="callout note"><strong>易错点：</strong>不要只写“提高 CPU 利用率”。提高利用率是多道程序设计的重要目标；分时系统形成的直接动力更强调用户交互和多用户共享。</p>
          <h4>第 14 题：是什么原因使得操作系统具有异步性特征？</h4>
          <p><strong>参考答案：</strong>在多道程序环境中，多个进程并发执行并竞争处理机及其他系统资源。进程的执行会受到调度、资源分配、I/O 完成和各种随机事件的影响，因而每个进程的执行速度和推进顺序不可预知，表现出异步性。</p>
          <p><strong>解析：</strong>进程并不是从开始到结束连续占用 CPU。它可能在运行中因时间片用完而被调度出去，也可能因等待 I/O、信号量或其他事件而阻塞；条件满足后又重新进入就绪队列。不同进程的推进速度取决于当时的资源竞争和调度结果，同一程序多次运行时，各进程交替执行的具体顺序也可能不同。因此，操作系统具有异步性：进程以各自独立、不可预知的速度向前推进。<strong>异步性不等于没有规则</strong>，程序仍须遵守同步、互斥和前趋关系等约束。</p>
          <h4>第 20 题：什么是微内核 OS？</h4>
          <p><strong>参考答案：</strong>微内核操作系统采用微内核结构，只把操作系统中最基本、最核心的功能保留在内核中，例如低级存储管理、进程/线程管理、进程间通信和中断处理等；文件系统、设备驱动、网络协议等较高层服务则尽可能放在用户态，以服务器进程的形式运行。</p>
          <p><strong>解析：</strong>微内核的关键不是“内核代码一定很少”这一字面描述，而是<strong>缩小内核态中必须运行的功能范围</strong>，把更多服务移到用户态，并通过消息传递等机制请求服务。这样可以增强模块化，降低某个服务故障直接破坏整个内核的风险，也便于移植、扩展和维护；但用户态服务器与内核之间需要通信，可能增加消息传递、模式切换和进程调度开销，影响性能。</p>
          <table class="tbl"><thead><tr><th>优点</th><th>代价 / 局限</th></tr></thead><tbody><tr><td>内核规模较小，结构清晰，模块化程度高</td><td>服务请求可能增加 IPC 与上下文切换开销</td></tr><tr><td>服务隔离较好，可靠性和安全性较高</td><td>服务器之间的协作与同步更复杂</td></tr><tr><td>易于移植、扩展和维护</td><td>设计不当时可能产生额外性能损耗</td></tr></tbody></table>
          <p><strong>考试关键词：</strong>核心功能留在内核、其余服务用户态化、客户/服务器模式、消息传递、模块化与可靠性、IPC 开销。</p>
          ` }],
    },
  ],
};

export default ch;
