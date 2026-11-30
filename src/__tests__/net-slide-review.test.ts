import { describe, expect, it } from 'vitest';
import { netChapters } from '../content/net';
import { netHomework } from '../content/net/homework';
import { buildNetSupplement } from '../content/net/supplement';
import { buildSlideReview, sourceExtraNotes, originalHighlightTargets } from '../content/net/slide-review';

describe('2025 计网课件主线', () => {
  it('八章知识单元顺序独立于旧讲义', () => {
    const orders = [["history","definition","function","structure","topology","classify-intro","switch","classify","performance"],["building","formation","protocol","layer","services","osi","pdu","five","tcpip"],["system","encoding","modulation","pcm","capacity","media","direction","serial","sync","mux","t1e1","stDM","sonet","switch","vc","physical"],["basic","frame","crc","reliable","sw","arq","window","srp","ppp","ppp-frame","ppp-transparent","ppp-state","crc-practice"],["lan","csma","traditional","util","mac","extend","vlan","fast"],["services","ip","address","mac","arp","header","forward","subnet","cidr","icmp","routing","rip","ospf"],["overview","udp","tcp","reliable","header","window","flow","rtt","connect","congestion"],["overview","dns","ftp","www","http","proxy","message","cookie","documents","dynamic-docs","search"]];
    expect(netChapters).toHaveLength(8);
    for (const [i, original] of netChapters.entries()) {
      const no = i + 1;
      const { chapter } = buildSlideReview(original);
      expect(chapter.sections.map(s => s.id)).toEqual(orders[i].map(k => `sec-ch${no}-src-${k}`));
      expect(chapter.sections.map(s => s.heading.match(/^\d+\.(?!\d)/)?.[0])).toEqual(orders[i].map((_, j) => `${j+1}.`));
      expect(chapter.sections.some(s => /^\d+\.\d+/.test(s.heading))).toBe(false);
      expect(sourceExtraNotes[no]).toBeTruthy();
      expect(chapter.toc.filter(e => e.id.includes('-src-')).map(e => e.id)).toEqual(chapter.sections.map(s => s.id));
    }
  });
  it('第4章后半部分按课件分别展示可靠传输、SWP、GBN、滑动窗口、SRP和PPP', () => {
    const { chapter, resolve } = buildSlideReview(netChapters[3]);
    const byKey = (key: string) => chapter.sections.find(s => s.id === 'sec-ch4-src-' + key)!;
    const html = (key: string) => byKey(key).blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    expect(html('sw')).toContain('完全理想化的数据传输');
    expect(html('sw')).toContain('四种典型情形');
    expect(html('arq')).toContain('DATA0～DATA5');
    expect(html('window')).toContain('接收窗口三阶段');
    expect(html('srp')).toContain('选择重传窗口的限制');
    expect(html('crc-practice')).toContain('本章最后一页的 CRC 练习');
    expect(html('ppp-transparent')).toContain('第67—68页原例');
    expect(byKey('arq').blocks.some(b=>b.type==='demo' && b.name==='net-gbn')).toBe(true);
    expect(byKey('srp').blocks.some(b=>b.type==='demo' && b.name==='net-sr')).toBe(true);
    expect(resolve('sec-ch4-flow-h2')).toBeDefined();
    expect(html('sw')).not.toContain('本节属于拓展自学内容');
  });
  it('第5章无效的 MAC 帧独立列出四种判定条件并可从目录定位', () => {
    const { chapter, resolve } = buildSlideReview(netChapters[4]);
    const section = chapter.sections.find(s => s.id === 'sec-ch5-src-mac')!;
    const entry = chapter.toc.find(e => e.text === '无效的 MAC 帧')!;
    expect(entry).toBeDefined();
    expect(entry.level).toBe(3);
    expect(resolve(entry.id)).toBe(entry.id);
    const html = section.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    const start = html.indexOf('<h3 id="' + entry.id + '">');
    expect(start).toBeGreaterThan(-1);
    const invalid = html.slice(start).split('<h3 id="')[1];
    for (const condition of ['数据字段的长度与长度字段的值不一致', '帧的长度不是整数个字节', '用收到的帧检验序列 FCS 查出有差错', '数据字段的长度不在 46～1500 字节之间', '64～1518 字节', '以太网不负责重传丢弃的帧']) {
      expect(invalid).toContain(condition);
    }
    expect(invalid.match(/<li>/g)).toHaveLength(4);
  });
  it('第5章后半部分保留课内细节、例题及讲授顺序', () => {
    const { chapter } = buildSlideReview(netChapters[4]);
    const html = (key: string) => chapter.sections.find(s => s.id === 'sec-ch5-src-' + key)!.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    const check = (key: string, values: string[]) => {
      const content = html(key);
      for (const value of values) expect(content).toContain(value);
    };
    check('mac', ['IEEE 802.3 MAC 与 Ethernet V2 帧格式的区别', '帧间最小间隔', '1501～1535']);
    check('extend', ['使用集线器扩展局域网', '内容可寻址存储器 CAM', 'B/N', '直通（cut-through）', '交换机自学习和转发帧的完整流程', '两个网桥的转发表建立过程', 'B→1', '两台交换机互连', '生成树协议 STP']);
    check('vlan', ['B2、B3 接收', '降低成本', '00-15-F5-CC-C8-14', 'IPX', '192.168.2.0/24', 'TELNET', '1522 字节', '4094', 'Trunk Link']);
    check('fast', ['IEEE 802.3u', '100BASE-FX', '0.96 μs', '1000BASE-CX', '4.096 μs', '448 字节时间', '1500 字节', '10GBASE-T', '100GBASE-CR10', '端到端的以太网传输']);
    for (const [key, titles] of [
      ['extend', ['使用集线器扩展局域网', '数据链路层扩展', '以太网交换机的交换方式', '自学习算法', '两台交换机互连', '存在的问题：回路', '生成树协议 STP', '从共享总线到交换式星形以太网']],
      ['vlan', ['引入VLAN的主要原因', '碰撞域、广播域与 VLAN 的定义', 'VLAN 工作组与广播隔离示例', '虚拟局域网的四项优点', '基于交换机端口的方法', 'IEEE 802.1Q 带标记的以太网帧']],
      ['fast', ['100BASE-T 快速以太网', '吉比特以太网的四项特点', '半双工吉比特以太网：载波延伸', '半双工吉比特以太网：分组突发', '10 吉比特以太网（10GE）的主要特点', '40GE 与 100GE 物理层标准', '端到端的以太网传输', '以太网从10 Mbit/s到100 Gbit/s的演进']],
    ] as const) {
      const entries = chapter.toc.map(e => e.text);
      const positions = titles.map(title => entries.findIndex(e => e.startsWith(title)));
      expect(positions.every((pos, i) => pos >= 0 && (i === 0 || pos > positions[i - 1])), key).toBe(true);
    }
  });
  it('第5章后半去除重复汇总但保留旧目录链接与原始知识点', () => {
    const { chapter, resolve } = buildSlideReview(netChapters[4]);
    const ids = chapter.toc.map(e => e.id);
    const titles = chapter.toc.map(e => e.text);
    for (const [from, to] of [["sec-ch5-detail-vlan-egd3ib","sec-ch5-detail-vlan-r9bwet"],["sec-ch5-detail-fast-1tzb2v5","sec-ch5-detail-fast-1hxtr7"],["sec-ch5-detail-fast-azcr7a","sec-ch5-detail-fast-128gm10"]]) {
      expect(ids).not.toContain(from);
      expect(ids).toContain(to);
      expect(resolve(from)).toBe(to);
    }
    expect(titles).not.toContain('五种 VLAN 划分方法对照');
    expect(titles).toContain('10GE 以太网物理层标准');
    const html = chapter.sections.find(s => s.id === 'sec-ch5-src-fast')!.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    for (const value of ['100BASE-TX', '1000BASE-SX', '10GBASE-SR']) {
      expect(html.split(value)).toHaveLength(2);
    }
  });
  it('第5章网桥、交换机与碰撞域广播域对比有独立重点标记', () => {
    const { chapter } = buildSlideReview(netChapters[4]);
    const titles = chapter.toc.map(e => e.text);
    for (const title of ['网桥与以太网交换机', '碰撞域与广播域的隔离对比', '以太网交换机的特点']) {
      expect(titles).toContain(title + ' ★');
    }
    const html = chapter.sections.find(s => s.id === 'sec-ch5-src-extend')!.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    for (const value of ['比较项目', '是否隔离碰撞域', '是否隔离广播域', '普通透明网桥', '每个 VLAN 一个广播域', '路由器（补充对照）', '4 个碰撞域、2 个广播域']) expect(html).toContain(value);
  });
  it('第6章保留上下两份课件的重要字段、原例与协议流程', () => {
    const { chapter } = buildSlideReview(netChapters[5]);
    const html = (key: string) => chapter.sections.find(s => s.id === 'sec-ch6-src-' + key)!.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    for (const [key, values] of [
      ['services', ['端到端差错处理和流量控制', '虚电路服务', '数据报服务']],
      ['address', ['128.128.255.0', '222.1.6.1/.2', 'IP 地址的四项特点']],
      ['arp', ['0030.7131.abfc', '209.0.0.1', '219.1.0.6', '0C-05-20-01-2F-0D']],
      ['header', ['65535', '12345', '片偏移', 'ICMP-IPv6', 'ESP', 'AH']],
      ['subnet', ['255.255.192.0', '128.30.33.138', '划分子网后的分组转发算法']],
      ['cidr', ['255.248.0.0', '192.24.0.0/20', '206.0.71.128/25']],
      ['icmp', ['不应发送 ICMP 差错报告的四种情况', 'TTL=1、2、3']],
      ['rip', ['R6 收到 R4', '5/R4', '2/R4', '路由器 B 收到 A 和 C']],
      ['ospf', ['24字节', '完全邻接', '40秒', '600年', 'RIP 与 OSPF 的重点对比']],
    ] as const) for (const value of values) expect(html(key)).toContain(value);
  });
  it('第7章正文与目录不显示课件页码，旧目录锚点仍可访问', () => {
    const { chapter, resolve } = buildSlideReview(netChapters[6]);
    const html = chapter.sections.flatMap(s => s.blocks).filter(b => b.type === 'html').map(b => b.html).join('');
    const visible = html.replace(/<[^>]*>/g, '') + chapter.toc.map(e => e.text).join(' ');
    expect(visible).not.toMatch(/(?:第\s*)?\d+(?:[—–－\-~～至到、]\s*\d+)*\s*页/);
    expect(resolve('sec-ch7-detail-header-gge6ie')).toBe('sec-ch7-detail-header-e9cfbz');
    expect(resolve('sec-ch7-detail-congestion-xztcfj')).toBe('sec-ch7-detail-congestion-5ed4l0');
  });
  it('第7章补齐课件字段、原始算例与时序，并保留全部主线单元', () => {
    const { chapter } = buildSlideReview(netChapters[6]);
    const html = (key: string) => chapter.sections.find(s => s.id === 'sec-ch7-src-' + key)!.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    const expected = [
      ['overview', ['TCP 与 UDP 的服务及运输协议数据单元', 'TSAP']],
      ['udp', ['UDP 首部的四个字段与伪首部', 'TESTING', '6912']],
      ['tcp', ['7-byte-stream', '套接字']],
      ['reliable', ['7-stop-normal', '7-stop-error', '7-stop-wait', '7-stop-delayed', '7-pipeline', '确认迟到']],
      ['header', ['7-tcp-header', '32 bit', '捎带确认']],
      ['window', ['TCP可靠通信的具体实现包括四项', '四个窗口']],
      ['flow', ['7-window-900', '7-flow-400', 'ack=601，rwnd=0']],
      ['rtt', ['学习要求', '272.5 ms', '1090 ms']],
      ['connect', ['7-handshake', '7-close', 'x+1', '2MSL']],
      ['congestion', ['7-throughput', '7-cwnd-timeout', '7-fast-retransmit', '7-reno-tahoe', 'min(rwnd,cwnd)']],
    ] as const;
    for (const [key, values] of expected) for (const value of values) expect(html(key), key).toContain(value);
  });
  it('新正文三级标题均有目录锚点且无重复ID', () => {
    for (const original of netChapters) {
      const {chapter,resolve}=buildSlideReview(original);
      const ids=chapter.toc.map(e=>e.id);
      expect(new Set(ids).size).toBe(ids.length);
      for(const section of chapter.sections) {
        const html=section.blocks.filter(b=>b.type==='html').map(b=>b.html).join('');
        expect(html).not.toMatch(/<h3>/);
        for(const m of html.matchAll(/<h3 id="([^"]+)">/g)) {
          expect(ids).toContain(m[1]);
          expect(resolve(m[1])).toBe(m[1]);
        }
      }
    }
  });
  it('图像型课件中易漏的重点保留在主线且归属正确', () => {
    const html=(n:number,k:string)=>buildSlideReview(netChapters[n-1]).chapter.sections.find(s=>s.id==='sec-ch'+n+'-src-'+k)!.blocks.filter(b=>b.type==='html').map(b=>b.html).join('');
    for(const [n,k,word] of [[1,'classify','第一个路由器'],[1,'performance','838.8608'],[2,'building','多播／组播地址'],[3,'encoding','01001100011'],[3,'pcm','011 100 011 011 001 100'],[3,'pcm','差分脉码调制'],[3,'capacity','码间串扰'],[3,'t1e1','274.176'],[4,'frame','Start Of Header'],[5,'vlan','广播风暴'],[6,'address','221.45.71.255'],[6,'routing','内部网关协议'],[6,'ospf','600年'],[7,'flow','900字节滑动窗口'],[7,'congestion','闭环控制的三项措施'],[7,'congestion','TCP 拥塞控制流程图'],[8,'search','分类检索的界面示例']] as const){
      expect(html(n,k), '第'+n+'章 '+k).toContain(word);
    }
    const {chapter}=buildSlideReview(netChapters[2]);
    expect(chapter.sections.find(s=>s.id==='sec-ch3-src-capacity')!.blocks.some(b=>b.type==='demo' && b.name==='net-nyquist')).toBe(true);
  });
  it('八章旧标题仅映射至现有知识点，重点不重复创建目录', () => {
    for (const original of netChapters) {
      const {chapter,resolve}=buildSlideReview(original);
      const legacy=new Set(original.toc.filter(e=>e.level===3&&!e.id.includes('-hw-')).map(e=>e.id));
      for(const entry of chapter.toc)expect(legacy.has(entry.id)).toBe(false);
      const text=chapter.sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      expect(text).not.toContain('原有讲义中的详细图解与补充说明');
      for(const m of text.matchAll(/<h3 id="([^"]+)">/g))expect(legacy.has(m[1])).toBe(false);
      for(const old of legacy) {
        const mapped=resolve(old);
        if(mapped)expect(chapter.toc.some(e=>e.id===mapped)).toBe(true);
      }
    }
    const {chapter,resolve}=buildSlideReview(netChapters[3]);
    const id=resolve('sec-ch4-flow-h1')!;
    expect(chapter.toc.find(e=>e.id===id)?.text).toContain('四种典型情形');
    expect(chapter.toc.some(e=>e.text.includes('停—等协议'))).toBe(false);
    expect(chapter.toc.some(e=>e.text.includes('四种情况分别画时间线'))).toBe(false);
    const sw=chapter.sections.find(s=>s.id==='sec-ch4-src-sw')!;
    expect(sw.heading).not.toContain('★');
    expect(chapter.toc.find(e=>e.id===id)?.text).toContain('★');
    // 星号跟在标题文字后面，不挡住序号
    expect(chapter.toc.find(e=>e.id===id)?.text.endsWith(' ★')).toBe(true);
    expect(sw.blocks.some(b=>b.type==='demo'&&b.name==='net-stop-wait')).toBe(true);
  });
  it('荧光笔严格来自原PDF，旧版星号与作业优先级不再传播', () => {
    const lookup=(n:number)=>buildSlideReview(netChapters[n-1]).chapter;
    const stars=(n:number)=>lookup(n).toc.filter(e=>e.text.includes('★'));
    expect(stars(8)).toHaveLength(0);
    expect(stars(3).some(e=>e.id==='sec-ch3-src-capacity')).toBe(false);
    expect(stars(4).some(e=>/src-ppp-(frame|transparent|state)$/.test(e.id))).toBe(false);
    expect(stars(7).some(e=>/src-(udp|tcp|connect)$/.test(e.id))).toBe(false);
    expect(stars(1).some(e=>e.text.includes('五种拓扑'))).toBe(true);
    expect(stars(3).some(e=>e.text.includes('字符同步'))).toBe(true);
    expect(stars(5).some(e=>e.text.includes('双绞线星形'))).toBe(true);
    for(let n=1;n<=8;n++){
      // 星号统一跟在标题文字后面，不能回到序号/标题开头
      for(const entry of stars(n)) expect(entry.text.startsWith('★')).toBe(false);
      const html=lookup(n).sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      expect(html).not.toMatch(/<h3 id="[^"]+">★/);
      expect((html.match(/data-source-highlight="true"/g)??[]).length).toBe(originalHighlightTargets[n].length);
    }
  });
  it('八章文字结构图均转为具备可访问说明的SVG，保留原始计算和报文代码', () => {
    let count=0;
    for(const original of netChapters){
      const {chapter}=buildSlideReview(original);
      const html=chapter.sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      const figures=[...html.matchAll(/<figure class="fig net-review-diagram" data-review-diagram="([^"]+)"[\s\S]*?<\/figure>/g)];
      expect(figures.length,original.title).toBeGreaterThan(0);
      for(const fig of figures){
        expect(fig[0]).toContain('<svg');
        expect(fig[0]).toContain('role="img"');
        expect(fig[0]).toContain('<desc>');
        expect(fig[0]).toMatch(/<figcaption(?:\s[^>]*)?>[\s\S]+?<\/figcaption>/);
      }
      count+=figures.length;
      expect(new Set(figures.map(f=>f[1])).size).toBe(figures.length);
    }
    expect(count).toBe(70);
    const ch4=buildSlideReview(netChapters[3]).chapter.sections.find(s=>s.id==='sec-ch4-src-crc')!;
    expect(ch4.blocks.filter(b=>b.type==='html').map(b=>b.html).join('')).toContain('11001 ) 1100110000\n        11001');
    const ch8=buildSlideReview(netChapters[7]).chapter.sections.find(s=>s.id==='sec-ch8-src-message')!;
    expect(ch8.blocks.filter(b=>b.type==='html').map(b=>b.html).join('')).toContain('<code>GET /dir/index.htm HTTP/1.1');
  });
  it('图示验收：接入边界、拥塞控制条件和回退分支', () => {
    const html=(n:number,k:string)=>buildSlideReview(netChapters[n-1]).chapter.sections.find(s=>s.id==='sec-ch'+n+'-src-'+k)!.blocks.filter(b=>b.type==='html').map(b=>b.html).join('');
    expect(html(1,'classify')).toContain('不是必经的三级路径');
    expect(html(5,'csma')).toContain('达到16次碰撞？');
    expect(html(7,'congestion')).toContain('原例在 cwnd=24 时发生超时');
    expect(html(7,'congestion')).not.toContain('cwnd=22 时拥塞');
    expect(html(7,'congestion')).toContain('适用于慢开始和拥塞避免两个阶段');
    for(const original of netChapters) {
      const content=buildSlideReview(original).chapter.sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      for(const match of content.matchAll(/<figure class="fig net-review-diagram"[\s\S]*?<\/figure>/g)){
        expect(match[0]).toContain('class="net-diagram-scroll" tabindex="0"');
        expect(match[0]).toContain('class="fig-cap"');
        expect(match[0]).not.toMatch(/\b(?:NaN|Infinity)\b/);
      }
    }
  });
  it('全部课程作业仍可在主线定位且题目锚点不变', () => {
    for (const [i, original] of netChapters.entries()) {
      const no = i + 1;
      const review = buildSlideReview(original);
      for (const q of netHomework[no] ?? []) {
        expect(review.resolve(q.related), `第${no}章第${q.no}题：${q.related}`).toBeDefined();
        expect(review.resolve(`sec-ch${no}-hw-${q.no}`)).toBe(`sec-ch${no}-hw-${q.no}`);
      }
    }
  });
  it('独立的额外讲义锚点不冒充课件正文', () => {
    expect(buildSlideReview(netChapters[3]).resolve('sec-ch4-p2p-h1')).toBeUndefined();
    expect(buildSlideReview(netChapters[7]).resolve('sec-ch8-http-h5')).toBeUndefined();
  });
  it('主线不再自动混入旧讲义文字，独立原讲义仍可查阅', () => {
    for (const original of netChapters) {
      const review = buildSlideReview(original);
      const html = review.chapter.sections.flatMap(s => s.blocks).filter(b => b.type === 'html').map(b => b.html).join('');
      expect(html).not.toContain('以下保留原讲义解释，具体细节尚未全部与原课件逐段对应');
      expect(original.sections.length).toBeGreaterThan(0);
    }
    const chapter = buildSlideReview(netChapters[7]).chapter;
    const documents = chapter.sections.find(s => s.id === 'sec-ch8-src-documents')!;
    const dynamic = chapter.sections.find(s => s.id === 'sec-ch8-src-dynamic-docs')!;
    const html = (section: typeof documents) => section.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    expect(html(documents)).not.toContain('Common Gateway Interface');
    expect(html(dynamic)).toContain('Common Gateway Interface');
    expect(html(dynamic)).toContain('静态文档');
    expect(buildSlideReview(netChapters[7]).resolve('sec-ch8-detail-documents-1wu6iek')).toBe('sec-ch8-detail-documents-1q8s1b9');
  });
  it('同一知识点的说明与例题保持学习顺序', () => {
    const ordered = (n: number, headings: string[]) => {
      const toc = buildSlideReview(netChapters[n-1]).chapter.toc;
      const indices = headings.map(h => toc.findIndex(e => e.text.replace(/\s*★\s*$/, '').includes(h)));
      for (let i = 0; i < indices.length; i++) {
        expect(indices[i], headings[i]).toBeGreaterThanOrEqual(0);
        if (i > 0) expect(indices[i], headings[i]).toBeGreaterThan(indices[i-1]);
      }
    };
    ordered(1, ['第一阶段：远程联机系统','远程联机系统的两种线路连接方式','远程联机系统：三个改进结构','第二阶段：多机互联网络','ARPANET 的特点与贡献','第三阶段：标准化网络','第四阶段：互联与高速网络']);
    ordered(5, ['物理层扩展','数据链路层扩展','自学习算法','单台四端口交换机','两台交换机互连']);
    ordered(7, ['为何单独增加一种资源','拥塞控制与流量控制的区别','拥塞控制曲线中的四种情形','开环控制与闭环控制','慢开始与拥塞避免','慢开始的逐报文确认','原始拥塞控制曲线','快重传、快恢复','TCP 拥塞控制流程图']);
    ordered(8, ['点击链接后的完整访问实例','面向事务、请求响应与 TCP 连接','请求一个万维网文档所需时间','三种 HTTP 连接方式','HTTP 流水线图示']);
  });
  it('独立补充区不占主线编号、不混入荧光笔重点，未知锚点不误跳', () => {
    let count=0;
    for(const original of netChapters){
      const review=buildSlideReview(original);
      const supplemental=buildNetSupplement(original);
      expect(supplemental.sections.length).toBeGreaterThan(0);
      count+=supplemental.sections.length;
      for(const section of supplemental.sections){
        expect(section.id).toContain('-supp-');
        expect(review.resolve(section.id)).toBeUndefined();
        expect(section.heading).not.toContain('★');
      }
      expect(review.resolve('sec-'+original.id+'-performance-unknown')).toBeUndefined();
    }
    expect(count).toBe(25);
    expect(buildSlideReview(netChapters[4]).resolve('sec-ch5-detail-extend-1wewhgl')).toBe('sec-ch5-detail-extend-18dxxsm');
  });
  it('CRC 竖式与协议报文保留等宽预格式结构及换行', () => {
    const review = buildSlideReview(netChapters[3]).chapter;
    const practice = review.sections.find(s => s.id === 'sec-ch4-src-crc-practice')!;
    const html = practice.blocks.filter(b => b.type === 'html').map(b => b.html).join('');
    expect(html).toContain('<pre class="net-preformatted"');
    expect(html).toContain('1011 ) 1101000\n       1011\n       ────');
    expect(html).toContain('           001</code></pre>');
    for (const ch of netChapters) {
      const body = buildSlideReview(ch).chapter.sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      expect(body).not.toMatch(/<pre>/);
    }
  });
  it('详细主线不能退化成知识点摘要，且保留课内互动演示', () => {
    for (const original of netChapters) {
      const { chapter } = buildSlideReview(original);
      const html = (c: typeof original) => c.sections.flatMap(s=>s.blocks).filter(b=>b.type==='html').map(b=>b.html).join('');
      // Only visible text counts: SVG markup cannot artificially inflate coverage.
      const size = (c: typeof original) => html(c).replace(/<svg\b[\s\S]*?<\/svg>/gi,'').replace(/<[^>]*>/g,'').replace(/\s/g,'').length;
      // Archived notes include unrelated extensions and repeated definitions; their size is not a syllabus baseline.
      // Floors follow the reviewed 2025 main-line content, allowing modest editorial consolidation, not summary-only replacement.
      const reviewedFloors = [12000,6800,14000,13300,9000,15700,13000,13100];
      expect(size(chapter), original.title).toBeGreaterThanOrEqual(reviewedFloors[Number(original.id.slice(2))-1]);
      const demos=chapter.sections.flatMap(s=>s.blocks).filter(b=>b.type==='demo');
      expect(demos.length,original.title).toBeGreaterThan(0);
    }
  });
});
