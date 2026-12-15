/* 操作系统 · 第4章 存储管理 —— 依据 2025 版课件「补充资料/…/课件/2025/第04章 存储管理.pdf」整理
 * （主体与 2014 版「课件/PPT-按章/第4章 存储管理.pdf」一致，逐节核对后仅补入 4.1.0 编译/链接/装入流水线与分段地址变换示例） */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch4',
  no: '第4章',
  title: '存储管理',
  subtitle: '第 4 章 · 存储管理',
  lede: `
  本章从<strong>程序的装入和链接</strong>讲起，沿「连续分配（单一/固定/动态/可重定位分区）→ 基本分页 → 基本分段 → 段页式 →
        虚拟存储器 → 请求分页 → 请求分段」推进。<strong>地址变换机构</strong>（含快表与两级页表）与<strong>页面置换算法</strong>（OPT / FIFO / LRU / Clock）
        是期末计算题与概念题的双料考点。
`,
  toc: [
    { id: 'sec-ch4-load', text: '1. 程序的装入和链接', level: 2 },
    { id: 'sec-ch4-load-h1', text: '程序的装入', level: 3 },
    { id: 'sec-ch4-load-h2', text: '地址重定位（地址映射）', level: 3 },
    { id: 'sec-ch4-load-h3', text: '程序的链接', level: 3 },
    { id: 'sec-ch4-load-h4', text: '装入方式、重定位与链接时机辨析', level: 3 },
    { id: 'sec-ch4-contig', text: '2. 连续分配方式', level: 2 },
    { id: 'sec-ch4-contig-h1', text: '单一连续分配存储管理方案', level: 3 },
    { id: 'sec-ch4-contig-h2', text: '固定分区分配存储管理方案', level: 3 },
    { id: 'sec-ch4-contig-h3', text: '动态分区分配存储管理方案', level: 3 },
    { id: 'sec-ch4-contig-h4', text: '可重定位分区分配存储管理方案', level: 3 },
    { id: 'sec-ch4-contig-h5', text: '内外零头与四种动态分区算法辨析', level: 3 },
    { id: 'sec-ch4-contig-h6', text: '紧凑：把分散空闲区合并', level: 3 },
    { id: 'sec-ch4-contig-h7', text: '分区分配与回收的过程图解', level: 3 },
    { id: 'sec-ch4-paging', text: '3. 基本分页存储管理方式', level: 2 },
    { id: 'sec-ch4-paging-h1', text: '基本设计思想', level: 3 },
    { id: 'sec-ch4-paging-h2', text: '地址重定位', level: 3 },
    { id: 'sec-ch4-paging-h3', text: '两级和多级页表', level: 3 },
    { id: 'sec-ch4-paging-h4', text: 'TLB 与页表访问流程', level: 3 },
    { id: 'sec-ch4-paging-h5', text: 'openEuler 的三级页表与大页', level: 3 },
    { id: 'sec-ch4-segment', text: '4. 基本分段存储管理方式', level: 2 },
    { id: 'sec-ch4-segment-h1', text: '基本设计思想', level: 3 },
    { id: 'sec-ch4-segment-h2', text: '地址重定位', level: 3 },
    { id: 'sec-ch4-segment-h3', text: '信息共享', level: 3 },
    { id: 'sec-ch4-segment-h4', text: '分段地址变换与越界保护', level: 3 },
    { id: 'sec-ch4-segment-h5', text: '逻辑分段与物理内存布局', level: 3 },
    { id: 'sec-ch4-combined', text: '5. 段页式存储管理方式', level: 2 },
    { id: 'sec-ch4-combined-h1', text: '段号、页号、页内偏移的三级转换', level: 3 },
    { id: 'sec-ch4-combined-h2', text: '段页式地址计算示例', level: 3 },
    { id: 'sec-ch4-vm', text: '6. 虚拟存储器的基本概念', level: 2 },
    { id: 'sec-ch4-vm-h1', text: '局部性原理：为什么可以只装入程序的一部分', level: 3 },
    { id: 'sec-ch4-demand', text: '7. 请求分页存储管理方式', level: 2 },
    { id: 'sec-ch4-demand-h1', text: '请求分页中的硬件支持', level: 3 },
    { id: 'sec-ch4-demand-h2', text: '内存分配策略和算法', level: 3 },
    { id: 'sec-ch4-demand-h7', text: '工作集、物理块分配与页面抖动', level: 3 },
    { id: 'sec-ch4-demand-h3', text: '页面策略（何时调入、何处调入）', level: 3 },
    { id: 'sec-ch4-demand-h4', text: '页面置换算法', level: 3 },
    { id: 'sec-ch4-demand-h6', text: 'OPT、FIFO、LRU、Clock 对比', level: 3 },
    { id: 'sec-ch4-demand-h8', text: '页面置换完整计算：课件给出的 20 次访问', level: 3 },
    { id: 'sec-ch4-demand-h5', text: '缺页中断处理流程', level: 3 },
    { id: 'sec-ch4-dsegment', text: '8. 请求分段存储管理方式', level: 2 },
    { id: 'sec-ch4-dsegment-h1', text: '缺段中断与请求调段流程', level: 3 },
    { id: 'sec-ch4-dsegment-h2', text: '共享段表与分段保护', level: 3 },
    { id: 'sec-ch4-dsegment-h3', text: '请求分页与请求分段的对比', level: 3 },
    { id: 'sec-ch4-exercise', text: '9. 本章习题', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch4-load',
      heading: '1. 程序的装入和链接',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>存储体系概述</strong>：寄存器 → Cache → 主存 → 磁盘，构成「价格/速度递减、容量递增」的存储层次。内存是由存储单元（字节或字）组成的一维连续的地址空间，简称内存空间；用来存放当前正在运行程序的代码及数据，是程序中指令本身地址所指的、亦即程序计数器所指的存储器。内存是性能「瓶颈」：关键、紧张。<strong>帕金森定律：内存多大，程序多长</strong>。</p>
          <p><strong>4.1.0 程序的编程、编译、链接和装入</strong>：源程序（<code>A1.C</code>、<code>B1.CPP</code>、<code>M1.ASM</code> 等）经<strong>编译</strong>得到目标模块（<code>.OBJ</code>），再与库（<code>Lx.LIB</code>）一起<strong>链接</strong>成装入模块 <code>A.EXE</code>，最后由<strong>装入</strong>（Load）放进物理内存。链接的三种时机：<strong>静态链接</strong>（编程时链接所有模块）、<strong>装入时动态链接</strong>（装入时链接所有模块）、<strong>运行时动态链接</strong>（运行时根据需要链接模块）。</p>
          <h3 id="sec-ch4-load-h1">程序的装入</h3>
          <ul>
            <li><strong>绝对装入方式</strong>：编程时直接确定内存位置。特点：不灵活，不支持多道程序设计技术；</li>
            <li><strong>可重定位装入方式</strong>：虚拟技术——编程时使用逻辑地址，运行时使用物理地址；装入时进行地址重定位。特点：灵活，支持多道程序设计技术；</li>
            <li><strong>动态运行时装入方式</strong>：编程时使用逻辑地址，运行时使用物理地址；<strong>运行时</strong>进行地址重定位。特点：灵活；支持多道程序设计技术；支持程序「搬家」。</li>
          </ul>
          <h3 id="sec-ch4-load-h2">地址重定位（地址映射）</h3>
          <p><strong>逻辑地址</strong>（相对地址，虚地址）：用户程序经过汇编或编译后形成目标代码，目标代码中所有地址采用相对地址形式——首地址为 0；其余指令中地址以相对于首地址的字节偏移为地址；不能用逻辑地址在内存中读取信息。</p>
          <p><strong>物理地址</strong>（绝对地址，实地址）：内存中存储单元的地址，可直接寻址。</p>
          <p><strong>地址重定位（地址映射）</strong>：为了保证 CPU 执行指令时可正确访问存储单元，需将用户程序中的逻辑地址转换为运行时由机器直接寻址的物理地址，这一过程称为地址映射。</p>
          <ul>
            <li><strong>静态地址重定位</strong>：当用户程序被装入内存时，一次性实现逻辑地址到物理地址的转换，以后不再转换；一般在装入内存时由软件完成。</li>
            <li><strong>动态地址重定位</strong>：在程序运行过程中要访问数据时再进行地址变换（即在逐条指令执行时完成地址映射）。一般为了提高效率，此工作由硬件地址映射机制来完成（硬件支持，软硬件结合完成）；硬件上需要一对寄存器的支持。</li>
          </ul>
          <svg class="fig" viewBox="0 0 640 230" role="img" aria-label="动态地址重定位：重定位寄存器 VR 参与地址变换">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="a5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--hairline)">
                <rect x="60" y="40" width="180" height="130" rx="12"/>
                <rect x="400" y="40" width="180" height="150" rx="12"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="150" y="30">逻辑地址空间</text>
                <text x="490" y="30">物理地址空间</text>
              </g>
              <g style="fill:var(--ink-2)" font-size="12.5">
                <text x="150" y="65">0</text>
                <text x="150" y="90">100</text>
                <text x="150" y="118">200　LOAD A, 200</text>
                <text x="150" y="146">300</text>
                <text x="490" y="65">1000</text>
                <text x="490" y="90">1100</text>
                <text x="490" y="118">1200　LOAD A, 200</text>
                <text x="490" y="146">1300</text>
                <text x="490" y="172" style="fill:var(--deck-accent)" font-weight="700">3456 ← data1</text>
              </g>
              <g style="fill:var(--panel-solid);stroke:var(--deck-accent)" stroke-width="1.8">
                <rect x="255" y="120" width="120" height="34" rx="8"/>
              </g>
              <text x="315" y="142" style="fill:var(--ink)" font-weight="700">VR = 1000</text>
              <text x="315" y="176" style="fill:var(--ink-2)" font-size="12">重定位寄存器</text>
              <g style="stroke:var(--ink-3)" stroke-width="1.5" fill="none">
                <path d="M240,137 L255,137" marker-end="url(#a5)"/>
                <path d="M375,137 L400,120" marker-end="url(#a5)"/>
              </g>
              <text x="320" y="212" style="fill:var(--ink-3)" font-size="12.5">物理地址 = 逻辑地址 + 重定位寄存器值（200 + 1000 = 1200）</text>
            </g>
          </svg>
          <p class="fig-cap">图 4-1　动态地址重定位：逻辑地址 200 加上重定位寄存器（基址）1000 得到物理地址 1200</p>
          <h3 id="sec-ch4-load-h3">程序的链接</h3>
          <ul>
            <li><strong>静态链接</strong>：编程时，链接所有模块；</li>
            <li><strong>装入时动态链接</strong>：装入时，链接所有模块；</li>
            <li><strong>运行时动态链接</strong>：运行时，根据需要链接模块。</li>
          </ul>
<h3 id="sec-ch4-load-h4">装入方式、重定位与链接时机辨析</h3>
<svg class="fig" viewBox="0 0 760 190" role="img" aria-label="源程序经过编译链接和装入进入物理内存的完整流水线">
<defs><marker id="ch4-pipeline-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="12" y="42" width="116" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="70" y="66" font-weight="700">源程序</text><text x="70" y="85" font-size="11">.c / .cpp / .asm</text>
<rect x="166" y="42" width="116" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="224" y="66" font-weight="700">编译 / 汇编</text><text x="224" y="85" font-size="11">生成目标模块</text>
<rect x="320" y="42" width="116" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="378" y="66" font-weight="700">目标模块</text><text x="378" y="85" font-size="11">.OBJ</text>
<rect x="474" y="42" width="116" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="532" y="66" font-weight="700">链接</text><text x="532" y="85" font-size="11">目标模块 + 库</text>
<rect x="628" y="42" width="120" height="62" rx="9" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="688" y="66" font-weight="700">装入模块</text><text x="688" y="85" font-size="11">.EXE / 可执行文件</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#ch4-pipeline-arrow)"><path d="M128 73 H163"/><path d="M282 73 H317"/><path d="M436 73 H471"/><path d="M590 73 H625"/></g>
<path d="M688 104 V137" style="stroke:var(--ink-3);stroke-width:1.5;fill:none" marker-end="url(#ch4-pipeline-arrow)"/>
<rect x="574" y="140" width="228" height="38" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="688" y="164" font-weight="700">装入（Load）→ 物理内存</text>
<text x="378" y="25" font-size="11" style="fill:var(--ink-2)">多个源文件可分别编译为多个目标模块</text>
</g></svg>
<p class="fig-cap">图 4-12　程序从源文件到可执行模块，再由装入程序放入内存</p>
<table class="tbl"><thead><tr><th>装入方式</th><th>地址转换发生时机</th><th>主要特点</th><th>能否在运行中搬家</th></tr></thead><tbody>
<tr><td><strong>绝对装入</strong></td><td>编程 / 编译时就确定绝对地址</td><td>程序必须放在预先指定的位置；实现最简单，但灵活性差，不适合多道程序</td><td>不能直接搬动</td></tr>
<tr><td><strong>可重定位装入</strong></td><td>装入时一次性完成重定位（静态重定位）</td><td>装入时按实际起始位置修改地址；可装入不同位置，支持多道程序</td><td>装入后通常不能直接搬动</td></tr>
<tr><td><strong>动态运行时装入</strong></td><td>每次执行访存指令时动态映射</td><td>由硬件地址映射机制配合重定位寄存器完成</td><td>可以；移动后更新重定位信息即可</td></tr></tbody></table>
<table class="tbl"><thead><tr><th>辨析点</th><th>静态地址重定位</th><th>动态地址重定位</th></tr></thead><tbody>
<tr><td>转换时机</td><td>装入时一次完成</td><td>运行时访问指令 / 数据时完成</td></tr>
<tr><td>转换主体</td><td>通常由装入程序等软件完成</td><td>硬件地址映射机制参与，软硬件配合</td></tr>
<tr><td>地址保存形式</td><td>装入后程序中的地址已被改写为物理地址</td><td>指令仍使用逻辑地址，访问时再转换</td></tr>
<tr><td>程序搬移</td><td>搬移后需重新进行重定位</td><td>可通过更新基址 / 重定位寄存器支持搬移</td></tr></tbody></table>
<p><strong>链接时机也不要与装入时机混淆：</strong>静态链接在生成装入模块前把模块合并；装入时动态链接在装入过程中按需链接；运行时动态链接则把链接推迟到程序运行、真正需要调用某模块时。前者决定模块何时合并，后者决定逻辑地址何时转换，两组概念不是同一条分类轴。</p>
<div class="callout key"><p class="callout-h">最容易混淆的一句话</p><p>「可重定位装入」通常对应<strong>装入时静态重定位</strong>；「动态运行时装入」对应<strong>运行时动态重定位</strong>。不要因为名称里都出现“动态”，就把动态链接和动态地址重定位当成同一件事。</p></div>


          `,
        },
      ],
    },
    {
      id: 'sec-ch4-contig',
      heading: '2. 连续分配方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>连续分配方式</strong>：为程序分配<strong>一段连续</strong>的存储空间；<strong>离散分配方式</strong>：为程序分配若干段连续的存储空间，使程序的不同部分可以放在物理内存的不同位置。分页、分段和段页式均属于离散分配方式。</p>
          <h3 id="sec-ch4-contig-h1">单一连续分配存储管理方案</h3>
          <p><strong>(1) 应用背景</strong>：单用户系统。在一段时间内，只有一个进程在内存。<strong>(2) 基本思想</strong>：内存分为两个区域——一个供操作系统使用，一个供用户使用。三种典型内存布局：OS 在低址端、OS 在高址端、或 OS 在两端之间夹住用户程序区。<strong>(3) 实现</strong>：设置基址寄存器、限界寄存器。<strong>(4) 特点</strong>：简单；适用于单任务 OS。</p>
          <h3 id="sec-ch4-contig-h2">固定分区分配存储管理方案</h3>
          <p><strong>(1) 应用背景</strong>：多道程序设计系统。<strong>(2) 基本思想</strong>：OS 初始化阶段，将用户区划分为若干固定大小的内存区域（分区）；每个分区可放一个程序运行；一个分区内的程序执行结束，可调入另一个程序执行；划分为几个分区，则允许几个程序同时在内存运行；分区大小和位置可不同。作业排队可按多个等待队列（分区大小对应）或单个等待队列组织。</p>
          <p><strong>(3) 实现</strong>：数据结构——分区说明表；算法——分区分配算法、分区回收算法。<strong>(4) 特点</strong>：最早的支持多道程序设计的存储管理方案；简单，现在仍在嵌入式系统中使用；「内零头」严重。</p>
          <div class="callout key">
            <p class="callout-h">内存的零头（碎片）</p>
            <p><strong>内零头</strong>：分配给进程，而进程未用到的内存部分；<strong>外零头</strong>：未分配给进程，但因为太小而无进程能用的内存部分。</p>
          </div>
          <h3 id="sec-ch4-contig-h3">动态分区分配存储管理方案</h3>
          <p><strong>(1) 应用背景</strong>：多道程序设计系统。<strong>(2) 基本思想</strong>：OS 初始化阶段，将用户区划分为一个大的空白分区；每个程序运行时，划分出一个大小合适的分区；程序执行结束，其所在的分区撤消。例：0K–15K 为 OS，用户区 15K–120K 依次装入 A（15K–35K）、B（35K–45K）、C（45K–63K），B 撤消后其分区空闲，再装入 D。</p>
          <p><strong>(3) 实现</strong>——数据结构：(a) <strong>空闲分区表</strong>（始址、长度、标志列，如 15K/23K/未分配、48K/20K/未分配、80K/30K/未分配）；(b) <strong>空闲分区链</strong>：在各空闲分区头部/尾部设置双向链表指针，形成双向链表。</p>
          <p><strong>(a) 分区分配算法</strong>：</p>
          <ol>
            <li><strong>首次适应算法</strong>：按地址递增顺序排列空闲分区链；分配内存时，总是从低地址端开始扫描空闲区；找到的第一个大小合适的分区，就分割分配；否则失败。特点：高址端有大空闲区概率大；低址端迅速被划分，碎片出现速度快。</li>
            <li><strong>循环首次适应算法</strong>：按地址递增顺序排列空闲分区链；设置当前指针；分配内存时，从指针所指位置开始扫描空闲区；找到的第一个大小合适的分区，就分割分配；否则失败。思想类似从上次位置继续进行循环扫描，但它不是页面置换中的 CLOCK 算法。特点：扫描起点不断变化，分配位置较分散；实际效果取决于作业到达与回收序列。</li>
            <li><strong>最佳适应算法</strong>：按大小递增顺序排列空闲分区链；分配内存时，从链首开始扫描空闲区；找到的第一个大小合适的分区，就分割分配；否则失败。特点：碎片迅速出现；「最佳」匹配。</li>
            <li><strong>最坏适应算法</strong>：按大小递减顺序排列空闲分区链；分配内存时，总是分配链首空闲区；否则失败。特点：碎片出现最慢（分割后剩下的分区是最大的）；无大的空闲区保留。</li>
          </ol>
          <p><strong>(b) 分区回收算法</strong>：回收分区与相邻空闲区的关系有四种处理——(a) 和上、下都合并；(b) 与上合并；(c) 与下合并；(d) 自己成为一个新区。</p>
          <p><strong>(4) 特点</strong>——「碎片」问题：经过一段时间的分配回收后，内存中存在很多很小的空闲块。它们每一个都很小，不足以满足分配要求；但其总和满足分配要求。这些空闲块被称为碎片，造成存储资源的浪费。</p>
          <h3 id="sec-ch4-contig-h4">可重定位分区分配存储管理方案</h3>
          <p><strong>(1) 应用背景</strong>：多道程序设计系统。<strong>(2) 基本思想</strong>：采用动态分区分配方式；引入「紧凑」机制，合并小的碎片空闲区；使用动态地址重定位。例：A/B/C/D/E 散布在 15K–200K 之间、碎片零散，经过紧凑后 A/B/C/D/E 依次从 15K 起连续存放，空闲区合并为 182K–220K 一整块。<strong>算法设计问题</strong>：如何紧凑，才能保证算法效率最高？</p>
          <div class="callout warn">
            <p class="callout-h">分区式分配的出路</p>
            <p>分区式分配存在的问题：碎片（内外「零头」）问题难以解决。由此引出离散分配方式——基本分页存储管理方式。</p>
          </div>
          <h3 id="sec-ch4-contig-h5">内外零头与四种动态分区算法辨析</h3>
<svg class="fig" viewBox="0 0 760 270" role="img" aria-label="固定分区的内部碎片与动态分区的外部碎片对比">
<g style="font-family:var(--font);fill:var(--ink)"><text x="185" y="24" text-anchor="middle" font-size="14" font-weight="700">固定分区：内零头</text><text x="575" y="24" text-anchor="middle" font-size="14" font-weight="700">动态分区：外零头</text>
<g text-anchor="middle" font-size="12">
<rect x="35" y="48" width="300" height="52" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><rect x="35" y="48" width="180" height="52" rx="7" style="fill:var(--deck-accent)"/><text x="125" y="78" fill="white" font-weight="700">作业 A 已用</text><text x="275" y="78">内零头</text>
<rect x="35" y="112" width="300" height="52" rx="7" style="fill:var(--panel-2);stroke:var(--line)"/><rect x="35" y="112" width="230" height="52" rx="7" style="fill:var(--deck-accent)"/><text x="150" y="142" fill="white" font-weight="700">作业 B 已用</text><text x="300" y="142">余量</text>
<text x="185" y="193" font-size="11" style="fill:var(--ink-2)">分区已经分给作业，未用部分仍留在该分区内部</text>
<rect x="420" y="48" width="300" height="34" rx="6" style="fill:var(--panel-2);stroke:var(--line)"/><text x="570" y="70">作业 A</text>
<rect x="420" y="88" width="70" height="34" rx="6" style="fill:var(--warn);opacity:.85"/><text x="455" y="110" fill="white">空闲</text>
<rect x="495" y="88" width="145" height="34" rx="6" style="fill:var(--panel-2);stroke:var(--line)"/><text x="567" y="110">作业 B</text>
<rect x="645" y="88" width="75" height="34" rx="6" style="fill:var(--warn);opacity:.85"/><text x="682" y="110" fill="white">空闲</text>
<rect x="420" y="128" width="300" height="34" rx="6" style="fill:var(--panel-2);stroke:var(--line)"/><text x="570" y="150">作业 C</text>
<text x="570" y="193" font-size="11" style="fill:var(--ink-2)">空闲区分散在已分配分区之间，总量够但单块不够大</text></g>
<rect x="35" y="220" width="300" height="30" rx="7" style="fill:var(--panel);stroke:var(--line)"/><text x="185" y="240" text-anchor="middle" font-size="11">主要问题：分区内部浪费</text>
<rect x="420" y="220" width="300" height="30" rx="7" style="fill:var(--panel);stroke:var(--line)"/><text x="570" y="240" text-anchor="middle" font-size="11">主要问题：空闲空间不连续</text></g></svg>
<p class="fig-cap">图 4-4　内零头发生在已分配块内部，外零头表现为空闲空间被切成多个不连续的小块</p>
<table class="tbl"><thead><tr><th>分配方式</th><th>主要碎片</th><th>原因</th><th>能否靠紧凑解决</th></tr></thead><tbody>
<tr><td>固定分区</td><td><strong>内零头</strong></td><td>作业小于分区，分区内部剩余空间无法分给其他作业</td><td>不能；紧凑只能合并外部空闲区</td></tr>
<tr><td>动态分区</td><td><strong>外零头</strong></td><td>分配、回收后形成多个不连续空闲区</td><td>可以通过移动作业进行紧凑，代价是搬移和重定位</td></tr>
<tr><td>基本分页</td><td>可能有内零头</td><td>最后一页通常不能刚好装满</td><td>不需要紧凑；分页从机制上消除了外部碎片</td></tr>
<tr><td>基本分段</td><td>外零头</td><td>段长不固定，连续分配各段会留下空洞</td><td>可紧凑，但需要重定位</td></tr></tbody></table>
<table class="tbl"><thead><tr><th>算法</th><th>扫描策略</th><th>常见效果</th><th>共同局限</th></tr></thead><tbody>
<tr><td><strong>首次适应 FF</strong></td><td>按地址递增，从低地址开始找第一个足够大的空闲区</td><td>实现简单、通常较快；低地址端容易留下许多小空闲区</td><td rowspan="4">四种算法都用于动态分区，均不能从根本上消除外部碎片；它们主要改变空闲区的分布方式。</td></tr>
<tr><td><strong>循环首次适应 NF</strong></td><td>从上次查找结束处继续循环扫描</td><td>分配位置更分散，减少总从低地址开始扫描的偏向</td></tr>
<tr><td><strong>最佳适应 BF</strong></td><td>按空闲区大小递增，选择能满足请求的最小空闲区</td><td>尽量减少单次分配后的剩余量，但容易留下大量极小碎片</td></tr>
<tr><td><strong>最坏适应 WF</strong></td><td>选择当前最大的空闲区</td><td>希望分割后仍留下较大的空闲块，但可能快速消耗大空闲区</td></tr></tbody></table>
<p>因此，题目若问「这四种算法产生内零头还是外零头」，标准辨析是：<strong>它们都是动态分区分配算法，主要面对外零头问题，不是固定分区那种内零头。</strong>算法名称中的「最佳」「最坏」只描述选择空闲区的策略，不代表一定获得全局最优效果。</p>
<h3 id="sec-ch4-contig-h6">紧凑：把分散空闲区合并</h3>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="动态分区紧凑前后将分散空闲区合并成连续大空闲区">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="380" y="22" font-size="14" font-weight="700">紧凑前：空闲区分散</text>
<rect x="28" y="38" width="80" height="44" rx="6" style="fill:var(--panel);stroke:var(--line)"/><text x="68" y="65">OS</text><rect x="108" y="38" width="125" height="44" style="fill:var(--deck-accent)"/><text x="170" y="65" fill="white">A</text><rect x="233" y="38" width="70" height="44" style="fill:var(--warn)"/><text x="268" y="65" fill="white">空</text><rect x="303" y="38" width="120" height="44" style="fill:var(--ok)"/><text x="363" y="65" fill="white">B</text><rect x="423" y="38" width="85" height="44" style="fill:var(--warn)"/><text x="465" y="65" fill="white">空</text><rect x="508" y="38" width="105" height="44" style="fill:var(--deck-accent)"/><text x="560" y="65" fill="white">C</text><rect x="613" y="38" width="119" height="44" style="fill:var(--warn)"/><text x="672" y="65" fill="white">空</text>
<path d="M380 91 V119" style="stroke:var(--ink-3);stroke-width:1.5"/>
<text x="380" y="142" font-size="14" font-weight="700">紧凑后：移动作业，空闲区集中</text>
<rect x="28" y="158" width="80" height="44" rx="6" style="fill:var(--panel);stroke:var(--line)"/><text x="68" y="185">OS</text><rect x="108" y="158" width="125" height="44" style="fill:var(--deck-accent)"/><text x="170" y="185" fill="white">A</text><rect x="233" y="158" width="120" height="44" style="fill:var(--ok)"/><text x="293" y="185" fill="white">B</text><rect x="353" y="158" width="105" height="44" style="fill:var(--deck-accent)"/><text x="405" y="185" fill="white">C</text><rect x="458" y="158" width="274" height="44" style="fill:var(--warn)"/><text x="595" y="185" fill="white">连续大空闲区</text>
</g></svg>
<p class="fig-cap">图 4-5　紧凑通过移动已分配分区合并空闲空间，需要配合动态重定位</p>
<p>紧凑并不是「把空闲区简单相加」：必须搬移进程或分区，并更新重定位信息。它可以缓解外部碎片，但搬移本身消耗时间，也不能解决固定分区内部的浪费。</p>
<h3 id="sec-ch4-contig-h7">分区分配与回收的过程图解</h3>
<svg class="fig" viewBox="0 0 760 220" role="img" aria-label="单一连续分配中操作系统和用户程序在内存中的三种典型布局">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="125" y="20" font-weight="700">OS 位于低地址端</text><text x="380" y="20" font-weight="700">OS 位于高地址端</text><text x="635" y="20" font-weight="700">OS 分置两端</text>
<g style="stroke:var(--hairline);stroke-width:1.2"><rect x="30" y="36" width="190" height="150" rx="8" fill="var(--panel)"/><rect x="285" y="36" width="190" height="150" rx="8" fill="var(--panel)"/><rect x="540" y="36" width="190" height="150" rx="8" fill="var(--panel)"/></g>
<rect x="40" y="46" width="170" height="42" rx="5" style="fill:var(--deck-accent)"/><text x="125" y="72" fill="white" font-weight="700">操作系统</text><rect x="40" y="94" width="170" height="82" rx="5" style="fill:var(--ok)"/><text x="125" y="140" fill="white" font-weight="700">用户程序</text>
<rect x="295" y="46" width="170" height="82" rx="5" style="fill:var(--ok)"/><text x="380" y="92" fill="white" font-weight="700">用户程序</text><rect x="295" y="134" width="170" height="42" rx="5" style="fill:var(--deck-accent)"/><text x="380" y="160" fill="white" font-weight="700">操作系统</text>
<rect x="550" y="46" width="170" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="635" y="65" fill="white" font-weight="700">操作系统</text><rect x="550" y="80" width="170" height="62" rx="5" style="fill:var(--ok)"/><text x="635" y="115" fill="white" font-weight="700">用户程序</text><rect x="550" y="148" width="170" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="635" y="167" fill="white" font-weight="700">操作系统</text>
<g style="fill:var(--ink-2)" font-size="10"><text x="30" y="203">低地址</text><text x="220" y="203">高地址</text><text x="285" y="203">低地址</text><text x="475" y="203">高地址</text><text x="540" y="203">低地址</text><text x="730" y="203">高地址</text></g>
</g></svg>
<p class="fig-cap">图 4-13　单一连续分配的三种典型内存布局；具体布局取决于硬件和操作系统的组织方式</p>
<p>单一连续分配中，基址寄存器给出用户程序可使用区域的起始物理地址，限界寄存器给出允许访问的范围。CPU 发出逻辑地址 <code>d</code> 时，先检查 <code>0 ≤ d &lt; limit</code>，合法后形成 <code>物理地址 = base + d</code>；越界则产生保护异常。这里的限界寄存器既是地址范围检查依据，也是防止用户程序访问 OS 区域的保护手段。</p>
<svg class="fig" viewBox="0 0 760 210" role="img" aria-label="固定分区的多等待队列与单等待队列两种组织方式">
<defs><marker id="ch4-queue-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="190" y="20" font-weight="700">多个等待队列：按分区大小排队</text><text x="570" y="20" font-weight="700">单个等待队列：统一排队再分配</text>
<rect x="20" y="38" width="130" height="42" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="85" y="64">大作业队列</text><rect x="20" y="91" width="130" height="42" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="85" y="117">中作业队列</text><rect x="20" y="144" width="130" height="42" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="85" y="170">小作业队列</text>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none" marker-end="url(#ch4-queue-arrow)"><path d="M150 59 H230"/><path d="M150 112 H230"/><path d="M150 165 H230"/></g>
<rect x="235" y="38" width="120" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="295" y="64">大分区</text><rect x="235" y="91" width="120" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="295" y="117">中分区</text><rect x="235" y="144" width="120" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="295" y="170">小分区</text>
<rect x="420" y="83" width="130" height="55" rx="8" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="485" y="106" font-weight="700">统一作业队列</text><text x="485" y="123" font-size="10">按到达次序等待</text>
<path d="M550 110 H605" style="stroke:var(--ink-3);stroke-width:1.4;fill:none" marker-end="url(#ch4-queue-arrow)"/>
<rect x="610" y="38" width="125" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="672" y="64">大分区</text><rect x="610" y="91" width="125" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="672" y="117">中分区</text><rect x="610" y="144" width="125" height="42" rx="7" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="672" y="170">小分区</text>
<path d="M550 110 L590 59 H607 M590 110 H607 M590 110 L590 165 H607" style="stroke:var(--ink-3);stroke-width:1.2;fill:none" marker-end="url(#ch4-queue-arrow)"/>
</g></svg>
<p class="fig-cap">图 4-14　固定分区可以按分区大小设置多个等待队列，也可以由一个队列统一等待</p>
<table class="tbl"><thead><tr><th>队列组织</th><th>分配方式</th><th>优点</th><th>局限</th></tr></thead><tbody>
<tr><td>多个等待队列</td><td>不同大小的分区分别对应作业队列</td><td>减少大作业长期占据小分区队列的情况</td><td>某个队列可能有作业等待，而其他分区暂时空闲</td></tr>
<tr><td>单个等待队列</td><td>作业统一排队，选择能够容纳它的空闲分区</td><td>分区利用机会更灵活</td><td>队首大作业可能阻塞后面本可装入小分区的作业</td></tr></tbody></table>
<h3>动态分区四种分配算法：同一组数据比较</h3>
<p>假设空闲分区按<strong>地址递增</strong>排列，依次为 H1=400K、H2=250K、H3=600K、H4=300K、H5=500K；本次申请 280K。为演示循环首次适应，假设上一次查找结束位置在 H4，故从 H5 开始扫描。</p>
<table class="tbl"><thead><tr><th>算法</th><th>本次选中的分区</th><th>分配后剩余</th><th>选择依据</th></tr></thead><tbody>
<tr><td>首次适应 FF</td><td>H1（400K）</td><td>120K</td><td>从低地址开始，找到第一个够大的分区</td></tr>
<tr><td>循环首次适应 NF</td><td>H5（500K）</td><td>220K</td><td>从上次查找结束处继续循环，首先遇到 H5</td></tr>
<tr><td>最佳适应 BF</td><td>H4（300K）</td><td>20K</td><td>选择能够满足请求的最小空闲分区</td></tr>
<tr><td>最坏适应 WF</td><td>H3（600K）</td><td>320K</td><td>选择当前最大的空闲分区</td></tr></tbody></table>
<p>这个例子说明：四种算法面对<strong>同一批空闲区</strong>，可能选出完全不同的分区。最佳适应虽然只剩 20K，但这个小空闲块以后可能难以使用；最坏适应留下 320K，单次剩余较大，却消耗了最大的空闲区。算法优劣要结合后续申请序列判断，不能只看本次剩余大小。</p>
<h3>分区回收：相邻空闲区的四种情况</h3>
<svg class="fig" viewBox="0 0 760 260" role="img" aria-label="动态分区回收时与前后相邻空闲区合并的四种情况">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<g transform="translate(12 10)"><text x="175" y="16" font-weight="700">① 前后都空闲：三块合并</text><rect x="10" y="30" width="100" height="42" rx="5" style="fill:var(--warn)"/><rect x="110" y="30" width="100" height="42" rx="5" style="fill:var(--ok)"/><rect x="210" y="30" width="100" height="42" rx="5" style="fill:var(--warn)"/><text x="60" y="56" fill="white">前空闲</text><text x="160" y="56" fill="white">回收块</text><text x="260" y="56" fill="white">后空闲</text><path d="M10 85 H310" style="stroke:var(--ok);stroke-width:3"/><text x="160" y="105">合并为一个大空闲区</text></g>
<g transform="translate(390 10)"><text x="175" y="16" font-weight="700">② 仅前一块空闲：向前合并</text><rect x="10" y="30" width="150" height="42" rx="5" style="fill:var(--warn)"/><rect x="160" y="30" width="150" height="42" rx="5" style="fill:var(--ok)"/><rect x="310" y="30" width="30" height="42" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="85" y="56" fill="white">前空闲</text><text x="235" y="56" fill="white">回收块</text><text x="325" y="56" font-size="10">占用</text><path d="M10 85 H310" style="stroke:var(--ok);stroke-width:3"/><text x="160" y="105">合并前一空闲区</text></g>
<g transform="translate(12 137)"><text x="175" y="16" font-weight="700">③ 仅后一块空闲：向后合并</text><rect x="10" y="30" width="30" height="42" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="40" y="30" width="135" height="42" rx="5" style="fill:var(--ok)"/><rect x="175" y="30" width="135" height="42" rx="5" style="fill:var(--warn)"/><text x="25" y="56" font-size="10">占用</text><text x="107" y="56" fill="white">回收块</text><text x="242" y="56" fill="white">后空闲</text><path d="M40 85 H310" style="stroke:var(--ok);stroke-width:3"/><text x="175" y="105">合并后一空闲区</text></g>
<g transform="translate(390 137)"><text x="175" y="16" font-weight="700">④ 前后都占用：独立成块</text><rect x="10" y="30" width="100" height="42" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="110" y="30" width="100" height="42" rx="5" style="fill:var(--ok)"/><rect x="210" y="30" width="100" height="42" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="60" y="56">占用</text><text x="160" y="56" fill="white">回收块</text><text x="260" y="56">占用</text><path d="M110 85 H210" style="stroke:var(--ok);stroke-width:3"/><text x="160" y="105">新建空闲分区表项 / 链表结点</text></g>
</g></svg>
<p class="fig-cap">图 4-15　动态分区回收时根据前、后相邻分区是否空闲，分别合并或新建空闲块</p>
<p>回收的关键不是简单地把进程占用的空间标记为空闲，而是<strong>检查前驱和后继分区</strong>。如果相邻空闲区不合并，空闲分区表 / 链会保留相邻但分离的结点，造成后续分配时不必要的外部碎片。</p>

                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-paging',
      heading: '3. 基本分页存储管理方式',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch4-paging-h1">基本设计思想</h3>
          <p><strong>(1) 设计思想概述</strong>：把源程序经编译、连接得到的目标程序（逻辑地址空间 0…n）划分成大小相等的<strong>页面</strong>，把内存/主存划分成同样大小的<strong>页框</strong>（页帧），以页为单位离散装入页框。</p>
          <p><strong>要解决的问题</strong>：页面/页框尺寸；逻辑地址结构；记录每个页面储存在哪个页框；程序如何正确运行（地址重定位）？指令跨页时的执行问题。</p>
          <p><strong>(2) 页表</strong>：页表记录页号 → 页框号与存取控制的对应关系。页表存储在内存；页表起始地址保存在 PCB。示例页表：页 0→页框 4（X）、页 1→页框 2（X）、页 2→页框 10（X）、页 3→页框 5（X）、页 4→页框 8（RW）、页 5→页框 9（X）、页 6→页框 3（RW）。</p>
          <p><strong>(3) 页面尺寸</strong>：页面大小通常取 2 的整数次方，课件给出的常见范围为 512B～8KB。页面较小，最后一页的平均内零头通常较少，但页面数和页表项数量会增加；页面较大，页面数和页表规模减少，但最后一页可能浪费更多空间。页面大小是在页表开销、内部碎片和 I/O 效率之间的折中。</p>
          <p><strong>(4) 地址结构</strong>：包括页号和页内地址 2 部分。以 32 位地址、4K 页面为例：0–11 位为页内地址/偏移量 W（相对地址 0～4095），12–31 位为页号 P（编号 0～1048575）。</p>
          <h3 id="sec-ch4-paging-h2">地址重定位</h3>
          <p><strong>(1) 问题</strong>（假设 4K 页面、32 位地址空间）：data1 逻辑地址 0x00005064，页表给出页 5 → 页框 9，则 data1 物理地址为 0x00009064。</p>
          <p><strong>(2) 基本地址变换机构 / 地址映射机制</strong>：逻辑地址拆成页号 p 与页内地址 d；比较 p ≥ L（页表长度寄存器）则地址越界；以页表地址寄存器定位页表，取出页框号 f。若页面大小为 S，则<strong>物理地址 = f × S + d</strong>；若把页框起始物理地址记作 b，则等价写为 <code>b + d</code>。</p>
          <svg class="fig" viewBox="0 0 660 280" role="img" aria-label="基本地址变换机构：页号查页表得页框号，拼接页内地址">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="a6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--hairline)">
                <rect x="30" y="90" width="170" height="60" rx="10"/>
                <rect x="300" y="60" width="120" height="34" rx="8"/>
                <rect x="300" y="104" width="120" height="34" rx="8"/>
              </g>
              <g style="fill:var(--panel-solid);stroke:var(--deck-accent)" stroke-width="1.8">
                <rect x="270" y="170" width="180" height="70" rx="10"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="115" y="112">逻辑地址</text>
                <text x="115" y="134">页号 p=3 ｜ 页内地址 d</text>
                <text x="360" y="82">页表地址寄存器</text>
                <text x="360" y="126">页表长度寄存器</text>
                <text x="360" y="200">页表</text>
              </g>
              <g style="fill:var(--ink-2)" font-size="12">
                <text x="360" y="220">0 → 0</text>
                <text x="360" y="232">1 → 2</text>
                <text x="410" y="220">2 → 10</text>
                <text x="410" y="232" style="fill:var(--deck-accent)" font-weight="700">3 → 5</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.5" fill="none" marker-end="url(#a6)">
                <path d="M200,120 L240,120"/>
                <path d="M285,152 L300,138"/>
                <path d="M330,152 L330,170"/>
                <path d="M450,205 L520,205"/>
              </g>
              <text x="240" y="112" style="fill:var(--ink-3)" font-size="12">比较 p ≥ L ?</text>
              <text x="560" y="200" style="fill:var(--ink)" font-weight="700" text-anchor="start">页框号 b</text>
              <text x="560" y="232" style="fill:var(--ink)" font-weight="700" text-anchor="start">物理地址 = b + d</text>
            </g>
          </svg>
          <p class="fig-cap">图 4-2　基本地址变换机构（页表地址/长度寄存器 + 越界检查 + 页框号拼接）</p>
          <p><strong>地址变换机构计算示例</strong>（假设 32 位地址空间，4K 页面）：data1 逻辑地址 0x00005064 = 页号 5 ｜ 页内地址 0x064；查页表页 5 → 页框 9；物理地址 = 0x9000 + 0x064 = 0x00009064。</p>
          <p><strong>页表的作用</strong>——分页系统的核心数据结构：记录程序各页面所在的页框位置；支持进行地址重定位；实现页面访问控制；存储保护——限制程序在操作系统指定的内存区域内运行。</p>
          <p><strong>性能问题</strong>：访问 1 次内存变量，涉及 2 次地址访问（页表 + 变量）。<strong>解决办法：快表</strong>——设置在 CPU 内部；具有并行查找能力；暂存当前正在使用的页表项；尺寸 16～512，可达到 90% 以上命中率。别名：联想存储器（相联存储器）（associative memory）；Intel 术语：TLB（Translation Lookaside Buffers）。</p>
          <p><strong>(3) 具有快表的地址变换机构</strong>：逻辑地址的页号 p 先与快表中当前暂存的页表项并行比较——命中则直接取得页框号 b（不必访问内存中的页表）；未命中再走基本页表流程，并把该项装入快表。</p>
          <h3 id="sec-ch4-paging-h3">两级和多级页表</h3>
          <p><strong>(1) 页表的存储问题</strong>（假设 4K 页面、4 字节页表项）：32 位地址空间有 2^20 个页面，页表要占 4MB，本身要占用多个页框——页表大了，连页表自己都需要被分页管理。</p>
          <p><strong>(2) 两级页表</strong>：为页表再建立一张外层页表，以记录各二级页表的位置，从而形成两级索引。<strong>两级页表地址结构</strong>（32 位、4KB 页面、4 字节页表项）：0–11 位为页内偏移 W；12–21 位为内层页号 P2（索引二级页表）；22–31 位为外层页号 P1（索引外层页表）。<strong>地址变换</strong>：先按 P1 查外层页表得到二级页表位置，再按 P2 查二级页表得到目标页的页框号，最后拼接 W。</p>
          <p><strong>(3) 多级页表</strong>：把页表的 2 级索引推广到多级索引。</p>
          <h3 id="sec-ch4-paging-h4">TLB 与页表访问流程</h3>
<svg class="fig" viewBox="0 0 760 245" role="img" aria-label="分页地址变换中先查TLB未命中再查页表的过程">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="16" y="82" width="138" height="64" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="85" y="108" font-weight="700">虚拟地址</text><text x="85" y="128" font-size="11">页号 p + 页内偏移 d</text>
<rect x="205" y="82" width="138" height="64" rx="9" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="274" y="108" font-weight="700">TLB 快表</text><text x="274" y="128" font-size="11">查找 p → 页框号</text>
<rect x="405" y="16" width="150" height="56" rx="9" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="480" y="40" font-weight="700">主存页表</text><text x="480" y="58" font-size="11">TLB 未命中时查找</text>
<rect x="405" y="156" width="150" height="56" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="480" y="180" font-weight="700">页框号 f</text><text x="480" y="198" font-size="11">与偏移 d 拼接</text>
<rect x="620" y="82" width="124" height="64" rx="9" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.7"/><text x="682" y="108" font-weight="700">物理地址</text><text x="682" y="128" font-size="11">f + d</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none"><path d="M154 114 H202"/><path d="M343 98 L402 44"/><path d="M480 72 V153"/><path d="M555 184 L617 133"/><path d="M343 130 L402 184"/></g>
<g font-size="11" style="fill:var(--ink-2)"><text x="373" y="57">未命中</text><text x="372" y="173">命中</text><text x="574" y="169">命中/查表结果</text></g>
</g></svg>
<p class="fig-cap">图 4-6　TLB 缓存近期页表项，命中可避免额外访问主存页表</p>
<p>TLB（快表）保存近期使用的「页号 → 页框号」映射。<strong>TLB 命中</strong>时直接取得页框号；<strong>TLB 未命中</strong>时访问主存中的页表，若页表项有效，再把映射装入 TLB。</p>
<h3>页面、页框与页表：把离散映射画出来</h3>
<svg class="fig" viewBox="0 0 760 250" role="img" aria-label="逻辑页面按页表映射到不连续的物理页框">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="155" y="20" font-weight="700">进程 A 的逻辑地址空间</text><text x="595" y="20" font-weight="700">物理内存中的页框</text>
<g style="stroke:var(--hairline);stroke-width:1"><rect x="55" y="34" width="200" height="190" rx="8" fill="var(--panel)"/><rect x="505" y="34" width="200" height="190" rx="8" fill="var(--panel)"/></g>
<g font-size="11"><rect x="75" y="47" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="62" fill="white">页面 0</text><rect x="75" y="75" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="90" fill="white">页面 1</text><rect x="75" y="103" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="118" fill="white">页面 2</text><rect x="75" y="131" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="146" fill="white">页面 3</text><rect x="75" y="159" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="174" fill="white">页面 4</text><rect x="75" y="187" width="160" height="22" rx="4" style="fill:var(--deck-accent)"/><text x="155" y="202" fill="white">页面 5</text></g>
<g font-size="11"><rect x="525" y="47" width="160" height="22" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="605" y="62">页框 10 ← 页面 2</text><rect x="525" y="75" width="160" height="22" rx="4" style="fill:var(--ok)"/><text x="605" y="90" fill="white">页框 2 ← 页面 1</text><rect x="525" y="103" width="160" height="22" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="605" y="118">页框 4 ← 页面 0</text><rect x="525" y="131" width="160" height="22" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="605" y="146">页框 5 ← 页面 3</text><rect x="525" y="159" width="160" height="22" rx="4" style="fill:var(--ok)"/><text x="605" y="174" fill="white">页框 8 ← 页面 4</text><rect x="525" y="187" width="160" height="22" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="605" y="202">页框 9 ← 页面 5</text></g>
<g style="stroke:var(--deck-accent);stroke-width:1.5;fill:none"><path d="M235 58 C340 58 400 114 522 114"/><path d="M235 86 C350 86 410 86 522 86"/><path d="M235 114 C340 114 400 58 522 58"/><path d="M235 142 C360 142 420 142 522 142"/><path d="M235 170 C350 170 410 170 522 170"/><path d="M235 198 C360 198 420 198 522 198"/></g>
<text x="380" y="238" font-size="11" style="fill:var(--ink-2)">页面大小 = 页框大小；页表负责记录逻辑页面落在哪个物理页框</text>
</g></svg>
<p class="fig-cap">图 4-16　分页把逻辑空间切成等大的页面，再将页面映射到任意空闲页框；相邻逻辑页面不必相邻存放</p>
<table class="tbl"><thead><tr><th>逻辑页号</th><th>页表给出的页框号</th><th>含义</th></tr></thead><tbody>
<tr><td>0</td><td>4</td><td>页面 0 存在物理页框 4</td></tr><tr><td>1</td><td>2</td><td>页面 1 存在物理页框 2</td></tr><tr><td>2</td><td>10</td><td>页面 2 存在物理页框 10</td></tr><tr><td>3</td><td>5</td><td>页面 3 存在物理页框 5</td></tr><tr><td>4</td><td>8</td><td>页面 4 存在物理页框 8</td></tr><tr><td>5</td><td>9</td><td>页面 5 存在物理页框 9</td></tr></tbody></table>
<p><strong>地址计算一定要分清“页框号”和“页框起始地址”。</strong>若页框号为 <code>f</code>、页面大小为 <code>S</code>、页内偏移为 <code>d</code>，则 <code>物理地址 = f × S + d</code>；若题目把页框起始地址记作 <code>b</code>，才可写成 <code>物理地址 = b + d</code>。本章 4K 页面示例中，页框号 9 的起始地址为 <code>9 × 0x1000 = 0x9000</code>，所以 <code>0x9000 + 0x064 = 0x9064</code>。</p>
<h3>两级页表的地址拆分与查找顺序</h3>
<svg class="fig" viewBox="0 0 760 185" role="img" aria-label="32位地址在4KB页面下拆分为外层页号、内层页号和页内偏移">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<text x="380" y="18" font-weight="700" font-size="13">32 位逻辑地址（4KB 页面）</text>
<rect x="35" y="35" width="230" height="48" rx="6" style="fill:var(--deck-accent)"/><rect x="265" y="35" width="230" height="48" rx="6" style="fill:var(--ok)"/><rect x="495" y="35" width="230" height="48" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/>
<g fill="white" font-size="13" font-weight="700"><text x="150" y="64">P1：外层页号</text><text x="380" y="64">P2：内层页号</text></g><text x="610" y="64" font-size="13" font-weight="700">W：页内偏移</text>
<g font-size="12" style="fill:var(--ink-2)"><text x="35" y="105">31</text><text x="265" y="105">22</text><text x="495" y="105">12</text><text x="725" y="105">0</text><text x="150" y="128">10 bit</text><text x="380" y="128">10 bit</text><text x="610" y="128">12 bit</text></g>
<text x="380" y="163" font-size="12" style="fill:var(--ink-2)">P1 查外层页表 → 得到二级页表位置；P2 查二级页表 → 得到页框号；W 原样作为偏移</text>
</g></svg>
<p class="fig-cap">图 4-17　32 位虚拟地址、4KB 页面、4 字节页表项时的两级页表地址结构</p>
<p>每张二级页表占一个 4KB 页面，可容纳 <code>4096 ÷ 4 = 1024 = 2¹⁰</code> 个页表项，因此 P2 占 10 位；外层页表同样有 1024 项，P1 也占 10 位；页内偏移占 12 位。地址转换顺序必须是<strong>先 P1、再 P2、最后拼接 W</strong>，不能把 P1、P2 的含义颠倒。</p>
<h3 id="sec-ch4-paging-h5">openEuler 的三级页表与大页</h3>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="openEuler三级页表由PGD PMD和PTE组成">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="18" y="75" width="120" height="62" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="78" y="99" font-weight="700">虚拟地址</text><text x="78" y="118" font-size="10">39 bit</text>
<rect x="185" y="75" width="120" height="62" rx="8" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="245" y="99" font-weight="700">L1：PGD</text><text x="245" y="118" font-size="10">页全局目录</text>
<rect x="360" y="75" width="120" height="62" rx="8" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="420" y="99" font-weight="700">L2：PMD</text><text x="420" y="118" font-size="10">页中间目录</text>
<rect x="535" y="75" width="105" height="62" rx="8" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="587" y="99" font-weight="700">L3：PTE</text><text x="587" y="118" font-size="10">直接页表</text>
<rect x="670" y="75" width="75" height="62" rx="8" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="707" y="99" font-weight="700">页框</text><text x="707" y="118" font-size="10">物理页</text>
<g style="stroke:var(--ink-3);stroke-width:1.5;fill:none"><path d="M138 106 H182 M305 106 H357 M480 106 H532 M640 106 H667"/></g>
<g font-size="11" style="fill:var(--ink-2)"><text x="245" y="48">9 bit 索引</text><text x="420" y="48">9 bit 索引</text><text x="587" y="48">9 bit 索引</text><text x="707" y="48">12 bit 偏移</text><text x="380" y="184">39 位虚拟地址 = 9 + 9 + 9 + 12；每级页表 512 项</text><text x="380" y="205">TTBR0 / TTBR1 选择用户空间或内核空间的页表根</text></g>
</g></svg>
<p class="fig-cap">图 4-18　openEuler 示例：39 位虚拟地址通过 PGD、PMD、PTE 三级索引定位页框</p>
<p>课件中的 openEuler 示例采用 4KB 页面、8B 页表项：每张页表可容纳 <code>4096 ÷ 8 = 512 = 2⁹</code> 项，所以三级索引各占 9 位，页内偏移占 12 位。L1 页全局目录项（PGDE）指向 L2；L2 页中间目录项（PMDE）指向 L3；L3 页表项（PTE）记录页框号。实际系统还可能通过块描述符在中间层直接映射大块物理内存。</p>
<table class="tbl"><thead><tr><th>映射粒度</th><th>在哪一级结束查表</th><th>偏移位数</th><th>适用意义</th></tr></thead><tbody>
<tr><td><strong>1GB 大页</strong></td><td>L1（PGD）块描述符</td><td>30 bit</td><td>大内存映射，减少页表层级和页表项数量</td></tr>
<tr><td><strong>2MB 大页</strong></td><td>L2（PMD）块描述符</td><td>21 bit</td><td>在较大连续区域上减少页表管理开销</td></tr>
<tr><td><strong>4KB 普通页</strong></td><td>L3（PTE）页表项</td><td>12 bit</td><td>细粒度分配，适合普通页面管理</td></tr></tbody></table>
<p>大页并不是把一个 4KB 页“复制很多份”，而是让较高一级页表项直接描述一段连续物理空间。好处是减少页表项、降低地址转换开销；代价是分配粒度更大，可能增加内部碎片，也要求相应的物理地址对齐。</p>
<p><strong>TLB 的有效访问时间：</strong>设 TLB 查找时间为 <code>ε</code>，一次主存访问时间为 <code>m</code>，TLB 命中率为 <code>α</code>，忽略缺页和其他开销，则 <code>EAT = α(ε + m) + (1 − α)(ε + 2m)</code>。命中时先查 TLB 再访问目标单元；未命中时还要访问主存页表，再访问目标单元。若 TLB 查找与访问并行，题目给定的时间模型不同时，应按题目条件重新列式。</p>
<p><strong>TLB 未命中、缺页异常与保护异常的区别：</strong></p>
<table class="tbl"><thead><tr><th>现象</th><th>原因</th><th>处理方式</th></tr></thead><tbody>
<tr><td>TLB 未命中</td><td>快表没有缓存该页的映射</td><td>查主存页表；若页表项有效，补充 TLB 后继续</td></tr>
<tr><td>缺页异常</td><td>访问的合法页面当前不在主存</td><td>操作系统分配页框或置换页面，从外存调入，再重启指令</td></tr>
<tr><td>越界 / 保护异常</td><td>地址不属于进程合法空间，或访问权限不允许</td><td>拒绝本次访问，按异常处理；不能靠调页解决</td></tr></tbody></table>

                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-segment',
      heading: '4. 基本分段存储管理方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>分页系统存在的问题</strong>：信息共享和保护困难；编程不便。</p>
          <h3 id="sec-ch4-segment-h1">基本设计思想</h3>
          <p><strong>(1) 设计思想概述</strong>：把程序的逻辑地址空间按逻辑意义划分成若干<strong>分段</strong>（如 Main、Sub1、Sub2、D），每个分段单独装入内存中合适的位置。</p>
          <p><strong>要解决的问题</strong>：分段划分；逻辑地址结构；记录每个分段储在内存位置；程序如何正确运行（地址重定位）？指令跨分段时的执行问题？</p>
          <p><strong>(2) 分段</strong>：分段是一段有意义的信息集合；分段的划分由程序员完成；分段的长度不定；指令不存在跨分段情况。</p>
          <p><strong>(3) 段表</strong>：段表记录段号 → 段基址、段长与存取控制。段表存储在内存；段表起始地址保存在 PCB。示例段表：段 0（Main）基址 20K 段长 2K（X）；段 1（D）基址 40K 段长 1K（RW）；段 2（Sub1）基址 120K 段长 1.6K（X）；段 3（Sub2）基址 230K 段长 1.8K（X）。</p>
          <p><strong>(4) 地址结构</strong>：包括段号和段内地址 2 部分。以 32 位地址为例：0–15 位为段内地址/偏移量 W，16–31 位为段号 S。</p>
          <h3 id="sec-ch4-segment-h2">地址重定位</h3>
          <p><strong>(1) 问题</strong>（假设 32 位地址，分段最大尺寸 64K）：data2 逻辑地址 0x00030564——高 16 位段号 3、低 16 位偏移 0x00000564；查段表段 3 基址 230K，物理地址 = 230K + 0x00000564。</p>
          <p><strong>(2) 分段地址变换及存储保护机构</strong>：逻辑地址拆成段号 S 与段内地址 d；比较 S ≥ Cl（段表长度寄存器）则地址越界；查段表取段基址 b 与段长 l；比较 d ≥ l 则地址越界；检查访问权限（存取控制）；物理地址 = b + d。配合快表加速。</p>
          <p><strong>地址变换机构计算示例</strong>（假设 32 位地址空间，分段最大 64K）：data1 逻辑地址 0x00030564 = 段号 3 ｜ 段内地址 0x00000564；查段表段 3 → 段基址 230K；物理地址 = 230K + 0x00000564。</p>
          <p><strong>段表的作用</strong>——分段系统的核心数据结构：记录程序各分段所在的内存位置；支持进行地址重定位；实现分段访问控制；存储保护——限制程序在操作系统指定的内存区域内运行。</p>
          <p><strong>(3) 分段和分页区别</strong>：</p>
          <table class="tbl">
            <thead><tr><th>项目</th><th>分段</th><th>分页</th></tr></thead>
            <tbody>
              <tr><td>信息单位</td><td>信息的逻辑单位</td><td>信息的物理单位</td></tr>
              <tr><td>大小</td><td>不定</td><td>固定</td></tr>
              <tr><td>可见性</td><td>程序员确定，可见</td><td>系统确定，程序员不可见</td></tr>
              <tr><td>地址空间</td><td>二维地址空间</td><td>一维线性地址空间</td></tr>
              <tr><td>信息共享保护</td><td>方便</td><td>不方便</td></tr>
            </tbody>
          </table>
          <h3 id="sec-ch4-segment-h3">信息共享</h3>
          <p><strong>(1) 分页信息共享</strong>：多个进程的页表中让若干页号指向同一页框即可共享；但共享页必须对齐到页边界，共享不方便。<strong>(2) 分段信息共享</strong>：不同进程的段表让某段指向同一内存区域（段基址一致），即可按逻辑单位共享整段（如共享 Main 段），共享方便。</p>
          <h3 id="sec-ch4-segment-h4">分段地址变换与越界保护</h3>
<svg class="fig" viewBox="0 0 760 240" role="img" aria-label="分段系统按段号查段表并检查段内偏移和访问权限">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="20" y="86" width="138" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="89" y="111" font-weight="700">逻辑地址</text><text x="89" y="131" font-size="11">段号 s + 偏移 w</text>
<rect x="220" y="86" width="142" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="291" y="111" font-weight="700">段表项</text><text x="291" y="131" font-size="11">基址、段长、权限</text>
<rect x="422" y="20" width="142" height="58" rx="9" style="fill:var(--panel);stroke:var(--warn);stroke-width:1.5"/><text x="493" y="44" font-weight="700">越界检查</text><text x="493" y="63" font-size="11">w 是否小于段长</text>
<rect x="422" y="160" width="142" height="58" rx="9" style="fill:var(--panel);stroke:var(--warn);stroke-width:1.5"/><text x="493" y="184" font-weight="700">权限检查</text><text x="493" y="203" font-size="11">读 / 写 / 执行</text>
<rect x="620" y="86" width="124" height="62" rx="9" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="682" y="111" font-weight="700">物理地址</text><text x="682" y="131" font-size="11">段基址 + w</text>
<g style="stroke:var(--ink-3);stroke-width:1.4;fill:none"><path d="M158 117 H217"/><path d="M362 104 L419 50"/><path d="M362 130 L419 188"/><path d="M564 50 L617 101"/><path d="M564 188 L617 133"/></g>
<text x="380" y="232" font-size="11" style="fill:var(--ink-3)">任一检查失败，触发相应的越界或保护异常，不形成有效物理地址</text>
</g></svg>
<p class="fig-cap">图 4-7　分段地址先查段表，再检查段长和访问权限，最后基址加偏移</p>
<p>分段的逻辑地址是二维的 <code>(段号, 段内偏移)</code>。段表项不仅保存段基址和段长，还可保存存取控制信息。与分页不同，分段保护能够以代码段、数据段、堆栈段等逻辑单位设置访问权限。</p>
<h3 id="sec-ch4-segment-h5">逻辑分段与物理内存布局</h3>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="程序逻辑分段长度不等并映射到物理内存不同位置">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="170" y="20" font-weight="700">逻辑地址空间：按意义划分</text><text x="580" y="20" font-weight="700">物理内存：各段分别连续存放</text>
<rect x="35" y="38" width="270" height="170" rx="8" style="fill:var(--panel);stroke:var(--hairline)"/>
<rect x="55" y="52" width="230" height="44" rx="5" style="fill:var(--deck-accent)"/><text x="170" y="79" fill="white" font-weight="700">段 0：Main（代码）</text>
<rect x="55" y="102" width="115" height="28" rx="5" style="fill:var(--ok)"/><text x="112" y="121" fill="white" font-size="11">段 1：D</text>
<rect x="55" y="136" width="165" height="28" rx="5" style="fill:var(--deck-accent)"/><text x="137" y="155" fill="white" font-size="11">段 2：Sub1</text>
<rect x="55" y="170" width="200" height="28" rx="5" style="fill:var(--ok)"/><text x="155" y="189" fill="white" font-size="11">段 3：Sub2</text>
<rect x="445" y="38" width="280" height="170" rx="8" style="fill:var(--panel);stroke:var(--hairline)"/>
<rect x="465" y="52" width="240" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="585" y="72">其他进程 / 空闲区</text>
<rect x="465" y="90" width="170" height="35" rx="5" style="fill:var(--deck-accent)"/><text x="550" y="112" fill="white">Main</text>
<rect x="465" y="131" width="95" height="25" rx="5" style="fill:var(--ok)"/><text x="512" y="148" fill="white" font-size="11">D</text>
<rect x="465" y="162" width="205" height="20" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="567" y="176" font-size="10">空闲区</text>
<rect x="575" y="185" width="130" height="16" rx="4" style="fill:var(--deck-accent)"/><text x="640" y="197" fill="white" font-size="9">Sub1 / Sub2</text>
<path d="M305 73 C365 73 390 106 462 106 M170 116 C310 116 360 143 462 143 M220 150 C330 150 380 193 572 193" style="stroke:var(--ink-3);stroke-width:1.3;fill:none;stroke-dasharray:4 3"/>
<text x="380" y="222" font-size="10" style="fill:var(--ink-2)">每个段内部连续，但不同段可以分散在物理内存不同位置</text>
</g></svg>
<p class="fig-cap">图 4-19　分段按程序逻辑意义组织，段长可不同；每一段在物理内存中仍需占据一段连续空间</p>
<table class="tbl"><thead><tr><th>辨析维度</th><th>分页</th><th>分段</th></tr></thead><tbody>
<tr><td>划分依据</td><td>系统按固定大小划分，属于物理管理粒度</td><td>按代码、数据、堆栈等逻辑意义划分</td></tr>
<tr><td>大小</td><td>固定，页面与页框等大</td><td>不固定，由段的逻辑内容决定</td></tr>
<tr><td>划分主体</td><td>操作系统 / 硬件管理，程序员通常不可见</td><td>程序员或编译系统按逻辑结构组织</td></tr>
<tr><td>逻辑地址</td><td>页号 + 页内偏移；逻辑空间是一维线性空间</td><td>段号 + 段内偏移；体现二维逻辑结构</td></tr>
<tr><td>物理分配</td><td>页面可装入任意空闲页框，不要求相邻</td><td>每个段必须在内存中连续，但不同段可分散</td></tr>
<tr><td>主要碎片</td><td>最后一页可能有内零头；基本分页消除了外零头</td><td>动态分配段时容易产生外零头</td></tr>
<tr><td>共享与保护</td><td>按页共享，必须处理页边界与页内权限</td><td>可按代码段 / 数据段等逻辑单位共享和保护，更自然</td></tr>
<tr><td>地址变换</td><td>页号查页表得页框号，再加页内偏移</td><td>段号查段表得基址和段长，先检查偏移与权限再相加</td></tr></tbody></table>
<p>记忆方法：<strong>分页是“把内存切成同样大小的格子”</strong>，重点解决物理内存如何离散分配；<strong>分段是“把程序按意义分成不同部分”</strong>，重点解决逻辑组织、共享与保护。二者都可以离散地放置在物理内存中，但分页的每个页框大小固定，分段的每个段大小可变。</p>

                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-combined',
      heading: '5. 段页式存储管理方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>分段系统存在的问题</strong>：碎片（内外「零头」）问题难以解决。<strong>解决方案（分段 + 分页）</strong>：</p>
          <ul>
            <li><strong>分页系统</strong>：负责解决主存分配问题——内存按页分配；</li>
            <li><strong>分段系统</strong>：负责解决逻辑地址空间管理问题——按段为应用程序分配逻辑地址空间。</li>
          </ul>
          <p><strong>基本设计思想</strong>：程序的逻辑地址空间先分段，段内再分页；内存按页框离散装入。<strong>(2) 段表和页表</strong>：每张段表项指向该段的页表（页表始址与页表长度），页表再记录页 → 页框。<strong>(3) 地址结构</strong>（32 位）：段号 S ｜ 页号 P ｜ 页内地址/偏移量 W。<strong>地址变换</strong>：先查段表得该段页表始址，再查页表得页框号，最后拼接页内偏移——三次访存（可配快表）。</p>
          <h3 id="sec-ch4-combined-h1">段号、页号、页内偏移的三级转换</h3>
<svg class="fig" viewBox="0 0 760 230" role="img" aria-label="段页式管理先查段表定位页表再查页表得到页框号">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="16" y="82" width="130" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="81" y="107" font-weight="700">逻辑地址</text><text x="81" y="128" font-size="11">段 s / 页 p / 偏移 w</text>
<rect x="205" y="82" width="130" height="62" rx="9" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="270" y="107" font-weight="700">段表</text><text x="270" y="128" font-size="11">段 s → 页表基址</text>
<rect x="395" y="82" width="130" height="62" rx="9" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="460" y="107" font-weight="700">页表</text><text x="460" y="128" font-size="11">页 p → 页框 f</text>
<rect x="605" y="82" width="138" height="62" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="674" y="107" font-weight="700">物理地址</text><text x="674" y="128" font-size="11">页框 f / 偏移 w</text>
<path d="M146 113 H202 M335 113 H392 M525 113 H602" style="stroke:var(--ink-3);stroke-width:1.6;fill:none"/>
<text x="380" y="42" font-size="13" font-weight="700">先分段，再在段内分页</text>
<text x="380" y="188" font-size="12" style="fill:var(--ink-2)">段表项记录页表位置；页表项记录页框位置；页内偏移保持不变</text>
<text x="380" y="212" font-size="11" style="fill:var(--ink-3)">若无快表，地址变换通常需要依次访问段表、页表，再访问目标单元</text>
</g></svg>
<p class="fig-cap">图 4-8　段页式先用段号定位该段的页表，再用页号定位页框</p>
<div class="callout key"><p class="callout-h">与纯分页、纯分段的区别</p><p>段页式并不是「把段表和页表随便叠加」：<strong>段</strong>保留程序的逻辑组织，<strong>页</strong>负责物理内存的离散分配。逻辑地址因此包含段号、段内页号和页内偏移三个部分。</p></div>
<h3 id="sec-ch4-combined-h2">段页式地址计算示例</h3>
<p>假设某段页式系统中，逻辑地址已经拆分为 <code>(段号 S=2，段内页号 P=3，页内偏移 W=0x064)</code>。段表第 2 项给出该段页表的起始位置；进入该页表后，第 3 项给出页框号 9；页面大小为 4KB。</p>
<ol>
<li>用段号 <code>S=2</code> 查段表，得到段 2 的页表基址；同时检查段号是否越界、该段是否存在。</li>
<li>用段内页号 <code>P=3</code> 查段 2 的页表，得到物理页框号 <code>f=9</code>。</li>
<li>页内偏移 <code>W=0x064</code> 不变，物理地址为 <code>9 × 0x1000 + 0x064 = 0x9064</code>。</li>
</ol>
<svg class="fig" viewBox="0 0 760 160" role="img" aria-label="段页式地址计算从段号2查页表再由页号3得到页框9">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="12" y="40" width="170" height="76" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="97" y="65" font-weight="700">逻辑地址</text><text x="97" y="87">S=2，P=3，W=0x064</text>
<rect x="218" y="40" width="150" height="76" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="293" y="65" font-weight="700">段表</text><text x="293" y="87">S=2 → 页表基址</text>
<rect x="405" y="40" width="150" height="76" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="480" y="65" font-weight="700">该段的页表</text><text x="480" y="87">P=3 → f=9</text>
<rect x="592" y="40" width="155" height="76" rx="8" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="669" y="65" font-weight="700">物理地址</text><text x="669" y="87">0x9000 + 0x064</text>
<path d="M182 78 H215 M368 78 H402 M555 78 H589" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
<text x="380" y="142" font-size="11" style="fill:var(--ink-2)">段表负责“找到这段的页表”；页表负责“找到页面所在的页框”</text>
</g></svg>
<p class="fig-cap">图 4-20　段页式地址变换的三步查找与物理地址形成</p>
<table class="tbl"><thead><tr><th>方式</th><th>逻辑地址结构</th><th>解决的主要问题</th><th>主要代价 / 局限</th></tr></thead><tbody>
<tr><td>分页</td><td>页号 + 页内偏移</td><td>物理内存离散分配，避免外部碎片</td><td>逻辑共享和保护不如分段直观；页表占用空间</td></tr>
<tr><td>分段</td><td>段号 + 段内偏移</td><td>按逻辑意义组织程序，方便共享与保护</td><td>段长可变，连续分配容易产生外部碎片</td></tr>
<tr><td>段页式</td><td>段号 + 段内页号 + 页内偏移</td><td>段负责逻辑组织，页负责物理分配</td><td>地址转换要先查段表再查页表，结构更复杂</td></tr></tbody></table>

                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-vm',
      heading: '6. 虚拟存储器的基本概念',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>存储管理的两个基本问题</strong>：大作业如何在小主存上运行；如何在给定大小主存上运行更多程序。</p>
          <p><strong>4.6.1 虚拟存储器的理论基础</strong>——<strong>(1) 程序运行的基本特征：局部性原理</strong>。在一段时间内一个程序的执行往往呈现出高度的局部性，表现在时间与空间两方面 [Denning P. 1968]：</p>
          <ul>
            <li><strong>时间局部性</strong>：一条指令被执行了，则在不久的将来它可能再被执行；在一段时间内，访问的代码范围是有限的；</li>
            <li><strong>空间局部性</strong>：若某一存储单元被使用，在一定时间内，与该存储单元相邻的单元可能被使用。</li>
          </ul>
          <p><strong>启示</strong>：是否可不将程序所有代码同时装入主存？</p>
          <p><strong>4.6.2 虚拟存储器概念</strong>——<strong>(1) 基本原理图</strong>：程序的一部分在内存、一部分在外存；访问的页面不在内存时<strong>请求调入</strong>，内存不足时<strong>自动置换</strong>。</p>
          <svg class="fig" viewBox="0 0 640 220" role="img" aria-label="虚拟存储器基本原理：内存与外存之间的请求调入与自动置换">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <defs>
                <marker id="a7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/>
                </marker>
              </defs>
              <g style="fill:var(--panel-2);stroke:var(--hairline)">
                <rect x="60" y="50" width="200" height="120" rx="12"/>
                <rect x="380" y="50" width="200" height="120" rx="12"/>
              </g>
              <g style="fill:var(--ink)" font-weight="700">
                <text x="160" y="40">内存</text>
                <text x="480" y="40">外存</text>
              </g>
              <g style="fill:var(--panel-solid);stroke:var(--deck-accent)" stroke-width="1.5">
                <rect x="80" y="66" width="60" height="34" rx="6"/>
                <rect x="150" y="66" width="60" height="34" rx="6"/>
                <rect x="80" y="110" width="60" height="34" rx="6"/>
                <rect x="150" y="110" width="60" height="34" rx="6"/>
                <rect x="400" y="66" width="60" height="34" rx="6"/>
                <rect x="470" y="66" width="60" height="34" rx="6"/>
                <rect x="400" y="110" width="60" height="34" rx="6"/>
                <rect x="470" y="110" width="60" height="34" rx="6"/>
              </g>
              <g style="fill:var(--ink-2)" font-size="12">
                <text x="110" y="88">A</text><text x="180" y="88">A</text>
                <text x="110" y="132">A</text><text x="180" y="132">A</text>
                <text x="430" y="88">A</text><text x="500" y="88">A</text>
                <text x="430" y="132">A</text><text x="500" y="132">A</text>
              </g>
              <g style="stroke:var(--deck-accent)" stroke-width="1.8" fill="none" marker-end="url(#a7)">
                <path d="M400,80 L262,80"/>
                <path d="M262,140 L400,140"/>
              </g>
              <g style="fill:var(--deck-accent)" font-size="12.5" font-weight="700">
                <text x="330" y="72">请求调入</text>
                <text x="330" y="158">自动置换</text>
              </g>
              <text x="320" y="202" style="fill:var(--ink-3)" font-size="12.5">程序 A 的部分页面在内存，其余在外存；缺页时调入，内存满时换出</text>
            </g>
          </svg>
          <p class="fig-cap">图 4-3　虚拟存储器基本原理：请求调入 + 自动置换</p>
          <p><strong>(2) 虚拟存储器的定义</strong>：所谓虚拟存储器，是指<strong>具有请求调入功能和置换功能，能从逻辑上对内存容量加以扩充</strong>的一种存储器系统。其逻辑容量受到主存与外存后备空间的共同约束，运行时的访问速度在命中主存时接近内存，但发生缺页时需要额外 I/O，延迟会显著增加。虚拟存储技术是一种性能非常优越的存储器管理技术，故被广泛地应用于大、中、小型机器和微型机中。</p>
          <p><strong>(3) 虚拟存储器的特征</strong>：多次性；对换性；虚拟性。</p>
          <p><strong>(4) 虚拟存储器的实现</strong>：</p>
          <ul>
            <li><strong>分页请求系统</strong>（页式虚拟存储器，请求分页系统）：在基本分页系统基础上，增加以页面为单位的请求调入和自动置换功能；</li>
            <li><strong>请求分段系统</strong>（段式虚拟存储器，分段请求系统）：在基本分段系统基础上，增加以分段为单位的请求调入和自动置换功能；</li>
            <li><strong>段页式虚拟存储器</strong>：在段页式系统基础上，增加以分页为单位的请求调入和自动置换功能。</li>
          </ul>
<h3 id="sec-ch4-vm-h1">局部性原理：为什么可以只装入程序的一部分</h3>
<svg class="fig" viewBox="0 0 760 220" role="img" aria-label="时间局部性和空间局部性的两个示意">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<text x="190" y="20" font-weight="700">时间局部性：刚访问过的内容很快可能再访问</text>
<g style="stroke:var(--hairline);stroke-width:1"><path d="M35 52 H345 M35 92 H345 M35 132 H345"/></g>
<g fill="var(--deck-accent)"><rect x="70" y="42" width="34" height="20" rx="4"/><rect x="70" y="82" width="34" height="20" rx="4"/><rect x="70" y="122" width="34" height="20" rx="4"/></g>
<g fill="var(--ok)"><rect x="245" y="42" width="34" height="20" rx="4"/><rect x="245" y="82" width="34" height="20" rx="4"/><rect x="245" y="122" width="34" height="20" rx="4"/></g>
<g font-size="11"><text x="87" y="170">t1：访问变量 X</text><text x="262" y="170">t2：再次访问 X</text><text x="190" y="193" style="fill:var(--ink-2)">循环中的指令、反复使用的变量</text></g>
<text x="570" y="20" font-weight="700">空间局部性：相邻地址很可能连续被访问</text>
<g><rect x="420" y="52" width="300" height="48" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="420" y="52" width="50" height="48" rx="5" style="fill:var(--deck-accent)"/><rect x="470" y="52" width="50" height="48" style="fill:var(--ok)"/><rect x="520" y="52" width="50" height="48" style="fill:var(--ok)"/><rect x="570" y="52" width="50" height="48" style="fill:var(--ok)"/><rect x="620" y="52" width="50" height="48" style="fill:var(--ok)"/></g>
<g font-size="10"><text x="445" y="80" fill="white">X</text><text x="495" y="80" fill="white">X+1</text><text x="545" y="80" fill="white">X+2</text><text x="595" y="80" fill="white">X+3</text><text x="645" y="80" fill="white">X+4</text></g>
<text x="570" y="135">顺序读取数组、连续执行代码</text><text x="570" y="160" style="fill:var(--ink-2)">访问 X 后，附近地址也更可能被访问</text>
</g></svg>
<p class="fig-cap">图 4-21　时间局部性关注“同一内容再次访问”，空间局部性关注“附近地址随后被访问”</p>
<table class="tbl"><thead><tr><th>局部性</th><th>含义</th><th>典型例子</th><th>对存储管理的启示</th></tr></thead><tbody>
<tr><td><strong>时间局部性</strong></td><td>最近访问过的指令 / 数据，近期可能再次访问</td><td>循环体、反复使用的计数器、函数调用中的热点代码</td><td>近期使用的页面值得留在内存，支持 LRU 等策略</td></tr>
<tr><td><strong>空间局部性</strong></td><td>某地址被访问后，其附近地址近期可能被访问</td><td>顺序执行指令、遍历数组、连续读取结构体字段</td><td>可以一次调入相邻页面，预先调页可能有效</td></tr></tbody></table>
<h3>虚拟存储器的三个特征</h3>
<ul>
<li><strong>多次性</strong>：一个作业不必一次性全部装入主存，可以分多次调入运行所需部分。</li>
<li><strong>对换性</strong>：作业运行时不必始终把全部内容留在主存；暂时不用的部分可换出，需要时再换入。</li>
<li><strong>虚拟性</strong>：从用户角度看，获得了一个比实际物理内存更大的逻辑地址空间。</li>
</ul>
<div class="callout warn"><p class="callout-h">对“虚拟容量”的严谨理解</p><p>课件用“主存容量与外存容量之和”描述虚拟存储器的逻辑容量上限，这是传统教材中的直观表述。实际可用虚拟地址空间还受到 CPU 地址位宽、操作系统实现、进程地址空间布局和后备存储资源等因素限制；虚拟存储器也不是简单把 RAM 和磁盘拼成一块同速的大内存。</p></div>

          `,
        },
      ],
    },
    {
      id: 'sec-ch4-demand',
      heading: '7. 请求分页存储管理方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p>请求分页在基本分页基础上增加<strong>以页面为单位</strong>的请求调入与自动置换。<strong>要解决的问题</strong>：页面现在可能不在主存了，那么如何修改页表；何时启动页面调入；地址变换；初始页面数量如何确定；如何置换页面？何时调入页面；何处调入页面。</p>
          <h3 id="sec-ch4-demand-h1">请求分页中的硬件支持</h3>
          <p><strong>(1) 页表机制：</strong>请求页表项除页号、页框号外，还需要记录访问权限、页面驻留状态、访问历史、修改状态和外存位置。各字段作用如下。</p>
<table class="tbl"><thead><tr><th>字段</th><th>作用</th><th>访问时如何使用</th></tr></thead><tbody>
<tr><td><strong>页号</strong></td><td>标识逻辑页面</td><td>作为页表索引</td></tr>
<tr><td><strong>页框号</strong></td><td>页面在主存时记录其物理页框</td><td>与页内偏移组合形成物理地址</td></tr>
<tr><td><strong>存取控制</strong></td><td>读、写、执行等权限</td><td>检查访问类型是否被允许</td></tr>
<tr><td><strong>状态位 P</strong></td><td>表示页面当前是否驻留主存</td><td>P=1 可继续地址变换；P=0 对合法但未驻留页面触发缺页处理</td></tr>
<tr><td><strong>访问字段 A</strong></td><td>记录页面近期是否被访问</td><td>辅助 Clock、近似 LRU 等置换策略</td></tr>
<tr><td><strong>修改位 M</strong></td><td>表示页面调入后是否被写过</td><td>淘汰时 M=1 通常要先写回外存，M=0 可直接丢弃 / 重新从文件读取</td></tr>
<tr><td><strong>外存地址</strong></td><td>记录页面在后备存储中的位置</td><td>缺页时据此找到页面内容并调入</td></tr></tbody></table>
<p>注意：页表项里的状态位 P、访问位 A、修改位 M 与访问权限是不同字段。P 关注“在不在内存”，A 关注“最近访问过没有”，M 关注“内容是否被改写”；不能把 A=1 理解成页面已经在内存，也不能把 M=1 理解成页面一定最近被访问。</p>

          <p>实例：Intel x86 CPU 页表项——0–11 位保留外为页框号（31–12），标志位包括有效 V、写 W、所有者 O、通写 Wt、禁用高速缓存 Cd、访问 A、修改 D、GI、L、P 等保护控制位。</p>
          <p><strong>(2) 缺页中断机制</strong>：何时发出缺页中断——执行 <code>MOV AX, [1000]</code>、<code>CALL CS:[100]</code>、<code>JNZ CS:[2000]</code> 等涉及访存的指令时（经 CS:IP 取指/取数）。缺页中断的特点：在指令执行期间发出中断并响应和处理中断，返回后继续执行该指令；<strong>一条指令可能发出多次缺页中断</strong>。课件问题：Intel x86 CPU，为何没有 <code>MOV DS:[2000], CS:[1000]</code> 这条指令？（源与目的同时访存，一条指令可能产生多次缺页且中断返回后难以恢复指令现场。）</p>
          <p><strong>(3) 地址重定位</strong>：在基本地址变换机构上增加状态位检查——页不在内存（P=0）时触发缺页中断，调入并更新页表后重试。</p>
          <h3 id="sec-ch4-demand-h2">内存分配策略和算法</h3>
          <h4>最小物理块个数：为什么与指令结构有关</h4>
<p>执行一条指令时，CPU 不只要<strong>取出指令</strong>，还可能要访问<strong>间接地址</strong>和<strong>最终操作数</strong>。如果这些内容恰好落在不同虚拟页面中，它们就必须同时驻留在物理内存，指令才能顺利完成。因此，所需物理块数取决于指令长度和寻址方式。</p>
<ul>
<li><strong>指令页：</strong>单字节指令只需从一个页面取指；多字节指令可能恰好跨越页面边界，最坏需要同时保留两个指令页面。</li>
<li><strong>直接寻址：</strong>指令中直接给出操作数地址，不需要额外读取指针，但仍要访问存放操作数的数据页面。</li>
<li><strong>间接寻址：</strong>指令给出的是指针所在地址，CPU 需要先读取间接地址页面，取得有效地址后，再访问真正的操作数页面，因此比直接寻址多涉及一个页面。</li>
</ul>
<table class="tbl"><thead><tr><th>指令长度</th><th>寻址方式</th><th>课件给出的最小物理块数</th><th>理解</th></tr></thead><tbody>
<tr><td>单字节指令</td><td>直接寻址</td><td><strong>2 块</strong></td><td>指令取指和直接访问的数据可能分别涉及页面</td></tr>
<tr><td>单字节指令</td><td>间接寻址</td><td><strong>3 块</strong></td><td>还可能需要访问指针 / 间接地址所在页面</td></tr>
<tr><td>多字节指令</td><td>直接寻址</td><td><strong>3 块</strong></td><td>指令本身可能跨页，另有数据访问</td></tr>
<tr><td>多字节指令</td><td>间接寻址</td><td><strong>4 块</strong></td><td>指令跨页、间接地址和最终数据访问可能涉及不同页面</td></tr></tbody></table>
<p><strong>按最坏情况相加：</strong>单字节直接寻址为 <code>1 + 1 = 2</code> 块；单字节间接寻址为 <code>1 + 1 + 1 = 3</code> 块；多字节直接寻址为 <code>2 + 1 = 3</code> 块；多字节间接寻址为 <code>2 + 1 + 1 = 4</code> 块。</p>
<div class="callout note"><p class="callout-h">理解边界</p><p>这是课程采用的指令与访存模型下的最坏情况计数，假设指令、间接地址和最终操作数可能分布在不同页面。若它们恰好位于同一页面，实际同时需要的物理块可能更少；不能把 2、3、3、4 当成所有处理器和所有指令的固定常数。</p></div>

<h3 id="sec-ch4-demand-h7">工作集、物理块分配与页面抖动</h3>
<p><strong>工作集（Working Set）</strong>更准确地说，是进程在最近一个时间窗口内实际访问过的页面集合。若窗口长度为 <code>Δ</code>，则可写作 <code>W(t, Δ) = 最近 Δ 时间内被访问过的页面集合</code>。工作集大小随程序阶段变化：进入新循环或新函数时可能扩大，离开该阶段后又可能缩小。它不是“所有已经分配的页框”，也不等于进程整个虚拟地址空间。</p>
<svg class="fig" viewBox="0 0 760 180" role="img" aria-label="工作集随程序执行阶段变化的示意图">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<path d="M55 135 H720 M55 135 V28" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/>
<path d="M65 122 L150 105 L235 85 L320 83 L405 80 L490 43 L575 51 L660 93 L710 108" style="stroke:var(--deck-accent);stroke-width:2.5;fill:none"/>
<path d="M65 122 L150 105 L235 85 L320 83 L405 80 L490 43 L575 51 L660 93 L710 108 L710 135 L65 135 Z" style="fill:var(--deck-accent);opacity:.12"/>
<g font-size="11" style="fill:var(--ink-2)"><text x="380" y="165">程序执行时间 →</text><text x="22" y="28">工作集</text><text x="145" y="93">阶段 1</text><text x="340" y="66">阶段 2：局部性稳定</text><text x="550" y="30">切换到新阶段</text><text x="680" y="85">稳定</text></g>
</g></svg>
<p class="fig-cap">图 4-22　工作集大小会随着程序的局部性阶段变化而扩大或收缩</p>
<table class="tbl"><thead><tr><th>分配 / 置换策略</th><th>物理块数量</th><th>发生缺页时可从哪里选牺牲页</th><th>特点</th></tr></thead><tbody>
<tr><td><strong>固定分配、局部置换</strong></td><td>进程运行期间固定</td><td>仅从本进程已分配的页框中选择</td><td>进程之间相互影响较小，但初始页框数难以一次设准</td></tr>
<tr><td><strong>可变分配、全局置换</strong></td><td>随运行情况变化</td><td>可从全系统其他进程的页框中选择</td><td>调整灵活，但一个进程可能夺走其他进程的页框，进程之间相互影响</td></tr>
<tr><td><strong>可变分配、局部置换</strong></td><td>可动态增减</td><td>只在本进程拥有的页框中置换</td><td>依据缺页率调整分配数量，兼顾进程隔离与动态适应</td></tr></tbody></table>
<p><strong>缺页率控制：</strong>若缺页率高于上限，说明当前页框可能不足，可增加该进程的物理块；若低于下限，说明可能分配过多，可适当收回。可变分配、局部置换把“分配多少页框”与“在谁的页框里置换”分开考虑。</p>
<p><strong>物理块分配算法：</strong>设系统可供进程分配的物理块总数为 <code>m</code>，进程数为 <code>n</code>，第 <code>i</code> 个进程的大小为 <code>sᵢ</code>，则：</p>
<ul>
<li><strong>平均分配：</strong>每个进程平均分配约 <code>m / n</code> 个物理块，简单但不考虑进程大小。</li>
<li><strong>按比例分配：</strong><code>aᵢ = (sᵢ / Σsⱼ) × m</code>，进程越大，分到的页框通常越多。</li>
<li><strong>加权分配：</strong>给每个进程一个权值 <code>wᵢ</code>，按 <code>aᵢ = (wᵢ / Σwⱼ) × m</code> 分配，权值可反映优先级或服务需求。</li>
</ul>
<div class="callout warn"><p class="callout-h">页面抖动（Thrashing）</p><p>当分配给进程的物理块远小于其当前工作集时，进程频繁缺页，刚调入的页面很快又被淘汰，CPU 大量时间花在等待磁盘 I/O 上，真正执行用户指令的时间反而减少，这种现象称为页面抖动。若系统误以为 CPU 利用率低而继续增加多道程序数量，内存竞争会更严重，可能形成恶性循环。缓解思路是降低多道程序度、为进程补充足够页框，或依据工作集控制驻留集。</p></div>
<h3 id="sec-ch4-demand-h3">页面策略（何时调入、何处调入）</h3>
<table class="tbl"><thead><tr><th>策略</th><th>触发时机</th><th>优点</th><th>代价 / 风险</th></tr></thead><tbody>
<tr><td><strong>预先调页</strong></td><td>预计某些页面很快会被访问时，一次调入多个页面</td><td>可利用空间局部性，减少后续缺页和 I/O 次数</td><td>预测不准会把暂时不用的页面读入，浪费 I/O 和内存</td></tr>
<tr><td><strong>请求式调页</strong></td><td>访问页面时发现它不在主存，才请求调入</td><td>按需加载，不必预先装入暂时用不到的页面</td><td>首次访问该页时必须等待缺页处理和磁盘 I/O</td></tr></tbody></table>
<p><strong>从哪里调入：</strong>对换区通常是专门的连续 / 专用后备区域，访问效率较高；文件区保存可执行文件及普通文件映射页面。课件中的 UNIX 方式可概括为：程序首次装入时从文件区读入；运行期间被换出的页面可放入对换区，后续再从对换区换入。不能把“何时调入”（预先 / 请求）与“何处调入”（对换区 / 文件区）混为一组概念。</p>
<h3 id="sec-ch4-demand-h4">页面置换算法</h3>
          <p>四种页面置换算法：<strong>最佳置换算法（OPT）</strong>、<strong>先进先出算法（FIFO）</strong>、<strong>最近最久未使用置换算法（LRU）</strong>、<strong>Clock 置换算法</strong>。</p>
          <p><strong>(1) 最佳置换算法（OPT 算法）</strong>：基本思想——选择以后再也不用的页面；没有的话，选择以后最长时间不用的页面。实现——无法实现，因为页面的访问顺序无法预知。特点——无法实现，仅具有理论意义。</p>
          <p><strong>(2) 先进先出置换算法（FIFO）</strong>：基本思想——基于程序的顺序执行特点，选择到达内存最早的页面予以淘汰。实现——页面在内存中按时间排序。特点——效果不佳（程序不是严格顺序执行）。</p>
          <p><strong>(3) 最近最久未使用置换算法（LRU）</strong>：基本思想——基于程序运行的局部性原理，选择最近以来最久未使用的页面予以淘汰。实现——移动寄存器、栈。特点——调度性能较好。</p>
          <p>LRU 的<strong>移位寄存器实现方案</strong>：每个物理块设置一个移位寄存器，初值为 0；访问一次页面，高位置 1；定时（100ms）将所有物理块的移位寄存器右移 1 位，高位补 0；选择移位寄存器数值最小的物理块，淘汰其中页面。<strong>栈实现方案</strong>：用栈（页号栈）维护访问次序，每次访问把该页压栈顶并移除旧位置，栈底页即最久未使用页。</p>
          <h3 id="sec-ch4-demand-h6">OPT、FIFO、LRU、Clock 对比</h3>
<table class="tbl"><thead><tr><th>算法</th><th>淘汰依据</th><th>优点</th><th>局限与考点</th></tr></thead><tbody>
<tr><td><strong>OPT</strong></td><td>淘汰未来最长时间内不会再访问的页面</td><td>理论上缺页次数最少，作为其他算法的比较基准</td><td>需要预知未来访问序列，不能直接用于实际在线系统</td></tr>
<tr><td><strong>FIFO</strong></td><td>淘汰最早进入内存的页面</td><td>实现简单，只需维护进入顺序</td><td>可能出现 Belady 异常：分配页框增加，缺页次数反而增加</td></tr>
<tr><td><strong>LRU</strong></td><td>淘汰最近最长时间未被访问的页面</td><td>利用时间局部性，属于栈式算法，不发生 Belady 异常</td><td>精确记录最近使用时间需要硬件或软件支持</td></tr>
<tr><td><strong>Clock</strong></td><td>循环检查访问位，给最近访问过的页面第二次机会</td><td>实现开销较小，是 LRU 的近似实现</td><td>效果依赖访问位更新与指针扫描过程</td></tr></tbody></table>
<div class="callout key"><p class="callout-h">计算题抓手</p><p>先按访问序列逐项检查是否命中；缺页时再按题目指定的算法选牺牲页。FIFO 看「进入内存最早」，LRU 看「过去最久没用」，OPT 看「未来最晚才用」，Clock 看访问位和循环指针。不要把 FIFO 的进入时间与 LRU 的最近访问时间混为一谈。</p></div>
<h4>Clock 置换算法：第二次机会与指针扫描</h4>
<svg class="fig" viewBox="0 0 760 205" role="img" aria-label="Clock算法使用访问位和循环指针选择牺牲页">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<circle cx="165" cy="100" r="56" style="fill:var(--panel-2);stroke:var(--hairline);stroke-width:1.5"/><circle cx="165" cy="100" r="34" style="fill:var(--panel);stroke:var(--hairline)"/>
<g font-weight="700"><text x="165" y="52">页框 0</text><text x="222" y="103">页框 1</text><text x="165" y="155">页框 2</text><text x="108" y="103">页框 3</text></g>
<g font-size="11"><text x="165" y="73">R=1</text><text x="202" y="103">R=0</text><text x="165" y="132">R=1</text><text x="128" y="103">R=1</text></g>
<path d="M165 12 L155 30 L175 30 Z" style="fill:var(--warn);stroke:var(--warn)"/><text x="165" y="10" font-size="10">指针</text>
<path d="M270 100 H350" style="stroke:var(--ink-3);stroke-width:1.4"/>
<rect x="360" y="38" width="360" height="125" rx="9" style="fill:var(--panel-2);stroke:var(--hairline)"/>
<text x="540" y="62" font-weight="700">扫描规则</text><text x="540" y="87">R=1：清零，指针前进，给第二次机会</text><text x="540" y="111">R=0：选为牺牲页，装入新页并置 R=1</text><text x="540" y="137">替换后指针继续向下一个页框移动</text>
</g></svg>
<p class="fig-cap">图 4-23　Clock 用循环指针检查访问位；访问位为 1 的页面先清零并获得第二次机会</p>
<ol>
<li>指针指向一个页框，检查其访问位 <code>R</code>。</li>
<li>若 <code>R=1</code>，说明近期访问过：先把 R 清零，指针向后移动，不淘汰它。</li>
<li>若 <code>R=0</code>，说明从上次检查后没有访问：选择该页框作为牺牲页，装入新页面并把新页的 R 置为 1。</li>
<li>若扫描一圈所有页的 R 都为 1，第一圈会把它们全部清零；继续扫描时就能找到 R=0 的页。</li>
</ol>
<p>例如指针先遇到 <code>R=1</code> 的页框 0，就清零并前进；接着遇到 <code>R=0</code> 的页框 1，便淘汰页框 1 中的页面。Clock 不需要精确记录每个页面的最后访问时刻，因此开销低于精确 LRU，但它只是 LRU 的近似实现。</p>
<div class="callout key">
            <p class="callout-h">置换算法性能比较（实例 1）</p>
            <p>某分页系统分配 3 个物理页框，页面访问序列如下。请分别用 OPT、FIFO、LRU 计算缺页次数与缺页率：</p>
            <p class="formula" style="font-size:1rem">7　0　1　2　0　3　0　4　2　3　0　3　2　1　2　0　1　7　0　1</p>
            <p><a class="btn primary" href="#/os/chapter/ch4?s=sec-ch4-demand-h8" aria-label="跳转到下方页面置换完整计算">查看完整演算 <span aria-hidden="true">→</span></a></p>
          </div>
<h3 id="sec-ch4-demand-h8">页面置换完整计算：课件给出的 20 次访问</h3>
<p><strong>题目：</strong>系统分配 3 个物理页框，页面访问序列为 <code>7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1</code>。分别计算 OPT、FIFO、LRU 的缺页次数与缺页率。下表中的页框状态按页框槽位顺序记录，括号中标出命中 / 缺页及被淘汰页。</p>
<table class="tbl"><thead><tr><th>步</th><th>访问页</th><th>FIFO（3 个页框）</th><th>LRU（3 个页框）</th><th>OPT（3 个页框）</th></tr></thead><tbody>
<tr><td>1</td><td>7</td><td>7/—/—（缺页）</td><td>7/—/—（缺页）</td><td>7/—/—（缺页）</td></tr>
<tr><td>2</td><td>0</td><td>7/0/—（缺页）</td><td>7/0/—（缺页）</td><td>7/0/—（缺页）</td></tr>
<tr><td>3</td><td>1</td><td>7/0/1（缺页）</td><td>7/0/1（缺页）</td><td>7/0/1（缺页）</td></tr>
<tr><td>4</td><td>2</td><td>2/0/1（缺页，淘汰7）</td><td>2/0/1（缺页，淘汰7）</td><td>2/0/1（缺页，淘汰7）</td></tr>
<tr><td>5</td><td>0</td><td>2/0/1（命中）</td><td>2/0/1（命中）</td><td>2/0/1（命中）</td></tr>
<tr><td>6</td><td>3</td><td>2/3/1（缺页，淘汰0）</td><td>2/0/3（缺页，淘汰1）</td><td>2/0/3（缺页，淘汰1）</td></tr>
<tr><td>7</td><td>0</td><td>2/3/0（缺页，淘汰1）</td><td>2/0/3（命中）</td><td>2/0/3（命中）</td></tr>
<tr><td>8</td><td>4</td><td>4/3/0（缺页，淘汰2）</td><td>4/0/3（缺页，淘汰2）</td><td>2/4/3（缺页，淘汰0）</td></tr>
<tr><td>9</td><td>2</td><td>4/2/0（缺页，淘汰3）</td><td>4/0/2（缺页，淘汰3）</td><td>2/4/3（命中）</td></tr>
<tr><td>10</td><td>3</td><td>4/2/3（缺页，淘汰0）</td><td>4/3/2（缺页，淘汰0）</td><td>2/4/3（命中）</td></tr>
<tr><td>11</td><td>0</td><td>0/2/3（缺页，淘汰4）</td><td>0/3/2（缺页，淘汰4）</td><td>2/0/3（缺页，淘汰4）</td></tr>
<tr><td>12</td><td>3</td><td>0/2/3（命中）</td><td>0/3/2（命中）</td><td>2/0/3（命中）</td></tr>
<tr><td>13</td><td>2</td><td>0/2/3（命中）</td><td>0/3/2（命中）</td><td>2/0/3（命中）</td></tr>
<tr><td>14</td><td>1</td><td>0/1/3（缺页，淘汰2）</td><td>1/3/2（缺页，淘汰0）</td><td>2/0/1（缺页，淘汰3）</td></tr>
<tr><td>15</td><td>2</td><td>0/1/2（缺页，淘汰3）</td><td>1/3/2（命中）</td><td>2/0/1（命中）</td></tr>
<tr><td>16</td><td>0</td><td>0/1/2（命中）</td><td>1/0/2（缺页，淘汰3）</td><td>2/0/1（命中）</td></tr>
<tr><td>17</td><td>1</td><td>0/1/2（命中）</td><td>1/0/2（命中）</td><td>2/0/1（命中）</td></tr>
<tr><td>18</td><td>7</td><td>7/1/2（缺页，淘汰0）</td><td>1/0/7（缺页，淘汰2）</td><td>7/0/1（缺页，淘汰2）</td></tr>
<tr><td>19</td><td>0</td><td>7/0/2（缺页，淘汰1）</td><td>1/0/7（命中）</td><td>7/0/1（命中）</td></tr>
<tr><td>20</td><td>1</td><td>7/0/1（缺页，淘汰2）</td><td>1/0/7（命中）</td><td>7/0/1（命中）</td></tr></tbody></table>
<table class="tbl"><thead><tr><th>算法</th><th>缺页次数</th><th>缺页率</th><th>结果解释</th></tr></thead><tbody>
<tr><td>FIFO</td><td>15</td><td><strong>15 / 20 = 75%</strong></td><td>只看进入内存的先后，不看页面是否刚刚访问过</td></tr>
<tr><td>LRU</td><td>12</td><td><strong>12 / 20 = 60%</strong></td><td>淘汰过去最长时间没有被访问的页面</td></tr>
<tr><td>OPT</td><td>9</td><td><strong>9 / 20 = 45%</strong></td><td>利用未来访问序列，作为理论最优基准</td></tr></tbody></table>
<p><strong>演算时每一步只问两个问题：</strong>当前访问页是否已在三个页框中？若命中，只更新算法所需的次序 / 访问信息；若缺页，再按对应算法选择牺牲页。FIFO 维护进入时间队列；LRU 维护最近访问次序；OPT 向后看未来，淘汰下一次使用最晚或不再使用的页面。</p>
<div class="callout warn"><p class="callout-h">Belady 异常：页框更多，FIFO 反而可能缺页更多</p><p>FIFO 不具备栈式算法的包含性质，增加页框不保证缺页次数下降。经典序列 <code>1,2,3,4,1,2,5,1,2,3,4,5</code>：FIFO 分配 3 个页框时缺页 9 次，分配 4 个页框时反而缺页 10 次。LRU、OPT 属于栈式算法，不会出现这种异常。</p></div>
          <h3 id="sec-ch4-demand-h5">缺页中断处理流程</h3>
<svg class="fig" viewBox="0 0 760 330" role="img" aria-label="请求分页发生缺页后分配页框或置换页面再更新页表并重启指令">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="270" y="8" width="220" height="38" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="380" y="32" font-weight="700">CPU 访问某虚拟页面</text><path d="M380 46 V67" style="stroke:var(--ink-3);stroke-width:1.4"/>
<path d="M380 68 L450 102 L380 136 L310 102 Z" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.5"/><text x="380" y="106" font-weight="700">存在位 = 1？</text>
<rect x="20" y="86" width="180" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="110" y="106" font-weight="700">是：检查权限</text><text x="110" y="123" font-size="11">形成物理地址并访问</text><path d="M310 102 H203" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/><text x="255" y="91" font-size="11">是</text>
<path d="M380 136 V158" style="stroke:var(--ink-3);stroke-width:1.4"/><rect x="270" y="158" width="220" height="42" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="380" y="184" font-weight="700">否：产生缺页中断</text><path d="M380 200 V220" style="stroke:var(--ink-3);stroke-width:1.4"/>
<path d="M380 220 L450 252 L380 284 L310 252 Z" style="fill:var(--panel);stroke:var(--deck-accent);stroke-width:1.5"/><text x="380" y="256" font-weight="700">有空闲页框？</text>
<rect x="520" y="228" width="220" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="630" y="248" font-weight="700">否：选择牺牲页</text><text x="630" y="265" font-size="11">脏页先写回外存</text><path d="M450 252 H517" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/><text x="484" y="241" font-size="11">否</text>
<rect x="20" y="228" width="220" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="130" y="248" font-weight="700">是：分配空闲页框</text><text x="130" y="265" font-size="11">直接装入所需页面</text><path d="M310 252 H243" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/><text x="276" y="241" font-size="11">是</text>
<path d="M130 276 V303 H380 M630 276 V303 H380" style="stroke:var(--ink-3);stroke-width:1.4;fill:none"/><rect x="270" y="300" width="220" height="26" rx="7" style="fill:var(--deck-accent);stroke:var(--deck-accent)"/><text x="380" y="318" fill="white" font-weight="700">更新页表 / TLB，重启指令</text>
</g></svg>
<p class="fig-cap">图 4-9　缺页后由 OS 调页；缺页中断处理完成后，CPU 重新执行原指令</p>
<p>缺页并不意味着程序出错。它表示当前访问的页面尚未装入主存，OS 需要完成调页，再让指令重新执行。若页面不在外存合法映射中，或访问权限不允许，则属于非法访问，应转为相应异常，而不是无限调页。</p>


                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-dsegment',
      heading: '8. 请求分段存储管理方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p>请求分段在基本分段基础上增加<strong>以分段为单位</strong>的请求调入与自动置换。<strong>要解决的问题</strong>：分段现在可能不在主存了，那么如何修改段表；何时启动分段调入；地址变换；如何实现分段共享？</p>
          <p><strong>4.8.1 请求分段中的硬件支持</strong>——<strong>(1) 段表机制</strong>：段表项扩充为——段号、段长、段基址、存取控制、<strong>存在位 P</strong>、<strong>访问字段 A</strong>、<strong>修改位 M</strong>、<strong>增补位</strong>、外存地址。</p>
          <p><strong>(2) 缺段中断机制</strong>：何时发出缺段中断——执行涉及段内访存的指令（如 <code>MOV AX,[1000]</code>、<code>CALL CS:[100]</code>、<code>JNZ CS:[2000]</code>，经 CS:IP）时；缺段中断在指令执行期间发出中断并响应和处理中断，返回后继续执行；一条指令可能发出多次缺段中断。</p>
          <p><strong>(3) 地址重定位</strong>（缺段处理流程）：请求访问 S 段中的 W 单元 → 判断段 S 在内存吗？→ 不在则发<strong>缺段中断</strong>：阻塞请求进程，查找空闲分区(链)表中内存中合适的空闲区——容量满足则从外存读入虚段 S；不满足则先空闲分区拼接以形成一个合适的空闲区（仍不够则淘汰若干实段），同时修改段表及空闲分区(链)表，然后读入、唤醒请求进程 → 在内存时继续判断 W &lt; 段容量吗（否则<strong>越界中断</strong>）、在访问权限之内吗（否则<strong>保护中断</strong>）→ 修改访问字段，形成主存地址 = (主存始址) + (W)，返回访问地址。</p>
          <p><strong>4.8.2 分段共享与保护</strong>——<strong>(1) 数据结构</strong>：</p>
          <ul>
            <li><strong>共享段表</strong>（所有进程共享）：整个系统设置 1 张共享段表；记录分段信息与共享该分段进程的信息（存取控制、进程数量 count、段号）；</li>
            <li><strong>进程段表</strong>（私有段表）：与前面所述段表相同。注意：被共享分段可由各进程以不同方式（存取控制、段号）共享。</li>
          </ul>
          <p><strong>(2) 算法：共享分段的分配与回收</strong>。<strong>分配算法</strong>：a) 检索共享分段，如果共享分段存在转 c)；b) 创建共享段表的段表项，填写分段信息，分配相应内存并调入分段；c) 记录本进程信息到共享段表的段表项，count+1；d) 复制共享段表的段表项相应信息（段基址、段长、存取控制）到进程段表。<strong>回收算法</strong>：a) 撤消进程时，将所有该进程共享之分段的 count − 1；b) 当某分段 count = 0 时，回收该分段所占据内存。</p>
          <h3 id="sec-ch4-dsegment-h1">缺段中断与请求调段流程</h3>
