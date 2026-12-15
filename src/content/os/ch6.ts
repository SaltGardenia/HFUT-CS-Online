/* 操作系统 · 第6章 文件管理 —— 依据 2025 版课件「补充资料/…/课件/2025/第06章 文件管理.pdf」整理
 * （主体与 2014 版「课件/PPT-按章/第6章 文件管理.pdf」一致；新版把 6.3.3 索引分配标为「openEuler 的 Ext4 混合索引分配」） */
import type { OsChapter } from './types';

const ch: OsChapter = {
  id: 'ch6',
  no: '第6章',
  title: '文件管理',
  subtitle: '第 6 章 · 文件管理',
  lede: `
  本章沿着“文件如何组织—文件如何落盘—如何按名找到文件—如何管理空闲空间—如何共享与恢复”的主线展开。
        重点掌握<strong>逻辑结构</strong>（顺序、索引、索引顺序、直接文件）、<strong>物理分配</strong>（连续、隐式链接、FAT、索引与混合索引）、
        <strong>目录与索引结点</strong>、<strong>四种空闲空间管理方法</strong>，以及硬链接/符号链接、事务日志、Undo/Redo 和检查点。
`,
  toc: [
    { id: 'sec-ch6-fs', text: '1. 文件和文件系统', level: 2 },
    { id: 'sec-ch6-fs-h1', text: '文件的数据组成', level: 3 },
    { id: 'sec-ch6-fs-h2', text: '文件类型、文件系统与文件系统操作', level: 3 },
    { id: 'sec-ch6-logic', text: '2. 文件的逻辑结构', level: 2 },
    { id: 'sec-ch6-logic-h1', text: '基本概念', level: 3 },
    { id: 'sec-ch6-logic-h2', text: '顺序文件、索引文件、索引顺序文件与直接文件', level: 3 },
    { id: 'sec-ch6-alloc', text: '3. 文件的物理结构：外存分配方式', level: 2 },
    { id: 'sec-ch6-alloc-h1', text: '连续分配', level: 3 },
    { id: 'sec-ch6-alloc-h2', text: '链接分配（隐式链接与显式链接 FAT）', level: 3 },
    { id: 'sec-ch6-alloc-h3', text: '索引分配（UNIX 混合索引 / openEuler Ext4）', level: 3 },
    { id: 'sec-ch6-dir', text: '4. 目录管理', level: 2 },
    { id: 'sec-ch6-dir-h1', text: '文件控制块（FCB）与索引结点', level: 3 },
    { id: 'sec-ch6-dir-h2', text: '目录结构', level: 3 },
    { id: 'sec-ch6-dir-h3', text: '目录查询技术', level: 3 },
    { id: 'sec-ch6-space', text: '5. 文件存储空间管理', level: 2 },
    { id: 'sec-ch6-space-h1', text: '空闲表法', level: 3 },
    { id: 'sec-ch6-space-h2', text: '空闲链表法', level: 3 },
    { id: 'sec-ch6-space-h3', text: '位示图法', level: 3 },
    { id: 'sec-ch6-space-h4', text: '成组链接法', level: 3 },
    { id: 'sec-ch6-share', text: '6. 文件共享', level: 2 },
    { id: 'sec-ch6-share-h1', text: '基于索引结点的共享', level: 3 },
    { id: 'sec-ch6-share-h2', text: '基于符号链的共享', level: 3 },
    { id: 'sec-ch6-consist', text: '7. 数据一致性控制', level: 2 },
    { id: 'sec-ch6-consist-h1', text: '事务日志与崩溃恢复', level: 3 },
    { id: 'sec-ch6-consist-h2', text: '检查点机制', level: 3 },
    { id: 'sec-ch6-exercise', text: '8. 本章习题', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch6-fs',
      heading: '1. 文件和文件系统',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch6-fs-h1">文件的数据组成</h3>
          <p><strong>(1) 文件</strong>：定义——文件是指由创建者所定义的、具有文件名的若干相关元素的集合。分类——有结构文件：由若干记录构成的文件；无结构（流式）文件：由字节/字符组成的文件。文件属性：文件类型、长度、物理位置、建立时间等。示例：C:\\TEST.exe、C:\\个人简历.doc。</p>
          <p><strong>(2) 记录</strong>：定义——记录是一组相关数据项的集合，用于描述一个对象在某方面的属性。关键字：记录的唯一标志，由单个或组合数据项形成。分类——定长记录：记录长度固定；变长记录：记录长度不定。实例：张三，19 岁，男，95 分，78 分。</p>
          <p><strong>(3) 数据项</strong>：定义——数据项是有结构文件的基本单位，是数据组织中可以命名的最小逻辑单位，也称字段。每个数据项包括名称、数据类型、数据宽度等。分类——基本数据项：单个数据项；组合数据项：若干个数据项集。实例：姓名，性别。</p>
          <h4>文件、记录与数据项的层次关系</h4>
          <p>三者逐层包含：<strong>文件由记录组成，记录由数据项组成</strong>。例如“学生成绩文件”中，一条学生记录可以包含学号、姓名、专业、成绩等字段；学号可以作为关键字。无结构文件则不按记录字段组织，系统通常把它看作连续字节流。</p>
          <svg class="fig" viewBox="0 0 900 205" role="img" aria-label="文件、记录和数据项的层次关系">
            <g font-size="14" text-anchor="middle" style="font-family:var(--font)">
              <rect x="345" y="8" width="210" height="34" rx="8" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:2"/><text x="450" y="30" style="fill:var(--ink)" font-weight="700">学生成绩文件</text>
              <path d="M450 42 V62 M225 62 H675 M225 62 V80 M450 62 V80 M675 62 V80" fill="none" style="stroke:var(--ink-3);stroke-width:1.5"/>
              <rect x="145" y="80" width="160" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="370" y="80" width="160" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="595" y="80" width="160" height="34" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="225" y="102" style="fill:var(--ink)">记录 R₁</text><text x="450" y="102" style="fill:var(--ink)">记录 R₂</text><text x="675" y="102" style="fill:var(--ink)">记录 Rₙ</text>
              <path d="M225 114 V136 M450 114 V136 M675 114 V136" fill="none" style="stroke:var(--ink-3);stroke-width:1.4"/>
              <g font-size="12">
                <rect x="90" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/><rect x="185" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/><rect x="280" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/>
                <rect x="395" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/><rect x="490" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/>
                <rect x="620" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/><rect x="715" y="136" width="90" height="36" rx="5" style="fill:var(--panel-solid);stroke:var(--hairline)"/>
                <text x="135" y="159" style="fill:var(--ink)">学号</text><text x="230" y="159" style="fill:var(--ink)">姓名</text><text x="325" y="159" style="fill:var(--ink)">成绩…</text><text x="440" y="159" style="fill:var(--ink)">学号</text><text x="535" y="159" style="fill:var(--ink)">姓名…</text><text x="665" y="159" style="fill:var(--ink)">学号</text><text x="760" y="159" style="fill:var(--ink)">姓名…</text>
              </g>
              <text x="450" y="196" font-size="12" style="fill:var(--ink-3)">文件 → 多条记录 → 每条记录中的多个数据项（字段）</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-1　文件、记录、数据项的包含关系</p>
          <table class="tbl"><thead><tr><th>概念</th><th>层次</th><th>典型例子</th><th>理解重点</th></tr></thead><tbody><tr><td>文件</td><td>数据集合</td><td>学生成绩表</td><td>有文件名，是操作系统管理信息的基本对象</td></tr><tr><td>记录</td><td>文件内部</td><td>某一学生的完整信息</td><td>描述一个对象，可由关键字唯一标识</td></tr><tr><td>数据项</td><td>记录内部</td><td>学号、姓名、成绩</td><td>可命名的最小逻辑单位，也称字段</td></tr></tbody></table>
          <p><strong>定长与变长记录辨析：</strong>定长记录的每条记录长度相同，已知记录号即可通过固定偏移定位；变长记录长度不同，不能简单使用“记录号 × 固定长度”定位，通常需要顺序扫描或借助索引。记录长度是否固定，与文件是否有结构是两个不同维度。</p>

          <h3 id="sec-ch6-fs-h2">文件类型、文件系统与文件系统操作</h3>
          <p><strong>6.1.2 文件类型</strong>：</p>
          <table class="tbl">
            <thead><tr><th>分类方法</th><th>分类结果</th></tr></thead>
            <tbody>
              <tr><td>按用途分类</td><td>系统文件、用户文件、库文件</td></tr>
              <tr><td>按文件中数据形式分类</td><td>源文件、目标文件、可执行文件</td></tr>
              <tr><td>按存取控制属性</td><td>只执行文件、只读文件、读写文件</td></tr>
            </tbody>
          </table>
          <p><strong>文件系统</strong>：定义——文件系统是操作系统中负责管理和存取文件信息的软件机构，它是由管理文件所需的数据结构和相应的管理软件以及访问文件的一组操作组成。示例：NTFS、FAT32、HPFS、ext2、CDFS、ZFS、HFS。</p>
          <p><strong>文件系统模型</strong>（三层结构）：文件系统接口 → 对对象操纵和管理的软件集合 → 对象及其属性。示例：Linux 虚拟文件系统。</p>
          <h4>文件系统三层模型与 Linux VFS</h4>
          <p>三层模型可以理解为：最上层提供统一的文件操作接口；中间层完成目录检索、权限检查、文件分配和缓存等管理；最下层保存文件、目录及其属性等对象。Linux 的虚拟文件系统（VFS）把不同具体文件系统统一到一套接口之下，应用程序不必因为底层是 ext4、FAT 还是其他文件系统而更换调用方式。</p>
          <svg class="fig" viewBox="0 0 900 250" role="img" aria-label="Linux虚拟文件系统的典型层次">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <rect x="335" y="7" width="230" height="30" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><text x="450" y="27" style="fill:var(--ink)" font-weight="700">用户进程 / 应用程序</text>
              <path d="M450 37 V54" style="stroke:var(--ink-3);stroke-width:1.5"/>
              <rect x="300" y="56" width="300" height="30" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="450" y="76" style="fill:var(--ink)">系统调用接口（open / read / write / close）</text>
              <path d="M450 86 V103" style="stroke:var(--ink-3);stroke-width:1.5"/>
              <rect x="335" y="105" width="230" height="32" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:2"/><text x="450" y="126" style="fill:var(--ink)" font-weight="700">虚拟文件系统 VFS</text>
              <path d="M450 137 V153 M150 153 H750 M150 153 V168 M350 153 V168 M550 153 V168 M750 153 V168" fill="none" style="stroke:var(--ink-3);stroke-width:1.4"/>
              <rect x="85" y="168" width="130" height="30" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="285" y="168" width="130" height="30" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="485" y="168" width="130" height="30" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="685" y="168" width="130" height="30" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="150" y="188" style="fill:var(--ink)">ext4</text><text x="350" y="188" style="fill:var(--ink)">FAT</text><text x="550" y="188" style="fill:var(--ink)">NTFS</text><text x="750" y="188" style="fill:var(--ink)">其他文件系统</text>
              <path d="M150 198 V214 H750 V198 M450 214 V226" fill="none" style="stroke:var(--ink-3);stroke-width:1.4"/>
              <rect x="270" y="227" width="360" height="22" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="450" y="243" font-size="11" style="fill:var(--ink)">页缓存 / 块设备驱动 / 磁盘控制器与存储设备</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-2　VFS 将统一文件操作请求分派给具体文件系统，再经缓存和设备驱动访问存储设备</p>
          <p><strong>注意层次：</strong>VFS 不是磁盘上的一种文件系统格式，而是内核中的统一抽象层；ext4、FAT 等才是具体文件系统实现。页缓存用于减少重复磁盘 I/O，设备驱动负责把块 I/O 请求交给相应硬件。</p>

          <p><strong>6.1.4 文件系统操作</strong>——文件操作三部曲：打开文件、读写等文件操作、关闭文件。<strong>打开文件</strong>：核心工作是在内存设置对文件操作的相关数据结构，并将文件基本信息复制到内存。<strong>关闭文件</strong>：核心工作是删除在内存设置的文件数据结构，并将必要的文件修改信息刷新到磁盘。操作类型包括——文件操作：创建文件、删除文件、打开文件、关闭文件、截断文件、设置读写位置；目录操作：创建目录、删除目录、检索目录。</p>
          <h4>打开—读写—关闭：一次文件访问的完整过程</h4>
          <svg class="fig" viewBox="0 0 900 150" role="img" aria-label="文件打开、读写、关闭的过程">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="20" y="32" width="155" height="56" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="245" y="32" width="175" height="56" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><rect x="490" y="32" width="175" height="56" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="735" y="32" width="145" height="56" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="97" y="55" style="fill:var(--ink)">open(path)</text><text x="97" y="74" font-size="10" style="fill:var(--ink-3)">检索路径、检查权限</text>
              <text x="332" y="55" style="fill:var(--ink)">建立内存打开文件表</text><text x="332" y="74" font-size="10" style="fill:var(--ink-3)">返回文件描述符 / 句柄</text>
              <text x="577" y="55" style="fill:var(--ink)">read / write / seek</text><text x="577" y="74" font-size="10" style="fill:var(--ink-3)">维护偏移量，更新缓存</text>
              <text x="807" y="55" style="fill:var(--ink)">close()</text><text x="807" y="74" font-size="10" style="fill:var(--ink-3)">刷新修改并释放引用</text>
              <path d="M175 60 H245 M420 60 H490 M665 60 H735" style="stroke:var(--deck-accent);stroke-width:2"/>
              <text x="450" y="122" style="fill:var(--ink-2)">文件描述符是访问入口，不等同于文件本身的磁盘位置</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-3　文件操作的生命周期</p>
          <p><strong>为什么要先打开？</strong>路径名只用于定位文件；打开后，系统把文件对象、访问权限、当前读写位置等信息保存在内存数据结构中，并向进程返回一个句柄（如 Unix 文件描述符）。后续 read/write 通过句柄找到已打开文件对象。关闭文件时释放相应引用，并按文件系统策略把必要的脏数据和元数据写回外存。</p>
          <table class="tbl"><thead><tr><th>操作</th><th>作用</th><th>容易混淆之处</th></tr></thead><tbody><tr><td>删除文件</td><td>移除目录项，减少文件链接引用</td><td>不一定立即擦除数据块</td></tr><tr><td>截断文件</td><td>保留文件对象但缩短内容长度</td><td>不是删除文件名或目录项</td></tr><tr><td>设置读写位置</td><td>改变下一次读写的文件偏移量</td><td>不等于移动磁盘磁头</td></tr><tr><td>关闭文件</td><td>释放打开状态和引用，必要时写回修改</td><td>不等于删除文件</td></tr></tbody></table>

          `,
        },
      ],
    },
    {
      id: 'sec-ch6-logic',
      heading: '2. 文件的逻辑结构',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch6-logic-h1">基本概念</h3>
          <p><strong>如何设计文件结构</strong>：虚拟技术——逻辑文件、物理文件。<strong>逻辑文件</strong>：从用户观点出发看到的文件，其结构为文件的逻辑结构，是用户可以直接处理的数据及其结构，独立于文件的物理特性，又称文件组织。<strong>物理文件</strong>：从系统角度出发看到的文件，其结构为文件的存储结构/物理结构，是指文件在外存上的存储组织形式，与存储介质的存储性能、外存分配形式密切相关。<strong>逻辑文件到物理文件的映射</strong>：文件目录。</p>
          <h4>逻辑结构与物理结构是两个不同的问题</h4>
          <p>逻辑结构回答“用户把数据组织成什么样、怎样按记录访问”；物理结构回答“这些数据块实际放在磁盘哪里、如何找到”。二者通过目录项、FCB/索引结点中的分配信息衔接起来。<strong>逻辑顺序不等于磁盘块号连续</strong>：一个按记录顺序访问的逻辑文件，底层完全可能由链接分配或索引分配实现。</p>
          <svg class="fig" viewBox="0 0 900 150" role="img" aria-label="逻辑文件到磁盘物理块的映射链">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="15" y="32" width="155" height="55" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="205" y="32" width="155" height="55" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="395" y="32" width="155" height="55" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><rect x="585" y="32" width="145" height="55" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="765" y="32" width="120" height="55" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="92" y="54" style="fill:var(--ink)">路径名</text><text x="92" y="72" font-size="10" style="fill:var(--ink-3)">/home/a.txt</text><text x="282" y="54" style="fill:var(--ink)">目录项</text><text x="282" y="72" font-size="10" style="fill:var(--ink-3)">名字 → inode号</text><text x="472" y="54" style="fill:var(--ink)">FCB / inode</text><text x="472" y="72" font-size="10" style="fill:var(--ink-3)">属性 + 分配信息</text><text x="657" y="54" style="fill:var(--ink)">逻辑块映射</text><text x="657" y="72" font-size="10" style="fill:var(--ink-3)">连续 / 链接 / 索引</text><text x="825" y="54" style="fill:var(--ink)">物理块</text><text x="825" y="72" font-size="10" style="fill:var(--ink-3)">磁盘地址</text>
              <path d="M170 59 H205 M360 59 H395 M550 59 H585 M730 59 H765" style="stroke:var(--deck-accent);stroke-width:2"/><text x="450" y="126" style="fill:var(--ink-2)">从“名字”到“数据块”的定位链条</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-4　文件名、目录项、FCB/inode 与磁盘数据块之间的映射关系</p>

          <h3 id="sec-ch6-logic-h2">顺序文件、索引文件、索引顺序文件与直接文件</h3>
          <p><strong>6.2.2 顺序文件</strong>：<strong>什么是顺序文件</strong>——顺序文件中的记录按照一定的顺序存储和组织，如时间顺序、关键字顺序等；通常按顺序方式进行文件的读写。<strong>顺序文件的读写</strong>：设置读、写指针，指向下一条要读写记录的起始字节位置，读写指针在读写文件过程中自动变化。打开文件时读写指针分别指向文件中首字节位置（为 0）：<code>Wptr := 0; Rptr := 0</code>。后续读写文件时读写指针变化方式：变长记录 <code>Wptr := Wptr + Li; Rptr := Rptr + Li</code>（Li 为记录 i 长度）；定长记录 <code>Wptr := Wptr + L; Rptr := Rptr + L</code>（L 为记录长度）。<strong>特点</strong>：批量顺序存取效率非常高（例如每月工资计算）；查找或修改单条记录困难（记录变长，例如查找身份信息）；插入删除记录困难（记录变长，或须保序）。</p>
          <p><strong>6.2.3 索引文件</strong>：<strong>什么是索引文件</strong>——定长记录的顺序文件根据记录号可直接存取，因为其地址为 Ai = i × L（L 为记录长度，i 为记录号）；但根据记录的关键字、或对于变长记录文件，无法直接存取。设计思想：在顺序文件基础上增加索引表，其中存放每条记录的关键字（或记录号）与其文件位置的对应关系。索引表本身为定长记录结构，支持折半查找（关键字索引表(定长记录文件)示例见课件）。<strong>文件读写</strong>：首先根据索引表由关键字（记录号）找到记录在文件位置，然后调整读写指针，再进行记录读写，可折半查找。<strong>特点</strong>：支持记录直接存取；但索引表须占用额外存储空间，尤其当记录数量很大时。</p>
          <p><strong>索引顺序文件</strong>：<strong>什么是索引顺序文件</strong>——为降低索引表的存储开销，为一组记录在索引表中建立一个索引项，而非每条记录一条索引项；分组方式：按关键字分组，或直接按记录号分组。<strong>文件读写</strong>：首先根据索引表由关键字（记录号）找到记录所在组的文件起始位置，然后调整读写指针，再顺序读写记录，直到找到所要读写的记录。<strong>特点</strong>：支持记录直接存取；大大降低索引表的存储空间和 I/O、计算开销。</p>
          <p><strong>6.2.4 直接文件</strong>：<strong>什么是直接文件（HASH 文件）</strong>——直接根据记录的关键字（记录号），经简单计算得到记录在文件的位置。计算方式：Ai = HASH(i)（针对记录号）；Ai = HASH(key)（针对关键字）。<strong>文件读写</strong>：首先根据 HASH 函数由关键字（记录号）计算记录在文件起始位置，然后调整读写指针，再读写。<strong>特点</strong>：支持记录直接存取；摆脱索引表，存储空间和 I/O、计算开销大幅降低。</p>
          <h4>四种逻辑文件结构放在一起比较</h4>
          <svg class="fig" viewBox="0 0 900 210" role="img" aria-label="顺序、索引、索引顺序和直接文件的组织示意">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <text x="110" y="17" style="fill:var(--ink)" font-weight="700">顺序文件</text><rect x="20" y="30" width="180" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="110" y="53" style="fill:var(--ink)">R1 → R2 → R3 → R4</text><text x="110" y="85" style="fill:var(--ink-3)">逐条扫描</text>
              <text x="335" y="17" style="fill:var(--ink)" font-weight="700">索引文件</text><rect x="245" y="30" width="180" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="335" y="45" style="fill:var(--ink)">索引表 key → 地址</text><text x="335" y="59" font-size="10" style="fill:var(--ink-3)">每条记录一个索引项</text><path d="M335 66 V95" style="stroke:var(--deck-accent);stroke-width:1.6"/><rect x="260" y="95" width="150" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="335" y="114" style="fill:var(--ink)">目标记录 Rk</text><text x="335" y="143" style="fill:var(--ink-3)">先查索引，再定位</text>
              <text x="560" y="17" style="fill:var(--ink)" font-weight="700">索引顺序文件</text><rect x="470" y="30" width="180" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="560" y="45" style="fill:var(--ink)">组索引：组首关键字</text><text x="560" y="59" font-size="10" style="fill:var(--ink-3)">每组一个索引项</text><path d="M560 66 V95" style="stroke:var(--deck-accent);stroke-width:1.6"/><rect x="485" y="95" width="150" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="560" y="114" style="fill:var(--ink)">组内顺序查找</text><text x="560" y="143" style="fill:var(--ink-3)">先定位组，再扫描</text>
              <text x="785" y="17" style="fill:var(--ink)" font-weight="700">直接 / HASH 文件</text><rect x="700" y="30" width="170" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="785" y="45" style="fill:var(--ink)">key → HASH(key)</text><text x="785" y="59" font-size="10" style="fill:var(--ink-3)">计算目标地址</text><path d="M785 66 V95" style="stroke:var(--deck-accent);stroke-width:1.6"/><rect x="715" y="95" width="140" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="785" y="114" style="fill:var(--ink)">目标桶 / 地址</text><text x="785" y="143" style="fill:var(--ink-3)">计算后定位</text>
              <path d="M20 165 H880" style="stroke:var(--hairline);stroke-width:1"/><text x="450" y="190" style="fill:var(--ink-2)">顺序扫描 ｜ 查索引项 ｜ 查组索引后组内扫描 ｜ 哈希计算</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-5　四种逻辑文件结构的访问路径</p>
          <table class="tbl"><thead><tr><th>逻辑结构</th><th>组织方式</th><th>查找特点</th><th>主要优点</th><th>主要代价</th></tr></thead><tbody><tr><td>顺序文件</td><td>记录按某种次序排列</td><td>通常从前向后扫描</td><td>批量顺序处理效率高</td><td>单条查找、插入和删除不方便</td></tr><tr><td>索引文件</td><td>每条记录对应索引项</td><td>先查索引表，再定位记录</td><td>支持按关键字直接定位</td><td>索引表占空间且需要维护</td></tr><tr><td>索引顺序文件</td><td>记录分组，每组一个索引项</td><td>先找组，再在组内顺序查找</td><td>索引空间和查找速度之间折中</td><td>组内仍需扫描</td></tr><tr><td>直接文件</td><td>关键字经 HASH 映射到地址</td><td>计算地址后定位</td><td>平均查找快，不必保存完整索引表</td><td>需要处理哈希冲突</td></tr></tbody></table>
          <p><strong>小例子：顺序文件读写指针。</strong>若三条变长记录长度分别为 12B、20B、8B，文件起始偏移为 0，则记录起始位置依次为 0、12、32，读完第三条后指针到 40。若记录定长为 16B，则第 i 条记录（从 0 开始编号）的起始偏移可直接算为 <code>i × 16</code>。</p>
          <p><strong>索引顺序文件的例子：</strong>假设记录按学号排序，每 100 条为一组，索引表只记录每组的首学号。查找学号 20261234 时，先在组索引中定位其所属区间，再从该组第一条记录开始顺序查找；它比“每条记录都建索引”节省索引空间，但比单纯顺序扫描少查很多记录。</p>
          <p><strong>直接文件的边界：</strong>HASH(key) 可能把不同关键字映射到同一地址，这称为哈希冲突。实际系统需要溢出区、链式桶或探测等冲突处理方法。因此“直接定位”不等于任何情况下都只需一次访问。</p>
          <p><strong>特别辨析：</strong>本节的“顺序文件”属于<strong>逻辑组织方式</strong>；下一节的“连续分配”属于<strong>物理存储方式</strong>。两者名称相近，但不是同一个概念，也不能据此认为逻辑顺序文件一定连续占用磁盘块。</p>

          `,
        },
      ],
    },
    {
      id: 'sec-ch6-alloc',
      heading: '3. 文件的物理结构：外存分配方式',
      blocks: [
        {
          type: 'html',
          html: `
          <p>磁盘上的文件的物理结构建立在磁盘格式化之上——磁盘格式化：(1) 设置磁盘块大小；(2) 为磁盘块编号。</p>
          <h4>磁盘、磁道、扇区与磁盘块</h4>
          <p>磁盘表面划分为若干同心圆磁道（track），每条磁道又划分为多个扇区（sector）。文件系统通常不直接以单个扇区为最小管理单位，而是把一个或多个扇区组织成<strong>磁盘块/簇</strong>，并为这些块编号。格式化时确定块大小和块号，后续文件分配算法就围绕这些块号进行。</p>
          <svg class="fig" viewBox="0 0 900 190" role="img" aria-label="磁盘磁道、扇区和磁盘块示意">
            <g transform="translate(155 90)" text-anchor="middle" style="font-family:var(--font)"><circle r="76" style="fill:var(--panel-2);stroke:var(--ink-3);stroke-width:1.3"/><circle r="55" fill="none" style="stroke:var(--ink-3);stroke-width:1.1"/><circle r="34" fill="none" style="stroke:var(--ink-3);stroke-width:1.1"/><circle r="14" fill="none" style="stroke:var(--ink-3);stroke-width:1.1"/><path d="M0 -76 V76 M-76 0 H76 M-54 -54 L54 54 M-54 54 L54 -54" fill="none" style="stroke:var(--ink-3);stroke-width:1"/><circle r="6" style="fill:var(--ink-3)"/></g>
            <g font-size="13" style="font-family:var(--font)"><path d="M220 40 L315 25" fill="none" style="stroke:var(--deck-accent);stroke-width:1.7"/><text x="325" y="29" style="fill:var(--ink)">磁道 Track：同一半径上的圆环</text><path d="M220 80 L315 80" fill="none" style="stroke:var(--deck-accent);stroke-width:1.7"/><text x="325" y="85" style="fill:var(--ink)">扇区 Sector：磁道上的一段弧</text><rect x="330" y="115" width="82" height="32" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="412" y="115" width="82" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="494" y="115" width="82" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="371" y="136" text-anchor="middle" style="fill:var(--ink)">块 0</text><text x="453" y="136" text-anchor="middle" style="fill:var(--ink)">块 1</text><text x="535" y="136" text-anchor="middle" style="fill:var(--ink)">块 2</text><text x="620" y="128" style="fill:var(--ink-2)">文件系统按块号</text><text x="620" y="147" style="fill:var(--ink-2)">分配和回收空间</text><text x="450" y="180" font-size="11" style="fill:var(--ink-3)">逻辑块号是文件系统管理视角，不等同于物理磁头位置</text></g>
          </svg>
          <p class="fig-cap">图 6-6　磁道、扇区与文件系统管理的磁盘块</p>

          <h3 id="sec-ch6-alloc-h1">连续分配</h3>
          <p><strong>什么是连续分配：顺序文件</strong>——要求为每个文件分配一组相邻接的磁盘块，且文件的逻辑记录的顺序与所存储磁盘块的块号顺序一致。所形成的文件结构称顺序文件结构，物理文件称为顺序文件。<strong>特点</strong>：</p>
          <ul>
            <li>顺序访问容易——通常它们位于一条磁道上，在进行读/写时不必移动磁头，仅当访问到一条磁道的最后一个盘块后才需要移到下一条磁道，于是又去连续地读/写多个盘块；</li>
            <li>顺序访问速度快；</li>
            <li>要求连续的存储空间；</li>
            <li>必须事先知道文件长度。</li>
          </ul>
          <h3 id="sec-ch6-alloc-h2">链接分配（隐式链接与显式链接 FAT）</h3>
          <svg class="fig" viewBox="0 0 900 145" role="img" aria-label="连续分配的磁盘块示意">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)"><text x="450" y="17" style="fill:var(--ink)" font-weight="700">磁盘块号</text>
              <rect x="35" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="59" y="53" style="fill:var(--ink)">0</text><rect x="87" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="111" y="53" style="fill:var(--ink)">1</text><rect x="139" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="163" y="53" style="fill:var(--ink)">2</text><rect x="191" y="30" width="48" height="36" rx="4" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="215" y="53" style="fill:var(--ink)">3</text><rect x="243" y="30" width="48" height="36" rx="4" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="267" y="53" style="fill:var(--ink)">4</text><rect x="295" y="30" width="48" height="36" rx="4" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="319" y="53" style="fill:var(--ink)">5</text><rect x="347" y="30" width="48" height="36" rx="4" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="371" y="53" style="fill:var(--ink)">6</text><rect x="399" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="423" y="53" style="fill:var(--ink)">7</text><rect x="451" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="475" y="53" style="fill:var(--ink)">8</text><rect x="503" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="527" y="53" style="fill:var(--ink)">9</text><rect x="555" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="579" y="53" style="fill:var(--ink)">10</text><rect x="607" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="631" y="53" style="fill:var(--ink)">11</text><rect x="659" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="683" y="53" style="fill:var(--ink)">12</text><rect x="711" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="735" y="53" style="fill:var(--ink)">13</text><rect x="763" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="787" y="53" style="fill:var(--ink)">14</text><rect x="815" y="30" width="48" height="36" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="839" y="53" style="fill:var(--ink)">15</text>
              <path d="M191 72 V86 H395 V72" fill="none" style="stroke:var(--deck-accent);stroke-width:2"/><text x="293" y="107" style="fill:var(--ink)">文件 A：起始块 3，长度 4 块</text><text x="450" y="134" font-size="11" style="fill:var(--ink-3)">逻辑块 0、1、2、3 分别映射到物理块 3、4、5、6</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-7　连续分配：文件占用一段相邻的磁盘块</p>
          <p><strong>地址计算：</strong>若文件起始物理块号为 <code>start</code>，逻辑块号从 0 开始，则 <code>physical = start + logical</code>。例如文件 A 从块 3 开始、占 4 块，逻辑块 2 对应物理块 5。目录只需记录起始块和长度即可。</p>
          <p><strong>为什么快？</strong>连续块的物理位置相邻，顺序读写时通常减少寻道；而且知道起始块后可直接计算第 n 个逻辑块的位置。缺点是必须找到足够长的连续空闲区，文件增长时也可能因后续空间已被占用而搬迁或重新分配。</p>
          <table class="tbl"><thead><tr><th>优点</th><th>缺点</th></tr></thead><tbody><tr><td>顺序访问快；支持逻辑块随机定位；元数据简单（起始块 + 长度）</td><td>需要连续空闲区；易产生外部碎片；通常要预估文件长度；动态增长困难</td></tr></tbody></table>

          <p><strong>基本思想</strong>：采用离散分配思想，为每个文件分配一组不相邻接的磁盘块，且文件的逻辑记录的顺序与所存储磁盘块的块号顺序可不一致。核心问题：如何设计数据结构，记录文件分配到的磁盘块信息？</p>
          <p><strong>(1) 隐式链接：链接文件</strong>——采用单链表结构，各磁盘块存储指向下个磁盘块的块号（文件内容末尾附带「25 (指针, 下个磁盘块号)」这样的指针）。所形成的文件结构称链接文件结构，物理文件称为链接文件。<strong>特点</strong>：</p>
          <ul>
            <li>提高了磁盘空间利用率，不存在外部碎片问题；</li>
            <li>有利于文件插入和删除；</li>
            <li>有利于文件动态增长和减小；</li>
            <li>存取速度慢，不适于随机存取；</li>
            <li>可靠性容错性差，如指针出错；</li>
            <li>更多的寻道次数和寻道时间；</li>
            <li>链接指针占用一定的空间。</li>
          </ul>

          <h4>隐式链接：指针就放在数据块中</h4>
          <svg class="fig" viewBox="0 0 900 145" role="img" aria-label="隐式链接分配的磁盘块链">
            <g font-size="11" text-anchor="middle" style="font-family:var(--font)">
              <rect x="25" y="32" width="145" height="62" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="97" y="55" style="fill:var(--ink)" font-weight="700">块 9</text><text x="97" y="76" style="fill:var(--ink-3)">数据 + 指针 16</text><rect x="203" y="32" width="145" height="62" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="275" y="55" style="fill:var(--ink)" font-weight="700">块 16</text><text x="275" y="76" style="fill:var(--ink-3)">数据 + 指针 1</text><rect x="381" y="32" width="145" height="62" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="453" y="55" style="fill:var(--ink)" font-weight="700">块 1</text><text x="453" y="76" style="fill:var(--ink-3)">数据 + 指针 10</text><rect x="559" y="32" width="145" height="62" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="631" y="55" style="fill:var(--ink)" font-weight="700">块 10</text><text x="631" y="76" style="fill:var(--ink-3)">数据 + 指针 25</text><rect x="737" y="32" width="145" height="62" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="809" y="55" style="fill:var(--ink)" font-weight="700">块 25</text><text x="809" y="76" style="fill:var(--ink-3)">数据 + EOF</text>
              <path d="M170 63 H203 M348 63 H381 M526 63 H559 M704 63 H737" style="stroke:var(--deck-accent);stroke-width:2"/><text x="450" y="126" style="fill:var(--ink-3)">目录项保存首块号；沿指针逐块找到后续数据</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-8　隐式链接：每个数据块保存下一块的块号</p>
          <p><strong>读第 k 个逻辑块：</strong>必须从首块开始，沿指针走 k 次；因此适合顺序读写，不适合频繁跳到文件中间。删除或插入时只需调整链指针，文件可以分散存放，也不要求预先知道最终长度。</p>
          <p><strong>(2) 显式链接</strong>——设置文件分配表（File Allocation Table, FAT），集中存储所有的磁盘块号信息。示例：文件 A 占据磁盘块 4, 6, 11；文件 B 占据磁盘块 9, 10, 5。FAT 表是磁盘块号（簇号）数组，核心是<strong>单链表的集中存储</strong>。</p>
          <h4>FAT：把链表指针集中放进文件分配表</h4>
          <p>FAT 没有改变“一个文件由若干离散块串成链”的基本思想，只是把原来散落在每个数据块里的下一块指针集中保存到 FAT 数组中。目录项保存首簇号，FAT[簇号] 给出下一簇号；特殊值表示文件结束、空闲或坏簇。</p>
          <svg class="fig" viewBox="0 0 900 185" role="img" aria-label="FAT表集中保存文件A和文件B的簇链">
            <g font-size="11" text-anchor="middle" style="font-family:var(--font)">
              <rect x="25" y="30" width="155" height="50" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="25" y="105" width="155" height="50" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="102" y="50" style="fill:var(--ink)">目录项 A</text><text x="102" y="68" style="fill:var(--ink-2)">首簇号 = 4</text><text x="102" y="125" style="fill:var(--ink)">目录项 B</text><text x="102" y="143" style="fill:var(--ink-2)">首簇号 = 9</text>
              <rect x="300" y="15" width="300" height="155" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><text x="450" y="35" style="fill:var(--ink)" font-weight="700">FAT 数组（部分表项）</text>
              <g style="fill:var(--ink-2)"><text x="380" y="59">FAT[4]</text><text x="520" y="59">6</text><text x="380" y="80">FAT[6]</text><text x="520" y="80">11</text><text x="380" y="101">FAT[11]</text><text x="520" y="101">EOF</text><text x="380" y="122">FAT[9]</text><text x="520" y="122">10</text><text x="380" y="143">FAT[10]</text><text x="520" y="143">5</text><text x="380" y="164">FAT[5]</text><text x="520" y="164">EOF</text></g>
              <path d="M180 55 H300 M180 130 H300" style="stroke:var(--deck-accent);stroke-width:1.7"/><text x="755" y="62" style="fill:var(--ink)">A：4 → 6 → 11 → EOF</text><text x="755" y="137" style="fill:var(--ink)">B：9 → 10 → 5 → EOF</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-9　FAT 把文件的链式分配关系集中记录在数组中</p>
          <p><strong>为什么 FAT 比隐式链接更适合随机访问？</strong>如果 FAT 已缓存到内存，系统可以在内存中快速沿 FAT 表项追踪逻辑块链，不必为读取每个指针都额外访问磁盘上的数据块；但从链首走到第 k 簇仍可能需要经过前面的表项，所以它并不是严格意义上的 O(1) 直接寻址。</p>
          <table class="tbl"><thead><tr><th>比较点</th><th>隐式链接</th><th>显式链接 FAT</th></tr></thead><tbody><tr><td>指针存放位置</td><td>每个数据块内部</td><td>集中存放在 FAT 表</td></tr><tr><td>随机访问</td><td>从首块沿磁盘指针逐块走</td><td>FAT 可缓存到内存，仍需沿链计算</td></tr><tr><td>共同点</td><td colspan="2">均为离散分配，无连续分配所要求的外部碎片，文件增长较灵活</td></tr></tbody></table>

          <p><strong>FAT 分类</strong>：FAT12——12 位磁盘块号 [0, 2<sup>12</sup>−1]；FAT16——16 位磁盘块号 [0, 2<sup>16</sup>−1]；FAT32——32 位磁盘块号 [0, 2<sup>32</sup>−1]。</p>
          <p><strong>FAT 表的磁盘空间管理能力</strong>：</p>
          <table class="tbl">
            <thead><tr><th>类型</th><th>课件算例中的 FAT 表空间</th><th>簇大小</th><th>可管理的数据区容量</th></tr></thead>
            <tbody>
              <tr><td>FAT12</td><td>1.5 × 4K = 6K</td><td>0.5K / 1K</td><td>2M / 4M</td></tr>
              <tr><td>FAT16</td><td>2 × 64K = 128K</td><td>1K / 4K / 16K / 32K / 64K</td><td>64M / 256M / 1G / 2G / 4G</td></tr>
              <tr><td>FAT32</td><td>4 × 4G = 16G</td><td>1K</td><td>4T</td></tr>
              <tr><td>FAT32</td><td>4 × 4M = 16M</td><td>1K / 4K</td><td>4G / 16G</td></tr>
              <tr><td>FAT32</td><td>4 × 16M = 64M</td><td>4K</td><td>64G</td></tr>
            </tbody>
          </table>
          <p><strong>表格怎么读：</strong>FAT 表空间约等于“表项数量 × 每个表项占用字节数”；可管理的数据区容量约等于“簇数量 × 每簇大小”。FAT12 每项约 12 bit（两个表项打包约占 3B），FAT16 每项 2B，FAT32 每项按 4B 计算。表中是课件用于说明表项宽度、簇大小与可管理容量关系的理论算例；实际 FAT32 会保留部分表项编码，并受具体实现和格式化参数限制，不能把 2³² 个值全部当成可用数据簇号。</p>
          <p class="fig-cap">（课件原表 FAT32 一栏给出多种口径：4×4M = 16M、4×16M = 64M 等，上表按课件原样归纳主要口径。）</p>
          <h3 id="sec-ch6-alloc-h3">索引分配（UNIX 混合索引 / openEuler Ext4）</h3>
          <p><strong>什么是索引分配：索引文件</strong>——为每个文件设置索引表，存储其分配到的磁盘块号。所形成的文件结构称索引文件结构，物理文件称为索引文件。</p>
          <p><strong>单级索引：索引表的存储空间</strong>——假设磁盘块尺寸为 4KB，磁盘块号为 32bits，则每个磁盘块可以存储磁盘块号的数量为 4K/4 = 1K 个；而单级索引支持的文件尺寸为 1K × 4K = 4M。即小于 4M 文件的索引表只占 1 磁盘块。</p>
          <p><strong>二级和多级索引</strong>——对于索引表的存储，也采用索引表来记录其所占用的磁盘块号，从而形成二级索引。二级索引支持的文件尺寸为 1K × 1K × 4K = 4G；索引表占用空间 4K + 1K×4K。</p>
          <h4>单级索引与多级索引的层次</h4>
          <svg class="fig" viewBox="0 0 900 195" role="img" aria-label="单级索引和二级索引的地址映射">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <text x="220" y="17" style="fill:var(--ink)" font-weight="700">单级索引</text><rect x="105" y="28" width="230" height="34" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="220" y="50" style="fill:var(--ink)">索引块：最多 1K 个块号</text><path d="M220 62 V82 M70 82 H370 M70 82 V99 M170 82 V99 M270 82 V99 M370 82 V99" fill="none" style="stroke:var(--deck-accent);stroke-width:1.4"/>
              <rect x="35" y="99" width="70" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="135" y="99" width="70" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="235" y="99" width="70" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="335" y="99" width="70" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="70" y="118" style="fill:var(--ink)">数据块</text><text x="170" y="118" style="fill:var(--ink)">数据块</text><text x="270" y="118" style="fill:var(--ink)">数据块</text><text x="370" y="118" style="fill:var(--ink)">…</text><text x="220" y="154" style="fill:var(--ink-2)">1K × 4KB = 4MB</text>
              <text x="665" y="17" style="fill:var(--ink)" font-weight="700">二级索引</text><rect x="565" y="28" width="200" height="32" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="665" y="49" style="fill:var(--ink)">一级索引块</text><path d="M665 60 V78 M585 78 H745 M585 78 V94 M665 78 V94 M745 78 V94" fill="none" style="stroke:var(--deck-accent);stroke-width:1.4"/><rect x="540" y="94" width="90" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="620" y="94" width="90" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><rect x="700" y="94" width="90" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="585" y="113" font-size="10" style="fill:var(--ink)">二级索引块</text><text x="665" y="113" font-size="10" style="fill:var(--ink)">二级索引块</text><text x="745" y="113" font-size="10" style="fill:var(--ink)">…</text><text x="665" y="154" style="fill:var(--ink-2)">1K × 1K × 4KB = 4GB</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-10　索引表也可以再被索引，形成多级索引</p>
          <p><strong>计算步骤不要跳：</strong>4KB = 4096B；块号 32 bit = 4B；一个索引块可容纳 4096 ÷ 4 = 1024 = 1K 个块号。单级索引能指向 1K 个数据块，所以最大数据量为 1K × 4KB = 4MB；二级索引有 1K 个二级索引块，每个再指向 1K 个数据块，所以为 1K × 1K × 4KB = 4GB。</p>

          <p><strong>混合索引分配方式（UNIX System V）</strong>——混合使用直接磁盘块号、各级索引表，从而可以既支持小文件的存储，也可以支持大文件的存储；达到降低索引表存储空间和同时支持大中小文件的目的。索引结点（i_node）中：直接地址 10 个（i.addr(0)～i.addr(9)）、一次间接地址、二次间接地址、三次间接地址（i.addr(12)）。</p>
          <svg class="fig" viewBox="0 0 900 240" role="img" aria-label="UNIX 混合索引：i_node 的直接地址与三级间接地址">
            <g font-size="13" text-anchor="middle" style="font-family:var(--font)">
              <g style="fill:var(--panel-solid);stroke:var(--deck-accent)" stroke-width="1.8">
                <rect x="60" y="40" width="150" height="170" rx="10"/>
              </g>
              <text x="135" y="30" style="fill:var(--ink)" font-weight="700">索引结点 i_node</text>
              <g style="fill:var(--ink-2)">
                <text x="135" y="68">i.addr(0)  直接地址</text>
                <text x="135" y="90">…</text>
                <text x="135" y="112">i.addr(9)  直接地址</text>
                <text x="135" y="134">i.addr(10) 一次间接</text>
                <text x="135" y="156">i.addr(11) 二次间接</text>
                <text x="135" y="178">i.addr(12) 三次间接</text>
              </g>
              <g style="fill:var(--panel-2);stroke:var(--hairline)">
                <rect x="300" y="52" width="140" height="30" rx="8"/>
                <rect x="300" y="126" width="140" height="30" rx="8"/>
                <rect x="300" y="176" width="140" height="30" rx="8"/>
              </g>
              <g style="fill:var(--ink-2)" font-size="12.5">
                <text x="370" y="72">10 个磁盘块号</text>
                <text x="370" y="146">1K 个磁盘块号</text>
                <text x="370" y="196">1K×1K 个磁盘块号</text>
              </g>
              <g style="stroke:var(--ink-3)" stroke-width="1.4" fill="none">
                <path d="M210,60 L300,64"/>
                <path d="M210,130 L300,140"/>
                <path d="M210,175 L300,188"/>
              </g>
              <text x="700" y="146" style="fill:var(--ink)" font-weight="700">混合索引分配方式支持的文件尺寸（4KB 块、32bits 块号）：</text>
              <text x="700" y="168" style="fill:var(--ink-2)" font-size="12.5" text-anchor="middle">直接：10×4K = 40K</text>
              <text x="700" y="186" style="fill:var(--ink-2)" font-size="12.5" text-anchor="middle">一次间接：1K×4K = 4M，总计 40K + 4M</text>
              <text x="700" y="204" style="fill:var(--ink-2)" font-size="12.5" text-anchor="middle">二次间接：1K×1K×4K = 4G，总计 40K + 4M + 4G</text>
              <text x="700" y="222" style="fill:var(--ink-2)" font-size="12.5" text-anchor="middle">三次间接：1K×1K×1K×4K = 4T，总计 40K + 4M + 4G + 4T</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-1　UNIX System V 混合索引分配：i_node 直接地址 + 一/二/三次间接地址</p>
          <p><strong>openEuler 的 Ext4 混合索引（按本章教学模型理解）</strong>：这一部分沿用 UNIX System V 的经典 inode 结构，混合使用 10 个直接地址、一次间接、二次间接和三次间接地址。小文件优先使用 inode 中的直接地址；文件增大后，再逐级使用间接索引块，避免所有文件一开始就承担完整索引表的开销。</p>
          <p><strong>实现层面的辨析：</strong>课件中的“直接块 + 单/双/三级间接块”是经典 UNIX 索引分配模型。现代 Linux ext4 对启用 extents 特性的普通文件通常使用<strong>extent tree（区段树）</strong>描述逻辑块到物理块的映射：一个 extent 用“起始块 + 连续块数”描述一段连续空间，多个 extent 再组织成树。不要把课件中的经典间接索引图误认为现代 ext4 唯一的实际磁盘布局。考试按本节给出的教学模型计算；拓展实现可参阅 <a href="https://docs.kernel.org/filesystems/ext4/ifork.html">Linux 内核 ext4 文档：The Contents of inode.i_block</a>。</p>
          <p><strong>索引分配的特点</strong>：即能顺序存取，又能随机存取；满足了文件动态增长、插入删除的要求；能充分利用外存空间；较多的寻道次数和寻道时间；索引表本身带来了系统开销（如内外存空间、存取时间）。</p>
          <table class="tbl"><thead><tr><th>物理分配方式</th><th>定位第 k 块</th><th>外部碎片</th><th>文件增长</th><th>主要额外开销</th></tr></thead><tbody><tr><td>连续分配</td><td>起始块 + k</td><td>可能产生</td><td>受后续连续空间限制</td><td>可能搬迁文件</td></tr><tr><td>隐式链接</td><td>从首块沿指针走 k 次</td><td>没有</td><td>灵活</td><td>指针占空间，随机访问慢</td></tr><tr><td>显式链接 FAT</td><td>沿 FAT 链追踪</td><td>没有</td><td>灵活</td><td>FAT 表占空间，表损坏影响大</td></tr><tr><td>索引分配</td><td>查索引表第 k 项</td><td>没有</td><td>灵活</td><td>索引块占空间，可能多一次 I/O</td></tr></tbody></table>
          <p><strong>三种分配方式的共同辨析：</strong>连续分配用“起点 + 长度”描述连续区域；链接分配用“下一块指针”把离散块串起来；索引分配用“索引表”集中记录离散块号。它们都在解决同一个问题：如何把文件逻辑块号映射到磁盘物理块号。</p>

          `,
        },
      ],
    },
    {
      id: 'sec-ch6-dir',
      heading: '4. 目录管理',
      blocks: [
        {
          type: 'html',
          html: `
          <p><strong>对文件目录管理的基本要求</strong>：「按名存取」（逻辑文件名称）；提高文件目录检索速度；文件共享；允许文件重名。</p>
          <h3 id="sec-ch6-dir-h1">文件控制块（FCB）与索引结点</h3>
          <p><strong>6.4.1 文件控制块</strong>（FCB, File Control Block）：<strong>什么是文件控制块</strong>——描述文件信息（文件属性）的数据结构，操作系统据此管理和读写文件。<strong>文件控制块包含的信息</strong>：</p>
          <ul>
            <li><strong>基本信息类</strong>：文件名、文件物理位置、文件逻辑结构、文件物理结构；</li>
            <li><strong>存取控制信息类</strong>：各类用户（文件主、核准用户等）存取权限；</li>
            <li><strong>使用信息类</strong>：文件的建立、修改、访问的日期时间，文件当前使用信息。</li>
          </ul>
          <p><strong>MS-DOS 的文件控制块</strong>（FAT16）：文件名、扩展名、属性(5bits)、时间、日期、文件尺寸、首块号等字段按字节位排列（0-7 文件名、8-10 扩展名、11 属性、22-23 时间、24-25 日期、26-27 首块号、28-31 文件尺寸等）。</p>
          <h4>MS-DOS FAT12/16 目录项的 32 字节布局</h4>
          <table class="tbl"><thead><tr><th>字节偏移</th><th>长度</th><th>字段</th><th>作用</th></tr></thead><tbody>
            <tr><td>0–7</td><td>8B</td><td>文件名</td><td>主文件名，按 8.3 格式保存</td></tr><tr><td>8–10</td><td>3B</td><td>扩展名</td><td>文件类型后缀</td></tr><tr><td>11</td><td>1B</td><td>属性</td><td>只读、隐藏、系统、卷标、目录、归档等属性位</td></tr><tr><td>12–21</td><td>10B</td><td>保留</td><td>为其他字段或扩展用途预留</td></tr><tr><td>22–23</td><td>2B</td><td>时间</td><td>最后修改时间</td></tr><tr><td>24–25</td><td>2B</td><td>日期</td><td>最后修改日期</td></tr><tr><td>26–27</td><td>2B</td><td>首簇号</td><td>文件数据链的起点</td></tr><tr><td>28–31</td><td>4B</td><td>文件尺寸</td><td>文件长度（字节）</td></tr>
          </tbody></table>
          <p><strong>辨析属性字段：</strong>目录项中的属性字段占 1 字节（8 bit），其中具体使用哪些属性位是另一回事；不能把“使用了 5 个属性位”误读成整个属性字段只占 5 bit。上述字段总长为 32 字节。</p>

          <p><strong>文件目录</strong>：可看作是文件控制块数组。检索效率问题——FCB 中大量信息在检索中无用，但是占用 I/O 带宽和存储空间。</p>
          <p><strong>索引结点（i_node）</strong>：UNIX 系统将 FCB 中的<strong>文件名</strong>和文件的<strong>其余属性信息</strong>分开——前者用于组成文件目录，后者形成索引结点；两者之间通过索引结点编号相连。示例目录：test → 289，passwd.txt → 14，a.zip → 34，各自指向对应的索引结点。</p>
          <p><strong>内存索引结点和磁盘索引结点</strong>：<strong>磁盘索引结点</strong>——存放在磁盘，存储除文件名外的文件属性信息。<strong>内存索引结点</strong>——存放在内存，除包含复制的磁盘索引结点信息外，还有 (I) 索引结点编号、状态、访问计数；(II) 文件所属文件系统的逻辑设备号、链接指针。</p>
          <h4>目录项与 inode：文件名和文件属性分开保存</h4>
          <svg class="fig" viewBox="0 0 900 185" role="img" aria-label="多个目录名通过硬链接指向同一个inode">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="25" y="20" width="300" height="145" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="175" y="42" style="fill:var(--ink)" font-weight="700">目录文件：名称 → inode 编号</text><path d="M40 53 H310 M40 90 H310 M40 127 H310" style="stroke:var(--hairline)"/>
              <text x="105" y="77" style="fill:var(--ink)">test</text><text x="255" y="77" style="fill:var(--ink)">14</text><text x="105" y="114" style="fill:var(--ink)">passwd.txt</text><text x="255" y="114" style="fill:var(--ink)">14</text><text x="105" y="151" style="fill:var(--ink)">pwd.txt</text><text x="255" y="151" style="fill:var(--ink)">14</text>
              <path d="M325 77 H405 V91 H500 M325 114 H430 V91 H500 M325 151 H455 V91 H500" fill="none" style="stroke:var(--deck-accent);stroke-width:1.7"/>
              <rect x="500" y="58" width="160" height="66" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><text x="580" y="83" style="fill:var(--ink)" font-weight="700">inode 14</text><text x="580" y="105" font-size="10" style="fill:var(--ink-3)">链接计数 = 3</text>
              <path d="M660 91 H735" style="stroke:var(--ink-3);stroke-width:1.5"/><rect x="735" y="58" width="140" height="66" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="805" y="83" style="fill:var(--ink)">同一份文件</text><text x="805" y="105" font-size="10" style="fill:var(--ink-3)">数据块</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-11　目录项只保存名字和 inode 编号；多个名字可以指向同一个 inode</p>
          <table class="tbl"><thead><tr><th>项目</th><th>传统 FCB</th><th>索引结点 inode</th></tr></thead><tbody>
            <tr><td>文件名</td><td>通常包含在 FCB 中</td><td>通常保存在目录项中，不属于 inode 本身</td></tr><tr><td>文件属性</td><td>包含</td><td>包含，如类型、权限、所有者、大小、时间戳</td></tr><tr><td>数据位置</td><td>包含物理位置或分配信息</td><td>包含数据块/extent 等映射信息</td></tr><tr><td>共享关系</td><td>通常通过目录项或系统机制实现</td><td>多个目录项可引用同一个 inode，链接计数记录引用数</td></tr>
          </tbody></table>
          <p><strong>磁盘 inode 与内存 inode 不要混淆：</strong>磁盘 inode 是持久化的文件元数据；内存 inode 是内核为正在使用的 inode 建立的运行时对象，除磁盘信息副本外，还会保存状态、引用/访问计数、所属文件系统设备号和内核链表指针等管理信息。</p>

          <h3 id="sec-ch6-dir-h2">目录结构</h3>
          <p><strong>(1) 单级目录结构</strong>：整个文件系统中只建立一张目录表（组成一线性表），每文件占用一个目录项（FCB0…FCBn）。<strong>特点</strong>：查找速度慢；不允许重名；不便于文件共享。</p>
          <p><strong>(2) 二级目录结构</strong>：在主文件目录基础上，允许每个用户建立一个目录，文件存放在各用户子目录下。<strong>特点</strong>：改善目录检索速度；便于用户间文件重名；便于用户间文件共享。</p>
          <p><strong>(3) 多级目录结构（树型目录结构）</strong>：允许目录下都可以建立子目录，文件可存放在任意子目录下。<strong>特点</strong>：层次结构清晰，便于管理和保护；有利于文件分类；解决重名问题；提高文件检索速度；能进行存取权限的控制；缺点——查找一个文件按路径名逐层检查，由于每个文件都放在外存，多次访盘影响速度。</p>
          <h4>三种目录结构的形态与取舍</h4>
          <svg class="fig" viewBox="0 0 900 210" role="img" aria-label="单级、二级和树型目录结构比较">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <text x="145" y="17" style="fill:var(--ink)" font-weight="700">单级目录</text><rect x="45" y="30" width="200" height="140" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><g style="fill:var(--ink)"><text x="145" y="57">a.txt</text><text x="145" y="83">b.txt</text><text x="145" y="109">c.txt</text><text x="145" y="135">d.txt</text><text x="145" y="160">…</text></g><path d="M45 65 H245 M45 91 H245 M45 117 H245 M45 143 H245" style="stroke:var(--hairline)"/><text x="145" y="194" font-size="10" style="fill:var(--ink-3)">全体用户共用一张表</text>
              <text x="450" y="17" style="fill:var(--ink)" font-weight="700">二级目录</text><rect x="350" y="30" width="200" height="34" rx="6" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="450" y="52" style="fill:var(--ink)">主文件目录 MFD</text><path d="M450 64 V82 M390 82 H510 M390 82 V98 M510 82 V98" fill="none" style="stroke:var(--ink-3);stroke-width:1.4"/><rect x="330" y="98" width="120" height="54" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="450" y="98" width="120" height="54" rx="6" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="390" y="120" style="fill:var(--ink)">用户 A 目录</text><text x="390" y="139" font-size="10" style="fill:var(--ink-3)">a.txt / b.txt</text><text x="510" y="120" style="fill:var(--ink)">用户 B 目录</text><text x="510" y="139" font-size="10" style="fill:var(--ink-3)">a.txt / c.txt</text><text x="450" y="194" font-size="10" style="fill:var(--ink-3)">用户目录隔离，不同用户可重名</text>
              <text x="755" y="17" style="fill:var(--ink)" font-weight="700">多级树型目录</text><rect x="700" y="30" width="110" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="755" y="49" style="fill:var(--ink)">根目录 /</text><path d="M755 58 V74 M690 74 H820 M690 74 V90 M755 74 V90 M820 74 V90" fill="none" style="stroke:var(--ink-3);stroke-width:1.3"/><rect x="650" y="90" width="80" height="26" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="715" y="90" width="80" height="26" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="790" y="90" width="80" height="26" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="690" y="108" style="fill:var(--ink)">home</text><text x="755" y="108" style="fill:var(--ink)">usr</text><text x="830" y="108" style="fill:var(--ink)">etc</text><path d="M690 116 V132 M650 132 H730 M650 132 V148 M730 132 V148" fill="none" style="stroke:var(--ink-3);stroke-width:1.2"/><rect x="615" y="148" width="70" height="24" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="695" y="148" width="70" height="24" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="650" y="165" style="fill:var(--ink)">user</text><text x="730" y="165" style="fill:var(--ink)">guest</text><text x="755" y="194" font-size="10" style="fill:var(--ink-3)">层次清楚，按路径逐层查找</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-12　单级、二级和多级树型目录结构</p>
          <table class="tbl"><thead><tr><th>目录结构</th><th>重名能力</th><th>组织与检索</th><th>局限</th></tr></thead><tbody><tr><td>单级</td><td>整个系统不能重名</td><td>结构简单</td><td>用户文件混在一起，目录项多时检索慢</td></tr><tr><td>二级</td><td>不同用户目录可以有同名文件</td><td>按用户隔离，检索范围缩小</td><td>层次固定，目录分类能力有限</td></tr><tr><td>多级树型</td><td>不同目录可以重名</td><td>支持多层分类、权限管理和路径定位</td><td>路径解析需要逐级查找，可能产生多次目录 I/O</td></tr></tbody></table>
          <p><strong>关于二级目录的文件共享：</strong>二级目录更便于按用户组织文件，也允许不同用户目录中出现同名文件；但跨用户共享并不是二级目录自动解决的，仍需要共享目录、链接或相应权限机制。真正的共享机制见后面的“文件共享”。</p>
          <p><strong>路径名（path name）</strong>：以多级目录结构中某结点为起点，将到树中其他结点的路径上的目录名、文件名依次连接起来（用 / 或 \\ 隔开），即构成路径名；起点确定，路径名唯一，此起点称为<strong>当前目录</strong>。<strong>绝对路径名</strong>：以根结点为起点的路径名；<strong>相对路径名</strong>：以除根结点外的任意结点为起点的路径名。例：当前目录 /B，文件名 M，相对路径名 E/M，绝对路径名 /B/E/M。</p>
          <svg class="fig" viewBox="0 0 900 180" role="img" aria-label="当前目录下的绝对路径和相对路径">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="365" y="7" width="170" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="450" y="26" style="fill:var(--ink)">根目录 /</text>
              <path d="M450 35 V50 M450 50 V67" fill="none" style="stroke:var(--ink-3);stroke-width:1.3"/>
              <rect x="390" y="67" width="120" height="28" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.6"/><text x="450" y="86" style="fill:var(--ink)">B（当前目录）</text>
              <path d="M450 95 V112" style="stroke:var(--ink-3);stroke-width:1.3"/>
              <rect x="395" y="112" width="110" height="25" rx="4" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="450" y="129" style="fill:var(--ink)">E</text>
              <path d="M450 137 V151" style="stroke:var(--ink-3);stroke-width:1.3"/>
              <rect x="395" y="151" width="110" height="25" rx="4" style="fill:var(--panel-solid);stroke:var(--deck-accent)"/><text x="450" y="168" style="fill:var(--ink)">M</text>
              <text x="650" y="57" text-anchor="start" style="fill:var(--ink-2)">当前目录：/B</text><text x="650" y="83" text-anchor="start" style="fill:var(--ink-2)">目标文件：M</text><text x="650" y="112" text-anchor="start" style="fill:var(--deck-accent)">相对路径：E/M</text><text x="650" y="138" text-anchor="start" style="fill:var(--deck-accent)">绝对路径：/B/E/M</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-13　同一文件可以用绝对路径和相对路径描述</p>
          <p><strong>记忆方法：</strong>绝对路径从根目录开始，通常以“/”开头；相对路径从当前工作目录开始，不必重复写出从根到当前目录的前缀。二者最终可以解析到同一个目录项和文件。</p>

          <h3 id="sec-ch6-dir-h3">目录查询技术</h3>
          <p><strong>线性检索法</strong>：分解路径名成各组成部分，然后依次查找各目录名、文件名。如 /B/E/M 分解成 4 部分：/、B、E、M。<strong>线性检索法：基于索引结点的文件目录检索</strong>——检索 /usr/ast/mbox 的过程：先读根目录文件找 usr 的目录项（取得其索引结点编号），再读 usr 目录文件找 ast，最后在 ast 目录文件中找 mbox，逐层从磁盘读入目录文件并比较。</p>
          <h4>按路径检索 /usr/ast/mbox：逐级解析</h4>
          <table class="tbl"><thead><tr><th>步骤</th><th>当前目录文件</th><th>查找的名字</th><th>查到后得到什么</th></tr></thead><tbody><tr><td>1</td><td>根目录 /</td><td>usr</td><td>usr 的目录项及其 inode 编号</td></tr><tr><td>2</td><td>/usr</td><td>ast</td><td>ast 的目录项及其 inode 编号</td></tr><tr><td>3</td><td>/usr/ast</td><td>mbox</td><td>mbox 的目录项及其 inode 编号</td></tr><tr><td>4</td><td>目标 inode</td><td>读取文件</td><td>根据 inode 中的分配信息定位数据块</td></tr></tbody></table>
          <p>路径中每一段都必须在上一段解析出的目录中查找。若中途某一段不存在、不是目录或没有搜索权限，整个路径解析就会失败。目录项命中后取得 inode 编号，再由 inode 读取文件属性和数据块映射。</p>
          <p><strong>目录检索为什么可能慢？</strong>最朴素的线性检索需要在每一级目录文件中查找对应名字；若目录和索引结点不在内存缓存中，就可能产生多次磁盘 I/O。实际系统会用目录项缓存、inode 缓存、哈希索引等方式减少重复查找。</p>

          `,
        },
      ],
    },
    {
      id: 'sec-ch6-space',
      heading: '5. 文件存储空间管理',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch6-space-h1">空闲表法</h3>
          <p><strong>基本思想：</strong>系统为外存所有空闲区建立一张空闲表，每个空闲区对应一个表项，通常记录<strong>起始块号 + 连续空闲块数</strong>。它管理的是空闲区段，而不是为每个空闲块单独保存一个结点。</p>
          <table class="tbl"><thead><tr><th>表项</th><th>起始空闲块号</th><th>连续空闲块数</th><th>占用块号范围</th></tr></thead><tbody><tr><td>1</td><td>2</td><td>4</td><td>2–5</td></tr><tr><td>2</td><td>9</td><td>3</td><td>9–11</td></tr><tr><td>3</td><td>15</td><td>5</td><td>15–19</td></tr></tbody></table>
          <p><strong>分配示例：</strong>若请求连续 3 个块，可以从起始块 2 的空闲区中分配 2–4，原表项缩小为起始块 5、长度 1；也可以选择 9–11 整段分配并删除该表项。具体采用首次适应、最佳适应等哪种查找策略，取决于系统实现。</p>
          <p><strong>回收：</strong>释放一个连续区间后，将它插入空闲表；若与相邻空闲区相连，应合并为更大的空闲区。空闲区分散时，可能出现外部碎片。</p>

          <h3 id="sec-ch6-space-h2">空闲链表法</h3>
          <p><strong>基本思想：</strong>把所有空闲空间链接起来。根据链表结点代表的对象不同，分为<strong>空闲盘块链</strong>和<strong>空闲盘区链</strong>。</p>
          <svg class="fig" viewBox="0 0 900 145" role="img" aria-label="空闲盘块链和空闲盘区链">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <text x="225" y="17" style="fill:var(--ink)" font-weight="700">空闲盘块链：一个结点代表一个块</text><rect x="35" y="35" width="95" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="185" y="35" width="95" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="335" y="35" width="95" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="82" y="58" style="fill:var(--ink)">块 2</text><text x="232" y="58" style="fill:var(--ink)">块 7</text><text x="382" y="58" style="fill:var(--ink)">块 13</text><path d="M130 53 H185 M280 53 H335" style="stroke:var(--deck-accent);stroke-width:2"/>
              <text x="665" y="17" style="fill:var(--ink)" font-weight="700">空闲盘区链：一个结点代表一段连续区</text><rect x="525" y="35" width="120" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="690" y="35" width="160" height="36" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="585" y="58" style="fill:var(--ink)">2–5（4块）</text><text x="770" y="58" style="fill:var(--ink)">15–19（5块）</text><path d="M645 53 H690" style="stroke:var(--deck-accent);stroke-width:2"/>
              <text x="450" y="112" style="fill:var(--ink-2)">块链粒度细、结点多；盘区链结点少，便于按连续区分配</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-14　空闲盘块链与空闲盘区链的区别</p>
          <p><strong>空闲盘块链：</strong>每个结点保存一个空闲块号和下一结点指针，适合逐块分配与回收，但链可能很长。<strong>空闲盘区链：</strong>每个结点保存一段连续区的起始块号、长度和下一结点指针，适合按区段分配，管理连续空闲区更方便。</p>

          <h3 id="sec-ch6-space-h3">位示图法</h3>
          <p><strong>基本思想：</strong>用一个二进制位对应一个磁盘块，位值为 0 表示空闲，位值为 1 表示已分配。分配时查找 0 位并置 1，回收时把对应位置 0。</p>
          <svg class="fig" viewBox="0 0 900 180" role="img" aria-label="位示图的行列和磁盘块号映射">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)"><text x="450" y="17" style="fill:var(--ink)" font-weight="700">每一位对应一个磁盘块（示意：每行 8 位）</text>
              ${Array.from({length:4},(_,r)=>Array.from({length:8},(_,col)=>{const x=180+col*58,y=30+r*32,v=(r*8+col)%3===0?0:1;return '<rect x="'+x+'" y="'+y+'" width="52" height="27" rx="3" style="fill:'+(v===0?'var(--panel-solid)':'var(--panel-2)')+';stroke:var(--hairline)"/><text x="'+(x+26)+'" y="'+(y+18)+'" style="fill:var(--ink)">'+v+'</text>'}).join("")).join("")}
              <text x="130" y="48" style="fill:var(--ink-2)">行 0</text><text x="130" y="80" style="fill:var(--ink-2)">行 1</text><text x="130" y="112" style="fill:var(--ink-2)">行 2</text><text x="130" y="144" style="fill:var(--ink-2)">行 3</text><text x="450" y="174" style="fill:var(--ink-2)">列号 j：0 1 2 3 4 5 6 7</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-15　位示图以一位表示一个磁盘块的空闲/占用状态</p>
          <p><strong>块号与行列号换算：</strong>设每行有 n 位，磁盘块号 b、行号 i、列号 j 均从 0 开始：</p>
          <div class="formula">块号 → 行列：<span class="m">i = ⌊b / n⌋，j = b mod n</span>　　行列 → 块号：<span class="m">b = i × n + j</span></div>
          <p><strong>计算例题：</strong>每行 16 位，磁盘块号 b = 37，则 i = ⌊37/16⌋ = 2，j = 37 mod 16 = 5，即位示图第 2 行、第 5 列；反过来，行 2、列 5 对应块号 2×16+5=37。若该位为 0，分配后置为 1；释放时再置回 0。</p>
          <p><strong>位示图的优点与代价：</strong>表示紧凑，容易查找连续的 0 位，也便于统计空闲块总数；但大型磁盘需要较大的位图，查找和修改位图还要考虑并发同步。若一个字长 16 bit，则一个 16 bit 整数可表示 16 个磁盘块的状态。</p>

          <h3 id="sec-ch6-space-h4">成组链接法（UNIX）</h3>
          <p><strong>基本思想：</strong>把空闲块号分组存放，内存中保留一组空闲块号作为栈；该组的最后一个块号不再代表普通数据块，而是指向磁盘上保存下一组块号的磁盘块。这样不必把所有空闲块号一次性放入内存。</p>
          <svg class="fig" viewBox="0 0 900 180" role="img" aria-label="成组链接法的内存栈和外存块号组">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="30" y="25" width="190" height="120" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.7"/><text x="125" y="45" style="fill:var(--ink)" font-weight="700">内存空闲块号栈</text><text x="125" y="70" style="fill:var(--ink-2)">301</text><text x="125" y="91" style="fill:var(--ink-2)">302</text><text x="125" y="112" style="fill:var(--ink-2)">303</text><text x="125" y="133" style="fill:var(--ink-2)">400（下一组）</text>
              <path d="M220 85 H310" style="stroke:var(--deck-accent);stroke-width:2"/><rect x="310" y="25" width="230" height="120" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="425" y="45" style="fill:var(--ink)" font-weight="700">外存块 400（下一组）</text><text x="425" y="70" style="fill:var(--ink-2)">401</text><text x="425" y="91" style="fill:var(--ink-2)">402</text><text x="425" y="112" style="fill:var(--ink-2)">403</text><text x="425" y="133" style="fill:var(--ink-2)">…</text>
              <path d="M540 85 H625" style="stroke:var(--deck-accent);stroke-width:2"/><rect x="625" y="25" width="235" height="120" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="742" y="45" style="fill:var(--ink)" font-weight="700">再下一组</text><text x="742" y="78" style="fill:var(--ink-2)">…</text><text x="742" y="101" style="fill:var(--ink-2)">…</text><text x="742" y="124" style="fill:var(--ink-2)">…</text>
              <text x="450" y="172" style="fill:var(--ink-3)">组内块号逐个出栈；取到组尾指针时，读入下一组替换当前栈</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-16　成组链接法：内存中只保留当前一组，组尾块号指向下一组</p>
          <p><strong>初始化：</strong>在内存建立可容纳一组块号的空闲块号栈，再把外存中保存的第一组块号读入。<strong>分配：</strong>普通情况下直接从内存栈弹出一个块号；若弹出的是组尾指针，则先读取该块中的下一组块号，装入内存栈，再把这个组尾块分配出去。<strong>回收：</strong>把回收块号压入内存栈；若栈已满，则把当前栈中的一组块号写入这个回收块，再清空栈并把该回收块号压入栈。</p>
          <p><strong>为什么叫“成组”？</strong>空闲块号不是一个个独立链接，而是“一组块号 + 指向下一组的块号”串成链栈。它兼顾了批量管理和内存占用，适合空闲块数量很大的场景。</p>
          <h4>四种空闲空间管理方法比较</h4>
          <table class="tbl"><thead><tr><th>方法</th><th>核心记录</th><th>分配时怎么找</th><th>优势</th><th>不足</th></tr></thead><tbody><tr><td>空闲表</td><td>起始块号 + 连续块数</td><td>查找满足长度的空闲区</td><td>便于按连续区分配和合并</td><td>表项管理、区段可能碎片化</td></tr><tr><td>空闲链表</td><td>块号或空闲区链结点</td><td>沿链查找并摘除结点</td><td>结构简单，回收方便</td><td>链长时查找慢，指针占空间</td></tr><tr><td>位示图</td><td>每块对应一位</td><td>扫描 0 位或连续 0 位</td><td>表示紧凑，易统计和找连续块</td><td>大容量设备的位图也可能很大</td></tr><tr><td>成组链接</td><td>一组块号 + 下一组地址</td><td>从内存栈批量出栈</td><td>减少逐块访问外存</td><td>组尾切换和栈满回收逻辑较复杂</td></tr></tbody></table>
          `,
        },
      ],
    },
    {
      id: 'sec-ch6-share',
      heading: '6. 文件共享',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch6-share-h1">基于索引结点的共享（硬链接思想）</h3>
          <p><strong>基本原理：</strong>不同目录项可以指向同一个 inode。比如 <code>passwd.txt</code> 和 <code>pwd.txt</code> 都指向 inode 14，它们是同一文件对象的两个名字；对其中一个名字打开文件，最终访问的是同一份 inode 和数据块。</p>
          <svg class="fig" viewBox="0 0 900 160" role="img" aria-label="两个目录名通过硬链接指向同一个inode">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="30" y="25" width="245" height="110" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="152" y="45" style="fill:var(--ink)" font-weight="700">目录项</text><text x="95" y="78" style="fill:var(--ink)">passwd.txt</text><text x="225" y="78" style="fill:var(--ink)">inode 14</text><text x="95" y="115" style="fill:var(--ink)">pwd.txt</text><text x="225" y="115" style="fill:var(--ink)">inode 14</text>
              <path d="M275 78 H390 V88 H500 M275 115 H420 V88 H500" fill="none" style="stroke:var(--deck-accent);stroke-width:1.8"/>
              <rect x="500" y="55" width="155" height="66" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><text x="577" y="80" style="fill:var(--ink)" font-weight="700">inode 14</text><text x="577" y="102" font-size="10" style="fill:var(--ink-3)">链接计数 = 2</text>
              <path d="M655 88 H730" style="stroke:var(--deck-accent);stroke-width:1.8"/><rect x="730" y="55" width="145" height="66" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="802" y="80" style="fill:var(--ink)">同一份文件</text><text x="802" y="102" font-size="10" style="fill:var(--ink-3)">数据块</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-17　多个目录项指向同一个 inode，构成硬链接关系</p>
          <p><strong>链接计数与 unlink：</strong>创建一个新的硬链接，inode 的链接计数增加；删除一个目录项，链接计数减少。只有当链接计数降为 0，并且没有进程仍持有打开文件的引用时，文件系统才可以真正回收 inode 和数据块。因此 Unix 的 <code>unlink</code> 首先删除的是“名字到 inode 的连接”，不保证数据立刻消失。</p>
          <p><strong>为什么这能实现共享？</strong>因为多个路径名最终落到同一个 inode，所有名字访问的是同一份文件内容；通过一个名字修改文件，另一个名字看到的也是修改后的内容。</p>

          <h3 id="sec-ch6-share-h2">基于符号链的共享（符号链接）</h3>
          <p><strong>基本原理：</strong>符号链（symbolic link）本身是一个独立文件，其中保存被共享文件的路径名。访问符号链时，系统再根据它保存的路径去查找目标文件。Windows 快捷方式可以帮助理解“保存目标路径再跳转”的思想，但具体实现不完全相同。</p>
          <svg class="fig" viewBox="0 0 900 150" role="img" aria-label="符号链接保存目标路径并再次解析">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <rect x="25" y="35" width="180" height="62" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="115" y="58" style="fill:var(--ink)" font-weight="700">目录项：shortcut</text><text x="115" y="79" style="fill:var(--ink-2)">指向符号链接文件</text><path d="M205 66 H310" style="stroke:var(--deck-accent);stroke-width:2"/>
              <rect x="310" y="35" width="235" height="62" rx="7" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.8"/><text x="427" y="58" style="fill:var(--ink)" font-weight="700">符号链接文件</text><text x="427" y="79" style="fill:var(--ink-2)">内容：/home/A/report.txt</text><path d="M545 66 H650" style="stroke:var(--deck-accent);stroke-width:2"/>
              <rect x="650" y="35" width="220" height="62" rx="7" style="fill:var(--panel-2);stroke:var(--hairline)"/><text x="760" y="58" style="fill:var(--ink)" font-weight="700">目标文件</text><text x="760" y="79" style="fill:var(--ink-2)">/home/A/report.txt</text>
              <text x="450" y="132" style="fill:var(--ink-3)">符号链接保存的是路径文本，不是目标文件的 inode 号</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-18　符号链接通过保存路径名间接指向目标文件</p>
          <table class="tbl"><thead><tr><th>比较点</th><th>硬链接（索引结点共享）</th><th>符号链接（符号链）</th></tr></thead><tbody><tr><td>保存内容</td><td>目录项中的 inode 编号</td><td>目标文件的路径名</td></tr><tr><td>是否共享 inode</td><td>是，多个名字对应同一个 inode</td><td>否，符号链接自身有独立 inode</td></tr><tr><td>目标删除后</td><td>只要还有其他硬链接，文件仍存在</td><td>可能留下失效的悬空符号链接</td></tr><tr><td>跨文件系统</td><td>通常不能跨文件系统</td><td>可以指向其他文件系统中的路径</td></tr><tr><td>删除链接</td><td>删除一个目录项，链接计数减一</td><td>删除符号链接文件本身，不直接删除目标</td></tr></tbody></table>
          `,
        },
      ],
    },
    {
      id: 'sec-ch6-consist',
      heading: '7. 数据一致性控制',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch6-consist-h1">事务日志与崩溃恢复</h3>
          <p><strong>程序的脆弱性：</strong>假设一次成绩登记要同时更新 <code>grades.txt</code>（学号、成绩）和 <code>details.txt</code>（学号、是否及格）。如果第一个文件写成功、第二个文件写入前系统崩溃，两个文件就会对同一学生给出不一致的信息。问题不在于某一次写操作失败，而在于一组相关写操作只完成了一部分。</p>
          <p><strong>事务：</strong>事务是一系列相关数据项的读写操作。把一组操作作为一个整体记录下来，发生故障时就能判断哪些修改应该保留、哪些修改应该撤销。</p>
          <h4>事务日志记录什么</h4>
          <table class="tbl"><thead><tr><th>日志记录</th><th>含义</th><th>作用</th></tr></thead><tbody><tr><td><code>&lt;Ti, 开始&gt;</code></td><td>事务 Ti 开始</td><td>标记事务边界</td></tr><tr><td><code>&lt;Ti, X, old, new&gt;</code></td><td>事务 Ti 把数据项 X 从 old 改为 new</td><td>提供撤销和重做所需信息</td></tr><tr><td><code>&lt;Ti, 托付&gt;</code></td><td>事务正常提交</td><td>表明事务结果应被保留</td></tr><tr><td><code>&lt;Ti, 夭折&gt;</code></td><td>事务异常终止</td><td>表明事务未正常完成</td></tr></tbody></table>
          <p>事务记录中的四个关键信息是：<strong>事务名</strong>（唯一标识）、<strong>数据项名</strong>（被修改对象）、<strong>旧值</strong>（修改前的值）、<strong>新值</strong>（修改后的值）。旧值用于 Undo，新值用于 Redo。</p>
          <p><strong>先写日志，再写数据（Write-Ahead Logging，WAL）：</strong>对数据项进行修改之前，必须先把相应日志记录写入稳定存储。这样即使数据写到一半就断电，恢复程序仍能从日志中知道修改前后分别是什么。</p>
          <svg class="fig" viewBox="0 0 900 195" role="img" aria-label="事务日志、提交和崩溃点示意">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <text x="450" y="17" style="fill:var(--ink)" font-weight="700">时间从左向右推进</text><path d="M70 155 H850" style="stroke:var(--ink-3);stroke-width:2"/><path d="M840 147 L850 155 L840 163" fill="none" style="stroke:var(--ink-3);stroke-width:2"/>
              <rect x="90" y="45" width="125" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="270" y="45" width="160" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="495" y="45" width="135" height="32" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.5"/><rect x="690" y="45" width="125" height="32" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="152" y="66" style="fill:var(--ink)">&lt;T1, 开始&gt;</text><text x="350" y="66" style="fill:var(--ink)">&lt;T1, X, old, new&gt;</text><text x="562" y="66" style="fill:var(--ink)">&lt;T1, 托付&gt;</text><text x="752" y="66" style="fill:var(--ink)">&lt;T2, 开始&gt;</text>
              <path d="M152 77 V155 M350 77 V155 M562 77 V155 M752 77 V155" style="stroke:var(--ink-3);stroke-width:1;stroke-dasharray:4 4"/><path d="M650 30 V175" style="stroke:var(--ink-3);stroke-width:2.5"/><text x="650" y="25" style="fill:var(--ink-3)" font-weight="700">崩溃点</text>
              <text x="350" y="110" style="fill:var(--ink-2)">T1 已托付：Redo</text><text x="752" y="110" style="fill:var(--ink-2)">T2 未托付：Undo</text><text x="450" y="185" style="fill:var(--ink-3)">日志先持久化，数据修改后续写回</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-19　崩溃时以是否出现托付记录区分已完成和未完成事务</p>
          <h4>Undo 与 Redo：判断标准只有一个——是否托付</h4>
          <table class="tbl"><thead><tr><th>崩溃时事务状态</th><th>恢复操作</th><th>恢复目标</th></tr></thead><tbody><tr><td>有开始记录，没有托付记录</td><td><strong>Undo</strong>，按日志旧值撤销修改</td><td>让未完成事务的影响消失</td></tr><tr><td>有托付记录</td><td><strong>Redo</strong>，按日志新值重做修改</td><td>保证已提交事务的结果最终落盘</td></tr></tbody></table>
          <p><strong>最容易考反的地方：</strong>Undo 对应“未托付”，恢复旧值；Redo 对应“已托付”，写回新值。不能因为某个数据项在崩溃前已经写入磁盘，就认为事务一定完成；判断依据是稳定日志中是否存在托付记录。</p>
          <h3 id="sec-ch6-consist-h2">检查点机制</h3>
          <p><strong>为什么需要检查点？</strong>如果每次崩溃都从日志最早处扫描，日志越长，恢复越慢。系统定期设置检查点，把此前必要的事务日志记录和已修改数据刷新到稳定存储器，并记录一个恢复起点。</p>
          <svg class="fig" viewBox="0 0 900 160" role="img" aria-label="检查点缩小崩溃恢复扫描范围">
            <g font-size="12" text-anchor="middle" style="font-family:var(--font)">
              <path d="M70 125 H850" style="stroke:var(--ink-3);stroke-width:2"/><path d="M840 117 L850 125 L840 133" fill="none" style="stroke:var(--ink-3);stroke-width:2"/>
              <rect x="100" y="42" width="115" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="270" y="42" width="130" height="30" rx="5" style="fill:var(--panel-solid);stroke:var(--deck-accent);stroke-width:1.7"/><rect x="460" y="42" width="120" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/><rect x="650" y="42" width="130" height="30" rx="5" style="fill:var(--panel-2);stroke:var(--hairline)"/>
              <text x="157" y="62" style="fill:var(--ink)">&lt;T1, 开始&gt;</text><text x="335" y="62" style="fill:var(--ink)" font-weight="700">检查点</text><text x="520" y="62" style="fill:var(--ink)">&lt;T2, 修改&gt;</text><text x="715" y="62" style="fill:var(--ink)">&lt;T2, 托付&gt;</text>
              <path d="M335 22 V145" style="stroke:var(--deck-accent);stroke-width:2;stroke-dasharray:5 4"/><path d="M805 22 V145" style="stroke:var(--ink-3);stroke-width:2"/><text x="805" y="17" style="fill:var(--ink-3)" font-weight="700">崩溃点</text><path d="M335 148 H805" style="stroke:var(--deck-accent);stroke-width:4"/><text x="570" y="159" style="fill:var(--deck-accent)">重点检查检查点之后的日志记录</text>
            </g>
          </svg>
          <p class="fig-cap">图 6-20　检查点为崩溃恢复提供一个较近的扫描起点</p>
          <p><strong>恢复思路：</strong>先找到最近的有效检查点，再结合检查点之后的事务记录判断哪些事务需要 Undo、哪些需要 Redo。课件采用“可仅对最后一个检查点后的记录进行处理”的简化表述；实际文件系统/日志实现还需考虑检查点时仍处于活动状态的事务及其日志边界。</p>
          <p><strong>事务机制的作用范围：</strong>本节强调的是用日志保护一组相关文件写操作的数据一致性。不要把这套课堂模型直接等同于完整数据库事务系统的全部 ACID 语义。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch6-exercise',
      heading: '8. 本章习题',
      blocks: [
        {
          type: 'html',
          html: `
          <p>修订版教材 P219：习题 4、17、19、12（按课件原样收录）。</p>
          <h3>本章复习时必须分清的概念</h3>
          <table class="tbl"><thead><tr><th>容易混淆的概念</th><th>区分标准</th></tr></thead><tbody>
            <tr><td>逻辑结构 vs 物理结构</td><td>逻辑结构描述记录如何组织；物理结构描述数据块如何分配到外存</td></tr>
            <tr><td>逻辑顺序文件 vs 连续分配</td><td>前者是记录组织方式；后者是磁盘块分配方式，二者不等价</td></tr>
            <tr><td>隐式链接 vs FAT</td><td>指针在数据块内 vs 指针集中在 FAT 表中</td></tr>
            <tr><td>索引文件 vs 索引分配</td><td>前者是记录级逻辑组织；后者是磁盘块级物理分配</td></tr>
            <tr><td>FCB vs inode</td><td>传统 FCB 常包含文件名；inode 通常不含文件名，目录项保存“名字 → inode 号”</td></tr>
            <tr><td>硬链接 vs 符号链接</td><td>硬链接共享同一 inode；符号链接保存目标路径</td></tr>
            <tr><td>Undo vs Redo</td><td>未托付事务撤销到旧值；已托付事务重做为新值</td></tr>
          </tbody></table>
          <p><strong>本章计算题重点：</strong>顺序文件读写指针偏移；连续分配的物理块号计算；FAT 表沿链追踪；单级/二级/混合索引的容量计算；位示图行列号与磁盘块号换算；事务崩溃后 Undo/Redo 的判断。</p>
          <p><strong>本章画图题重点：</strong>文件逻辑结构、连续/链接/FAT/索引分配、FCB 与 inode 的映射、单级/二级/树型目录、空闲链表/位示图/成组链接、硬链接/符号链接、事务日志与检查点。建议先能不看图画出数据流向，再解释每条箭头代表什么。</p>


          <h3 id="sec-ch6-exercise-h1">课程实际布置作业一：P249</h3>
          <p><strong>题号：</strong>6、20。来源为 Google Drive《操作系统第五六章作业1.pdf》。</p>
          <h4>第 6 题：何谓文件的逻辑结构？何谓文件的物理结构？</h4>
          <table class="tbl"><thead><tr><th>概念</th><th>含义</th><th>典型分类 / 例子</th></tr></thead><tbody>
            <tr><td>文件逻辑结构</td><td>从用户和应用程序角度看到的文件组织形式，描述文件内部数据如何组织、如何被访问。</td><td>流式文件；记录式文件；顺序、索引、索引顺序和直接文件等。</td></tr>
            <tr><td>文件物理结构</td><td>文件数据在外存上的实际存放和分配方式，描述逻辑数据块如何映射到磁盘物理块。</td><td>连续分配、链接分配（含 FAT）和索引分配等。</td></tr>
          </tbody></table>
          <p><strong>解析：</strong>逻辑结构回答“文件里的数据从用户角度怎样组织”，物理结构回答“这些数据块实际放在磁盘什么位置、如何找到下一块”。例如一个顺序记录文件可以采用连续分配，也可以采用索引分配；逻辑结构与物理结构不是一一对应的关系。</p>
          <h4>第 20 题：说明在树形目录结构中查找指定文件的过程，并给出流程图</h4>
          <p><strong>答案：</strong>从根目录或当前目录出发，按照路径名逐级检索目录项。每找到一个中间目录，就进入该目录继续查找下一个路径分量；找到最后一个文件名后，检查访问权限并返回文件控制块/索引结点等信息。任一层目录项不存在或权限不足时，查找失败。</p>
          <ol><li>解析路径名，确定从根目录还是当前工作目录开始。</li><li>取出路径中的下一个分量，在当前目录中检索匹配目录项。</li><li>若不是最后一个分量，检查该目录项是否指向目录；若是目录，则进入该子目录继续检索。</li><li>若已到最后一个分量，检查文件是否存在以及用户是否具有所需访问权限。</li><li>成功则返回文件控制信息；失败则报告路径不存在、不是目录或权限不足。</li></ol>
          <svg class="fig" viewBox="0 0 760 400" role="img" aria-label="树形目录按路径分量逐级查找文件的流程图">
            <defs><marker id="ch6-path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)"/></marker></defs>
            <g font-family="var(--font)" font-size="12" text-anchor="middle" fill="var(--ink)">
              <rect x="250" y="12" width="260" height="36" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="35">开始：输入路径名</text>
              <rect x="250" y="72" width="260" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="98">确定根目录 / 当前目录</text>
              <rect x="250" y="138" width="260" height="42" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="380" y="164">取下一个路径分量并检索目录项</text>
              <polygon points="380,202 490,244 380,286 270,244" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="380" y="248">找到目录项？</text>
              <rect x="24" y="222" width="160" height="44" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="104" y="249">查找失败</text>
              <polygon points="380,302 490,344 380,386 270,344" fill="var(--panel-2)" stroke="var(--deck-accent)"/><text x="380" y="348">是否最后一项？</text>
              <rect x="560" y="316" width="176" height="44" rx="8" fill="var(--panel-2)" stroke="var(--hairline)"/><text x="648" y="343">检查权限并返回文件</text>
              <path d="M380 48 V70 M380 114 V136 M380 180 V200 M270 244 H186 M380 286 V300 M490 344 H558" fill="none" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch6-path-arrow)"/>
              <path d="M490 244 H650 V159 H512" fill="none" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#ch6-path-arrow)"/>
              <text x="216" y="232" fill="var(--ink-3)">否</text><text x="400" y="294" fill="var(--ink-3)">是</text><text x="574" y="232" fill="var(--ink-3)">否：进入子目录继续</text><text x="522" y="334" fill="var(--ink-3)">是</text>
            </g>
          </svg>
          <p><strong>解析：</strong>树形目录查找的本质是路径分量逐级解析。绝对路径从根目录开始，相对路径从当前工作目录开始；中间分量必须是目录，最后一个分量才是目标文件。路径中的每一级都可能失败，因此不能只检查最后一个文件名。</p>
          <h3 id="sec-ch6-exercise-h2">课程实际布置作业二：P276</h3>
          <p><strong>题号：</strong>7、9、11、15、20。作业布置记录为 2026 年 12 月 4 日；答案按此前逐题讲解和计算过程整理。</p>
          <h4>第 7 题：FAT 链接分配——画出文件 A、B 的簇链</h4>
          <p><strong>已知：</strong>文件 A 占用簇 11、12、16、14；文件 B 占用簇 13、18、20。</p>
          <table class="tbl"><thead><tr><th>FAT 表项（簇号）</th><th>下一簇</th><th>所属文件</th></tr></thead><tbody>
            <tr><td>11</td><td>12</td><td>A</td></tr><tr><td>12</td><td>16</td><td>A</td></tr><tr><td>16</td><td>14</td><td>A</td></tr><tr><td>14</td><td>EOF（文件结束）</td><td>A</td></tr><tr><td>13</td><td>18</td><td>B</td></tr><tr><td>18</td><td>20</td><td>B</td></tr><tr><td>20</td><td>EOF（文件结束）</td><td>B</td></tr>
          </tbody></table>
          <p><strong>链式表示：</strong></p><div class="formula">A：11 → 12 → 16 → 14 → EOF<br/>B：13 → 18 → 20 → EOF</div>
          <p><strong>解析：</strong>FAT 把每个簇的后继簇号集中保存在文件分配表中。目录项通常保存文件起始簇，系统从起始簇查 FAT 表项，逐项追踪即可得到整个文件的簇链。文件的簇不要求物理连续；最后一个簇的 FAT 表项标记为文件结束。不要把簇号按数值大小排序，必须严格按 FAT 指针链接顺序读取。</p>
          <h4>第 9 题：16 位 FAT、每簇 512 B 时，最大可管理容量是多少？能否管理 512 MB 磁盘？</h4>
          <p><strong>计算：</strong>16 位 FAT 最多表示 2<sup>16</sup> 个簇号，每簇 512 B：</p>
          <div class="formula">最大容量 = 2<sup>16</sup> × 512 B = 2<sup>25</sup> B = 32 MB</div>
          <p><strong>结论：</strong>最大可管理容量约为 <strong>32 MB</strong>，不能管理 512 MB 的磁盘。512 MB / 512 B = 2<sup>20</sup> 个簇，需要约 20 位簇号，已经超过 16 位 FAT 的表示范围。</p>
          <p><strong>易错点：</strong>计算时要区分“簇的数量”和“每簇的字节数”；不要把 2<sup>16</sup> 个表项误认为 2<sup>16</sup> 字节。</p>
          <h4>第 11 题：UNIX 多重索引地址转换</h4>
          <p><strong>已知模型：</strong>磁盘块大小为 1 KiB；索引项为 4 B，因此一个索引块可存放 1024 / 4 = 256 个块地址；i-node 含 10 个直接地址项、1 个一次间接地址项和 1 个二次间接地址项。按 0 起始的逻辑块号计算。</p>
          <table class="tbl"><thead><tr><th>字节偏移</th><th>逻辑块号</th><th>块内偏移</th><th>寻址方式</th></tr></thead><tbody>
            <tr><td>9999</td><td>⌊9999/1024⌋ = 9</td><td>9999 mod 1024 = 783</td><td>直接索引（0—9）</td></tr>
            <tr><td>18000</td><td>⌊18000/1024⌋ = 17</td><td>18000 mod 1024 = 592</td><td>一次间接索引（超过 10 个直接块）</td></tr>
            <tr><td>420000</td><td>⌊420000/1024⌋ = 410</td><td>420000 mod 1024 = 160</td><td>二次间接索引（超过 10 + 256 个块）</td></tr>
          </tbody></table>
          <p><strong>进一步定位：</strong>逻辑块 410 超过 10 个直接块和 256 个一次间接块，进入二次间接区域；其在二次间接区域内的相对序号为 410 − 10 − 256 = 144，因此可由二次间接索引的第 0 个下级索引块中的第 144 项定位（按 0 起始编号）。</p>
          <p><strong>解析：</strong>先用“字节偏移 ÷ 块大小”得到逻辑块号和块内偏移，再判断逻辑块号落在直接、一次间接还是二次间接范围。块内偏移不会参与索引层级判断，只用于最后定位块内的字节。</p>
          <h4>第 15 题：500 个磁盘块使用 32 位字长的位示图，需要多少个字？块号如何计算？</h4>
          <p><strong>计算：</strong>每个字表示 32 个磁盘块，500 个磁盘块需要：</p>
          <div class="formula">⌈500 / 32⌉ = 16 个字</div>
          <p>若位示图中的第 i 个字、第 j 位对应一个磁盘块，且 i、j 均从 1 开始，则该块号为：</p>
          <div class="formula">b = 32 × (i − 1) + j</div>
          <p>例如第 2 个字第 5 位对应 b = 32 × (2 − 1) + 5 = 37 号块。第 16 个字只有 20 位有效，因为前 15 个字已经表示 480 个块，剩余 20 个块由最后一个字表示。</p>
          <p><strong>分配与回收：</strong>若约定 0 表示空闲、1 表示已分配，则分配空闲块时把对应位由 0 置为 1；归还磁盘块时把对应位由 1 清为 0。具体 0/1 约定应以题目或教材说明为准，核心是保持位示图与实际分配状态一致。</p>
          <h4>第 20 题：什么是提前读？有什么作用？</h4>
          <p><strong>答案：</strong>提前读（预读）是指系统根据程序的访问规律，预测接下来可能需要的数据块，在进程真正提出读取请求之前，先把这些数据块从磁盘调入内存缓冲区或文件缓存。</p>
          <p><strong>实现思路：</strong>当程序顺序读取文件的当前块时，系统可以同时发起下一块或后续若干块的磁盘读请求；当前块交给进程使用，后续块在后台读入缓存。等进程继续读取时，如果预读命中，就可以直接从内存取得数据，减少等待磁盘 I/O 的时间。</p>
          <p><strong>作用与限制：</strong>提前读利用空间局部性，适合顺序访问或访问模式较容易预测的场景；它可以把磁盘 I/O 与 CPU 处理重叠，提高吞吐量和响应速度。但若访问模式不可预测，预读的数据可能始终用不到，反而浪费内存和磁盘带宽。</p>
          `,
        },
      ],
    },
  ],
};

export default ch;
