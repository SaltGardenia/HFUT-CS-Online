/* 计算机网络 · 第1章 计算机网络概述 —— 以 2025 版课件为主线，兼顾原 2024 讲义 */
import type { NetChapter } from './types';

const ch: NetChapter = {
  id: 'ch1',
  no: '第1章',
  title: '计算机网络概述',
  subtitle: '第 1 章 · 计算机网络概述',
  lede: `
  本章回答「什么是计算机网络」。计算机网络是<strong>计算机技术与通信技术相结合</strong>的产物：
        其发展经历了<strong>远程联机、多机互联、标准化网络、互联与高速网络</strong>四个主要阶段；
        按地理范围与拓扑结构分类，由网络边缘的主机与网络核心的路由器分工协作，以<strong>数据交换</strong>实现<strong>资源共享</strong>。
`,
  toc: [
    { id: 'sec-ch1-history', text: '1. 计算机网络的产生和发展', level: 2 },
    { id: 'sec-ch1-history-phases', text: '四个发展阶段概览', level: 3 },
    { id: 'sec-ch1-history-remote', text: '第一阶段：远程联机系统', level: 3 },
    { id: 'sec-ch1-history-remote-issues', text: '远程联机系统存在的主要问题', level: 3 },
    { id: 'sec-ch1-history-multi', text: '第二阶段：多机互联网络', level: 3 },
    { id: 'sec-ch1-history-standard', text: '第三阶段：标准化网络', level: 3 },
    { id: 'sec-ch1-history-fast', text: '第四阶段：互联与高速网络', level: 3 },
    { id: 'sec-ch1-definition', text: '2. 计算机网络的定义', level: 2 },
    { id: 'sec-ch1-definition-functions', text: '计算机网络的主要功能', level: 3 },
    { id: 'sec-ch1-classify', text: '3. 计算机网络的分类', level: 2 },
    { id: 'sec-ch1-classify-h1', text: '★ 按覆盖范围分类', level: 3 },
    { id: 'sec-ch1-classify-lan', text: '局域网 LAN', level: 3 },
    { id: 'sec-ch1-classify-man', text: '城域网 MAN', level: 3 },
    { id: 'sec-ch1-classify-wan', text: '广域网 WAN', level: 3 },
    { id: 'sec-ch1-classify-an', text: '接入网 AN', level: 3 },
    { id: 'sec-ch1-classify-h2', text: '★ 按拓扑结构分类', level: 3 },
    { id: 'sec-ch1-work', text: '4. 计算机网络的运行过程', level: 2 },
    { id: 'sec-ch1-work-h1', text: '网络边缘的主机系统：C/S 与 P2P', level: 3 },
    { id: 'sec-ch1-work-h2', text: '网络核心中的路由器与分组交换', level: 3 },
    { id: 'sec-ch1-work-h3', text: '★ 电路交换、报文交换与分组交换', level: 3 },
    { id: 'sec-ch1-performance', text: '5. 计算机网络的性能指标', level: 2 },
    { id: 'sec-ch1-performance-h1', text: '★ 速率与带宽', level: 3 },
    { id: 'sec-ch1-performance-throughput', text: '★ 吞吐量：实际通过多少数据', level: 3 },
    { id: 'sec-ch1-performance-h2', text: '★ 时延：四种时延及其区别', level: 3 },
    { id: 'sec-ch1-performance-loss', text: '★ 丢包率（分组丢失率）', level: 3 },
    { id: 'sec-ch1-performance-bdp', text: '★ 时延带宽积', level: 3 },
    { id: 'sec-ch1-performance-rtt', text: '往返时间 RTT', level: 3 },
    { id: 'sec-ch1-performance-h3', text: '★ 利用率与时延', level: 3 },
    { id: 'sec-ch1-internet', text: '6. 因特网概述', level: 2 },
    { id: 'sec-ch1-trend', text: '7. 计算机网络的发展趋势', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ch1-history',
      heading: '1. 计算机网络的产生和发展',
      blocks: [
        {
          type: 'html',
          html: `
          <div class="callout key">
            <p class="callout-h">本章荧光笔重点</p>
            <p><strong>网络定义及组成</strong> · <strong>资源子网/通信子网</strong> · <strong>拓扑结构</strong> · <strong>LAN/MAN/WAN</strong> · <strong>电路/报文/分组交换</strong> · <strong>速率/带宽/单位</strong> · <strong>时延/RTT</strong></p>
          </div>
          <p>
            计算机网络是<strong>计算机技术与通信技术相结合</strong>的产物。
            1946 年 ENIAC 的诞生标志着电子计算机时代的到来，而随着计算机应用范围扩大，
            人们逐步产生远程使用计算资源、实现多机互联和共享资源的需求。
            计算机网络经历了从终端访问中心主机，到独立计算机互联，再到网络标准化及大规模高速互联的发展过程。
          </p>
          <h3 id="sec-ch1-history-phases">计算机网络发展的四个阶段</h3>
          <p>计算机网络的发展可以归纳为<strong>远程联机、多机互联、标准化网络、互联与高速网络</strong>四个阶段。
            各阶段的主要特点如下：</p>
          <table class="tbl">
            <thead>
              <tr><th>阶段</th><th>主要时期（概略）</th><th>基本形态与主要特点</th></tr>
            </thead>
            <tbody>
              <tr><td>第一阶段：远程联机阶段</td><td>20 世纪 50～60 年代</td><td>中央主机与远程终端联机，终端共享中心主机的处理能力</td></tr>
              <tr><td>第二阶段：多机互联网络阶段</td><td>20 世纪 60 年代末起</td><td>独立计算机互联；ARPANET、分组交换、分散控制和资源共享</td></tr>
              <tr><td>第三阶段：标准化网络阶段</td><td>20 世纪 70～80 年代</td><td>克服各厂商协议与体系结构不兼容的问题，推动网络标准化</td></tr>
              <tr><td>第四阶段：互联与高速网络阶段</td><td>20 世纪 90 年代起</td><td>大规模网络互联、高速传输、综合业务和多媒体网络发展</td></tr>
            </tbody>
          </table>
          <p>以上时期是对技术发展历程的概括，阶段之间可能交叠，不是互斥的时间分界。</p>

          <h3 id="sec-ch1-history-remote">第一阶段：远程联机系统</h3>
          <p><strong>形成背景与基本结构：</strong>20 世纪 60 年代初，随着计算机应用扩大，人们希望让地理位置分散的用户
            通过终端访问同一台中央计算机。在这种<strong>面向终端的远程联机系统</strong>中，
            主机是数据处理中心和控制中心，终端经通信线路向主机提交命令、接收计算结果；
            典型形态为<strong>终端—通信线路—中央计算机</strong>。
            用户可以共享主机软硬件资源，但大部分处理工作仍集中在中央主机上。</p>
          <h4>终端与主机的连接方式</h4>
          <ol>
            <li><strong>点到点专线方式：</strong>每个终端独占一条与主机相连的线路，形成以主机为中心的星形连接。
              连接关系简单，但远距离线路利用率低、通信费用高。</li>
            <li><strong>多点或分支连接方式：</strong>多个终端共享一条通信线路，分时使用线路访问主机，
              减少线路浪费，提高利用率；需要相应的线路控制与终端协调。</li>
          </ol>
          <h4>改善远程通信的典型结构</h4>
          <ol>
            <li><strong>前端处理机（FEP，Front End Processor）：</strong>专门承担终端通信、通信控制及相关差错和流量控制等工作，
              将通信处理与主机的数据处理分开，减轻中央主机的通信负担。</li>
            <li><strong>调制解调器（Modem）：</strong>当通过传统模拟电话线路通信时，
              将数字信号调制为适合模拟信道传送的信号，并在接收端解调还原。</li>
            <li><strong>集中器（Concentrator）：</strong>把多个终端的低速线路汇集到较高速的通信线路上，
              便于共享传输资源，提高干线利用率。</li>
          </ol>
          <p><strong>典型系统：</strong>美国航空公司与 IBM 合作开发的<strong>SABRE 飞机订票系统</strong>，
            用中央计算机连接各地大量售票终端，展示了远程联机系统在商业业务中的应用。
            1968 年建成的美国通用电气公司（GE）信息网络采用分层星形结构，
            以一台中央主机连接 7 个中心集中器，再连接分布在 23 个地点的 75 个远程集中器，
            是早期大型商用终端网络的代表。</p>
          <div class="callout tip">
            <p class="callout-h">名称勘误｜SABRE 订票系统</p>
            <p>美国航空公司与 IBM 合作开发的订票系统有时被误写为 <strong>SABRAI</strong>；
              正确英文名称是 <strong>SABRE</strong>（Semi-Automated Business Research Environment）。</p>
          </div>
          <h4 id="sec-ch1-history-remote-issues">远程联机系统存在的主要问题</h4>
          <ol>
            <li><strong>主计算机负荷重，响应时间可能过长。</strong>中央主机既承担主要数据处理，又要为大量终端提供服务；
              当终端数量和请求量增加时，容易形成处理瓶颈。</li>
            <li><strong>单机系统的可靠性较低，主机故障可能导致整个系统瘫痪。</strong>
              所有终端依赖同一中央主机，主机是明显的单点故障位置。</li>
          </ol>
          <p>此外，在独占线路的接入方式下，终端可能长期占用通信线路，
            造成<strong>线路利用率低、费用较高</strong>。FEP、Modem 和集中器主要改善通信与线路组织方式，
            但不能从根本上消除依赖中央主机的问题。</p>

          <h3 id="sec-ch1-history-multi">第二阶段：多机互联网络</h3>
          <p><strong>形成背景：</strong>随着计算机数量增加，用户不仅需要远程访问一台主机，
            更希望把多台<strong>具有自主处理能力的计算机</strong>连接起来，
            使不同计算机之间能够交换信息并共享软件、硬件和数据资源。
            网络由单主机—多终端模式转向多台计算机互联的模式。</p>
          <p><strong>典型代表：ARPANET（阿帕网）。</strong>1969 年，美国高级研究计划署（ARPA）支持建设的
            ARPANET 开始运行，最初逐步连接加州大学洛杉矶分校、斯坦福研究所、加州大学圣塔芭芭拉分校、
            犹他大学等四个结点。它是早期有代表性的<strong>分组交换网络</strong>，
            实现了跨计算机的分布式资源共享，也是现代互联网的重要前身。</p>
          <h4>ARPANET 的主要特点</h4>
          <ol>
            <li><strong>资源共享：</strong>不同计算机可以经网络使用远程计算资源，而不必把任务集中到唯一主机上。</li>
            <li><strong>分散控制：</strong>网络通信不再完全依赖单台中央计算机统一控制。</li>
            <li><strong>分组交换：</strong>把要传送的数据划分为分组，由中间结点根据目的地逐跳存储转发。</li>
            <li><strong>采用专门的通信控制处理机：</strong>通信处理设备承担分组转发等工作，
              使通信功能和主机的资源处理功能相对分离。</li>
            <li><strong>采用分层网络协议：</strong>将复杂的网络通信功能分层组织，依靠协议实现不同系统之间的通信。</li>
          </ol>
          <p><strong>技术贡献：</strong>这一阶段促进了计算机网络定义与分类的研究，
            提出了<strong>资源子网</strong>和<strong>通信子网</strong>的逻辑划分，
            发展了分组交换方法以及分层网络体系结构与协议体系。</p>
          <p><strong>资源子网</strong>由主机和相关资源组成，主要承担信息处理及资源共享；
            <strong>通信子网</strong>由通信控制处理机、网络结点及通信链路等组成，
            主要承担数据传输与交换。两种子网是理解早期网络逻辑结构的重要概念。</p>
          <h4>与远程联机系统的区别</h4>
          <ol>
            <li><strong>通信双方的能力不同：</strong>远程联机系统通常由终端访问中央主机，
              多机互联网络则由具有自主处理能力的计算机直接参与网络通信。</li>
            <li><strong>网络功能的侧重点不同：</strong>前者主要解决分散终端与中央主机间的通信和使用问题，
              后者更强调跨计算机的<strong>资源共享</strong>；数据通信仍是实现共享的基础。</li>
          </ol>

          <h3 id="sec-ch1-history-standard">第三阶段：标准化网络</h3>
          <p><strong>形成背景：</strong>随着局域网、城域网、广域网及各类计算机网络快速发展，
            不同制造商陆续建立自己的网络体系结构和协议。
            例如 IBM 于 1974 年公布<strong>系统网络体系结构 SNA</strong>，
            DEC 提出<strong>数字网络体系结构 DNA</strong>，
            UNIVAC 于 1976 年公布<strong>分布式通信体系结构 DCA</strong>。
            这些厂商体系结构和产品之间常常缺乏兼容性，使跨厂商系统互联受到限制。</p>
          <p><strong>标准化的目标：</strong>通过统一的体系结构、通信接口和协议规范，
            使不同设备与网络能够互相通信，减少专有系统造成的障碍，
            为网络互联和大规模推广奠定基础。</p>
          <p><strong>标准化进程：</strong>国际标准化组织 ISO 于 1977 年组织相关研究，
            1984 年发布<strong>开放系统互连参考模型（OSI/RM）</strong>，
            用分层方式描述开放系统之间的通信功能。
            与此同时，<strong>TCP/IP 协议体系</strong>也在持续发展；
            ARPANET 于 1983 年转向使用 TCP/IP，推动不同网络之间的互联。
            OSI 参考模型是重要的教学与标准化框架，TCP/IP 则成为互联网实际采用的核心协议体系。</p>
          <p><strong>本阶段的关键：</strong>网络发展的问题不再只是“计算机能否连起来”，
            还包括<strong>不同厂商、不同体系结构的系统能否按照共同的协议互联互通</strong>。</p>

          <h3 id="sec-ch1-history-fast">第四阶段：互联与高速网络</h3>
          <p><strong>形成背景：</strong>20 世纪 90 年代以来，计算机与通信技术快速发展，
            多个已有网络不断互联，形成规模更大的互联网络。
            以<strong>Internet</strong> 为代表的全球互联网络逐渐成为信息交换的重要基础设施，
            同时出现高速网络、综合业务网络、多媒体网络和智能化网络等发展方向。</p>
          <h4>第四阶段的两个突出特点</h4>
          <ol>
            <li><strong>网络高速化：</strong>主要体现为<strong>宽频带</strong>和<strong>低时延</strong>。
              光纤等高速传输介质及相关网络技术能够提升数据传输速率，
              快速交换技术和网络设备性能的提升有助于降低部分处理与转发时延。
              提高链路速率并不等于电磁信号在介质中的物理传播速度变快。</li>
            <li><strong>网络业务综合化：</strong>一个网络能够承载和处理不同类型的信息，
              包括语音、数据、图像、视频等多媒体业务。
              综合业务数字网（ISDN）是把不同通信业务纳入数字通信网络的典型历史实例。</li>
          </ol>
          <p><strong>网络互联的意义：</strong>通过统一协议将不同规模、不同类型的网络连接起来，
            使用户不局限于单个厂商或单一局域网。
            高速传输与多业务融合进一步推动信息共享及网络应用的发展。</p>
          <p><strong>四阶段脉络：</strong>从<strong>终端访问中心主机</strong>，
            到<strong>独立计算机之间共享资源</strong>，
            再到<strong>不同网络遵守通用标准</strong>，
            最后发展为<strong>大规模互联、高速传输与综合业务</strong>。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-definition',
      heading: '2. 计算机网络的定义',
      blocks: [
        {
          type: 'html',
          html: `
          <p>到目前为止，计算机网络尚未形成严格的定义，原因：</p>
          <ul>
            <li>计算机网络在不断发展，新的网络技术和网络产品不断涌现；</li>
            <li>各种规模的计算机网络（WAN、MAN、LAN）在体系结构、连接方式、硬件组成和通信方式的功能上差异较大；</li>
            <li>网络产品生产厂家出于商品利益考虑，在文字宣传上并非完全统一。</li>
          </ul>
          <div class="callout key">
            <p class="callout-h">定义</p>
            <p>
              计算机网络是把<strong>分布在不同地点，并具有独立功能</strong>的多个计算机系统通过
              <strong>通信设备和线路</strong>连接起来，在功能完善的<strong>网络软件和协议</strong>的管理下，
              以实现<strong>网络中资源共享</strong>为目标的系统。
            </p>
          </div>
          <p>这个定义包含三个方面的基本含义：</p>
          <ol>
            <li><strong>独立计算机互联：</strong>两台或两台以上具有独立功能的计算机系统相互连接，以共享资源为目的。</li>
            <li><strong>存在通信通道：</strong>计算机之间通信交换信息需要物理通信通道，可通过铜线、光纤、微波、卫星等传输介质实现。</li>
            <li><strong>遵循通信规则：</strong>计算机系统之间交换信息必须遵守相应的协议、约定和规则。</li>
          </ol>
          <p><strong>定义要点：</strong><strong>网络协议是关键技术，数据交换是基本功能，资源共享是最终目的。</strong>
            网络协议规定通信双方必须遵守的规则；数据交换使不同计算机能够通信，并为资源共享提供基础。</p>
          <p>这里的<strong>不同地点</strong>并不要求相距很远，同一教室、机房或建筑中的多台计算机也可以互联组网。
            每台计算机具有独立处理能力。</p>
          <h3 id="sec-ch1-definition-functions">计算机网络的主要功能</h3>
          <ol>
            <li><strong>网络通信：</strong>支持不同主机与应用程序之间的数据交换。</li>
            <li><strong>资源共享：</strong>共享硬件、软件、数据和通信信道资源，如打印机、数据库、文档、线路等。</li>
            <li><strong>分布式处理：</strong>将任务分配到多台计算机协同完成，而非全部集中在一台主机上。</li>
            <li><strong>集中管理：</strong>对分散在各地的组织、终端和业务进行统一管理。</li>
            <li><strong>均衡负荷：</strong>当某台计算机负担过重时，由应用及管理机制分配部分工作给其他计算机。</li>
          </ol>
          <p>网络系统既有主机、通信控制设备、传输介质、信号转换设备等<strong>硬件</strong>，
            也有网络操作系统、通信协议、应用软件及网络管理软件等<strong>软件</strong>。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-classify',
      heading: '3. 计算机网络的分类',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch1-classify-h1">按覆盖范围分类</h3>
          <div class="callout tip">
            <p class="callout-h">局域网 LAN、城域网 MAN、广域网 WAN</p>
            <p>重点：覆盖范围、组成与功能、主要特点，以及接入网 AN 的作用。</p>
          </div>
          <h4 id="sec-ch1-classify-lan">局域网 LAN（Local Area Network）</h4>
          <p><strong>作用范围：</strong>一般为<strong>几百米到几千米</strong>，通常在一座建筑或相对独立的建筑群内，常用于组建<strong>企业网、校园网</strong>。</p>
          <p><strong>局域网的主要特点：</strong></p>
          <ol>
            <li><strong>覆盖范围小：</strong>通常只在一座或集中的建筑群等较小区域内。</li>
            <li><strong>数据传输速率高：</strong>典型速率示例为 <strong>10 Mb/s～10 Gb/s</strong>。</li>
            <li><strong>通信时延短，可靠性较高。</strong></li>
            <li><strong>支持多种传输介质：</strong>如双绞线、光纤等，也可以采用无线传输。</li>
            <li><strong>拓扑结构：</strong>传统局域网常采用<strong>总线型和环型</strong>；现代交换式以太网则广泛采用星型或层次化星型。</li>
          </ol>
          <p><strong>图 1-11（局域网连接示意图）：</strong>服务器、工作站、打印机等设备在局部范围内互连，共享数据与设备资源。</p>
          <div class="callout tip">
            <p class="callout-h">注意</p>
            <p>10 Mb/s～10 Gb/s 是典型速率示例，不是局域网必须满足的速率范围；通信速率、可靠性和拓扑结构会随着技术和部署方式变化。</p>
          </div>

          <h4 id="sec-ch1-classify-man">城域网 MAN（Metropolitan Area Network）</h4>
          <p><strong>定义与用途：</strong><strong>城域网是局域网的延伸，用于不同局域网之间的连接</strong>，网络规模通常局限在<strong>一座城市</strong>范围内。</p>
          <p><strong>覆盖范围：</strong>通常为<strong>几十公里至几百公里</strong>，能够连接同一城市内不同区域的局域网和通信设施。</p>
          <p><strong>图 1-12（城域网连接示意图）：</strong>计算机与路由器通过城域网络互连，体现城市范围内的网络连接。</p>

          <h4 id="sec-ch1-classify-wan">广域网 WAN（Wide Area Network）</h4>
          <p><strong>定义：</strong>广域网又称<strong>远程网</strong>，覆盖大范围地区，跨度从<strong>数百公里到数千公里，甚至上万公里</strong>。</p>
          <p><strong>组成：</strong>广域网可以连接分布在不同地区的<strong>多个局域网</strong>和<strong>城域网</strong>；大型广域网还可以连接不同大洲的网络。</p>
          <p><strong>实例：</strong><strong>Internet（互联网）</strong>由全球大量不同规模的网络互联形成，是理解大范围网络互连的重要实例；它并不等同于某一张单独的广域网。</p>
          <p><strong>图 1-13（广域网连接示意图）：</strong>不同地区的 MAN、LAN 经公用交换网互连。</p>

          <h4 id="sec-ch1-classify-an">接入网 AN（Access Network）</h4>
          <p><strong>作用：</strong>接入网将<strong>家庭、校园、企业等用户侧网络接入运营商网络</strong>，是用户通往城域承载网络和互联网的重要连接部分。</p>
          <p><strong>网络层次示意：</strong><strong>局域网／校园网／企业网 → 接入网 AN → 城域网 MAN → 广域网 WAN</strong>。这是一种典型的连接关系，实际网络不一定依次经过所有层次。</p>
          <p><strong>常见实现：</strong>光纤接入（如 FTTH）、以太网接入、DSL、移动无线接入等。</p>
          <p><strong>注意：</strong>LAN、MAN、WAN 主要按照<strong>覆盖范围</strong>区分，而 AN 强调<strong>接入功能</strong>，二者不是完全相同的分类维度。</p>

          <h4>按覆盖范围分类速览</h4>
          <table class="tbl">
            <thead><tr><th>网络类型</th><th>典型覆盖范围</th><th>作用与示例</th></tr></thead>
            <tbody>
              <tr><td><strong>局域网 LAN</strong></td><td>几百米到几千米</td><td>企业网、校园网；传输速率较高、时延较短</td></tr>
              <tr><td><strong>城域网 MAN</strong></td><td>几十公里至几百公里</td><td>连接城市内的不同局域网</td></tr>
              <tr><td><strong>广域网 WAN</strong></td><td>数百公里至上万公里</td><td>互连不同地区的局域网和城域网</td></tr>
            </tbody>
          </table>
          <p><strong>范围划分不是绝对界限：</strong>局域网、城域网、广域网的覆盖范围只是相对划分；随着网络技术的发展，三者的界限逐渐模糊。</p>
                    <h3 id="sec-ch1-classify-h2">按拓扑结构分类</h3>
          <div class="callout tip">
            <p class="callout-h">重点 B｜总线与星形拓扑</p>
            <p>总线型共享传输介质、故障隔离困难；星形便于维护与扩展，但依赖中心设备。</p>
          </div>
          <p>
            拓扑学是几何学的一个分支。拓扑学首先把实体抽象成与其大小、形状无关的<strong>点</strong>，
            将连接实体的线路抽象成<strong>线</strong>，进而研究点、线、面之间的关系，即<strong>拓扑结构</strong>（Topology Structure）。
          </p>
          <p>
            在计算机网络中，抛开网络中的具体设备，把<strong>服务器、工作站等网络单元抽象为“点”</strong>，
            把<strong>电缆、双绞线等传输介质抽象为“线”</strong>。
          </p>
          <p>
            <strong>计算机网络的拓扑结构</strong>就是指计算机网络中的通信线路和结点相互连接的几何排列方法和模式。
            拓扑结构影响着整个网络的设计、功能、可靠性和通信费用等许多方面，是决定局域网性能优劣的重要因素之一。
          </p>

          <h4>总线型拓扑结构</h4>
          <p>
            <strong>结构：</strong>所有结点<strong>共享一根传输总线</strong>，所有站点都通过硬件接口连接在这根传输线上。
            图 1-6 以服务器、工作站、打印机等设备连接同一总线为例，两端设有终接器。
          </p>
          <p>
            <strong>优点：</strong>结构简单，价格低廉，安装和使用方便。
            <strong>缺点：</strong>故障诊断和隔离比较困难；若公共总线发生故障，可能影响整条总线上的通信。
          </p>

          <h4>星型拓扑结构</h4>
          <p>
            <strong>结构：</strong>以<strong>中央结点</strong>为中心，把若干外围结点分别连接起来，形成辐射式互连结构。
            图 1-7 展示了多台工作站、服务器通过中心集线器连接的方式。
          </p>
          <p>
            <strong>优点：</strong>外围结点或其单独接入线路发生故障时，通常不会影响其他结点；
            结构较简单，增删结点及维护管理容易，故障隔离和检测也较容易。在设备与业务条件合适时，通信时延较短。
            <strong>缺点：</strong>布线与中心设备带来较高成本，网络性能过于依赖中央结点；
            一旦中央结点发生故障，其连接的结点可能全部无法通信。资源利用率也取决于具体设备、协议与业务负载。
          </p>

          <h4>树型拓扑结构</h4>
          <p>
            <strong>结构：</strong>树型结构是<strong>星型结构的扩展</strong>，
            由根结点和各级分支结点构成，形成层次化的连接方式，见图 1-8。
          </p>
          <p>
            <strong>优点：</strong>结构比较简单，成本较低，扩充结点方便、灵活，适合按层次扩展网络。
            <strong>缺点：</strong>对根结点的依赖性大；上级结点或骨干链路出现故障，可能导致其下属分支无法通信。
          </p>

          <h4>环型拓扑结构</h4>
          <p>
            <strong>结构：</strong>每个结点与<strong>两个相邻结点</strong>相连，
            所有结点通过点到点通信线路连接成<strong>闭合环路</strong>。
            图 1-9 描述的传统单向环中，数据沿一个方向逐站传送，各结点地位与作用相同，并可按所采用的控制机制获得发送权。
          </p>
          <p>
            <strong>优点：</strong>简化路径选择控制；在采用确定性访问控制的环网中，传输时延可能较为可预测。
            在确定性访问控制与冗余设计下，可获得可预测的传输时延、较好的实时性与可靠性；并非所有环网都具备这些特性。
            <strong>缺点：</strong>结点过多时可能影响传输效率；传统无冗余的单环一旦某处断开，可能导致整个环的通信中断；
            结点加入和退出的过程较复杂。
          </p>

          <h4>网状型拓扑结构</h4>
          <p>
            <strong>结构：</strong>结点之间的连接可根据需要灵活设置，不局限于总线、星型或单环结构；
            图 1-10 以多个路由器与工作站之间的互连为例。广域网中常见采用部分或较丰富的网状连接。
          </p>
          <p>
            <strong>优点：</strong>可靠性较高；<strong>当存在足够的冗余结点和线路</strong>时，
            某条线路或某个结点发生故障后，其他路径仍可维持网络通信。
            <strong>缺点：</strong>结构复杂，需要路由选择和流量控制功能；
            网络控制软件复杂、硬件成本较高，也不易管理和维护。
          </p>

          <div class="callout tip">
            <p class="callout-h">注意｜拓扑与协议</p>
            <p><strong>星型表示物理连接形态，不限定使用令牌协议</strong>；
              现代交换式以太网也常采用星型连接。外围结点或其独立线路的单点故障通常不会影响其他结点，
              <strong>不包括中心结点故障</strong>。环网的可靠性和时延、网状网的容错能力同样取决于协议与冗余条件。</p>
          </div>
          <h4>五种拓扑结构对照速览</h4>
          <table class="tbl">
            <thead><tr><th>拓扑</th><th>结构与优点</th><th>缺点与故障风险</th></tr></thead>
            <tbody>
              <tr><td><strong>总线型</strong></td><td>所有站点共享传输总线；结构简单、成本低、安装方便</td>
                <td>故障诊断与隔离困难；主干线故障可能影响整个网络</td></tr>
              <tr><td><strong>星型</strong></td><td>各外围结点分别连接中心结点；增加或维护站点、故障隔离比较容易</td>
                <td>依赖中心设备，中心结点故障会影响整体通信；布线与设备成本较高</td></tr>
              <tr><td><strong>树型</strong></td><td>星型的层次化扩展，由根结点和分支结点构成；扩展较灵活</td>
                <td>上级结点或链路故障会影响下级分支，对根结点依赖较大</td></tr>
              <tr><td><strong>环型</strong></td><td>每个结点与两个相邻结点相连形成闭环，传统单向环的传输顺序明确</td>
                <td>传统单环断链可能造成通信中断；结点加入退出较复杂，节点较多时效率受影响</td></tr>
              <tr><td><strong>网状型</strong></td><td>结点按需要形成多条互连路径，具备冗余路径时可靠性较高</td>
                <td>线路、路由控制和管理复杂，费用较高；是否能承受单点故障取决于冗余程度</td></tr>
            </tbody>
          </table>
          <p>按拓扑形状分类与按通信方式分类是两个不同维度；
            是否共享信道、能否抵御故障还取决于所采用的介质、协议与冗余配置。</p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-work',
      heading: '4. 计算机网络的运行过程',
      blocks: [
        {
          type: 'html',
          html: `
          <p>
            在计算机网络运行过程中，网络边缘的<strong>主机系统</strong>和网络核心的<strong>路由器</strong>各自发挥着完全不同的作用：
            主机系统关心的是与其他计算机通信方式以及通信的内容；路由器关心的是如何把收到的数据包转发到目的主机。
          </p>
          <h3 id="sec-ch1-work-h1">网络边缘的主机系统：C/S 与 P2P</h3>
          <p>
            两个计算机系统进行通信实际上是指两个分别位于不同计算机系统中的<strong>程序之间</strong>进行通信。
            在网络边缘的端系统（End System）中运行的程序之间的通信方式通常可划分为两大类：
            <strong>客户服务器方式</strong>（C/S 方式）与<strong>对等方式</strong>（P2P 模式）。
          </p>
          <p>
            <strong>C/S 方式</strong>（Client/Server 的简称）：客户和服务器都是指通信中所涉及的两个<strong>应用进程</strong>，
            客户服务器方式所描述的是进程之间<strong>服务和被服务</strong>的关系——客户是服务的请求方，服务器是服务的提供方。
            客户 A 向服务器 B 发出服务请求，而服务器 B 向客户 A 提供服务。
          </p>
          <table class="tbl">
            <thead>
              <tr><th>软件</th><th>特点</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>客户软件</strong></td>
                <td>被用户调用后运行，在打算通信时<strong>主动向远地服务器发起通信</strong>（服务请求），因此客户程序必须知道服务器程序的地址；不需要特殊的硬件和很复杂的操作系统。</td>
              </tr>
              <tr>
                <td><strong>服务器软件</strong></td>
                <td>一种专门用来提供某种服务的程序，可同时处理多个远地或本地客户的请求；系统启动后即自动调用并一直不断地运行着，<strong>被动地等待</strong>并接受来自各地的客户的通信请求，因此服务器程序不需要知道客户程序的地址；一般需要强大的硬件和高级的操作系统支持。</td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>对等连接方式</strong>（peer-to-peer，P2P）：两个主机在通信时并不区分哪一个是服务请求方还是服务提供方，
            只要两个主机都运行了对等连接软件（P2P 软件），它们就可以进行平等的、对等连接通信，双方都可以下载对方已经存储在硬盘中的共享文档。
            对等连接方式从本质上看<strong>仍然是使用客户服务器方式</strong>，只是对等连接中的每一个主机<strong>既是客户又同时是服务器</strong>：
            例如主机 C 请求 D 的服务时，C 是客户，D 是服务器；但如果 C 又同时向 F 提供服务，那么 C 又同时起着服务器的作用。
          </p>
          <h3 id="sec-ch1-work-h2">网络核心中的路由器与分组交换</h3>
          <p>
            网络核心是计算机网络（特别是因特网）中最复杂的部分，要向网络边缘中的大量主机提供连通性，
            使边缘部分中的任何一个主机都能够与其他主机通信。<strong>路由器</strong>（Router）是实现<strong>分组交换</strong>（packet switching）的关键构件，
            其任务是<strong>转发收到的分组</strong>，这是网络核心部分最重要的功能。
            路由器转发的数据单位称为<strong>分组</strong>（packet）。
          </p>
          <p>
            常见的数据交换方式可以分为两大类：<strong>电路（线路）交换方式</strong>（Circuit Switching）和
            <strong>存储转发交换方式</strong>（Store and Forward Switching）；存储转发方式又可以分为<strong>报文交换</strong>和<strong>报文分组交换</strong>。
          </p>
          <h3 id="sec-ch1-work-h3">电路交换、报文交换与分组交换</h3>
          <div class="callout key">
            <p class="callout-h">重点 A｜三种交换方式</p>
            <p>能说清建立连接/存储转发/分组切分的差别；结合典型传送过程比较等待与时延。</p>
          </div>

          <p>
            <strong>电路交换</strong>：电话网络是电路交换的典型例子。N 部电话机两两相连需 N(N−1)/2 对电线，电话机数量很大时电线对数与电话机数的平方成正比，
            因此要使用<strong>交换机</strong>来完成全网的交换任务。「交换」（switching）的含义就是<strong>转接</strong>——把一条电话线转接到另一条电话线，使它们连通起来；
            从通信资源的分配角度来看，「交换」就是按照某种方式<strong>动态地分配传输线路的资源</strong>。
          </p>
          <p>电路交换的特点：</p>
          <ul>
            <li><strong>面向连接</strong>的通信方式。以电话通信为例，分为三个阶段：<strong>建立连接（占用通信资源） → 通话（一直占用通信资源） → 释放连接（归还通信资源）</strong>。这里的“通话”是电话场景中的数据传送阶段；</li>
            <li>通信期间<strong>独占</strong>构成连接的整个信道；</li>
            <li>电路两端需要<strong>可互通的速率、编码与接口参数</strong>，必要时可通过适配/转换设备解决差异；通信双方不必在所有参数上完全一致；</li>
            <li>传输时延短，且时延稳定，<strong>实时性强</strong>；</li>
            <li><strong>信道利用率低</strong>。</li>
          </ul>
          <p>
            <strong>报文交换</strong>（Message Switching）采用存储转发方式：节点先把接收到的报文存储起来，并根据报文的目的地址选择适合的转发信道，
            当信道空闲时发送出去。理论上，只要存储时间足够长，就能够把信道忙碌和空闲的状态均匀化。
            基本原理：源节点将要发送报文的目的节点地址附加在报文上一起发送到网络中；网络节点（通常是路由器）根据报文上的目的地址把报文发送到下一个节点，
            一直逐个节点地转送到目的节点；每个中间节点通常先完整接收并暂存报文，再依据目的地址和转发表决定下一跳；
            <strong>是否逐跳检错、出现错误后通知发送方以及是否重传，都取决于所采用的报文交换协议</strong>，
            不能将“发生任何差错必然向原发送方发送错误通知”当作报文交换的统一定义。
          </p>
          <p>报文交换的主要特点：</p>
          <ul>
            <li>以「存储-转发」方式传输，每次转发仅占相邻结点间的信道；</li>
            <li>通信前无需建立连接，结束后也无需释放连接，可以随时发送报文，甚至通信双方无需同时在线；</li>
            <li>因缓存，不同速率的通信双方可以通信，同样也可以进行编码、格式等的转换；</li>
            <li>信道利用率比电路交换更高；</li>
            <li>时延大，不适合实时和交互式通信；</li>
            <li>报文过大或缓存不足时会丢弃报文。</li>
          </ul>

          <h4>计算机数据传输的特点</h4>
          <ul>
            <li><strong>突发性：</strong>计算机数据是突发性地出现在传输线路上，其余大部分时间通信线路上是空闲的。</li>
            <li><strong>复杂性：</strong>可能是一对一通信，但也可能是一对多通信（不能独占资源）。</li>
          </ul>
          <p>
            <strong>为什么采用分组交换：</strong>对于典型的突发式计算机数据通信，不宜采用<strong>电路交换</strong>，
            否则资源利用率很低；也不适合采用<strong>报文交换</strong>。
            因此，<strong>计算机网络使用分组交换技术</strong>。
          </p>
          <p>
            <strong>注意：</strong>上述结论针对典型计算机数据通信的特点。
            不同应用对时延、带宽和资源利用率的要求不同，不能据此认为电路交换或报文交换在所有场景中都不可采用。
          </p>
          <h4>分组交换技术：三个核心思想</h4>
          <p>分组交换的<strong>核心思想是：分组、存储转发、资源共享</strong>。</p>
          <ol>
            <li>
              <strong>分组：</strong>将较大的文件或报文划分为多个较小的数据单元。
              具体来说，发送端将较长的报文划分为若干较短的数据段，在每段前加上包含地址等控制信息的<strong>首部</strong>，
              构成<strong>分组（packet）</strong>，作为网络传输和转发的数据单位。
              
            </li>
            <li>
              <strong>存储转发：</strong><strong>分组交换机（路由器）收到分组后，先存储到缓存中，
              然后排队等待处理，最后选择输出链路转发出去。</strong>
              具体转发时根据分组首部中的地址信息查询转发表，选定下一跳或输出端口，逐跳送往目的地。
            </li>
            <li>
              <strong>资源共享：</strong><strong>多个用户可以共享一段链路。</strong>
              一般的链路都是串行传输的，<strong>一个时刻只能一个用户占有链路，因此资源共享是宏观的</strong>。
              即对这种单条串行共享链路，不同用户的分组在不同时间使用该链路，而不是始终为某个用户独占。
            </li>
          </ol>
          <p>
            <strong>收发过程补充：</strong>源主机发送各个分组，中间路由器负责逐跳转发；
            目的主机接收分组后，由相应协议按需要重组数据。分组在网络中也可能发生丢失或乱序，
            因而分组交换本身并不保证所有分组都能可靠、按序到达。
          </p>
          <div class="callout key">
            <p class="callout-h">分组交换的优点与问题</p>
            <p><strong>优点</strong>——高效：动态分配传输带宽，对通信链路是逐段占用；灵活：以分组为传送单位和查找路由；
              迅速：数据报分组交换通常无需预先建立专用电路；健壮性：在存在冗余路径等条件下可通过重新选路提高网络生存能力，
              <strong>但普通 IP 数据报本身不保证可靠送达</strong>，不能把网络健壮性和逐包可靠性混为一谈。</p>
            <p><strong>问题</strong>——分组在各结点存储转发时需要排队，这就会造成一定的时延；分组必须携带的首部（里面有必不可少的控制信息）也造成了一定的开销。</p>
          </div>
          <p><strong>三种交换技术的比较</strong>：</p>
          <table class="tbl">
            <thead>
              <tr><th>方式</th><th>要点</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>电路交换</strong></td>
                <td>在数据传送开始之前必须先设置一条专用的通路；在线路释放之前，该通路由一对用户完全占用。对于猝发式的通信，电路交换效率不高。</td>
              </tr>
              <tr>
                <td><strong>报文交换</strong></td>
                <td>报文从源点传送到目的地采用「存储-转发」的方式，在传送报文时，一个时刻仅占用一段通道；在交换节点中需要缓冲存储，报文需要排队，故报文交换不能满足实时通信的要求。</td>
              </tr>
              <tr>
                <td><strong>分组交换</strong></td>
                <td>交换方式和报文交换方式类似，但报文被分成分组传送，并规定了最大的分组长度。在数据报分组交换中，目的地需要重新组装报文；在虚电路分组交换中，数据传送之前必须通过虚呼叫设置一条虚电路。分组交换技术是计算机网络中使用最广泛的一种交换技术。</td>
              </tr>
            </tbody>
          </table>
          <p>
            从时序上看：电路交换经历「连接建立 → 数据传送（比特流直达终点）→ 连接释放」；
            报文交换的整个报文连续地「存储转发」经过各结点；分组交换把报文切成 P1、P2、P3… 各分组，在结点上存储转发后到达终点。
          </p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-performance',
      heading: '5. 计算机网络的性能指标',
      blocks: [
        {
          type: 'html',
          html: `
          <h3 id="sec-ch1-performance-h1">速率与带宽</h3>
          <div class="callout key">
            <p class="callout-h">重点 A｜速率、带宽与单位</p>
            <p><strong>通信速率用 bit/s，k/M/G/T 按 10³/10⁶/10⁹/10¹² 换算；存储容量用 B，二进制 Ki/Mi/Gi/Ti 按 2¹⁰/2²⁰/2³⁰/2⁴⁰ 换算。</strong>特别注意 b 与 B 相差 8 倍。</p>
          </div>
          <p>
            <strong>速率</strong>：比特（bit）是计算机中数据量的单位，也是信息论中使用的信息量的单位，来源于 binary digit，
            一个比特就是二进制数字中的一个 1 或 0。速率即数据率（data rate）或比特率（bit rate），是计算机网络中最重要的一个性能指标，
            单位是 b/s，或 kb/s、Mb/s、Gb/s 等。速率往往是指<strong>额定速率或标称速率</strong>，不等于实际吞吐量。
          </p>
          <h4>通信领域：速率使用十进制单位</h4>
          <p>
            <strong>网络通信速率</strong>用<strong>比特每秒（bit/s，也写作 b/s）</strong>表示。
            这里的 k、M、G、T 依次表示 <strong>10<sup>3</sup>、10<sup>6</sup>、10<sup>9</sup>、10<sup>12</sup></strong>，
            每升高一级按 <strong>1000 倍</strong>换算，而不是 1024 倍。
          </p>
          <table class="tbl">
            <thead><tr><th>通信速率单位</th><th>换算（十进制）</th></tr></thead>
            <tbody>
              <tr><td>1 kbit/s（kb/s）</td><td>10<sup>3</sup> bit/s = 1 000 bit/s</td></tr>
              <tr><td>1 Mbit/s（Mb/s）</td><td>10<sup>6</sup> bit/s = 1 000 000 bit/s</td></tr>
              <tr><td>1 Gbit/s（Gb/s）</td><td>10<sup>9</sup> bit/s</td></tr>
              <tr><td>1 Tbit/s（Tb/s）</td><td>10<sup>12</sup> bit/s</td></tr>
            </tbody>
          </table>
          <p><strong>例：</strong>4 × 10<sup>10</sup> bit/s = <strong>40 Gbit/s</strong>。</p>

          <h4>计算机领域：存储容量常使用二进制单位</h4>
          <p>
            计算机文件大小、内存等存储容量通常以<strong>字节 B（Byte）</strong>表示；
            <strong>1 B = 8 bit</strong>。在传统计算机存储容量的二进制换算中，
            K、M、G、T 对应 <strong>2<sup>10</sup>、2<sup>20</sup>、2<sup>30</sup>、2<sup>40</sup></strong>。
            为避免与通信领域的十进制前缀混淆，二进制单位可明确写成 KiB、MiB、GiB、TiB。
          </p>
          <table class="tbl">
            <thead><tr><th>存储容量单位</th><th>换算（二进制）</th></tr></thead>
            <tbody>
              <tr><td>1 KiB</td><td>2<sup>10</sup> B = 1 024 B</td></tr>
              <tr><td>1 MiB</td><td>2<sup>20</sup> B = 1 048 576 B</td></tr>
              <tr><td>1 GiB</td><td>2<sup>30</sup> B</td></tr>
              <tr><td>1 TiB</td><td>2<sup>40</sup> B</td></tr>
            </tbody>
          </table>
          <div class="callout warn">
            <p class="callout-h">易混淆：Mb/s、MB/s 与 MiB/s</p>
            <p><strong>小写 b 是 bit（比特），大写 B 是 Byte（字节）。</strong>
              通信速率 100 Mb/s = 100 × 10<sup>6</sup> bit/s，
              ÷ 8 后为 <strong>12.5 MB/s</strong>（十进制字节每秒），
              约为 <strong>11.92 MiB/s</strong>（二进制字节每秒），
              不是 100 MB/s。以上为忽略协议开销等因素的理论换算。</p>
          </div>
          <p>
            <strong>单位书写注意：</strong>通信速率中的 k、M、G、T 按十进制换算。
            有些传统计算机教材用 KB、MB、GB、TB 表示 1024 的幂；
            严格区分时应使用 KiB、MiB、GiB、TiB。
            单独出现 MB 或 GB 时，需要根据上下文判断采用哪种单位约定。
          </p>
          <p>
            <strong>带宽</strong>（bandwidth）：本来是指信号具有的频带宽度，单位是赫（或千赫、兆赫、吉赫等）；
            现在「带宽」是数字信道所能传送的「<strong>最高数据率</strong>」的同义语，单位是「比特每秒」，即 b/s (bit/s)。
            更常用的带宽单位是千比每秒 kb/s（10<sup>3</sup> b/s）、兆比每秒 Mb/s（10<sup>6</sup> b/s）、吉比每秒 Gb/s（10<sup>9</sup> b/s）、
            太比每秒 Tb/s（10<sup>12</sup> b/s）。在时间轴上信号的宽度随带宽的增大而变窄——带宽为 1 Mb/s 时每秒 10<sup>6</sup> 个比特，
            带宽为 4 Mb/s 时每秒 4×10<sup>6</sup> 个比特。
          </p>
          <h3 id="sec-ch1-performance-throughput">吞吐量（throughput）</h3>
          <div class="callout key">
            <p class="callout-h">记忆重点｜实际通过的数据量</p>
            <p><strong>速率看标称能力，吞吐量看实际结果。</strong>吞吐量越低，不一定意味着信号传播速度越慢。</p>
          </div>
          <p>
            <strong>定义：</strong>吞吐量是<strong>单位时间内通过某个网络（或信道、接口）的实际数据量</strong>，
            用于衡量网络真实运行时能传送多少数据，而不是设备标注的最大能力。
          </p>
          <p class="formula">吞吐量 = 实际通过的数据量 ÷ 测量时间</p>
          <ul>
            <li><strong>受什么限制：</strong>受网络的带宽或相应接口的额定速率限制。对于一条传输路径，端到端吞吐量也受瓶颈链路、设备处理能力和协议开销等限制。</li>
            <li><strong>与额定速率的关系：</strong>在同一接口和相同计量口径下，额定速率是吞吐量的理论上限；实际吞吐量<strong>可能远小于额定速率，甚至下降到零</strong>。</li>
            <li><strong>常用单位：</strong>bit/s、kbit/s、Mbit/s 等；也可以用<strong>每秒传送的字节数（B/s）或帧数（帧/s）</strong>表示，换算时注意每帧大小可能不同。</li>
          </ul>
          <h4>为什么实际吞吐量达不到标称速率？</h4>
          <p>
            多个用户共享链路时需要分配传输机会；分组首部和协议控制信息也占用带宽；
            路由器的排队与处理、无线信道干扰、丢包重传、接收方或服务器处理能力，都可能降低实际有效数据率。
            <strong>额定速率高，不代表任何时刻都有同样高的吞吐量。</strong>
          </p>
          <h4>计算例题：100 Mbit/s 链路</h4>
          <p>
            某接口标称速率为 <strong>100 Mbit/s</strong>，实际 2 s 内传输了 <strong>16 MB</strong> 数据（这里 MB 按十进制计）。
            数据量为 16 × 8 = 128 Mbit，实际吞吐量为
            <strong>128 ÷ 2 = 64 Mbit/s = 8 MB/s</strong>，并不是 100 Mbit/s。
          </p>
          <p><strong>速记：</strong>额定速率回答“理论上能传多快”，吞吐量回答“实际传了多少”。</p>
          <h3 id="sec-ch1-performance-h2">时延（delay / latency）</h3>
          <div class="callout key">
            <p class="callout-h">四种时延｜发、传、处、排</p>
            <p><strong>发送时延</strong>在发送器产生；<strong>传播时延</strong>在链路上产生；
              <strong>处理时延和排队时延</strong>在主机或路由器等结点中产生。</p>
          </div>
          <p>
            <strong>定义：</strong>一个报文或分组从网络（或链路）的一端传送到另一端所需要的时间。
            分组在发送和转发时要经历发送、传播、处理和排队等阶段。
          </p>
          <h4>1. 发送时延（传输时延）</h4>
          <p>
            数据块从结点进入传输介质所需的时间：从<strong>第一个比特开始发送</strong>，
            到<strong>最后一个比特发送完毕</strong>为止。由<strong>数据块长度和发送速率</strong>决定，
            与链路长度没有直接关系。
          </p>
          <p class="formula">发送时延 = 数据块长度（比特） / 信道带宽（比特/秒）</p>
          <p>
            <strong>例：</strong>1500 B = 12 000 bit 的分组，在 10 Mbit/s 链路上发送需要
            12 000 ÷ (10 × 10<sup>6</sup>) = <strong>1.2 ms</strong>；
            若发送速率变为 100 Mbit/s，则只需 <strong>0.12 ms</strong>。
          </p>

          <h4>2. 传播时延</h4>
          <p>
            电磁波在传输介质中传播一定距离所需的时间，由<strong>链路长度与介质中的传播速度</strong>决定；
            与信号在发送端被注入链路的快慢无关。
          </p>
          <p class="formula">传播时延 = 信道长度（米） / 信号在信道上的传播速率（米/秒）</p>
          <table class="tbl">
            <thead><tr><th>传播介质</th><th>典型传播速度</th><th>理解</th></tr></thead>
            <tbody>
              <tr><td>自由空间</td><td>约 3.0 × 10<sup>5</sup> km/s</td><td>近似光速</td></tr>
              <tr><td>铜线电缆</td><td>约 2.3 × 10<sup>5</sup> km/s</td><td>受传输介质影响</td></tr>
              <tr><td>光纤</td><td>约 2.0 × 10<sup>5</sup> km/s</td><td>通常小于真空光速</td></tr>
            </tbody>
          </table>
          <p>
            <strong>例：</strong>1000 km 光纤链路按 2.0 × 10<sup>8</sup> m/s 计算，
            单程传播时延为 (1000 × 1000) ÷ (2.0 × 10<sup>8</sup>) = <strong>5 ms</strong>。
            即使提高链路带宽，这 5 ms 的传播时延也不会因此缩短。
          </p>

          <h4>3. 处理时延</h4>
          <p>
            主机或路由器收到分组后，为<strong>分析首部、提取数据、差错检验、查找路由或转发表</strong>
            等操作花费的时间。主要受<strong>交换结点性能、处理任务和转发表规模</strong>等因素影响。
            例如路由器要检查分组的目的地址，再决定从哪个输出端口转发。
          </p>

          <h4>4. 排队时延</h4>
          <p>
            分组在路由器<strong>输入或输出队列</strong>中等待处理、等待输出链路空闲所经历的时间，
            主要取决于<strong>当时的网络通信量、队列长度和服务能力</strong>。
            网络空闲时可能很小；通信量大时会明显增加。
          </p>
          <p>
            当缓存队列溢出时，分组可能被<strong>丢弃</strong>，不会再完成排队和转发。
            不能把丢弃理解成一个正常完成、只是等待了无限长时间的分组。
          </p>

          <h4>总时延与发生位置</h4>
          <p class="formula">总时延 = 发送时延 + 传播时延 + 处理时延 + 排队时延</p>
          <table class="tbl">
            <thead><tr><th>时延</th><th>产生位置</th><th>由什么决定</th><th>怎么记</th></tr></thead>
            <tbody>
              <tr><td>发送</td><td>发送器</td><td>分组长度、发送速率</td><td>把数据“推上路”</td></tr>
              <tr><td>传播</td><td>链路介质</td><td>距离、传播速度</td><td>信号“走在路上”</td></tr>
              <tr><td>处理</td><td>结点内部</td><td>报文解析、检错、查表</td><td>先“看清去哪儿”</td></tr>
              <tr><td>排队</td><td>结点队列</td><td>业务负载、队列积压</td><td>等“轮到自己”</td></tr>
            </tbody>
          </table>
          <p>
            <strong>例：</strong>若某次分组传输的发送时延为 1.2 ms、传播时延为 5 ms、
            处理时延为 0.3 ms、排队时延为 2 ms，
            则总时延 = 1.2 + 5 + 0.3 + 2 = <strong>8.5 ms</strong>。
            多跳路径要计入沿途各链路、各结点相应的时延。
          </p>
          <p>
            <strong>主导因素需要具体分析：</strong>距离远时传播时延可能占主导；
            发送速率低、分组大时发送时延可能占主导；
            网络拥塞时排队时延可能占主导。对交互应用而言，
            一个<strong>低速率但小时延</strong>的网络，有时比高速率但大时延的网络体验更好。
          </p>

          <h4>为什么带宽高不代表传播得快？</h4>
          <div class="callout tip">
            <p class="callout-h">高速公路收费站类比</p>
            <p><strong>链路 = 高速公路；发送速率（带宽）= 收费站的放行速度；传播速度 = 汽车的行驶速度。</strong>
              假设收费站每 5 s 放行 1 辆车，而汽车进入高速公路后都以 60 km/h 行驶：
              提高收费站的放行效率，就能让更多汽车在相同时间内上路，
              <strong>却不会让已经上路的汽车跑得更快</strong>。</p>
          </div>
          <p>
            按 60 km/h（约 16.67 m/s）的车速计算，每 5 s 放行一辆，理想车距约为 <strong>83.3 m</strong>；
            改为每 1 s 放行一辆，同样车速下理想车距缩至 <strong>16.7 m</strong>。
            <strong>放行得更密，不等于车速更快。</strong>
          </p>
          <div class="callout warn">
            <p class="callout-h">易错判断</p>
            <p>宽带线路每秒可以把<strong>更多比特注入线路</strong>，而不是让比特在同样的传输介质中跑得更快。
              提高数据发送速率主要减少<strong>发送时延</strong>，不能直接缩短由距离和介质决定的<strong>传播时延</strong>。</p>
          </div>
          <h3 id="sec-ch1-performance-loss">丢包率（分组丢失率）</h3>
          <p>
            <strong>定义：</strong>在一定测量时间内，分组传输过程中<strong>丢失的分组数量与发送分组总数量的比率</strong>。
            丢包率反映传输过程中有多少分组未成功到达预期位置，是网络运行质量的重要指标。
          </p>
          <p class="formula">分组丢失率 = 丢失的分组数 / 发送的分组总数 × 100%</p>
          <p>
            <strong>统计范围：</strong>可以按<strong>接口丢包率、结点丢包率、链路丢包率、
            路径丢包率、网络丢包率</strong>等不同范围统计，比较数值时必须先明确统计口径。
          </p>
          <p>
            <strong>为什么会丢包：</strong>网络拥塞是现代计算机网络中丢包的重要原因。
            分组到达太快，路由器缓存不足时会发生队列溢出而丢包；
            此外，传输错误、设备故障、主动丢弃策略等也可能造成丢包。
            <strong>丢包率可反映拥塞情况，但并非所有丢包都源于拥塞。</strong>
          </p>
          <p>
            <strong>例：</strong>测量期间发送 1000 个分组，其中 20 个丢失，
            丢包率 = 20 ÷ 1000 × 100% = <strong>2%</strong>。
            若要可靠传输，上层协议可能需要重传，进一步降低有效吞吐量并增加等待时间。
          </p>
          <p><strong>速记：</strong>丢包率看“丢了多少”，不是“传了多快”；<strong>零丢包也不意味着零时延。</strong></p>

          <h3 id="sec-ch1-performance-bdp">时延带宽积（Bandwidth–Delay Product, BDP）</h3>
          <p>
            <strong>定义：</strong>一条链路的<strong>传播时延 × 链路带宽</strong>，
            表示在连续发送且链路被充分利用时，<strong>链路中正在传播的比特数量</strong>。
            可以把链路想成水管：<strong>带宽</strong>表示单位时间能注入多少水，
            <strong>传播时延</strong>表示水在管道中运行多久，
            <strong>时延带宽积</strong>表示管道中能容纳多少正在传输的数据。
          </p>
          <p class="formula">时延带宽积（bit）= 链路带宽（bit/s）× 单程传播时延（s）</p>
          <p>
            <strong>例：</strong>链路带宽为 100 Mbit/s，单程传播时延为 20 ms，
            则 BDP = 100 × 10<sup>6</sup> × 0.020 =
            <strong>2 × 10<sup>6</sup> bit = 250 kB ≈ 244.14 KiB</strong>。
            这里 250 kB 按十进制字节单位计算。
          </p>
          <p>
            <strong>注意：</strong>BDP 的单位是<strong>bit</strong>（数据量），而不是 bit/s（速率）或 s（时间）；
            公式使用<strong>单程传播时延</strong>，不要直接把往返时间 RTT 代入。
            如果研究的是一个往返传输路径的在途数据窗口，才可能使用带宽 × RTT，
            但它与单条链路的传播时延带宽积不是同一个定义。
          </p>
          <p><strong>速记：</strong>带宽 × 时间 = 在途比特数；先把 ms 换成 s，再根据需要把 bit 除以 8 变成 B。</p>

          <h3 id="sec-ch1-performance-rtt">往返时间 RTT（Round-Trip Time）</h3>
          <p>
            <strong>定义：</strong>从发送方发出请求或数据开始，到<strong>相应的响应或确认返回发送方</strong>所经历的时间。
            可用 RTT 描述一次往返交互的快慢，如往返网络探测或应用请求—响应。
          </p>
          <p>
            <strong>组成：</strong>RTT 可能包括正反两个方向的<strong>传播时延、发送时延、处理时延和排队时延</strong>；
            两个方向可能使用不同路径、经历不同排队情况，因此 RTT 不是恒定值。
          </p>
          <p>
            <strong>例：</strong>如果正反两个方向的单程传播时延各为 20 ms，
            并暂时忽略所有其他时延，那么 RTT ≈ <strong>40 ms</strong>；
            一旦出现排队、处理或响应生成时间，实际观测值可能更大。
          </p>
          <p>
            <strong>注意：</strong>只有在路径近似对称、其他时延可以忽略时，才可以估算
            <strong>RTT ≈ 2 × 单程传播时延</strong>。
            一般情况下不能把 RTT 无条件除以 2 就当作真实单程时延。
          </p>
          <p><strong>速记：</strong>传播时延是“去一程”，RTT 是“去一趟再回来”，且还可能含沿途等待和处理时间。</p>
          <h3 id="sec-ch1-performance-h3">利用率及其与时延的关系</h3>
          <div class="callout key">
            <p class="callout-h">利用率越高越好吗？</p>
            <p><strong>不一定。</strong>高利用率意味着信道忙碌，但过度接近 100% 时，排队等待可能迅速增加。</p>
          </div>
          <h4>信道利用率与网络利用率</h4>
          <ul>
            <li><strong>信道利用率：</strong>某信道在测量时间内，有数据通过的时间占总测量时间的百分比；完全空闲时为 <strong>0</strong>。</li>
            <li><strong>网络利用率：</strong>全网络各信道利用率的<strong>加权平均值</strong>，不是简单地把所有链路的百分比相加。</li>
          </ul>
          <p class="formula">信道利用率 U = 信道被利用的时间 ÷ 测量总时间</p>
          <p>
            <strong>例：</strong>某信道在 10 s 内有 8 s 用于传输数据，利用率
            U = 8 ÷ 10 = <strong>80%</strong>。这只说明该信道忙碌的时间比例，
            不能直接认定其端到端吞吐量已经达到最大。
          </p>
          <h4>为什么信道利用率不能无限接近 100%？</h4>
          <p>
            当分组到达速率逐渐接近处理和转发能力时，新的分组很容易排在已有分组后面，
            <strong>排队时延会迅速增加</strong>。网络空闲时的时延记为 D<sub>0</sub>，
            当前时延记为 D；在简化的排队模型中：
          </p>
          <p class="formula">D = D<sub>0</sub> / (1 &minus; U)</p>
          <p>
            其中 <strong>U 是 0 到 1 之间的小数</strong>（80% 应代入 0.8）。
            此式用于理解排队负载接近上限时的趋势，不是所有实际网络普遍适用的精确公式。
          </p>
          <table class="tbl">
            <thead><tr><th>信道利用率 U</th><th>简化模型中的时延 D</th><th>结论</th></tr></thead>
            <tbody>
              <tr><td>0%</td><td>D<sub>0</sub></td><td>空闲时基准时延</td></tr>
              <tr><td>50%</td><td>2D<sub>0</sub></td><td>时延约为 2 倍</td></tr>
              <tr><td>80%</td><td>5D<sub>0</sub></td><td>时延约为 5 倍</td></tr>
              <tr><td>90%</td><td>10D<sub>0</sub></td><td>时延约为 10 倍</td></tr>
              <tr><td>95%</td><td>20D<sub>0</sub></td><td>时延约为 20 倍</td></tr>
            </tbody>
          </table>
          <p><strong>速记：</strong>利用率看“有多忙”；接近满载时，<strong>忙不等于快，反而可能更卡</strong>。</p>

          <h4>性能指标速查：一眼区分考点</h4>
          <table class="tbl">
            <thead><tr><th>指标</th><th>核心问题</th><th>常用单位或公式</th></tr></thead>
            <tbody>
              <tr><td>速率 / 带宽</td><td>每秒理论上能发送多少数据？</td><td>bit/s，通常十进制换算</td></tr>
              <tr><td>吞吐量</td><td>实际每秒通过多少数据？</td><td>实际数据量 ÷ 时间</td></tr>
              <tr><td>发送时延</td><td>把整块数据推入链路需要多久？</td><td>比特数 ÷ 发送速率</td></tr>
              <tr><td>传播时延</td><td>信号在链路上走多久？</td><td>距离 ÷ 传播速度</td></tr>
              <tr><td>处理 / 排队时延</td><td>结点处理和等候多久？</td><td>与处理负载、队列有关</td></tr>
              <tr><td>丢包率</td><td>有多少分组没送达？</td><td>丢失数 ÷ 发送总数 × 100%</td></tr>
              <tr><td>时延带宽积</td><td>链路上能有多少在途比特？</td><td>带宽 × 单程传播时延，bit</td></tr>
              <tr><td>RTT</td><td>一次往返花多久？</td><td>时间，ms / s</td></tr>
              <tr><td>利用率</td><td>信道有多忙？</td><td>忙碌时间 ÷ 总时间</td></tr>
            </tbody>
          </table>
          <div class="callout tip">
            <p class="callout-h">考前自检</p>
            <p>① 速率从 10 Mbit/s 提高到 100 Mbit/s，传播时延会自动缩短吗？<strong>不会。</strong>
              ② 某网络标称 100 Mbit/s，实际吞吐量可能只有 20 Mbit/s 吗？<strong>可能。</strong>
              ③ 时延带宽积用 RTT 直接计算吗？<strong>单条链路的定义使用单程传播时延。</strong>
              ④ 利用率 90% 时，D = D<sub>0</sub>/(1-U) 是几倍？<strong>10 倍。</strong></p>
          </div>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-internet',
      heading: '6. 因特网概述',
      blocks: [
        {
          type: 'html',
          html: `
          <p>
            <strong>网络的网络</strong>：网络（network）由若干结点（node）和连接这些结点的链路（link）组成；
            互联网是「<strong>网络的网络</strong>」（network of networks）——网络把许多计算机连接在一起，因特网则把许多网络连接在一起；
            连接在因特网上的计算机都称为<strong>主机</strong>（host）。起源于美国的因特网现已发展成为世界上最大的国际性计算机互联网。
          </p>
          <p><strong>因特网发展的三个阶段</strong>：</p>
          <table class="tbl">
            <thead>
              <tr><th>阶段</th><th>主要事件</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>第一阶段</strong>：从单个 ARPANET 向互联网发展</td>
                <td>
                  1950 年代末，美国国防部成立高级研究计划局（ARPA）；1962 年 ARPA 提出「星际计算机网络」设想；1969 年 10 月第一次实现两台计算机之间的通信；
                  1969 年 12 月由 UCLA、Stanford Research Institute、UCSB 和 University of Utah 四台主计算机相连的阿帕网诞生；
                  1973 年 ARPANET 首次跨越大西洋；<strong>1983 年 TCP/IP 协议簇成为 ARPANET 的标准协议，1983 年也被称为因特网元年</strong>。
                </td>
              </tr>
              <tr>
                <td><strong>第二阶段</strong>：构建三级结构的因特网</td>
                <td>
                  1980 年代初 ARPANET 分拆为军用与非军用网络，NSF 资助 CSNet 建设；1986 年 NSF 建成国家科学基金网 NSFNet，
                  逐渐形成主干网、地区网和园区网（校园网、企业网）的三级结构；1989 年发明万维网；1990 年 ARPANET 退役，NSFNet 成为互联网主干网络。
                </td>
              </tr>
              <tr>
                <td><strong>第三阶段</strong>：形成基于多层次 ISP 结构的因特网</td>
                <td>
                  1990 年代多个商业网络开始建设并快速发展，出现了不同领域、不同范围的因特网服务供应商（ISP）；
                  1993 年起多个商业互联网主干建成并逐渐取代 NSFNet；1995 年 NSFNet 停止运行；IP 地址、域名等管理权交给专门的非盈利组织。
                  至此，因特网完成了从军事网到教育科研网（精英网）再到商业、娱乐网（大众网）的变迁。
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>Internet 和 internet 的区别</strong>：以小写字母 i 开始的 internet（互联网或互连网）是一个<strong>通用名词</strong>，
            泛指由多个计算机网络互连而成的网络；以大写字母 I 开始的 Internet（因特网）则是一个<strong>专用名词</strong>，
            指当前全球最大的、开放的、由众多网络相互连接而成的特定计算机网络，采用 TCP/IP 协议族作为通信的规则，其前身就是美国的 ARPANET。
          </p>
          <p>
            <strong>用户通过 ISP 上网</strong>：ISP（Internet Service Provider，因特网服务提供者）根据提供服务的覆盖面积大小以及所拥有的 IP 地址数目的不同，
            分为不同的层次。主机 A → 本地 ISP → 第二层 ISP → NAP → 第一层 ISP → NAP → 第二层 ISP → 本地 ISP → 主机 B。
          </p>
          <p>
            <strong>因特网的标准化工作</strong>：因特网协会 ISOC 下设因特网体系结构研究委员会 IAB；
            IAB 下分因特网工程部 IETF（由领域与工作组 WG 组成，下设因特网工程指导小组 IESG）
            与因特网研究部 IRTF（由研究组 RG 组成，下设因特网研究指导小组 IRSG）。
          </p>
          `,
        },
      ],
    },
    {
      id: 'sec-ch1-trend',
      heading: '7. 计算机网络的发展趋势',
      blocks: [
        {
          type: 'html',
          html: `
          <p>从通信网络本身来看，计算机网络今后的发展趋势大致会在以下几个方面：</p>
          <ul>
            <li>
              <strong>更快、更大、更远</strong>：随着通信科学与技术的发展，特别是光通信技术，计算机网络将在网络带宽、吞吐量、
              直接邻居距离等方面出现长足的进步，天地互连、深空传送等会更加成熟。
            </li>
            <li>
              <strong>更智能、更安全</strong>：人工智能、大数据、量子通信等科学技术的发展，将会促使计算机网络朝着更加智能
              （如拥塞控制、流量控制、路由选择等）和更加安全的方面发展。
            </li>
            <li>
              <strong>更广泛、更小型</strong>：智能材料、传感器、IOT、智能机械等科学技术的发展，将会促使计算机网络真正实现万物互联，
              人体网络（即体域网）、可穿戴网络、车联网等将进一步成熟。
            </li>
          </ul>
          `,
        },
      ],
    },
  ],
};

export default ch;