<svg class="fig" viewBox="0 0 760 300" role="img" aria-label="请求分段访问时检查存在位、缺段调入、长度与权限后完成地址变换">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle" font-size="12">
<rect x="260" y="8" width="240" height="36" rx="8" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="380" y="31" font-weight="700">访问逻辑地址 (段号 s，偏移 w)</text><path d="M380 44 V62" style="stroke:var(--ink-3);stroke-width:1.3"/>
<path d="M380 62 L450 92 L380 122 L310 92 Z" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="380" y="96" font-weight="700">段存在位 = 1？</text>
<rect x="18" y="68" width="190" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="113" y="88" font-weight="700">否：缺段中断</text><text x="113" y="105" font-size="11">找空闲区或置换段</text><path d="M310 92 H211" style="stroke:var(--ink-3);stroke-width:1.3;fill:none"/><text x="260" y="82" font-size="11">否</text>
<rect x="18" y="142" width="190" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="113" y="162" font-weight="700">从外存调入该段</text><text x="113" y="179" font-size="11">更新段表并唤醒进程</text><path d="M113 116 V139" style="stroke:var(--ink-3);stroke-width:1.3"/><path d="M208 166 H380 V125" style="stroke:var(--ink-3);stroke-width:1.3;fill:none"/>
<path d="M380 122 V145" style="stroke:var(--ink-3);stroke-width:1.3"/><path d="M380 145 L450 175 L380 205 L310 175 Z" style="fill:var(--panel);stroke:var(--deck-accent)"/><text x="380" y="179" font-weight="700">w 小于段长？</text>
<rect x="535" y="151" width="205" height="48" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="637" y="171" font-weight="700">否：越界异常</text><text x="637" y="188" font-size="11">拒绝访问</text><path d="M450 175 H532" style="stroke:var(--ink-3);stroke-width:1.3;fill:none"/><text x="490" y="164" font-size="11">否</text>
<path d="M380 205 V222" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="270" y="222" width="220" height="34" rx="8" style="fill:var(--panel-2);stroke:var(--ok)"/><text x="380" y="244" font-weight="700">检查读 / 写 / 执行权限</text>
<path d="M490 239 H535" style="stroke:var(--ink-3);stroke-width:1.3;fill:none"/><rect x="535" y="216" width="205" height="46" rx="8" style="fill:var(--panel-2);stroke:var(--warn)"/><text x="637" y="235" font-weight="700">权限不符：保护异常</text><text x="637" y="252" font-size="11">拒绝访问</text>
<path d="M380 256 V282" style="stroke:var(--ink-3);stroke-width:1.3"/><text x="380" y="296" font-size="12" font-weight="700">合法：主存始址 + w，完成地址变换</text>
</g></svg>
<p class="fig-cap">图 4-10　请求分段先处理缺段，再进行段长与访问权限检查</p>
<h3 id="sec-ch4-dsegment-h2">共享段表与分段保护</h3>
<svg class="fig" viewBox="0 0 760 200" role="img" aria-label="多个进程的私有段表可以指向同一共享段">
<g style="font-family:var(--font);fill:var(--ink)" text-anchor="middle">
<rect x="25" y="24" width="190" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="120" y="47" font-weight="700">进程 A 的段表</text><text x="120" y="65" font-size="11">段号 2 → 共享段表项</text>
<rect x="25" y="116" width="190" height="54" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="120" y="139" font-weight="700">进程 B 的段表</text><text x="120" y="157" font-size="11">段号 5 → 共享段表项</text>
<rect x="285" y="62" width="190" height="72" rx="9" style="fill:var(--panel);stroke:var(--ok);stroke-width:1.7"/><text x="380" y="91" font-weight="700">系统共享段表</text><text x="380" y="112" font-size="11">共享段基址、段长、权限、引用计数</text>
<rect x="545" y="62" width="190" height="72" rx="9" style="fill:var(--panel-2);stroke:var(--deck-accent)"/><text x="640" y="91" font-weight="700">同一物理共享段</text><text x="640" y="112" font-size="11">多个进程映射到同一段</text>
<path d="M215 51 L282 82 M215 143 L282 114 M475 98 H542" style="stroke:var(--ink-3);stroke-width:1.5;fill:none"/>
</g></svg>
<p class="fig-cap">图 4-11　进程私有段表可通过共享段表映射到同一物理段，引用计数用于安全回收</p>
<p>共享段的回收不能简单地随某一个进程退出而立即释放：应先减少共享段表项的引用计数，只有当引用计数归零时，才能回收该段占用的内存。</p>
<h3 id="sec-ch4-dsegment-h3">请求分页与请求分段的对比</h3>
<table class="tbl"><thead><tr><th>比较项</th><th>请求分页</th><th>请求分段</th></tr></thead><tbody>
<tr><td>请求调入单位</td><td>固定大小的页面</td><td>长度不固定的段</td></tr>
<tr><td>地址结构</td><td>页号 + 页内偏移</td><td>段号 + 段内偏移</td></tr>
<tr><td>页表 / 段表扩充</td><td>页框号、存在位 P、访问位 A、修改位 M、外存地址等</td><td>段基址、段长、存取控制、存在位 P、访问字段 A、修改位 M、外存地址等</td></tr>
<tr><td>缺页 / 缺段后的空间</td><td>寻找一个空闲页框，必要时按算法置换页面</td><td>寻找能容纳整个段的连续空闲区，必要时合并空闲区或淘汰段</td></tr>
<tr><td>主要碎片问题</td><td>最后一页可能有内零头，通常没有外零头</td><td>段长可变，连续分配容易产生外零头</td></tr>
<tr><td>共享粒度</td><td>以页面为单位共享</td><td>以逻辑段为单位共享，可借助共享段表</td></tr></tbody></table>
<p>两者都具有请求调入和置换思想，但<strong>请求分页按固定大小页面管理</strong>，而<strong>请求分段按逻辑段管理</strong>。因此请求分页调入时只需找到一个页框；请求分段调入时必须找到足够大的连续分区，空间管理更复杂。</p>

                    `,
        },
      ],
    },
    {
      id: 'sec-ch4-exercise',
      heading: '9. 本章习题',
      blocks: [
        {
          type: 'html',
          html: `
          <p>修订版教材 P142：习题 5、6、14、15、16、23。</p>
