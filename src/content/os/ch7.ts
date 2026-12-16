/* 操作系统 · 第7章 操作系统接口
 * 依据 2025 版课件「补充资料/大三上/操作系统/课件/2025/第07章 操作系统接口.pdf」逐页整理。
 * 在保留课件主线的基础上，补充命令解释流程、Shell 脚本、GUI 工作方式、系统调用分派过程、
 * API/库函数与系统调用的层次关系，以及易混概念辨析。
 */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch7',
  no: '第7章',
  title: '操作系统接口',
  subtitle: '第 7 章 · 操作系统接口',
  lede: `
  操作系统接口是用户、程序与操作系统之间的交互边界。本章先区分<strong>命令接口、图形用户接口（GUI）和程序接口</strong>，
  再分别理解联机命令的输入与解释、Shell 脚本的批量执行、GUI 的事件响应，最后重点掌握<strong>系统调用</strong>：
  它为什么需要陷入内核、如何通过功能号和入口地址表找到内核服务，以及它与普通函数调用、库函数调用的区别。
  `,
  toc: [
    { id: 'sec-ch7-overview', text: '1. 操作系统接口概述与分类', level: 2 },
    { id: 'sec-ch7-overview-h1', text: '三类操作系统接口的关系', level: 3 },
    { id: 'sec-ch7-overview-h2', text: '联机与脱机用户接口', level: 3 },
    { id: 'sec-ch7-cmd', text: '2. 联机命令接口', level: 2 },
    { id: 'sec-ch7-cmd-h1', text: '联机命令的基本形式', level: 3 },
    { id: 'sec-ch7-cmd-h2', text: '联机命令接口的组成', level: 3 },
    { id: 'sec-ch7-cmd-h3', text: '命令解释程序的工作流程', level: 3 },
    { id: 'sec-ch7-shell', text: '3. Shell 程序接口与图形用户接口', level: 2 },
    { id: 'sec-ch7-shell-h1', text: 'Shell 程序接口', level: 3 },
    { id: 'sec-ch7-shell-h2', text: 'Shell 脚本示例与执行过程', level: 3 },
    { id: 'sec-ch7-gui-h1', text: '图形用户接口（GUI）', level: 3 },
    { id: 'sec-ch7-syscall', text: '4. 程序接口：系统调用', level: 2 },
    { id: 'sec-ch7-syscall-h1', text: '系统调用的基本概念', level: 3 },
    { id: 'sec-ch7-syscall-h2', text: '系统调用、库函数与 API', level: 3 },
    { id: 'sec-ch7-syscall-h3', text: '系统调用的执行过程', level: 3 },
    { id: 'sec-ch7-syscall-h4', text: '系统调用的特点与函数调用辨析', level: 3 },
    { id: 'sec-ch7-syscall-h5', text: '陷入处理机构与入口地址表', level: 3 },
    { id: 'sec-ch7-exercise', text: '5. 本章归纳与习题', level: 2 },
    { id: 'sec-ch7-exercise-h1', text: '本章重点与易错辨析', level: 3 },
  ],
  sections: [
    {
      id: 'sec-ch7-overview',
      heading: '1. 操作系统接口概述与分类',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>操作系统接口</strong>是用户与操作系统之间进行交互的接口。操作系统承担人—计算机交互的中间层角色：用户不必直接控制硬件，而是通过操作系统提供的接口表达需求，由操作系统组织相应资源并完成服务。</p>
          <p>课件把操作系统接口分为三类：</p>
          <table class="tbl">
            <thead><tr><th>接口类型</th><th>主要面向谁</th><th>交互方式</th><th>典型例子</th></tr></thead>
            <tbody>
              <tr><td><strong>命令接口</strong></td><td>普通用户 / 系统管理员</td><td>输入命令，由系统解释并执行</td><td>DIR、COPY、cp、ls</td></tr>
              <tr><td><strong>图形用户接口（GUI）</strong></td><td>普通用户</td><td>通过窗口、图标、菜单和指针设备交互</td><td>桌面、文件管理器、设置面板</td></tr>
              <tr><td><strong>程序接口</strong></td><td>程序员 / 应用程序</td><td>程序请求操作系统提供的服务</td><td>系统调用及其语言库封装</td></tr>
            </tbody>
          </table>
          <h3 id="sec-ch7-overview-h1">三类操作系统接口的关系</h3>
          <svg class="fig" viewBox="0 0 900 300" role="img" aria-label="操作系统接口分类：命令接口、图形用户接口和程序接口">
            <defs>
              <marker id="os7-overview-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <rect x="300" y="18" width="300" height="52" rx="12" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/>
              <text x="450" y="50" font-size="16" font-weight="700" style="fill:var(--ink)">用户 / 程序员</text>
              <path d="M450 70 V98 M150 98 H750 M150 98 V126 M450 98 V126 M750 98 V126" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-overview-arrow)"/>
              <rect x="35" y="128" width="230" height="88" rx="12" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="335" y="128" width="230" height="88" rx="12" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="635" y="128" width="230" height="88" rx="12" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <g style="fill:var(--ink)">
                <text x="150" y="160" font-size="16" font-weight="700">命令接口</text>
                <text x="450" y="160" font-size="16" font-weight="700">图形用户接口 GUI</text>
                <text x="750" y="160" font-size="16" font-weight="700">程序接口</text>
              </g>
              <g style="fill:var(--ink-2)" font-size="12.5">
                <text x="150" y="187">联机命令 / 脱机批处理命令</text>
                <text x="450" y="187">窗口 / 图标 / 菜单 / 事件</text>
                <text x="750" y="187">系统调用 / API 封装</text>
              </g>
              <path d="M150 216 V242 H750 V216 M450 216 V242" fill="none" stroke="var(--ink-3)" stroke-width="1.5"/>
              <rect x="280" y="244" width="340" height="42" rx="10" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.6"/>
              <text x="450" y="270" font-size="15" font-weight="700" style="fill:var(--ink)">操作系统提供的服务与资源管理</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-1　三类操作系统接口：命令接口和 GUI 主要服务于交互用户，程序接口服务于应用程序。</p>
          <p><strong>理解分类时要抓住两个维度：</strong></p>
          <ul>
            <li><strong>从人与计算机交互看：</strong>命令接口和 GUI 都可以面向联机用户。前者通过文本命令表达意图，后者通过图形对象和输入事件表达意图。</li>
            <li><strong>从程序请求操作系统服务看：</strong>程序接口面向程序员。应用程序需要创建进程、读写文件、申请内存或进行进程间通信时，最终要通过受控的系统调用请求内核服务。</li>
          </ul>
          <h3 id="sec-ch7-overview-h2">联机与脱机用户接口</h3>
          <table class="tbl">
            <thead><tr><th>比较项</th><th>联机用户接口</th><th>脱机用户接口</th></tr></thead>
            <tbody>
              <tr><td>交互时机</td><td>用户正在使用系统时交互</td><td>先准备作业说明，再提交给系统处理</td></tr>
              <tr><td>交互方式</td><td>输入命令后，系统通常立即解释并给出结果</td><td>将命令或作业控制语句写入作业文件，由批处理系统按顺序执行</td></tr>
              <tr><td>是否实时反馈</td><td>可以根据执行结果继续输入、修改命令</td><td>通常不能像联机方式一样边执行边交互</td></tr>
              <tr><td>典型环境</td><td>终端、命令行、桌面交互</td><td>早期批处理作业、批量作业控制</td></tr>
            </tbody>
          </table>
          <p><strong>注意：</strong>联机 / 脱机描述的是用户提交命令、与系统交互的方式；命令接口 / GUI / 程序接口描述的是接口类型。不能把“联机接口”和“命令接口”当成同义词：GUI 也可以是联机用户接口。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch7-cmd',
      heading: '2. 联机命令接口',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch7-cmd-h1">联机命令的基本形式</h3>
          <p>联机命令的基本形式为：</p>
          <pre class="code"><code>Command Param1 Param2 …</code></pre>
          <ul>
            <li><strong>Command（命令名称）：</strong>说明希望系统执行哪一种操作，例如显示目录、复制文件、删除文件。</li>
            <li><strong>Param（参数）：</strong>为命令提供操作对象或必要数据，例如要复制的源文件、目标文件。</li>
            <li><strong>选项：</strong>用于改变命令的执行方式或补充限定条件。不同操作系统的选项写法可能不同。</li>
          </ul>
          <p><strong>课件中的命令示例：</strong></p>
          <pre class="code"><code>DIR
COPY C:\\t.txt d:\\td.txt
cp file1 file2</code></pre>
          <p>第一条 <code>DIR</code> 是 DOS / Windows 命令，用于列出当前目录内容；第二条 <code>COPY</code> 表示把源文件复制到目标位置；第三条 <code>cp</code> 是 UNIX / Linux 常见命令，表示复制文件。命令名称决定“做什么”，参数决定“对谁做、做到哪里”。</p>
          <p>例如 <code>cp file1 file2</code> 中，<code>cp</code> 是命令名，<code>file1</code> 是源文件，<code>file2</code> 是目标文件。若参数顺序或数量不符合命令要求，命令解释程序就无法正确执行。</p>
          <h3 id="sec-ch7-cmd-h2">联机命令接口的组成</h3>
          <p>课件把联机命令接口分为两个相互配合的部分：<strong>键盘终端处理程序</strong>和<strong>命令解释程序</strong>。二者处理的层次不同。</p>
          <table class="tbl">
            <thead><tr><th>组成部分</th><th>主要职责</th><th>处理对象</th><th>典型工作</th></tr></thead>
            <tbody>
              <tr><td><strong>键盘终端处理程序</strong></td><td>接收并整理用户输入</td><td>原始字符和按键事件</td><td>字符接收、缓冲、回显、屏幕编辑、特殊字符处理</td></tr>
              <tr><td><strong>命令解释程序</strong></td><td>理解命令含义并组织执行</td><td>已经输入的一整条命令及其参数</td><td>分析命令名和参数、判断命令是否合法、转入相应命令处理程序</td></tr>
            </tbody>
          </table>
          <p><strong>（1）键盘终端处理程序</strong>负责实现基本的命令编辑、接收和回显功能：</p>
          <ul>
            <li><strong>接收字符：</strong>接收用户从终端键盘输入的字符。</li>
            <li><strong>字符缓冲：</strong>把输入字符暂存在缓冲区中，避免每输入一个字符就立即交给命令解释程序分析。</li>
            <li><strong>字符回显：</strong>将输入的字符显示在屏幕上，使用户知道自己输入了什么。</li>
            <li><strong>屏幕编辑：</strong>支持退格、移动光标、修改当前命令行等操作。</li>
            <li><strong>特殊字符处理：</strong>识别回车、退格以及中断等特殊按键，并执行对应的输入控制动作。</li>
          </ul>
          <p><strong>（2）命令解释程序</strong>负责实现对用户输入命令的解释，并转入相应命令处理程序去执行。它关心的是命令的语法和语义，而不是单个字符如何显示。</p>
          <p class="note"><strong>辨析：</strong>键盘终端处理程序解决“用户输入了哪些字符、如何编辑和显示”；命令解释程序解决“这一串字符代表什么命令、应该调用谁来执行”。前者偏输入处理，后者偏命令分析与调度。</p>
          <h3 id="sec-ch7-cmd-h3">命令解释程序的工作流程</h3>
          <p>课件中的 COMMAND.COM 工作流程可以概括为：读入命令行 → 检查命令是否合法 → 判断是否为内部命令 → 执行内部命令或装入外部命令 → 输出结果 → 显示提示符并等待下一条命令。</p>
          <svg class="fig" viewBox="0 0 920 500" role="img" aria-label="命令解释程序流程：读取命令、检查合法性、区分内部和外部命令、执行并返回提示符">
            <defs>
              <marker id="os7-cmd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle" stroke-width="1.5">
              <rect x="330" y="18" width="260" height="48" rx="9" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="460" y="48" font-size="14" font-weight="700" style="fill:var(--ink)">读取命令行</text>
              <path d="M460 66 V94" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <path d="M460 96 L560 145 L460 194 L360 145 Z" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="460" y="141" font-size="14" style="fill:var(--ink)">命令是否合法？</text>
              <text x="460" y="160" font-size="11.5" style="fill:var(--ink-2)">命令名、参数和格式</text>
              <path d="M560 145 H700" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <text x="625" y="132" font-size="12" style="fill:var(--ink-2)">否</text>
              <rect x="702" y="120" width="180" height="50" rx="8" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="792" y="150" font-size="13" style="fill:var(--ink)">提示错误信息</text>
              <path d="M792 170 V238 H590" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <text x="472" y="211" font-size="12" style="fill:var(--ink-2)">是</text>
              <path d="M460 194 V238" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <path d="M460 240 L560 289 L460 338 L360 289 Z" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="460" y="285" font-size="14" style="fill:var(--ink)">是否为内部命令？</text>
              <text x="460" y="304" font-size="11.5" style="fill:var(--ink-2)">例如 DIR、COPY 等内建命令</text>
              <path d="M360 289 H190 V365" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <text x="270" y="276" font-size="12" style="fill:var(--ink-2)">是</text>
              <rect x="70" y="366" width="240" height="54" rx="8" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="190" y="398" font-size="13" style="fill:var(--ink)">调用内部命令处理程序</text>
              <path d="M560 289 H730 V365" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <text x="645" y="276" font-size="12" style="fill:var(--ink-2)">否</text>
              <rect x="610" y="366" width="240" height="54" rx="8" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="730" y="389" font-size="13" style="fill:var(--ink)">查找并装入外部命令程序</text>
              <text x="730" y="406" font-size="11.5" style="fill:var(--ink-2)">再转入程序执行</text>
              <path d="M190 420 V446 H460 M730 420 V446 H460 V456" fill="none" stroke="var(--ink-3)" marker-end="url(#os7-cmd-arrow)"/>
              <rect x="330" y="458" width="260" height="38" rx="8" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="460" y="482" font-size="13" font-weight="700" style="fill:var(--ink)">输出结果，显示提示符并等待下一条命令</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-2　命令解释程序的基本工作流程（按课件 COMMAND.COM 流程重新绘制）。</p>
          <p><strong>内部命令与外部命令：</strong>内部命令由命令解释程序自身提供或直接处理；外部命令通常对应独立的可执行程序，需要先查找程序文件，再装入并执行。二者的区别在于命令处理代码的组织和装入方式，而不是命令是否“重要”。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch7-shell',
      heading: '3. Shell 程序接口与图形用户接口',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch7-shell-h1">Shell 程序接口</h3>
          <p><strong>Shell</strong> 是 UNIX / Linux 系统中常见的命令解释程序，也是用户与系统交互的重要环境。课件中的 Shell 编程，是利用 UNIX 或 openEuler（Linux / Unix）操作系统提供的命令，把需要完成的命令按照执行次序写入一个文件，形成 <strong>Shell 程序文件（Shell 脚本）</strong>；执行这个文件，就可以让一批命令自动执行。</p>
          <p>因此，Shell 脚本的核心思想是<strong>把原本需要用户逐条输入的命令组织起来，交给 Shell 按顺序解释执行</strong>。它特别适合重复性、流程固定的任务。</p>
          <table class="tbl">
            <thead><tr><th>概念</th><th>含义</th><th>要点</th></tr></thead>
            <tbody>
              <tr><td>Shell</td><td>命令解释程序 / 命令交互环境</td><td>接收、解释命令，也可以解释执行脚本</td></tr>
              <tr><td>Shell 命令</td><td>Shell 能识别并执行的一条命令</td><td>可以是内建命令，也可以启动外部程序</td></tr>
              <tr><td>Shell 脚本</td><td>按执行次序组织起来的一组命令</td><td>保存为文件，由 Shell 解释执行</td></tr>
            </tbody>
          </table>
          <p><strong>UNIX 与 openEuler：</strong>课件分别展示了 UNIX 和 openEuler 环境下的 Shell 编程。二者的共同点是都可以把一系列命令写入脚本文件，再由相应 Shell 解释执行；具体命令、路径和工具可能因系统环境而有所不同。</p>
          <h3 id="sec-ch7-shell-h2">Shell 脚本示例与执行过程</h3>
          <p>下面用一个简单的备份脚本说明“把多条命令写入文件并自动执行”的过程：</p>
          <pre class="code"><code>#!/bin/bash
echo "开始备份"
mkdir -p backup
cp report.txt backup/report.txt
if [ -f backup/report.txt ]; then
    echo "备份完成"
fi</code></pre>
          <ol>
            <li><code>#!/bin/bash</code>：指定由 Bash 解释执行该脚本。</li>
            <li><code>echo</code>：向终端输出提示信息。</li>
            <li><code>mkdir -p backup</code>：创建备份目录；目录已经存在时不因重复创建而报错。</li>
            <li><code>cp</code>：把文件复制到备份目录。</li>
            <li><code>if</code>：检查目标文件是否存在，再输出相应结果。</li>
          </ol>
          <svg class="fig" viewBox="0 0 900 245" role="img" aria-label="Shell脚本执行过程：编辑命令文件，由Shell解释器逐条执行并通过操作系统完成服务">
            <defs>
              <marker id="os7-shell-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <rect x="20" y="55" width="175" height="92" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="250" y="55" width="175" height="92" rx="10" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <rect x="480" y="55" width="175" height="92" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="710" y="55" width="170" height="92" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <g style="fill:var(--ink)" font-size="14" font-weight="700">
                <text x="107" y="88">编辑脚本文件</text>
                <text x="337" y="88">Shell 解释器</text>
                <text x="567" y="88">逐条解释执行</text>
                <text x="795" y="88">操作系统服务</text>
              </g>
              <g style="fill:var(--ink-2)" font-size="12">
                <text x="107" y="113">命令按顺序写入</text><text x="107" y="130">例如 backup.sh</text>
                <text x="337" y="113">读取脚本内容</text><text x="337" y="130">识别语法与控制结构</text>
                <text x="567" y="113">内建命令或外部程序</text><text x="567" y="130">按流程继续或分支</text>
                <text x="795" y="113">文件、目录、进程</text><text x="795" y="130">等资源操作</text>
              </g>
              <g fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-shell-arrow)">
                <path d="M195 101 H250"/><path d="M425 101 H480"/><path d="M655 101 H710"/>
              </g>
              <path d="M795 147 V190 H107 V147" fill="none" stroke="var(--ink-3)" stroke-width="1.3" stroke-dasharray="5 4" marker-end="url(#os7-shell-arrow)"/>
              <text x="450" y="215" font-size="12.5" text-anchor="middle" style="fill:var(--ink-2)">执行结果反馈到终端；脚本结束后返回 Shell 提示符</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-3　Shell 脚本执行过程：脚本是命令的组织文件，Shell 是负责解释执行它的程序。</p>
          <p><strong>Shell 与命令接口的关系：</strong>交互式命令行中，用户输入一条命令，Shell 解释并执行；运行脚本时，Shell 从文件中读取多条命令并自动解释执行。二者使用同一类命令解释机制，只是命令的来源不同——一个来自终端输入，一个来自脚本文件。</p>
          <p class="note"><strong>易错点：</strong>Shell 不是操作系统内核，也不是系统调用本身。Shell 通常作为用户态程序运行；当它需要创建进程、读写文件等内核服务时，再通过系统调用请求操作系统完成。</p>
          <h3 id="sec-ch7-gui-h1">图形用户接口（GUI）</h3>
          <p><strong>GUI（Graphical User Interface，图形用户接口）</strong>利用图形图像展示计算机内部各类信息，列出任务菜单和图标供用户选择；接受用户利用键盘、鼠标、触摸屏或输入板等设备的输入；系统根据当前输入的位置和具体内容完成相应动作，并将结果以图形图像形式展示出来。</p>
          <p>可以把 GUI 理解为一套<strong>以图形对象和输入事件为中心</strong>的交互方式：</p>
          <ul>
            <li><strong>显示信息：</strong>通过窗口、图标、菜单、按钮、对话框等图形元素呈现系统状态和可执行操作。</li>
            <li><strong>接收输入：</strong>鼠标点击、拖动、键盘输入、触摸等操作都会形成输入事件。</li>
            <li><strong>识别上下文：</strong>系统需要判断用户操作发生在哪个窗口、哪个控件或哪个图标上。</li>
            <li><strong>执行动作并反馈：</strong>调用相应应用功能或操作系统服务，再刷新界面，让用户看到执行结果。</li>
          </ul>
          <svg class="fig" viewBox="0 0 900 300" role="img" aria-label="图形用户接口工作过程：输入设备产生事件，GUI分发给应用程序，应用调用操作系统服务并刷新界面">
            <defs>
              <marker id="os7-gui-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <rect x="25" y="70" width="160" height="78" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="245" y="70" width="170" height="78" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="475" y="70" width="170" height="78" rx="10" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <rect x="705" y="70" width="170" height="78" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <g style="fill:var(--ink)" font-size="14" font-weight="700">
                <text x="105" y="101">用户输入</text><text x="330" y="101">事件接收与分发</text><text x="560" y="101">应用程序响应</text><text x="790" y="101">操作系统服务</text>
              </g>
              <g style="fill:var(--ink-2)" font-size="12">
                <text x="105" y="124">鼠标 / 键盘 / 触摸</text>
                <text x="330" y="124">定位窗口和控件</text>
                <text x="560" y="124">执行对应操作</text>
                <text x="790" y="124">文件 / 进程 / 设备</text>
              </g>
              <g fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-gui-arrow)">
                <path d="M185 109 H245"/><path d="M415 109 H475"/><path d="M645 109 H705"/>
              </g>
              <path d="M790 148 V214 H105 V148" fill="none" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#os7-gui-arrow)"/>
              <rect x="260" y="224" width="380" height="54" rx="10" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="450" y="247" font-size="14" font-weight="700" style="fill:var(--ink)">刷新窗口、图标或提示信息</text>
              <text x="450" y="265" font-size="12" style="fill:var(--ink-2)">将处理结果以图形形式反馈给用户</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-4　GUI 的典型事件处理过程。实际系统中，窗口系统、GUI 框架和应用程序会共同完成事件分发与界面刷新。</p>
          <p><strong>命令接口与 GUI 的对比：</strong></p>
          <table class="tbl">
            <thead><tr><th>比较维度</th><th>命令接口</th><th>图形用户接口</th></tr></thead>
            <tbody>
              <tr><td>表达方式</td><td>输入命令及参数</td><td>点击、拖动、选择菜单、输入文本</td></tr>
              <tr><td>用户需要掌握</td><td>命令名称、参数格式和语法</td><td>界面布局、图标含义和操作路径</td></tr>
              <tr><td>反馈方式</td><td>文本信息、执行状态和错误提示</td><td>窗口变化、图标状态、对话框和图形反馈</td></tr>
              <tr><td>适合场景</td><td>批量操作、自动化、精确控制和远程管理</td><td>可视化操作、直观交互和一般桌面任务</td></tr>
              <tr><td>底层服务</td><td colspan="2">都可以通过系统调用使用操作系统提供的服务；接口形式不同，不代表底层资源管理机制不同。</td></tr>
            </tbody>
          </table>
          `,
        },
      ],
    },
    {
      id: 'sec-ch7-syscall',
      heading: '4. 程序接口：系统调用',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch7-syscall-h1">系统调用的基本概念</h3>
          <p><strong>系统调用（System Call）</strong>是用户程序在运行过程中，向操作系统请求某项内核服务的受控入口。课件表述为：用户在程序中调用操作系统所提供的一些子功能；通常也把被调用的操作系统功能称为系统调用。</p>
          <p>为什么程序不能随意直接操作内核？因为操作系统需要保护硬件和共享资源，不能允许普通应用任意修改内核数据、直接控制设备或访问其他进程的内存。系统调用提供一条<strong>经过检查和授权的服务通道</strong>：应用提出请求，处理器按规定进入内核态，内核检查参数和权限后执行相应服务，再把结果交还应用。</p>
          <p>常见的系统调用服务包括：进程创建与终止、文件打开和读写、设备访问、内存映射、进程间通信、权限与系统信息查询等。</p>
          <p><strong>课件中的汇编示例：</strong></p>
          <pre class="code"><code>MOV AX, 2100
MOV BX, 1000
INT 21H</code></pre>
          <p>这里用 <code>INT 21H</code> 作为访管 / 陷入指令示例，说明程序可以通过特定机器指令进入操作系统服务处理流程。该示例属于课件中的历史汇编环境，寄存器和功能号的具体含义取决于相应操作系统约定，不能直接当作现代 Linux 系统调用的通用写法。</p>
          <p><strong>课件中的 C 语言间接调用示例：</strong></p>
          <pre class="code"><code>char buff[] = "abcde";
for (int i = 4; i &gt;= 0; i--)
    printf("%c", buff[i]);</code></pre>
          <p>循环按下标从 4 到 0 访问字符，输出结果为 <code>edcba</code>。程序员调用的是 C 标准库函数 <code>printf</code>，并没有在 C 代码中直接写出访管指令；库函数在需要向终端输出数据时，可能进一步通过系统调用请求内核完成实际输出。这就是课件所说的“C 语言，间接”。</p>
          <h3 id="sec-ch7-syscall-h2">系统调用、库函数与 API</h3>
          <p>理解系统调用时，必须区分三个层次：</p>
          <table class="tbl">
            <thead><tr><th>层次</th><th>是什么</th><th>例子</th><th>是否必然进入内核</th></tr></thead>
            <tbody>
              <tr><td><strong>API</strong></td><td>应用程序使用的软件接口约定，规定函数名称、参数和返回值</td><td>POSIX API、Windows API</td><td>不一定；API 可能只在用户态完成工作</td></tr>
              <tr><td><strong>库函数 / 运行库</strong></td><td>对常用功能的程序实现，可能封装一个或多个系统调用</td><td><code>printf</code>、<code>fopen</code></td><td>不一定；有些库函数完全在用户态执行</td></tr>
              <tr><td><strong>系统调用</strong></td><td>内核向用户程序提供服务的受控入口</td><td><code>read</code>、<code>write</code>、<code>open</code> 等系统调用接口</td><td>需要通过规定的机制进入内核</td></tr>
            </tbody>
          </table>
          <p>例如，调用 <code>printf</code> 时，字符可能先写入 C 运行库的用户态缓冲区；当缓冲区满、遇到换行（取决于缓冲模式）或程序显式刷新时，运行库才可能调用 <code>write</code> 一类系统调用把数据交给内核。因此，<strong>一次库函数调用不等于一次系统调用</strong>。</p>
          <p>同样，API 也不等于系统调用：API 是程序员使用的接口规范，系统调用是操作系统内核提供服务的入口机制。一个 API 可能对应零个、一个或多个系统调用；具体映射由运行库和操作系统实现决定。</p>
          <h3 id="sec-ch7-syscall-h3">系统调用的执行过程</h3>
          <p>系统调用可以直接由程序通过约定的系统调用指令触发，也可以由库函数 / API 封装后间接触发。课件中的“系统调用过程”图强调了这两种路径：直接调用时，用户程序请求系统功能；间接调用时，用户程序先调用一个库函数，库函数再请求更底层的系统功能。</p>
          <svg class="fig" viewBox="0 0 900 270" role="img" aria-label="系统调用的直接与间接调用路径">
            <defs>
              <marker id="os7-call-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <text x="28" y="35" text-anchor="start" font-size="14" font-weight="700" style="fill:var(--ink)">直接请求</text>
              <rect x="28" y="52" width="205" height="55" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="347" y="52" width="205" height="55" rx="9" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <rect x="666" y="52" width="205" height="55" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="130" y="85" font-size="14" style="fill:var(--ink)">用户程序</text>
              <text x="450" y="85" font-size="14" style="fill:var(--ink)">系统调用入口</text>
              <text x="768" y="85" font-size="14" style="fill:var(--ink)">内核服务</text>
              <path d="M233 80 H347 M552 80 H666" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-call-arrow)"/>
              <path d="M768 107 V127 H130 V107" fill="none" stroke="var(--ink-3)" stroke-width="1.2" stroke-dasharray="5 4" marker-end="url(#os7-call-arrow)"/>
              <text x="28" y="166" text-anchor="start" font-size="14" font-weight="700" style="fill:var(--ink)">经库函数 / API 间接请求</text>
              <rect x="28" y="183" width="175" height="55" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="250" y="183" width="175" height="55" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="472" y="183" width="175" height="55" rx="9" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <rect x="694" y="183" width="177" height="55" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="115" y="216" font-size="13.5" style="fill:var(--ink)">用户程序</text>
              <text x="337" y="216" font-size="13.5" style="fill:var(--ink)">库函数 / API</text>
              <text x="559" y="216" font-size="13.5" style="fill:var(--ink)">系统调用入口</text>
              <text x="782" y="216" font-size="13.5" style="fill:var(--ink)">内核服务</text>
              <path d="M203 210 H250 M425 210 H472 M647 210 H694" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-call-arrow)"/>
            </g>
          </svg>
          <p class="fig-cap">图 7-5　系统调用的两种使用路径。间接路径中的库函数只是封装层，并不意味着每次调用都必然触发系统调用。</p>
          <p>真正发生系统调用时，核心过程如下：</p>
          <ol>
            <li><strong>用户程序准备请求：</strong>按照系统调用约定准备功能号和参数。参数可能通过寄存器、内存中的参数块或栈等方式传递，具体由处理器体系结构和操作系统 ABI 决定。</li>
            <li><strong>执行访管 / 系统调用指令：</strong>程序执行专门的指令，处理器从用户态转入内核态，并转到预先设置的内核入口。</li>
            <li><strong>进入陷入处理机构：</strong>内核保存必要的处理机现场，保证稍后能够恢复用户程序的执行状态。</li>
            <li><strong>识别系统调用：</strong>从约定位置取得系统调用功能号和参数，检查参数是否合法、用户是否具有相应权限。</li>
            <li><strong>分派并执行内核服务：</strong>根据功能号找到对应的系统调用处理程序，完成文件、进程、内存或设备等操作。</li>
            <li><strong>返回结果：</strong>把执行结果或错误信息放入约定的返回位置，恢复现场，执行返回用户态的指令。</li>
            <li><strong>继续执行用户程序：</strong>用户程序获得返回值，从系统调用之后的位置继续运行。</li>
          </ol>
          <svg class="fig" viewBox="0 0 920 440" role="img" aria-label="系统调用执行过程：用户态发起请求，陷入内核，保存现场，按功能号分派服务，返回用户态">
            <defs>
              <marker id="os7-sys-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <rect x="25" y="18" width="870" height="145" rx="12" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <rect x="25" y="178" width="870" height="242" rx="12" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="55" y="44" text-anchor="start" font-size="14" font-weight="700" style="fill:var(--ink)">用户态（User Mode）</text>
              <text x="55" y="205" text-anchor="start" font-size="14" font-weight="700" style="fill:var(--ink)">内核态（Kernel Mode）</text>
              <rect x="90" y="70" width="190" height="58" rx="9" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="185" y="94" font-size="13.5" style="fill:var(--ink)">用户程序</text>
              <text x="185" y="113" font-size="11.5" style="fill:var(--ink-2)">准备功能号和参数</text>
              <rect x="360" y="70" width="190" height="58" rx="9" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="455" y="94" font-size="13.5" style="fill:var(--ink)">系统调用指令</text>
              <text x="455" y="113" font-size="11.5" style="fill:var(--ink-2)">访管 / 陷入</text>
              <path d="M280 99 H360" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-sys-arrow)"/>
              <rect x="90" y="235" width="190" height="64" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="185" y="260" font-size="13.5" style="fill:var(--ink)">陷入处理机构</text>
              <text x="185" y="280" font-size="11.5" style="fill:var(--ink-2)">保护现场、检查入口</text>
              <rect x="360" y="235" width="190" height="64" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="455" y="260" font-size="13.5" style="fill:var(--ink)">取得功能号和参数</text>
              <text x="455" y="280" font-size="11.5" style="fill:var(--ink-2)">校验参数与权限</text>
              <rect x="630" y="235" width="210" height="64" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="735" y="260" font-size="13.5" style="fill:var(--ink)">查入口地址表并分派</text>
              <text x="735" y="280" font-size="11.5" style="fill:var(--ink-2)">功能号 → 对应处理程序</text>
              <path d="M455 128 V205 H185 V235 M280 267 H360 M550 267 H630" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-sys-arrow)"/>
              <rect x="360" y="330" width="290" height="58" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="505" y="354" font-size="13.5" style="fill:var(--ink)">执行相应系统调用子程序</text>
              <text x="505" y="373" font-size="11.5" style="fill:var(--ink-2)">完成内核服务，形成返回结果</text>
              <path d="M735 299 V359 H650" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-sys-arrow)"/>
              <path d="M360 359 H300 V149 H185 V128" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-sys-arrow)"/>
              <text x="312" y="341" font-size="11.5" style="fill:var(--ink-2)">恢复现场并返回用户态</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-6　系统调用的典型执行过程。课件的核心步骤是保护现场、取得功能号、查入口地址表、执行子程序并返回。</p>
          <h3 id="sec-ch7-syscall-h4">系统调用的特点与函数调用辨析</h3>
          <p>课件强调系统调用具有以下特点：</p>
          <ul>
            <li><strong>特殊的过程调用：</strong>由专门的机器指令触发，而不是普通的程序跳转。</li>
            <li><strong>引起处理器状态变化：</strong>系统调用使处理器从用户态进入内核态，服务完成后再返回用户态。</li>
            <li><strong>需要受控的参数和功能号：</strong>内核不能盲目执行用户请求，必须按约定识别服务并检查参数。</li>
            <li><strong>属于程序请求内核服务的关键入口：</strong>普通应用不能绕过保护机制直接执行内核特权操作。</li>
            <li><strong>从课件的教学口径看，系统调用是操作系统提供给编程人员请求内核服务的唯一接口：</strong>这里的“唯一”强调进入内核、请求特权服务的受控通道；程序员日常使用的 API 和库函数通常只是更方便的上层封装。</li>
            <li><strong>系统调用本身属于低级过程：</strong>课件强调可以由汇编语言直接访问；高级语言通常通过运行库或 API 间接使用系统调用，而不是在每段 C 代码中直接编写访管指令。</li>
          </ul>
          <p>课件用 <code>INT / IRET</code> 表示系统调用的进入和返回，用 <code>CALL / RET</code> 表示普通函数调用。它是便于理解的传统机器指令示意；不同处理器架构和操作系统使用的具体指令可能不同，例如现代 x86-64 常见 <code>syscall / sysret</code>，ARM 常见 <code>svc / eret</code>。考试时应先掌握课件给出的对比，再理解指令名称会随平台变化。</p>
          <table class="tbl">
            <thead><tr><th>比较项</th><th>普通函数调用</th><th>系统调用</th></tr></thead>
            <tbody>
              <tr><td>调用目的</td><td>执行程序自身或库中提供的函数功能</td><td>请求操作系统内核提供的服务</td></tr>
              <tr><td>典型指令（课件示意）</td><td><code>CALL / RET</code></td><td><code>INT / IRET</code>（现代平台另有专用指令）</td></tr>
              <tr><td>执行位置</td><td>通常在当前进程的用户态地址空间内执行</td><td>进入内核态，在内核中执行相应服务</td></tr>
              <tr><td>CPU 特权状态</td><td>通常不发生用户态 / 内核态切换</td><td>用户态 → 内核态 → 用户态</td></tr>
              <tr><td>权限检查</td><td>由普通程序执行规则约束</td><td>内核需要检查参数、地址和访问权限</td></tr>
              <tr><td>开销</td><td>通常较小，主要是调用约定和控制转移开销</td><td>通常更大，需要特权级转换、现场保存和内核处理</td></tr>
            </tbody>
          </table>
          <p><strong>特别容易考的辨析：</strong>系统调用会发生<strong>模式切换</strong>，但不一定发生<strong>进程切换</strong>。模式切换是同一个进程的执行从用户态进入内核态再返回；进程切换则是处理机从一个进程转而执行另一个进程，需要切换进程上下文。一次系统调用可能一直由发起调用的进程在内核态中完成。</p>
          <h3 id="sec-ch7-syscall-h5">陷入处理机构与入口地址表</h3>
          <p>课件把控制系统调用服务的机构称为<strong>陷入（TRAP）或异常处理机构</strong>。系统调用指令使处理器转入相应的内核处理入口，内核再根据功能号找到具体服务程序。</p>
          <p><strong>系统调用功能号：</strong>操作系统为每个系统调用分配事先约定的功能号，例如课件举出的 0、1、2、3 等。功能号的作用是告诉内核“这次请求的是哪一种服务”。它不是服务程序在内存中的入口地址。</p>
          <p><strong>入口地址表：</strong>操作系统为实现系统调用功能的子程序组织入口地址表。表中每一项记录相应系统调用处理程序的入口地址。陷入处理程序取得功能号后，以功能号定位表项，再转入对应的系统调用子程序。</p>
          <svg class="fig" viewBox="0 0 900 270" role="img" aria-label="系统调用功能号通过入口地址表映射到具体系统调用子程序">
            <defs>
              <marker id="os7-table-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style="fill:var(--ink-3)"/>
              </marker>
            </defs>
            <g style="font-family:var(--font)" text-anchor="middle">
              <rect x="25" y="76" width="175" height="104" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="112" y="105" font-size="14" font-weight="700" style="fill:var(--ink)">陷入指令</text>
              <text x="112" y="131" font-size="12" style="fill:var(--ink-2)">功能号 = i</text>
              <text x="112" y="151" font-size="12" style="fill:var(--ink-2)">参数 / 参数地址</text>
              <rect x="300" y="32" width="290" height="194" rx="10" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/>
              <text x="445" y="58" font-size="15" font-weight="700" style="fill:var(--ink)">系统调用入口地址表</text>
              <g style="fill:var(--ink-2)" font-size="12.5">
                <text x="365" y="91">功能号 0</text><text x="365" y="124">功能号 1</text><text x="365" y="157" font-weight="700" style="fill:var(--ink)">功能号 i</text><text x="365" y="190">功能号 n</text>
                <text x="520" y="91">入口 A₀</text><text x="520" y="124">入口 A₁</text><text x="520" y="157" font-weight="700" style="fill:var(--ink)">入口 Aᵢ</text><text x="520" y="190">入口 Aₙ</text>
              </g>
              <path d="M200 128 H300 M590 157 H690" fill="none" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#os7-table-arrow)"/>
              <rect x="690" y="76" width="185" height="104" rx="10" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="782" y="105" font-size="14" font-weight="700" style="fill:var(--ink)">系统子程序</text>
              <text x="782" y="132" font-size="12" style="fill:var(--ink-2)">入口地址 Aᵢ</text>
              <text x="782" y="152" font-size="12" style="fill:var(--ink-2)">执行第 i 项服务</text>
              <text x="445" y="250" font-size="12" style="fill:var(--ink-2)">功能号用于选择表项；入口地址用于定位处理程序，两者不能混为一谈。</text>
            </g>
          </svg>
          <p class="fig-cap">图 7-7　系统调用功能号与入口地址表的对应关系。</p>
          <p><strong>处理过程按课件顺序归纳：</strong></p>
          <ol>
            <li>用户程序执行系统调用指令，触发陷入。</li>
            <li>陷入处理机构保护处理机现场。</li>
            <li>从陷入指令或约定位置取得系统调用功能号及参数。</li>
            <li>根据功能号查找入口地址表，确定对应系统调用子程序的入口地址。</li>
            <li>转入相应系统程序执行，完成服务。</li>
            <li>把系统调用返回结果交给用户程序，恢复现场并继续执行。</li>
          </ol>
          <p class="note"><strong>术语补充：</strong>系统调用通常是程序主动执行指令而同步触发的陷入 / 异常入口；外部设备中断则通常由设备事件异步触发。不同教材和处理器架构对 trap、exception 的术语边界略有差异，但本章应抓住：系统调用通过受控的同步入口进入内核，而不是普通函数跳转。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch7-exercise',
      heading: '5. 本章归纳与习题',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch7-exercise-h1">本章重点与易错辨析</h3>
          <p><strong>本章知识主线：</strong></p>
          <ol>
            <li>操作系统接口分为命令接口、图形用户接口和程序接口。</li>
            <li>联机命令接口由键盘终端处理程序和命令解释程序协同完成。</li>
            <li>Shell 把一批命令写入脚本文件，由解释器按顺序自动执行。</li>
            <li>GUI 通过窗口、图标、菜单和输入事件完成人机交互。</li>
            <li>系统调用是程序请求内核服务的受控入口，处理过程包括陷入、保护现场、识别功能号、查入口地址表、执行服务和返回。</li>
          </ol>
          <table class="tbl">
            <thead><tr><th>易混概念</th><th>正确区分</th><th>常见错误</th></tr></thead>
            <tbody>
              <tr><td>命令接口 vs GUI</td><td>都是面向交互用户的接口；前者以命令文本交互，后者以图形对象和事件交互</td><td>把 GUI 当成程序接口，或认为 GUI 不属于联机接口</td></tr>
              <tr><td>联机 vs 脱机</td><td>联机可以交互式提交命令；脱机先提交作业说明，再由批处理系统执行</td><td>把联机 / 脱机当成命令 / GUI 的另一组同义分类</td></tr>
              <tr><td>终端处理程序 vs 命令解释程序</td><td>前者处理字符输入、缓冲、回显和编辑；后者分析命令并调用处理程序</td><td>认为键盘终端处理程序负责理解命令语义</td></tr>
              <tr><td>Shell vs 内核</td><td>Shell 通常是用户态命令解释程序；内核负责进程、内存、文件和设备等核心管理</td><td>把 Shell 直接等同于操作系统内核</td></tr>
              <tr><td>Shell 命令 vs Shell 脚本</td><td>一条命令是单个操作；脚本是按顺序组织的一批命令</td><td>认为脚本必须编译成内核程序才能执行</td></tr>
              <tr><td>API / 库函数 vs 系统调用</td><td>API / 库函数是程序使用的上层接口或封装；系统调用是进入内核请求服务的入口</td><td>认为每调用一次 printf 就一定发生一次系统调用</td></tr>
              <tr><td>功能号 vs 入口地址</td><td>功能号标识请求哪项服务；入口地址定位对应内核处理程序</td><td>把功能号直接当成内存地址</td></tr>
              <tr><td>模式切换 vs 进程切换</td><td>模式切换改变 CPU 特权状态；进程切换改变正在运行的进程及其上下文</td><td>认为每次系统调用都会切换到另一个进程</td></tr>
              <tr><td>系统调用 vs 普通函数调用</td><td>系统调用进入内核态；普通函数调用通常仍在当前用户态执行</td><td>只记住 CALL / INT 指令，却忽略 CPU 状态变化</td></tr>
            </tbody>
          </table>
          <p><strong>系统调用处理过程的背诵顺序：</strong></p>
          <pre class="code"><code>用户程序准备功能号和参数
        ↓
执行访管 / 系统调用指令，陷入内核
        ↓
陷入处理机构保护现场
        ↓
取得功能号和参数，检查合法性
        ↓
查入口地址表，找到对应系统调用子程序
        ↓
执行内核服务，形成返回结果
        ↓
恢复现场，返回用户态
        ↓
用户程序继续执行</code></pre>
          <p><strong>考试答题建议：</strong>若题目问“系统调用的处理过程”，不要只写“用户调用操作系统功能”。应按顺序写出<strong>触发陷入、保护现场、取得功能号、查入口地址表、执行系统程序、返回结果并恢复现场</strong>。若问“系统调用与函数调用的区别”，至少比较调用目的、进入 / 退出方式和 CPU 状态变化，并补充系统调用不等于进程切换。</p>
          <p><strong>教材习题：</strong>按本课程操作系统作业安排，教材 P306：习题 1、16。</p>

          <h3 id="sec-ch7-exercise-h2">课程实际布置作业：P306</h3>
          <p><strong>题号：</strong>1、16。作业布置记录为 2026 年 12 月 4 日。</p>
          <h4>第 1 题：操作系统向用户提供哪些类型的接口？</h4>
          <p><strong>答案：</strong>操作系统接口通常分为<strong>命令接口、图形用户接口（GUI）和程序接口</strong>。</p>
          <table class="tbl"><thead><tr><th>接口类型</th><th>面向对象</th><th>交互方式</th><th>例子</th></tr></thead><tbody>
            <tr><td>命令接口</td><td>普通用户和系统管理员</td><td>输入命令，由命令解释程序分析并执行；可分为联机命令接口和脱机作业控制方式。</td><td>Shell 命令、DOS 命令、批处理作业说明</td></tr>
            <tr><td>图形用户接口</td><td>普通用户</td><td>通过窗口、图标、菜单、按钮和指针设备等图形对象与系统交互。</td><td>桌面环境、文件管理器、设置界面</td></tr>
            <tr><td>程序接口</td><td>应用程序和程序员</td><td>程序通过系统调用请求操作系统提供服务。</td><td>创建进程、读写文件、申请内存、进程通信等系统调用</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>命令接口和 GUI 主要解决“用户怎样向操作系统表达操作意图”；程序接口解决“应用程序怎样请求操作系统服务”。联机/脱机是用户提交命令和作业的交互方式，不是与命令接口、GUI、程序接口并列的第四种接口类型。</p>
          <h4>第 16 题：比较一般过程调用和系统调用</h4>
          <table class="tbl"><thead><tr><th>比较项</th><th>一般过程调用</th><th>系统调用</th></tr></thead><tbody>
            <tr><td>调用目的</td><td>调用程序内部或库中的某个过程，完成普通计算或功能封装。</td><td>请求操作系统内核提供受保护的服务，如文件 I/O、进程控制和内存管理。</td></tr>
            <tr><td>执行位置</td><td>通常在调用者当前的特权级和地址空间内执行。</td><td>通过受控入口进入内核，由内核态代码执行服务。</td></tr>
            <tr><td>控制转移</td><td>通常使用普通 CALL/RET 等调用和返回机制。</td><td>通过系统调用指令、陷入或软中断等机制进入内核，完成后再返回用户态。</td></tr>
            <tr><td>特权级变化</td><td>通常不改变 CPU 特权级。</td><td>通常发生用户态到内核态、再返回用户态的模式切换。</td></tr>
            <tr><td>参数传递</td><td>通常通过寄存器、栈或调用约定传递参数。</td><td>按系统调用 ABI 规定，通过寄存器、栈或内存传递功能号和参数，内核还要检查参数与权限。</td></tr>
            <tr><td>开销</td><td>一般较小，主要是调用/返回和现场处理开销。</td><td>通常较大，涉及陷入处理、权限检查、内核服务和返回等开销。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>一般过程调用是在当前程序执行环境中转到另一个过程；系统调用则是用户程序通过受控入口请求内核服务。系统调用可能发生模式切换，但<strong>模式切换不等于进程切换</strong>：一次系统调用完全可能由原进程进入内核、完成服务后再返回原进程继续执行。</p>
          <p class="callout key"><strong>答题关键词：</strong>调用目的、执行位置、控制转移方式、CPU 特权级、参数传递和执行开销。不要只写“系统调用比函数调用慢”，要说明它为什么需要进入内核。</p>
          `,
        },
      ],
    },
  ],
};

export default ch;