<div class="callout key"><p class="callout-h">本章复习时必须能独立完成的任务</p>
<ul>
<li>区分绝对装入、可重定位装入、动态运行时装入；区分静态重定位与动态重定位。</li>
<li>给定空闲分区表和申请序列，手工执行 FF、NF、BF、WF，并判断内零头 / 外零头。</li>
<li>给定逻辑地址、页面大小和页表，拆分页号与页内偏移，计算物理地址。</li>
<li>给定两级页表地址结构，按外层页号、内层页号、页内偏移的顺序查找。</li>
<li>比较分页、分段、段页式；能够解释共享和保护的差异。</li>
<li>解释时间局部性、空间局部性、多次性、对换性、虚拟性和页面抖动。</li>
<li>给定页面访问序列，逐项计算 OPT、FIFO、LRU；能按访问位和指针执行 Clock。</li>
<li>解释缺页中断的处理步骤，以及共享段表引用计数为什么归零后才能回收。</li>
</ul></div>
<table class="tbl"><thead><tr><th>计算 / 判断</th><th>常用公式或判据</th></tr></thead><tbody>
<tr><td>分页地址变换</td><td><code>页号 = 逻辑地址 ÷ 页面大小</code>（取整）；<code>页内偏移 = 逻辑地址 mod 页面大小</code></td></tr>
<tr><td>物理地址</td><td><code>页框号 × 页面大小 + 页内偏移</code></td></tr>
<tr><td>分段地址变换</td><td>先检查段号合法、段内偏移小于段长、访问权限允许，再计算 <code>段基址 + 段内偏移</code></td></tr>
<tr><td>页表大小</td><td><code>页面数 × 每个页表项大小</code></td></tr>
<tr><td>缺页率</td><td><code>缺页次数 ÷ 页面访问总次数 × 100%</code></td></tr>
<tr><td>按比例分配页框</td><td><code>aᵢ = (进程大小 sᵢ ÷ 所有进程大小之和) × 可分配页框数</code></td></tr></tbody></table>
<p><strong>教材习题：</strong>修订版教材 P142：习题 5、6、14、15、16、23。做题时优先把页号 / 页内偏移、段号 / 段内偏移、页框号 / 页框起始地址写清楚，再进行计算，避免把“编号”和“地址”混用。</p>


          <h3 id="sec-ch4-exercise-h1">课程实际布置作业一：P152（白皮书）</h3>
          <p><strong>题号：</strong>7、9、18、20、21、25。以下按作业纸中的原题号整理。</p>
          <h4>第 7 题：为什么要引入动态重定位？如何实现？</h4>
          <p><strong>答案：</strong>动态重定位允许程序在装入内存后仍能移动其存放位置，而不必修改程序中的逻辑地址。它适合多道程序环境，可以提高内存分配的灵活性，并为紧凑、对换等操作提供支持。</p>
          <p><strong>实现：</strong>系统为进程设置<strong>重定位寄存器（基址寄存器）</strong>，保存该进程在内存中的起始物理地址。程序执行时，CPU 产生逻辑地址，硬件把逻辑地址与重定位寄存器中的基址相加，得到物理地址：</p>
          <div class="formula">物理地址 = 重定位寄存器中的基址 + 逻辑地址</div>
          <p>当进程被移动到新的内存区域时，只需更新基址寄存器；程序指令中的逻辑地址不变。动态重定位由硬件在运行时完成，不能与装入时一次性修改地址的静态重定位混淆。</p>
          <h4>第 9 题：采用可变分区分配时，回收分区可能出现哪几种情况？如何处理？</h4>
          <p><strong>答案：</strong>回收分区与空闲分区之间有四种相邻关系：</p>
          <table class="tbl"><thead><tr><th>前一分区</th><th>后一分区</th><th>处理方法</th></tr></thead><tbody>
            <tr><td>不相邻</td><td>不相邻</td><td>把回收分区作为一个新的空闲分区插入空闲分区表。</td></tr>
            <tr><td>相邻</td><td>不相邻</td><td>与前一个空闲分区合并，扩大前一分区长度。</td></tr>
            <tr><td>不相邻</td><td>相邻</td><td>与后一空闲分区合并，并把合并后分区的起始地址改为回收分区的起始地址。</td></tr>
            <tr><td>相邻</td><td>相邻</td><td>把前一空闲分区、回收分区和后一空闲分区合并为一个分区，删除多余表项。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>判断相邻关系时，必须比较地址是否连续，而不是只看空闲分区表中的表项是否挨在一起。合并后要同步更新分区起始地址、分区大小和空闲表/链表中的记录。</p>
          <h4>第 18 题：什么是页面？什么是物理块？页面大小如何确定？</h4>
          <p><strong>答案：</strong>分页存储管理把进程的逻辑地址空间划分为大小相等的区域，称为<strong>页面（page）</strong>；把内存的物理地址空间划分为同样大小的区域，称为<strong>物理块或页框（frame）</strong>。页面与物理块大小相同，页面可以装入任意一个空闲物理块。</p>
          <p><strong>页面大小由硬件体系结构规定</strong>，通常取 2 的整数次幂，例如 4 KiB。页面过小会使页面数量和页表项数量增多，页表开销上升；页面过大则可能增加页内未使用空间，造成内部碎片，也可能把暂时用不到的数据一起装入内存。</p>
          <p><strong>易错点：</strong>页面属于进程逻辑地址空间，物理块属于内存物理地址空间；二者大小相同，但编号和所属空间不同。</p>
          <h4>第 20 题：为实现分页存储管理，需要哪些硬件支持？</h4>
          <p><strong>答案：</strong>主要需要页表寄存器、地址变换机构（MMU）、快表（TLB）以及必要的存储保护硬件。</p>
          <ul><li><strong>页表寄存器：</strong>保存当前进程页表的起始地址；有些体系结构还保存页表长度或相关控制信息。</li><li><strong>地址变换机构（MMU）：</strong>把逻辑地址拆分为页号和页内偏移，根据页表把页号转换为物理块号，再与页内偏移组合成物理地址。</li><li><strong>快表（TLB）：</strong>保存近期使用的页表项，减少每次地址变换都访问内存页表的开销。</li><li><strong>存储保护机构：</strong>检查页表项中的有效位、读写执行权限等，防止进程越界或非法访问其他进程的内存。</li></ul>
          <h4>第 21 题：在分页系统中如何实现地址变换？</h4>
          <p><strong>答案：</strong>设页面大小为 L，CPU 产生逻辑地址 A，则：</p>
          <div class="formula">页号 P = ⌊A / L⌋　　页内偏移 W = A mod L</div>
          <ol><li>CPU 将逻辑地址分解为页号 P 和页内偏移 W。</li><li>先查询 TLB；若命中，直接得到物理块号 b；若未命中，则根据页表寄存器定位页表，查找第 P 项。</li><li>检查页表项的有效位和访问权限。若页面不在内存，触发缺页中断；若访问越权，则产生保护异常。</li><li>得到物理块号 b 后，计算物理地址。</li></ol>
          <div class="formula">物理地址 = b × L + W</div>
          <p><strong>解析：</strong>页内偏移在地址变换前后保持不变，变化的是页号到物理块号的映射。计算时不要把页号直接当成物理地址，也不要把页表项中的物理块号与页内偏移相加。</p>
          <h4>第 25 题：为什么分段系统比分页系统更容易实现信息共享和保护？</h4>
          <p><strong>答案：</strong>分段按照程序的逻辑模块划分地址空间，例如代码段、数据段、栈段和共享库段。段具有明确的逻辑意义，段表中可以记录每段的基址、段长和访问权限，因此更容易按逻辑模块进行共享和保护。</p>
          <p><strong>解析：</strong>多个进程若要共享同一段代码或数据，可以让各自的段表项指向同一物理段，并分别设置读、写、执行权限。分页按固定大小划分，页面本身通常没有程序语义；一个逻辑模块可能跨越多个页面，页面边界也不一定与模块边界重合，因此按逻辑信息进行共享和保护不如分段直观。注意：分页系统也能共享页面，只是分段更自然地表达逻辑模块。</p>
          <h3 id="sec-ch4-exercise-h2">课程实际布置作业二：P177</h3>
          <p><strong>题号：</strong>2、6、9、13、18、24。</p>
          <h4>第 2 题：什么是程序运行时的时间局限性和空间局限性？</h4>
          <ul><li><strong>时间局限性：</strong>如果某条指令或某个数据刚被访问，那么在不久的将来它很可能再次被访问。例如循环中的指令、循环计数器和反复使用的变量。</li><li><strong>空间局限性：</strong>如果某个存储单元被访问，那么与它相邻的存储单元在不久的将来也很可能被访问。例如顺序执行的指令、数组连续遍历。</li></ul>
          <p><strong>解析：</strong>时间局限性关注“刚用过的内容还会再用”，空间局限性关注“附近的内容也可能很快被用”。请求分页和页面缓存正是利用程序访问的局部性，尽量把近期可能用到的页面留在内存中。</p>
          <h4>第 6 题：在请求分页系统中，页表项包含哪些数据项？各有什么作用？</h4>
          <p><strong>答案：</strong>典型请求页表项包含物理块号、状态位 P、访问字段 A、修改位 M 和外存地址等信息；页号通常由页表项所在位置隐含表示。</p>
          <table class="tbl"><thead><tr><th>字段</th><th>作用</th></tr></thead><tbody>
            <tr><td>物理块号</td><td>页面已在内存时，指出页面所在的物理块。</td></tr><tr><td>状态位 P</td><td>标记页面是否已调入内存；未驻留时访问该页会触发缺页中断。</td></tr><tr><td>访问字段 A</td><td>记录页面近期是否被访问，供页面置换算法参考。</td></tr><tr><td>修改位 M</td><td>标记页面调入后是否被修改；若被淘汰且为脏页，通常需要先写回外存。</td></tr><tr><td>外存地址</td><td>页面尚未驻留或需要换出/换入时，用于定位其在外存中的存放位置。</td></tr><tr><td>保护信息（若体系结构提供）</td><td>记录读、写、执行等访问权限，防止非法访问。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>P 解决“在不在内存”，A 解决“最近是否访问”，M 解决“是否需要写回”，外存地址解决“页面从哪里调入”。不同教材或处理器的页表项字段可能略有差异，答题时应以课程采用的请求页表模型为准。</p>
          <h4>第 9 题：何谓固定分配局部置换和可变分配全局置换？</h4>
          <table class="tbl"><thead><tr><th>比较项</th><th>固定分配、局部置换</th><th>可变分配、全局置换</th></tr></thead><tbody>
            <tr><td>物理块分配</td><td>进程启动时分配一定数量的物理块，运行期间通常保持不变。</td><td>根据进程缺页情况和系统负载动态调整进程拥有的物理块数量。</td></tr>
            <tr><td>置换范围</td><td>某进程缺页时，只能从该进程已占有的物理块中选择牺牲页。</td><td>某进程缺页时，可以从全局物理块集合中选择牺牲页，可能影响其他进程。</td></tr>
            <tr><td>优点</td><td>进程之间相互影响较小，资源占用较可预测。</td><td>能根据系统运行情况动态调节内存分配，利用空闲物理块。</td></tr>
            <tr><td>缺点</td><td>分配数量不合适时，进程可能频繁缺页；空闲资源也不一定能及时被利用。</td><td>一个进程可能夺走其他进程的物理块，缺页行为相互影响，可能加剧抖动。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>“固定/可变”说的是分配给进程的物理块数量是否动态调整；“局部/全局”说的是发生置换时牺牲页的选择范围。两组概念分别描述分配策略和置换策略，不要混为一谈。</p>
          <h4>第 13 题：FIFO 页面置换计算</h4>
          <p><strong>页面访问序列：</strong>4、3、2、1、4、3、5、4、3、2、1、5。分别分配 3 个和 4 个物理块，采用 FIFO 算法计算缺页次数和缺页率。</p>
          <p><strong>分配 3 个物理块：</strong></p>
          <table class="tbl"><thead><tr><th>访问页</th><th>置换后物理块（按队列顺序）</th><th>结果</th></tr></thead><tbody>
            <tr><td>4</td><td>4</td><td>缺页</td></tr><tr><td>3</td><td>4，3</td><td>缺页</td></tr><tr><td>2</td><td>4，3，2</td><td>缺页</td></tr><tr><td>1</td><td>1，3，2</td><td>缺页</td></tr><tr><td>4</td><td>1，4，2</td><td>缺页</td></tr><tr><td>3</td><td>1，4，3</td><td>缺页</td></tr><tr><td>5</td><td>5，4，3</td><td>缺页</td></tr><tr><td>4</td><td>5，4，3</td><td>命中</td></tr><tr><td>3</td><td>5，4，3</td><td>命中</td></tr><tr><td>2</td><td>5，2，3</td><td>缺页</td></tr><tr><td>1</td><td>5，2，1</td><td>缺页</td></tr><tr><td>5</td><td>5，2，1</td><td>命中</td></tr>
          </tbody></table>
          <p>缺页 9 次，缺页率 = 9 ÷ 12 × 100% = <strong>75%</strong>。</p>
          <p><strong>分配 4 个物理块：</strong></p>
          <table class="tbl"><thead><tr><th>访问页</th><th>置换后物理块（按队列顺序）</th><th>结果</th></tr></thead><tbody>
            <tr><td>4</td><td>4</td><td>缺页</td></tr><tr><td>3</td><td>4，3</td><td>缺页</td></tr><tr><td>2</td><td>4，3，2</td><td>缺页</td></tr><tr><td>1</td><td>4，3，2，1</td><td>缺页</td></tr><tr><td>4</td><td>4，3，2，1</td><td>命中</td></tr><tr><td>3</td><td>4，3，2，1</td><td>命中</td></tr><tr><td>5</td><td>5，3，2，1</td><td>缺页</td></tr><tr><td>4</td><td>5，4，2，1</td><td>缺页</td></tr><tr><td>3</td><td>5，4，3，1</td><td>缺页</td></tr><tr><td>2</td><td>5，4，3，2</td><td>缺页</td></tr><tr><td>1</td><td>1，4，3，2</td><td>缺页</td></tr><tr><td>5</td><td>1，5，3，2</td><td>缺页</td></tr>
          </tbody></table>
          <p>缺页 10 次，缺页率 = 10 ÷ 12 × 100% ≈ <strong>83.33%</strong>。</p>
          <p><strong>结论：</strong>物理块从 3 个增加到 4 个，FIFO 缺页次数反而从 9 次增加到 10 次，这就是 <strong>Belady 异常</strong>。FIFO 只按进入内存的先后顺序淘汰页面，不考虑页面的访问频率，因此增加物理块不保证缺页次数单调减少。</p>
          <h4>第 18 题：在请求分页系统中，发生抖动的原因是什么？</h4>
          <p><strong>答案：</strong>抖动（Thrashing）主要是因为分配给进程的物理块数量不足，无法容纳其当前运行阶段频繁访问的工作集，导致系统不断发生缺页并频繁换入、换出页面。</p>
          <p><strong>解析：</strong>当同时运行的进程过多，或每个进程分配到的物理块过少时，进程刚调入的页面可能很快又被淘汰；随后程序再次访问该页面，又触发缺页。系统大量时间消耗在磁盘 I/O 和页面置换上，真正用于执行用户指令的时间反而减少，形成“越忙越慢”的恶性循环。</p>
          <p><strong>缓解方法：</strong>降低多道程序度，减少同时驻留的进程数；根据工作集模型或缺页频率动态调整物理块分配；必要时增加内存，并避免全局置换造成进程之间过度争夺页面。</p>
          <h4>第 24 题：说明请求分页系统中缺页中断的处理过程</h4>
          <ol><li><strong>保护现场并转入内核：</strong>CPU 访问页面时发现页表状态位表明页面不在内存，触发缺页中断，保存当前指令执行现场。</li><li><strong>检查访问是否合法：</strong>检查逻辑地址是否属于进程地址空间，以及访问权限是否允许。若地址非法或越权，执行异常处理，而不是调入页面。</li><li><strong>确定页面在外存的位置：</strong>根据页表中的外存地址找到需要调入的页面。</li><li><strong>获得物理块：</strong>若有空闲物理块则直接使用；若没有，则执行页面置换算法选择牺牲页。若牺牲页已被修改，需要先写回外存。</li><li><strong>启动磁盘 I/O：</strong>把所需页面调入选定物理块，进程可能在 I/O 期间阻塞，I/O 完成后再被唤醒。</li><li><strong>更新页表和 TLB：</strong>填写物理块号，设置状态位和访问/修改等信息，并使相关 TLB 项更新或失效。</li><li><strong>重新执行被中断的指令：</strong>恢复现场，重新访问原地址。此时页面已在内存，指令可以继续执行。</li></ol>
          <p><strong>易错点：</strong>缺页中断处理完成后，通常要重新执行引起缺页的那条指令；缺页中断不等于进程终止，也不等于每次缺页都必然发生页面置换（有空闲物理块时可以直接分配）。</p>
          `,
        },
      ],
    },
  ],
};

export default ch;
