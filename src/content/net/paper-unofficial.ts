/* 非官方练习题。依据旧题考点独立改写，不发布原扫描件；新题标签直接采用 2025 版八章，不经过旧题标签迁移。 */
import type { NetPaper } from './types';

const practicePapers: NetPaper[] = [
  {
    "id": "practice-net-a",
    "title": "非官方练习卷 A",
    "source": "依据用户提供的旧题资料中 A 卷考点独立改写；与 B 卷为平行练习，年代未经核实。",
    "answerSource": "非官方练习题；参考答案与解析由本站独立整理，非官方答案",
    "meta": "17 题 · 非官方",
    "sections": [
      {
        "title": "一、单项选择题",
        "short": "单选",
        "questionIds": [
          "practice-net-a-s1",
          "practice-net-a-s2",
          "practice-net-a-s3",
          "practice-net-a-s4",
          "practice-net-a-s5",
          "practice-net-a-s6",
          "practice-net-a-s7",
          "practice-net-a-s8",
          "practice-net-a-s9",
          "practice-net-a-s10"
        ]
      },
      {
        "title": "二、简答题",
        "short": "简答",
        "questionIds": [
          "practice-net-a-e1",
          "practice-net-a-e2",
          "practice-net-a-e3"
        ]
      },
      {
        "title": "三、计算与应用题",
        "short": "计算",
        "questionIds": [
          "practice-net-a-c1",
          "practice-net-a-c2"
        ]
      },
      {
        "title": "四、综合分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-a-a1",
          "practice-net-a-a2"
        ]
      }
    ],
    "questions": [
      {
        "kind": "single",
        "question": "下列关于 MAC 地址的说法中不正确的是？",
        "options": [
          "普通以太网网卡具有 MAC 地址",
          "交换机可以具有多个 MAC 地址",
          "中继器依靠 MAC 地址选择输出端口",
          "多网卡计算机可以有多个 MAC 地址"
        ],
        "answer": "C",
        "explanation": "中继器工作在物理层，重复或再生信号，不按 MAC 地址转发。交换机则在链路层学习和转发。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "id": "practice-net-a-s1"
      },
      {
        "kind": "single",
        "question": "关于分组交换网络，下列描述不成立的是哪项？",
        "options": [
          "可以包含通信子网及资源子网",
          "交换设备属于通信子网",
          "互联网主要基于分组交换",
          "同一报文的所有数据报必定按发送次序抵达"
        ],
        "answer": "D",
        "explanation": "数据报可独立选择路径，因而可能乱序；资源子网负责信息处理，通信子网负责传输与交换。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          }
        ],
        "id": "practice-net-a-s2"
      },
      {
        "kind": "single",
        "question": "数据报分组交换的特点中，哪项错误？",
        "options": [
          "对链路故障完全无法适应",
          "数据报携带目的地址",
          "不同数据报可经过不同路径",
          "可能发生丢失、重复或乱序"
        ],
        "answer": "A",
        "explanation": "数据报交换能够通过路由更新避开故障，通常具有一定适应性；不承诺可靠或按序交付。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          }
        ],
        "id": "practice-net-a-s3"
      },
      {
        "kind": "single",
        "question": "关于互联网运输层，下列哪个判断错误？",
        "options": [
          "TCP 与 UDP 提供不同的运输服务",
          "TCP 不建立连接即可可靠传输应用字节流",
          "UDP 不要求连接建立",
          "端口号用于复用与分用"
        ],
        "answer": "B",
        "explanation": "TCP 是面向连接的可靠字节流协议；UDP 无连接，提供尽最大努力的报文交付。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-overview-h3",
            "text": "运输层与端口"
          },
          {
            "deck": 7,
            "sec": "sec-ch7-udp-h1",
            "text": "UDP 特点"
          }
        ],
        "id": "practice-net-a-s4"
      },
      {
        "kind": "single",
        "question": "下列哪项不属于常规（对称）密钥密码体制？",
        "options": [
          "替代密码",
          "DES",
          "IDEA",
          "RSA"
        ],
        "answer": "D",
        "explanation": "RSA 是公钥密码算法；DES 和 IDEA 为对称分组密码，传统替代密码也属于对称密码范畴。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-a-s5"
      },
      {
        "kind": "single",
        "question": "TCP 校验和计算时覆盖哪部分？",
        "options": [
          "只有 TCP 首部",
          "伪首部和 TCP 首部，不含数据",
          "IP 伪首部、TCP 首部及数据",
          "只有 TCP 数据"
        ],
        "answer": "C",
        "explanation": "TCP 校验和包含 IP 伪首部、TCP 首部和 TCP 数据；伪首部只参与计算，不作为 TCP 首部在链路上传输。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h2",
            "text": "TCP 首部字段"
          }
        ],
        "id": "practice-net-a-s6"
      },
      {
        "kind": "single",
        "question": "DNS 域名系统的职责不包括哪项？",
        "options": [
          "把 MAC 地址直接解析为 IP 地址",
          "在域名与地址之间提供查询",
          "通过层次结构组织命名空间",
          "由多个域名服务器提供分布式解析"
        ],
        "answer": "A",
        "explanation": "DNS 提供域名查询（如 A、AAAA、PTR 等记录），并非 MAC 地址与 IP 地址的直接映射机制。IPv4 到链路地址的解析通常由 ARP 完成。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-dns",
            "text": "DNS 域名系统"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          }
        ],
        "id": "practice-net-a-s7"
      },
      {
        "kind": "single",
        "question": "关于 IPv4 首部，哪项错误？",
        "options": [
          "同一个原始数据报的各分片使用相同标识",
          "协议字段指示上层协议",
          "IPv4 首部校验和仅覆盖首部",
          "经过路由器时 TTL 始终保持不变"
        ],
        "answer": "D",
        "explanation": "每经过一个路由器，TTL 至少减 1，首部校验和也相应更新；分片标识用于重组。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-a-s8"
      },
      {
        "kind": "single",
        "question": "UDP 服务的描述中，错误的是？",
        "options": [
          "无连接",
          "自带拥塞控制",
          "不保证可靠交付",
          "常用于低时延场景"
        ],
        "answer": "B",
        "explanation": "UDP 本身不提供拥塞控制、重传和可靠性保证；应用层协议仍应按需要实施拥塞控制。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-udp-h1",
            "text": "UDP 特点"
          }
        ],
        "id": "practice-net-a-s9"
      },
      {
        "kind": "single",
        "question": "关于网络安全，哪种判断不正确？",
        "options": [
          "攻击可分主动和被动两类",
          "认证和完整性机制可帮助抵抗篡改",
          "加密可降低窃听导致的信息泄露风险",
          "防火墙只能工作于数据链路层"
        ],
        "answer": "D",
        "explanation": "防火墙可以根据网络层、运输层或应用层等信息实施策略，并不限于数据链路层。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-a-s10"
      },
      {
        "kind": "essay",
        "question": "列出 OSI 参考模型七层（由低到高），并解释第 3 层的主要功能。",
        "answer": "物理层、数据链路层、网络层、运输层、会话层、表示层、应用层。第 3 层为网络层，负责逻辑寻址、路由选择与分组转发，支持跨网络通信。 ",
        "explanation": "七层须按物理层到应用层顺序列出；第三层为网络层，重点是逻辑寻址、路由选择与分组转发。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-osi",
            "text": "OSI 七层参考模型"
          }
        ],
        "id": "practice-net-a-e1"
      },
      {
        "kind": "essay",
        "question": "说明传统共享式以太网的基本工作原理。",
        "answer": "传统共享式以太网使用广播式共享信道及 CSMA/CD：发送前侦听，空闲时发送，边发送边检测冲突；若冲突则停止、发送强化冲突信号并按二进制指数退避重试。各站依据帧目的 MAC 地址决定是否接收。",
        "explanation": "现代全双工交换式以太网不使用 CSMA/CD；本题针对共享式半双工以太网。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "传统以太网"
          },
          {
            "deck": 5,
            "sec": "sec-ch5-supp-csma",
            "text": "CSMA 与介质访问"
          }
        ],
        "id": "practice-net-a-e2"
      },
      {
        "kind": "essay",
        "question": "数据链路层有哪些典型差错控制手段？解释检测出错、帧丢失、重复帧时分别怎样处理。",
        "answer": "利用 CRC 等检错码识别受损帧；通过序号、确认及超时重传实现 ARQ，发现损坏可丢弃并等待重传或发送否定确认；丢帧由超时等机制发现，重复帧通过序号识别、丢弃并按协议确认。GBN 与 SRP 对失序帧及重传范围的处理不同。",
        "explanation": "检错码不等同于纠错；可靠协议还要解决丢失、重复与顺序问题。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "CRC"
          },
          {
            "deck": 4,
            "sec": "sec-ch4-src-window",
            "text": "滑动窗口与流量控制"
          }
        ],
        "id": "practice-net-a-e3"
      },
      {
        "kind": "essay",
        "question": "已知 A、B 的公钥分别为 PKA、PKB，私钥分别为 SKA、SKB。（1）A 如何将明文 M 签名后发给 B？（2）A 如何以密文方式发送签名后的 M？（3）如果 A 对签名后的文档抵赖，B 又对文档进行篡改，应当如何处理？",
        "answer": "<p>① A 用 SKA 对 M（通常对其摘要）生成签名 σ，向 B 发送 M 与 σ；B 使用可信 PKA 验证。</p><p>② A 用 PKB 加密 M 与 σ（实际常用混合加密），B 用 SKB 解密，再用 PKA 验签。</p><p>③ A 若抵赖，可由可信第三方依据原文 M、签名 σ、可信公钥证书及必要的时间和密钥状态证据核验。B 篡改文档会使原签名验证失败，无法在不掌握 SKA 的前提下生成有效替代签名。保存原始文档、签名及证据，不将篡改后的文档当作原文。</p>",
        "explanation": "签名提供来源认证和完整性，并在密钥可信等条件下支持不可否认性；加密提供机密性，二者不是同一机制。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-a-c1"
      },
      {
        "kind": "essay",
        "question": "发送端采用 CRC，生成比特序列为 11001，数据为 110101。求校验余数和实际发送的比特串，并说明接收端如何检验。",
        "answer": "<p>生成序列长 5 位，故补 4 个 0，得 1101010000。模 2 除以 11001，余数为 <strong>1101</strong>。发送序列为 <strong>1101011101</strong>。</p><table class=\"tbl\"><thead><tr><th>位置</th><th>异或前</th><th>对齐除数</th><th>异或后</th></tr></thead><tbody><tr><td>1</td><td>1101010000</td><td>1100100000</td><td>0001110000</td></tr><tr><td>4</td><td>0001110000</td><td>0001100100</td><td>0000010100</td></tr><tr><td>6</td><td>0000010100</td><td>0000011001</td><td>0000001101</td></tr></tbody></table><p>接收端以相同生成序列对收到的完整比特串作模 2 除法，余数非零则检测到差错；余数为零仅表示未检测到差错。</p>",
        "explanation": "补零、异或长除、余数补足 4 位、拼接和接收检验均为得分点。CRC 不能保证发现所有差错。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "CRC"
          }
        ],
        "id": "practice-net-a-c2"
      },
      {
        "kind": "essay",
        "question": "<p>综合分析 TCP：解释序号、确认号及 FIN；说明怎样进行流量控制和差错控制；用三次握手说明连接建立（双方初始序号分别 x、y）。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 632 431\" role=\"img\" aria-label=\"TCP 首部及 IPv4 伪首部字段结构\" style=\"width:100%;height:auto;max-width:632px\"><text x=\"316\" y=\"16\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">TCP 报文段首部（每行 32 位）</text><text x=\"44\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">0</text><text x=\"112\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">4</text><text x=\"180\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">8</text><text x=\"248\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">12</text><text x=\"316\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">16</text><text x=\"384\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">20</text><text x=\"452\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">24</text><text x=\"520\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">28</text><text x=\"579\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">31</text><rect x=\"44\" y=\"37\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"180\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">源端口（16 位）</text><rect x=\"316\" y=\"37\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">目的端口（16 位）</text><rect x=\"44\" y=\"69\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"90\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">序号（32 位）</text><rect x=\"44\" y=\"101\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"122\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">确认号（32 位）</text><rect x=\"44\" y=\"133\" width=\"68\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"78\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">数据偏移</text><rect x=\"112\" y=\"133\" width=\"102\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"163\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">保留</text><rect x=\"214\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"222.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">U</text><text x=\"222.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">URG</text><rect x=\"231\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"239.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">A</text><text x=\"239.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">ACK</text><rect x=\"248\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"256.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">P</text><text x=\"256.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">PSH</text><rect x=\"265\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"273.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">R</text><text x=\"273.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">RST</text><rect x=\"282\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"290.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">S</text><text x=\"290.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">SYN</text><rect x=\"299\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"307.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">F</text><text x=\"307.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">FIN</text><rect x=\"316\" y=\"133\" width=\"272\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">窗口（16 位）</text><rect x=\"44\" y=\"179\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"180\" y=\"200\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">检验和（16 位）</text><rect x=\"316\" y=\"179\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"200\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">紧急指针（16 位）</text><rect x=\"44\" y=\"211\" width=\"408\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"248\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">选项（长度可变）</text><rect x=\"452\" y=\"211\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"520\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">填充</text><rect x=\"44\" y=\"243\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"264\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 数据（长度可变）</text><text x=\"316\" y=\"311\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">IPv4 伪首部（仅参与检验和计算）</text><rect x=\"44\" y=\"323\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"344\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">源 IP 地址（32 位）</text><rect x=\"44\" y=\"355\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"376\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">目的 IP 地址（32 位）</text><rect x=\"44\" y=\"387\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"112\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">0（8 位）</text><rect x=\"180\" y=\"387\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"248\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">协议号 6（8 位）</text><rect x=\"316\" y=\"387\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 长度（16 位）</text></svg><p class=\"fig-cap\">TCP 报文段格式（按传统教学首部重绘；固定首部 20 字节，伪首部不实际传输）</p></figure><figure class=\"fig\"><svg viewBox=\"0 0 640 115\" role=\"img\" aria-label=\"TCP 报文段在 IPv4 数据报中的封装关系（原图下半部）\" style=\"width:100%;height:auto\"><rect x=\"30\" y=\"15\" width=\"110\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"85\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">IP 首部</text><rect x=\"140\" y=\"15\" width=\"175\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"227\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 首部</text><rect x=\"315\" y=\"15\" width=\"295\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"462\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 数据</text><line x1=\"140\" y1=\"55\" x2=\"610\" y2=\"55\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"140\" y1=\"48\" x2=\"140\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"610\" y1=\"48\" x2=\"610\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"375\" y=\"72\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 报文段 = IP 数据部分</text><line x1=\"30\" y1=\"81\" x2=\"610\" y2=\"81\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"30\" y1=\"75\" x2=\"30\" y2=\"87\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"610\" y1=\"75\" x2=\"610\" y2=\"87\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"320\" y=\"99\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">IPv4 数据报（伪首部只参与校验，不随报文发送）</text></svg><p class=\"fig-cap\">TCP 报文段在 IPv4 数据报中的封装关系（原图下半部）</p></figure>",
        "answer": "<p>序号标识本段首个数据字节；确认号为期望收到的下一个字节的序号，ACK=1 时有效；FIN 表示本方向数据发送结束，消耗一个序号。</p><p>流量控制：接收方通告 rwnd，发送方限制未确认数据量，并同时受 cwnd 限制。差错控制：校验和、序号、累计确认、超时重传和快重传等。</p><p>① A→B：SYN=1，seq=x；② B→A：SYN=1，ACK=1，seq=y，ack=x+1；③ A→B：ACK=1，seq=x+1，ack=y+1。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 260\" role=\"img\" aria-label=\"TCP 三次握手\" style=\"width:100%;height:auto;max-width:600px\"><text x=\"100\" y=\"25\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">主机 A</text><text x=\"500\" y=\"25\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">主机 B</text><line x1=\"100\" y1=\"40\" x2=\"100\" y2=\"250\" stroke=\"var(--ink)\" stroke-width=\"1.5\" stroke-dasharray=\"5 5\"/><line x1=\"500\" y1=\"40\" x2=\"500\" y2=\"250\" stroke=\"var(--ink)\" stroke-width=\"1.5\" stroke-dasharray=\"5 5\"/><text x=\"300\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">SYN=1, seq=x</text><line x1=\"100\" y1=\"65\" x2=\"500\" y2=\"83\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M490 76 L500 83 L490 89\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"300\" y=\"107\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">SYN=1, ACK=1, seq=y, ack=x+1</text><line x1=\"500\" y1=\"114\" x2=\"100\" y2=\"132\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M110 125 L100 132 L110 138\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"300\" y=\"156\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">ACK=1, seq=x+1, ack=y+1</text><line x1=\"100\" y1=\"163\" x2=\"500\" y2=\"181\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M490 174 L500 181 L490 187\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/></svg><p class=\"fig-cap\">TCP 连接建立的三次握手</p></figure>",
        "explanation": "区分确认号和已收到的最后一字节序号，FIN/SYN 消耗序号；流量控制与拥塞控制不是同一机制。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h2",
            "text": "TCP 首部字段"
          },
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h3",
            "text": "TCP 连接建立"
          }
        ],
        "id": "practice-net-a-a1"
      },
      {
        "kind": "essay",
        "question": "<p>图中两个路由器 R1 和 R2 将三个网络互连在一起。IPxx 表示主机或路由器接口的 IP 地址，PAxx 表示其 MAC 地址。不考虑 NAT。</p><figure class=\"fig\"><svg viewBox=\"0 0 800 330\" role=\"img\" aria-label=\"三网络互连图（依原图恢复全部主机、路由器接口的 IP 与 MAC 记号）\" style=\"width:100%;height:auto\"><line x1=\"30\" y1=\"164\" x2=\"240\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"560\" y1=\"164\" x2=\"770\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"80\" y1=\"70\" x2=\"80\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"180\" y1=\"164\" x2=\"180\" y2=\"232\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"720\" y1=\"70\" x2=\"720\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"620\" y1=\"164\" x2=\"620\" y2=\"232\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"260\" y1=\"112\" x2=\"260\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"260\" y1=\"164\" x2=\"240\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"540\" y1=\"112\" x2=\"540\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"540\" y1=\"164\" x2=\"560\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"288\" y1=\"92\" x2=\"345\" y2=\"150\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"512\" y1=\"92\" x2=\"455\" y2=\"150\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"400\" y1=\"70\" x2=\"400\" y2=\"106\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"400\" y1=\"214\" x2=\"400\" y2=\"246\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><circle cx=\"400\" cy=\"160\" r=\"55\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"400\" y=\"155\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"600\" fill=\"var(--ink)\">LAN2</text><text x=\"400\" y=\"175\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">FDDI 网</text><rect x=\"46\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"80\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H11</text><text x=\"80\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP11 / PA11</text><rect x=\"146\" y=\"232\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"180\" y=\"255\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H12</text><text x=\"180\" y=\"285\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP12 / PA12</text><rect x=\"366\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"400\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H21</text><text x=\"400\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP21 / PA21</text><rect x=\"366\" y=\"246\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"400\" y=\"269\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H22</text><text x=\"400\" y=\"299\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP22 / PA22</text><rect x=\"586\" y=\"232\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"620\" y=\"255\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H31</text><text x=\"620\" y=\"285\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP31 / PA31</text><rect x=\"686\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"720\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H32</text><text x=\"720\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP32 / PA32</text><rect x=\"232\" y=\"73\" width=\"56\" height=\"39\" rx=\"14\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"260\" y=\"97\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"600\" fill=\"var(--ink)\">R1</text><rect x=\"512\" y=\"73\" width=\"56\" height=\"39\" rx=\"14\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"540\" y=\"97\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"600\" fill=\"var(--ink)\">R2</text><text x=\"235\" y=\"132\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP13</text><text x=\"235\" y=\"145\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA13</text><text x=\"321\" y=\"105\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP23</text><text x=\"321\" y=\"118\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA23</text><text x=\"479\" y=\"105\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP24</text><text x=\"479\" y=\"118\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA24</text><text x=\"565\" y=\"132\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP33</text><text x=\"565\" y=\"145\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA33</text><text x=\"110\" y=\"189\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"600\" fill=\"var(--ink)\">LAN1（以太网）</text><text x=\"690\" y=\"189\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"600\" fill=\"var(--ink)\">LAN3（以太网）</text></svg><p class=\"fig-cap\">三网络互连图（依原图恢复全部主机、路由器接口的 IP 与 MAC 记号）</p></figure><p>（1）简要说明 IP 地址与物理地址的区别。（2）主机 H11 向 H32 发送分组时，分别写出三个网络中 IP 分组首部的源、目的 IP 地址，以及帧的源、目的 MAC 地址。</p>",
        "answer": "<p>IP 地址用于跨网络逻辑寻址；MAC 地址用于本链路帧交付。路由器逐跳替换链路层首部，而无 NAT 时端到端 IP 源和目的地址不变。</p><table class=\"tbl\"><thead><tr><th>网络</th><th>源 IP</th><th>目的 IP</th><th>源 MAC</th><th>目的 MAC</th></tr></thead><tbody><tr><td>LAN1</td><td>IP11</td><td>IP32</td><td>PA11</td><td>PA13</td></tr><tr><td>LAN2</td><td>IP11</td><td>IP32</td><td>PA23</td><td>PA24</td></tr><tr><td>LAN3</td><td>IP11</td><td>IP32</td><td>PA33</td><td>PA32</td></tr></tbody></table>",
        "explanation": "端到端 IP 地址不变；每个路由器根据转发表和下一跳重新封装链路层帧，源 MAC 是出接口，目的 MAC 是本链路下一跳接口。图中恢复原图 IPxx、PAxx 编号。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-a-a2"
      }
    ]
  },
  {
    "id": "practice-net-b",
    "title": "非官方练习卷 B",
    "source": "依据用户提供的旧题资料中 B 卷考点独立改写；与 A 卷存在共同考点，年代未经核实。",
    "answerSource": "非官方练习题；参考答案与解析由本站独立整理，非官方答案",
    "meta": "17 题 · 非官方",
    "sections": [
      {
        "title": "一、单项选择题",
        "short": "单选",
        "questionIds": [
          "practice-net-b-s1",
          "practice-net-b-s2",
          "practice-net-b-s3",
          "practice-net-b-s4",
          "practice-net-b-s5",
          "practice-net-b-s6",
          "practice-net-b-s7",
          "practice-net-b-s8",
          "practice-net-b-s9",
          "practice-net-b-s10"
        ]
      },
      {
        "title": "二、简答题",
        "short": "简答",
        "questionIds": [
          "practice-net-b-e1",
          "practice-net-b-e2",
          "practice-net-b-e3"
        ]
      },
      {
        "title": "三、计算与应用题",
        "short": "计算",
        "questionIds": [
          "practice-net-b-c1",
          "practice-net-b-c2"
        ]
      },
      {
        "title": "四、综合分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-b-a1",
          "practice-net-b-a2"
        ]
      }
    ],
    "questions": [
      {
        "kind": "single",
        "question": "以下哪种说法不成立？",
        "options": [
          "以太网接口通常有 MAC 地址",
          "二层交换机根据 MAC 地址转发",
          "路由器只工作在第二层",
          "一台设备可能配置多个 MAC 地址"
        ],
        "answer": "C",
        "explanation": "路由器的核心转发功能位于网络层；其接口同时使用链路层与物理层。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-b-s1"
      },
      {
        "kind": "single",
        "question": "关于分组交换网络，下列描述不成立的是哪项？",
        "options": [
          "可以包含通信子网及资源子网",
          "交换设备属于通信子网",
          "互联网主要基于分组交换",
          "同一报文的所有数据报必定按发送次序抵达"
        ],
        "answer": "D",
        "explanation": "数据报可独立选择路径，因而可能乱序；资源子网负责信息处理，通信子网负责传输与交换。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          }
        ],
        "id": "practice-net-b-s2"
      },
      {
        "kind": "single",
        "question": "数据报分组交换的特点中，哪项错误？",
        "options": [
          "对链路故障完全无法适应",
          "数据报携带目的地址",
          "不同数据报可经过不同路径",
          "可能发生丢失、重复或乱序"
        ],
        "answer": "A",
        "explanation": "数据报交换能够通过路由更新避开故障，通常具有一定适应性；不承诺可靠或按序交付。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          }
        ],
        "id": "practice-net-b-s3"
      },
      {
        "kind": "single",
        "question": "关于互联网运输层，下列哪个判断错误？",
        "options": [
          "TCP 与 UDP 提供不同的运输服务",
          "TCP 不建立连接即可可靠传输应用字节流",
          "UDP 不要求连接建立",
          "端口号用于复用与分用"
        ],
        "answer": "B",
        "explanation": "TCP 是面向连接的可靠字节流协议；UDP 无连接，提供尽最大努力的报文交付。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-overview-h3",
            "text": "运输层与端口"
          },
          {
            "deck": 7,
            "sec": "sec-ch7-udp-h1",
            "text": "UDP 特点"
          }
        ],
        "id": "practice-net-b-s4"
      },
      {
        "kind": "single",
        "question": "以下哪类密码不属于传统对称密码体系？",
        "options": [
          "置换密码",
          "DES",
          "IDEA",
          "公钥密码"
        ],
        "answer": "D",
        "explanation": "公钥密码使用数学关联的公私钥；典型对称密码使用同一秘密密钥或易由彼此推导的密钥。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-b-s5"
      },
      {
        "kind": "single",
        "question": "TCP 校验和计算时覆盖哪部分？",
        "options": [
          "只有 TCP 首部",
          "伪首部和 TCP 首部，不含数据",
          "IP 伪首部、TCP 首部及数据",
          "只有 TCP 数据"
        ],
        "answer": "C",
        "explanation": "TCP 校验和包含 IP 伪首部、TCP 首部和 TCP 数据；伪首部只参与计算，不作为 TCP 首部在链路上传输。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h2",
            "text": "TCP 首部字段"
          }
        ],
        "id": "practice-net-b-s6"
      },
      {
        "kind": "single",
        "question": "DNS 域名系统的职责不包括哪项？",
        "options": [
          "把 MAC 地址直接解析为 IP 地址",
          "在域名与地址之间提供查询",
          "通过层次结构组织命名空间",
          "由多个域名服务器提供分布式解析"
        ],
        "answer": "A",
        "explanation": "DNS 提供域名查询（如 A、AAAA、PTR 等记录），并非 MAC 地址与 IP 地址的直接映射机制。IPv4 到链路地址的解析通常由 ARP 完成。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-dns",
            "text": "DNS 域名系统"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          }
        ],
        "id": "practice-net-b-s7"
      },
      {
        "kind": "single",
        "question": "关于 IPv4 首部，哪项错误？",
        "options": [
          "同一个原始数据报的各分片使用相同标识",
          "协议字段指示上层协议",
          "IPv4 首部校验和仅覆盖首部",
          "经过路由器时 TTL 始终保持不变"
        ],
        "answer": "D",
        "explanation": "每经过一个路由器，TTL 至少减 1，首部校验和也相应更新；分片标识用于重组。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-b-s8"
      },
      {
        "kind": "single",
        "question": "对 UDP 的描述哪项错误？",
        "options": [
          "提供无连接服务",
          "与 TCP 一样自带可靠交付机制",
          "不能保证可靠交付",
          "适合部分实时应用"
        ],
        "answer": "B",
        "explanation": "UDP 不保证可靠、顺序交付且不自动重传，TCP 提供可靠字节流服务。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-udp-h1",
            "text": "UDP 特点"
          }
        ],
        "id": "practice-net-b-s9"
      },
      {
        "kind": "single",
        "question": "网络安全的下列说法中，哪项不正确？",
        "options": [
          "存在主动攻击和被动攻击",
          "完整性校验与认证可帮助发现篡改",
          "加密可保护被窃听的信息",
          "防火墙足以解决全部网络安全问题"
        ],
        "answer": "D",
        "explanation": "防火墙只能降低特定攻击风险，不能替代终端防护、认证、补丁、加密和审计等措施。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-b-s10"
      },
      {
        "kind": "essay",
        "question": "OSI/RM 设置了哪几层？简要说明第四层的功能。",
        "answer": "物理层、数据链路层、网络层、运输层（传输层）、会话层、表示层、应用层。第四层是运输层，负责应用进程间端到端通信、复用与分用，并按协议提供连接管理、可靠传输、流量控制等服务。",
        "explanation": "原图明确写第四层，不能按物理层作答。UDP 不提供 TCP 的可靠传输与连接管理。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-osi",
            "text": "OSI 七层参考模型"
          }
        ],
        "id": "practice-net-b-e1"
      },
      {
        "kind": "essay",
        "question": "解释令牌环网络怎样在共享信道中分配发送机会。",
        "answer": "空令牌沿逻辑环依次传递；有数据的站捕获令牌并发送帧，目的站读取并按协议标记；发送站移除返回帧，再按规则释放令牌。只有持令牌站可发送，正常情况下避免竞争冲突。",
        "explanation": "令牌接入是受控接入，不是 CSMA/CD；令牌丢失等异常需管理机制恢复。属于旧式局域网知识。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-lan",
            "text": "局域网"
          }
        ],
        "id": "practice-net-b-e2"
      },
      {
        "kind": "essay",
        "question": "说明数据链路层怎样限制发送速率，避免接收方来不及处理，并比较停止等待与滑动窗口。",
        "answer": "停止等待每发送一帧就等待确认，接收方可通过确认来限制发送节奏；滑动窗口允许在规定窗口内连续发送多个帧，收到确认后窗口移动。接收能力与可用缓冲决定窗口及确认策略。",
        "explanation": "流量控制的目标是避免快发送方压垮慢接收方；重传、序号及确认机制同时可用于差错控制，但两者目的不同。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-window",
            "text": "滑动窗口与流量控制"
          }
        ],
        "id": "practice-net-b-e3"
      },
      {
        "kind": "essay",
        "question": "已知 A、B 的公钥为 PKA、PKB，私钥为 SKA、SKB。（1）如何进行数字签名？（2）如何保证签名的有效性？",
        "answer": "A 对消息 M 计算摘要并用 SKA 按签名算法生成签名 σ，发送 M 与 σ。B 用可信的 PKA 对 M 与 σ 验证；消息被修改、签名被替换或使用错误公钥时应验证失败。通过可信证书校验公钥身份、保护私钥、使用安全算法，必要时核验签名时间及证书撤销状态，保证有效性。",
        "explanation": "核心是私钥签名、公钥验证；公钥的真实性、密钥安全及消息完整性缺一不可。签名本身不提供保密或防重放。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-supp-security",
            "text": "网络安全（拓展）"
          }
        ],
        "id": "practice-net-b-c1"
      },
      {
        "kind": "essay",
        "question": "发送端采用 CRC，生成比特序列为 11001，数据为 100101。求校验余数和实际发送的比特串，并说明接收端如何检验。",
        "answer": "<p>生成序列长 5 位，故补 4 个 0，得 1001010000。模 2 除以 11001，余数为 <strong>0011</strong>。发送序列为 <strong>1001010011</strong>。</p><table class=\"tbl\"><thead><tr><th>位置</th><th>异或前</th><th>对齐除数</th><th>异或后</th></tr></thead><tbody><tr><td>1</td><td>1001010000</td><td>1100100000</td><td>0101110000</td></tr><tr><td>2</td><td>0101110000</td><td>0110010000</td><td>0011100000</td></tr><tr><td>3</td><td>0011100000</td><td>0011001000</td><td>0000101000</td></tr><tr><td>5</td><td>0000101000</td><td>0000110010</td><td>0000011010</td></tr><tr><td>6</td><td>0000011010</td><td>0000011001</td><td>0000000011</td></tr></tbody></table><p>接收端以相同生成序列对收到的完整比特串作模 2 除法，余数非零则检测到差错；余数为零仅表示未检测到差错。</p>",
        "explanation": "补零、异或长除、余数补足 4 位、拼接和接收检验均为得分点。CRC 不能保证发现所有差错。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "CRC"
          }
        ],
        "id": "practice-net-b-c2"
      },
      {
        "kind": "essay",
        "question": "<p>根据 TCP 报文格式图：（1）说明 SYN、ACK、PSH 字段的含义；（2）说明哪个字段可进行流量控制；（3）说明如何处理紧急报文；（4）说明 TCP 连接释放过程。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 632 431\" role=\"img\" aria-label=\"TCP 首部及 IPv4 伪首部字段结构\" style=\"width:100%;height:auto;max-width:632px\"><text x=\"316\" y=\"16\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">TCP 报文段首部（每行 32 位）</text><text x=\"44\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">0</text><text x=\"112\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">4</text><text x=\"180\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">8</text><text x=\"248\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">12</text><text x=\"316\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">16</text><text x=\"384\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">20</text><text x=\"452\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">24</text><text x=\"520\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">28</text><text x=\"579\" y=\"31\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"400\" fill=\"var(--ink)\">31</text><rect x=\"44\" y=\"37\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"180\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">源端口（16 位）</text><rect x=\"316\" y=\"37\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">目的端口（16 位）</text><rect x=\"44\" y=\"69\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"90\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">序号（32 位）</text><rect x=\"44\" y=\"101\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"122\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">确认号（32 位）</text><rect x=\"44\" y=\"133\" width=\"68\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"78\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">数据偏移</text><rect x=\"112\" y=\"133\" width=\"102\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"163\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">保留</text><rect x=\"214\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"222.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">U</text><text x=\"222.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">URG</text><rect x=\"231\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"239.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">A</text><text x=\"239.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">ACK</text><rect x=\"248\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"256.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">P</text><text x=\"256.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">PSH</text><rect x=\"265\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"273.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">R</text><text x=\"273.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">RST</text><rect x=\"282\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"290.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">S</text><text x=\"290.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">SYN</text><rect x=\"299\" y=\"133\" width=\"17\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"307.5\" y=\"146\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">F</text><text x=\"307.5\" y=\"155\" writing-mode=\"vertical-rl\" font-size=\"9\" fill=\"var(--ink)\">FIN</text><rect x=\"316\" y=\"133\" width=\"272\" height=\"46\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"161\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">窗口（16 位）</text><rect x=\"44\" y=\"179\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"180\" y=\"200\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">检验和（16 位）</text><rect x=\"316\" y=\"179\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"200\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">紧急指针（16 位）</text><rect x=\"44\" y=\"211\" width=\"408\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"248\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">选项（长度可变）</text><rect x=\"452\" y=\"211\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"520\" y=\"232\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">填充</text><rect x=\"44\" y=\"243\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"264\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 数据（长度可变）</text><text x=\"316\" y=\"311\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">IPv4 伪首部（仅参与检验和计算）</text><rect x=\"44\" y=\"323\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"344\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">源 IP 地址（32 位）</text><rect x=\"44\" y=\"355\" width=\"544\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"316\" y=\"376\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">目的 IP 地址（32 位）</text><rect x=\"44\" y=\"387\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"112\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">0（8 位）</text><rect x=\"180\" y=\"387\" width=\"136\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"248\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">协议号 6（8 位）</text><rect x=\"316\" y=\"387\" width=\"272\" height=\"32\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"452\" y=\"408\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 长度（16 位）</text></svg><p class=\"fig-cap\">TCP 报文段格式（按传统教学首部重绘；固定首部 20 字节，伪首部不实际传输）</p></figure><figure class=\"fig\"><svg viewBox=\"0 0 640 115\" role=\"img\" aria-label=\"TCP 报文段在 IPv4 数据报中的封装关系（原图下半部）\" style=\"width:100%;height:auto\"><rect x=\"30\" y=\"15\" width=\"110\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"85\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">IP 首部</text><rect x=\"140\" y=\"15\" width=\"175\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"227\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 首部</text><rect x=\"315\" y=\"15\" width=\"295\" height=\"33\" rx=\"0\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"462\" y=\"36\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 数据</text><line x1=\"140\" y1=\"55\" x2=\"610\" y2=\"55\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"140\" y1=\"48\" x2=\"140\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"610\" y1=\"48\" x2=\"610\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"375\" y=\"72\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">TCP 报文段 = IP 数据部分</text><line x1=\"30\" y1=\"81\" x2=\"610\" y2=\"81\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"30\" y1=\"75\" x2=\"30\" y2=\"87\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"610\" y1=\"75\" x2=\"610\" y2=\"87\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"320\" y=\"99\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">IPv4 数据报（伪首部只参与校验，不随报文发送）</text></svg><p class=\"fig-cap\">TCP 报文段在 IPv4 数据报中的封装关系（原图下半部）</p></figure>",
        "answer": "<p>① SYN：同步初始序号、建立连接；ACK：确认号有效；PSH：请求尽快向应用交付数据，不保证消息边界。</p><p>② 窗口字段通告接收方允许接收的字节数（rwnd）；发送方还要受拥塞窗口和已发送未确认数据量限制。</p><p>③ URG=1 时紧急指针有效，指出紧急数据的边界；现代 TCP 应用一般不依赖紧急机制。</p><p>④ A 发送 FIN，B 回 ACK；B 完成发送后再发送 FIN，A 回 ACK。FIN 消耗一个序号。若 B 可立即关闭自己的发送方向，其 ACK 和 FIN 可合并为一个报文，成为三报文释放；通常称四次挥手。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 260\" role=\"img\" aria-label=\"TCP 四报文连接释放\" style=\"width:100%;height:auto;max-width:600px\"><text x=\"100\" y=\"25\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">主机 A</text><text x=\"500\" y=\"25\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">主机 B</text><line x1=\"100\" y1=\"40\" x2=\"100\" y2=\"250\" stroke=\"var(--ink)\" stroke-width=\"1.5\" stroke-dasharray=\"5 5\"/><line x1=\"500\" y1=\"40\" x2=\"500\" y2=\"250\" stroke=\"var(--ink)\" stroke-width=\"1.5\" stroke-dasharray=\"5 5\"/><text x=\"300\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">FIN=1, ACK=1, seq=u, ack=v</text><line x1=\"100\" y1=\"65\" x2=\"500\" y2=\"83\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M490 76 L500 83 L490 89\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"300\" y=\"107\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">ACK=1, seq=v, ack=u+1</text><line x1=\"500\" y1=\"114\" x2=\"100\" y2=\"132\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M110 125 L100 132 L110 138\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"300\" y=\"156\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">FIN=1, ACK=1, seq=w, ack=u+1</text><line x1=\"500\" y1=\"163\" x2=\"100\" y2=\"181\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M110 174 L100 181 L110 187\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"300\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">ACK=1, seq=u+1, ack=w+1</text><line x1=\"100\" y1=\"212\" x2=\"500\" y2=\"230\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M490 223 L500 230 L490 236\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/></svg><p class=\"fig-cap\">典型四次挥手（若 B 不再发送数据，则 w=v；第二、第三报文可合并）</p></figure>",
        "explanation": "原扫描件将连接释放写作“三次握手”，此处按 TCP 半关闭语义修正：典型释放四个报文，允许 ACK 与 FIN 合并。不要与建立连接的三次握手混淆。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h2",
            "text": "TCP 首部字段"
          },
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h3",
            "text": "TCP 连接建立"
          }
        ],
        "id": "practice-net-b-a1"
      },
      {
        "kind": "essay",
        "question": "<p>图中两个路由器 R1 和 R2 将三个网络互连在一起。IPxx 表示主机或路由器接口的 IP 地址，PAxx 表示其 MAC 地址。不考虑 NAT。</p><figure class=\"fig\"><svg viewBox=\"0 0 800 330\" role=\"img\" aria-label=\"三网络互连图（依原图恢复全部主机、路由器接口的 IP 与 MAC 记号）\" style=\"width:100%;height:auto\"><line x1=\"30\" y1=\"164\" x2=\"240\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"560\" y1=\"164\" x2=\"770\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"80\" y1=\"70\" x2=\"80\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"180\" y1=\"164\" x2=\"180\" y2=\"232\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"720\" y1=\"70\" x2=\"720\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"620\" y1=\"164\" x2=\"620\" y2=\"232\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"260\" y1=\"112\" x2=\"260\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"260\" y1=\"164\" x2=\"240\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"540\" y1=\"112\" x2=\"540\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"540\" y1=\"164\" x2=\"560\" y2=\"164\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"288\" y1=\"92\" x2=\"345\" y2=\"150\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"512\" y1=\"92\" x2=\"455\" y2=\"150\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"400\" y1=\"70\" x2=\"400\" y2=\"106\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"400\" y1=\"214\" x2=\"400\" y2=\"246\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><circle cx=\"400\" cy=\"160\" r=\"55\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"400\" y=\"155\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"600\" fill=\"var(--ink)\">LAN2</text><text x=\"400\" y=\"175\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">FDDI 网</text><rect x=\"46\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"80\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H11</text><text x=\"80\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP11 / PA11</text><rect x=\"146\" y=\"232\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"180\" y=\"255\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H12</text><text x=\"180\" y=\"285\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP12 / PA12</text><rect x=\"366\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"400\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H21</text><text x=\"400\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP21 / PA21</text><rect x=\"366\" y=\"246\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"400\" y=\"269\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H22</text><text x=\"400\" y=\"299\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP22 / PA22</text><rect x=\"586\" y=\"232\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"620\" y=\"255\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H31</text><text x=\"620\" y=\"285\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP31 / PA31</text><rect x=\"686\" y=\"28\" width=\"68\" height=\"36\" rx=\"4\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"720\" y=\"51\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">H32</text><text x=\"720\" y=\"81\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">IP32 / PA32</text><rect x=\"232\" y=\"73\" width=\"56\" height=\"39\" rx=\"14\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"260\" y=\"97\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"600\" fill=\"var(--ink)\">R1</text><rect x=\"512\" y=\"73\" width=\"56\" height=\"39\" rx=\"14\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\" stroke-width=\"1.3\"/><text x=\"540\" y=\"97\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"600\" fill=\"var(--ink)\">R2</text><text x=\"235\" y=\"132\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP13</text><text x=\"235\" y=\"145\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA13</text><text x=\"321\" y=\"105\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP23</text><text x=\"321\" y=\"118\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA23</text><text x=\"479\" y=\"105\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP24</text><text x=\"479\" y=\"118\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA24</text><text x=\"565\" y=\"132\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">IP33</text><text x=\"565\" y=\"145\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">PA33</text><text x=\"110\" y=\"189\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"600\" fill=\"var(--ink)\">LAN1（以太网）</text><text x=\"690\" y=\"189\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"600\" fill=\"var(--ink)\">LAN3（以太网）</text></svg><p class=\"fig-cap\">三网络互连图（依原图恢复全部主机、路由器接口的 IP 与 MAC 记号）</p></figure><p>（1）如何进行 IP 地址与 MAC 地址解析？（2）主机 H31 向 H12 发送分组时，分别写出三个网络中 IP 分组首部的源、目的 IP 地址，以及帧的源、目的 MAC 地址。（B卷原照片部分主机编号受水印遮挡，此处明确按 H31→H12 作练习。）</p>",
        "answer": "<p>ARP 在本链路广播查询目标 IPv4 所对应的 MAC，通常由目标接口单播回复并缓存；跨网发送时查询的是下一跳路由器接口。</p><table class=\"tbl\"><thead><tr><th>网络</th><th>源 IP</th><th>目的 IP</th><th>源 MAC</th><th>目的 MAC</th></tr></thead><tbody><tr><td>LAN3</td><td>IP31</td><td>IP12</td><td>PA31</td><td>PA33</td></tr><tr><td>LAN2</td><td>IP31</td><td>IP12</td><td>PA24</td><td>PA23</td></tr><tr><td>LAN1</td><td>IP31</td><td>IP12</td><td>PA13</td><td>PA12</td></tr></tbody></table>",
        "explanation": "端到端 IP 地址不变；每个路由器根据转发表和下一跳重新封装链路层帧，源 MAC 是出接口，目的 MAC 是本链路下一跳接口。图中恢复原图 IPxx、PAxx 编号。原扫描件的端点编号部分遮挡，B卷明确采用图中 H31→H12 的练习条件。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-b-a2"
      }
    ]
  },
  {
    "id": "practice-net-c",
    "title": "非官方练习卷 C（旧题综合）",
    "source": "《计算机网络》2013年二卷合一答案(终极版).pdf 前半部分；按原题考点整理，校名与学年未经核实。",
    "answerSource": "非官方练习题；参考答案与解析由本站独立整理，非官方答案",
    "meta": "30 题 · 非官方",
    "sections": [
      {
        "title": "一、单项选择题",
        "short": "单选",
        "questionIds": [
          "practice-net-c-s1",
          "practice-net-c-s2",
          "practice-net-c-s3",
          "practice-net-c-s4",
          "practice-net-c-s5",
          "practice-net-c-s6",
          "practice-net-c-s7",
          "practice-net-c-s8",
          "practice-net-c-s9",
          "practice-net-c-s10"
        ]
      },
      {
        "title": "二、填空题",
        "short": "填空",
        "questionIds": [
          "practice-net-c-f1",
          "practice-net-c-f2",
          "practice-net-c-f3",
          "practice-net-c-f4",
          "practice-net-c-f5",
          "practice-net-c-f6",
          "practice-net-c-f7",
          "practice-net-c-f8",
          "practice-net-c-f9",
          "practice-net-c-f10",
          "practice-net-c-f11",
          "practice-net-c-f12",
          "practice-net-c-f13",
          "practice-net-c-f14",
          "practice-net-c-f15"
        ]
      },
      {
        "title": "三、问答与计算题",
        "short": "问答",
        "questionIds": [
          "practice-net-c-e1",
          "practice-net-c-e2",
          "practice-net-c-e3",
          "practice-net-c-e4",
          "practice-net-c-e5"
        ]
      }
    ],
    "questions": [
      {
        "kind": "single",
        "question": "按覆盖距离分类，计算机网络通常包括哪三类？",
        "options": [
          "局域网、城域网、广域网",
          "星型网、环型网、总线型网",
          "分布式、集中式、混合式",
          "电话网、互联网、无线网"
        ],
        "answer": "A",
        "explanation": "LAN、MAN、WAN 是按地理覆盖范围划分；其他选项采用拓扑或应用等不同分类标准。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-classify-h1",
            "text": "网络分类"
          }
        ],
        "id": "practice-net-c-s1"
      },
      {
        "kind": "single",
        "question": "传统半双工共享式以太网用于协调站点发送的机制是？",
        "options": [
          "CSMA/CD",
          "RARP",
          "令牌传递",
          "预约"
        ],
        "answer": "A",
        "explanation": "传统共享式以太网通过载波侦听、多点接入、碰撞检测协调竞争。全双工交换式以太网无需该机制。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-supp-csma",
            "text": "CSMA 与介质访问"
          }
        ],
        "id": "practice-net-c-s2"
      },
      {
        "kind": "single",
        "question": "两台主机位于同一 IP 子网并使用相同掩码，它们分别将自己的 IP 与掩码按位与，结果如何？",
        "options": [
          "均为全 0",
          "均为全 1",
          "相同",
          "不同"
        ],
        "answer": "C",
        "explanation": "IP 与掩码按位与得到网络前缀，同一子网的网络地址相同。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ],
        "id": "practice-net-c-s3"
      },
      {
        "kind": "single",
        "question": "主要执行 OSI 网络层互连功能的设备是哪一种？",
        "options": [
          "中继器",
          "网桥",
          "普通二层交换机",
          "路由器"
        ],
        "answer": "D",
        "explanation": "路由器在网络层根据目的网络转发分组；中继器在物理层，网桥和二层交换机在数据链路层。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-osi",
            "text": "OSI 七层参考模型"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-c-s4"
      },
      {
        "kind": "single",
        "question": "数据链路层传输的基本协议数据单元是？",
        "options": [
          "报文段",
          "比特",
          "帧",
          "应用报文"
        ],
        "answer": "C",
        "explanation": "数据链路层把数据封装成帧；物理层传输比特，TCP 使用报文段。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-basic",
            "text": "帧"
          }
        ],
        "id": "practice-net-c-s5"
      },
      {
        "kind": "single",
        "question": "ATM 一个信元的总长度与首部长度分别是多少字节？",
        "options": [
          "5、53",
          "50、5",
          "50、3",
          "53、5"
        ],
        "answer": "D",
        "explanation": "ATM 信元为固定 53 字节，其中 5 字节首部和 48 字节载荷。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-supp-atm",
            "text": "ATM（拓展）"
          }
        ],
        "id": "practice-net-c-s6"
      },
      {
        "kind": "single",
        "question": "互联网中 IPv4 主机及 IPv4 路由器都必须支持哪一协议才能处理 IPv4 分组？",
        "options": [
          "SNMP",
          "SMTP",
          "TCP",
          "IPv4"
        ],
        "answer": "D",
        "explanation": "IPv4 负责网络层寻址与转发，路由器不必为转发分组而实现应用层 SMTP 或终止 TCP 连接。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          }
        ],
        "id": "practice-net-c-s7"
      },
      {
        "kind": "single",
        "question": "在以太网 IPv4 网络中，ARP 的典型解析方向是？",
        "options": [
          "域名到 IP 地址",
          "IP 地址到域名",
          "IP 地址到链路层 MAC 地址",
          "MAC 地址到域名"
        ],
        "answer": "C",
        "explanation": "ARP 解析本链路 IPv4 对应的硬件地址，DNS 才涉及域名解析。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          }
        ],
        "id": "practice-net-c-s8"
      },
      {
        "kind": "single",
        "question": "在电路交换、报文交换、虚电路分组交换和数据报交换中，哪一种先建立专用传输通路而不依靠逐节点整分组存储转发？",
        "options": [
          "电路交换",
          "报文交换",
          "虚电路分组交换",
          "数据报交换"
        ],
        "answer": "A",
        "explanation": "电路交换先建立电路再传输，分组交换通常逐跳缓存并转发分组。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          }
        ],
        "id": "practice-net-c-s9"
      },
      {
        "kind": "single",
        "question": "TCP 提供哪种类型的运输服务？",
        "options": [
          "面向连接",
          "无连接",
          "仅提供 IP 寻址",
          "仅提供端口寻址而无数据传输"
        ],
        "answer": "A",
        "explanation": "TCP 在逻辑连接基础上提供可靠、有序、双向字节流服务。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-overview-h3",
            "text": "运输层与端口"
          }
        ],
        "id": "practice-net-c-s10"
      },
      {
        "kind": "fill",
        "question": "IPv4 地址逻辑上由网络前缀和主机部分组成，前者传统上称为____，后者称为____。",
        "answer": "网络号、主机号｜网络前缀、主机号",
        "explanation": "网络前缀标识网络，余下的主机部分用于标识网络中的接口；CIDR 前缀长度由掩码确定。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ],
        "id": "practice-net-c-f1"
      },
      {
        "kind": "fill",
        "question": "用一对传输线传送多路信息的方法称为复用，常用的多路复用方式有____、____和波分复用。",
        "answer": "频分复用、时分复用｜时分复用、频分复用｜FDM、TDM｜TDM、FDM",
        "explanation": "频分复用划分频带，时分复用划分时间片，波分复用划分光波波长；三者都让多个信号共享传输介质。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-basic-h2",
            "text": "信道与传输"
          }
        ],
        "id": "practice-net-c-f2"
      },
      {
        "kind": "fill",
        "question": "局域网的数据链路层分为____（LLC）子层和____（MAC）子层，与接入到传输媒体有关的内容是____子层。",
        "answer": "逻辑链路控制、媒体接入控制、MAC｜逻辑链路控制、介质访问控制、MAC｜LLC、MAC、MAC",
        "explanation": "LLC 为逻辑链路控制，MAC 为媒体接入控制。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-lan",
            "text": "局域网"
          }
        ],
        "id": "practice-net-c-f3"
      },
      {
        "kind": "fill",
        "question": "数据链路层使用____地址，而网络层和以上各层使用____地址。这两个地址的映射问题由____协议解决。",
        "answer": "硬件、IP、ARP｜MAC、IP、ARP｜物理、IP、ARP",
        "explanation": "按原题填空。严格而言，ARP 只负责本链路 IPv4 地址与硬件地址映射；运输层还使用端口，应用层也可以使用域名等标识。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          }
        ],
        "id": "practice-net-c-f4"
      },
      {
        "kind": "fill",
        "question": "网桥建立转发表是根据____写入的，对收到的数据帧是根据____转发的。网桥可分为____、____两种。",
        "answer": "接收到的帧的源MAC地址、MAC帧的目的地址、透明网桥、源路由网桥｜源MAC地址、目的MAC地址、透明网桥、源路由网桥｜源地址、目的地址、透明网桥、源路由网桥",
        "explanation": "透明网桥从源地址与入端口学习，按目的地址查表；源路由网桥属于传统局域网技术。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "以太网扩展"
          }
        ],
        "id": "practice-net-c-f5"
      },
      {
        "kind": "fill",
        "question": "HDLC 帧可分为____、____和____，HDLC 用____保证数据的透明传输。",
        "answer": "信息帧、监督帧、无编号帧、零比特填充法｜I帧、S帧、U帧、零比特填充法｜信息帧、监督帧、无编号帧、比特填充",
        "explanation": "连续5个1后插入0，接收端删除该0，避免数据误被识别为帧标志。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-basic",
            "text": "帧"
          }
        ],
        "id": "practice-net-c-f6"
      },
      {
        "kind": "fill",
        "question": "在____层扩展局域网使用集线器，另一种扩展局域网是在____层使用____。",
        "answer": "物理、数据链路、网桥｜物理层、数据链路层、网桥",
        "explanation": "集线器在物理层复制信号，网桥在数据链路层过滤与转发。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "以太网扩展"
          }
        ],
        "id": "practice-net-c-f7"
      },
      {
        "kind": "fill",
        "question": "计算机网络从逻辑可由____和____组成。",
        "answer": "资源子网、通信子网｜通信子网、资源子网",
        "explanation": "资源子网负责资源共享和信息处理，通信子网负责数据传输和交换。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-definition",
            "text": "网络的组成"
          }
        ],
        "id": "practice-net-c-f8"
      },
      {
        "kind": "fill",
        "question": "OSI 中端到端运输服务由____层负责，路由选择主要由____层负责。",
        "answer": "运输、网络｜传输、网络｜运输层、网络层｜传输层、网络层",
        "explanation": "运输层负责进程间端到端服务；网络层负责逻辑寻址、路由与转发。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-osi",
            "text": "OSI 七层参考模型"
          }
        ],
        "id": "practice-net-c-f9"
      },
      {
        "kind": "fill",
        "question": "局域网交换机主要采用以下两种交换方式：____和____。",
        "answer": "存储转发、直通转发｜直通转发、存储转发",
        "explanation": "存储转发先接收完整帧再检查、转发；直通转发可在读取目的地址后开始转发。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-supp-forwarding",
            "text": "交换机转发方式（补充）"
          }
        ],
        "id": "practice-net-c-f10"
      },
      {
        "kind": "fill",
        "question": "网络层向运输层提供____服务或____服务，其中____能提供服务质量的承诺，而____特点是“尽力而为”。",
        "answer": "数据报、虚电路、虚电路、数据报｜虚电路、数据报、虚电路、数据报",
        "explanation": "按旧教材与原参考答案填空。虚电路不天然保证 QoS，实际承诺取决于资源预留、调度和具体协议；数据报服务也可通过额外机制提供 QoS。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          }
        ],
        "id": "practice-net-c-f11"
      },
      {
        "kind": "fill",
        "question": "电路交换必须经过____、____和____三个步骤。",
        "answer": "建立连接、通话、释放连接｜建立连接、数据传输、释放连接｜建立连接、传输数据、释放连接",
        "explanation": "先建立电路，使用预留资源通信，再释放电路。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          }
        ],
        "id": "practice-net-c-f12"
      },
      {
        "kind": "fill",
        "question": "根据自治系统的划分可以将因特网的路由选择协议分为____和____。",
        "answer": "内部网关协议IGP、外部网关协议EGP｜内部网关协议、外部网关协议｜IGP、EGP",
        "explanation": "IGP 在自治系统内部使用，EGP 用于自治系统之间，例如 BGP。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-supp-bgp",
            "text": "自治系统与路由协议"
          }
        ],
        "id": "practice-net-c-f13"
      },
      {
        "kind": "fill",
        "question": "10BASE-T 中，“10”代表____，“BASE”代表____，“T”代表____。",
        "answer": "数据传输速率10Mbit/s、基带信号、双绞线｜10Mbit/s、基带传输、双绞线｜10Mbps、基带传输、双绞线",
        "explanation": "分别表示数据率、基带传输方式及双绞线介质。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "传统以太网"
          }
        ],
        "id": "practice-net-c-f14"
      },
      {
        "kind": "fill",
        "question": "异步传输模式（ATM）实际上是____和____两种交换技术的结合。",
        "answer": "电路交换、分组交换｜分组交换、电路交换",
        "explanation": "ATM 采用面向连接的虚连接及固定长度信元交换，具有两类交换技术的部分特征，不等同于传统专用电路。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-supp-atm",
            "text": "ATM（拓展）"
          }
        ],
        "id": "practice-net-c-f15"
      },
      {
        "kind": "essay",
        "question": "说明 CSMA/CD 的含义及发送过程。",
        "answer": "<p>Carrier Sense：发送前侦听信道；Multiple Access：多个站共享信道；Collision Detection：发送时检测碰撞。信道忙时延迟发送；发生冲突时停止正常发送并发强化信号，按截断二进制指数退避重试。</p>",
        "explanation": "传统半双工共享以太网适用；全双工交换式以太网不需要碰撞检测。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-supp-csma",
            "text": "CSMA 与介质访问"
          }
        ],
        "id": "practice-net-c-e1"
      },
      {
        "kind": "essay",
        "question": "从交换对象、交换信息、更新时机及算法四个角度比较 RIP 与 OSPF。",
        "answer": "<table class=\"tbl\"><thead><tr><th>方面</th><th>RIP</th><th>OSPF</th></tr></thead><tbody><tr><td>交换对象</td><td>相邻路由器</td><td>在区域内泛洪链路状态</td></tr><tr><td>交换信息</td><td>距离向量、路由条目</td><td>本路由器的链路状态</td></tr><tr><td>更新</td><td>定期并可触发更新</td><td>变化时触发并周期刷新</td></tr><tr><td>算法</td><td>距离向量，跳数度量</td><td>链路状态，最短路径算法</td></tr></tbody></table>",
        "explanation": "OSPF 并非永不周期发送信息；RIP 也有触发更新。两者在自治系统内部使用，OSPF 一般收敛较快。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ],
        "id": "practice-net-c-e2"
      },
      {
        "kind": "essay",
        "question": "画出或列出 TCP/IP 四层模型，并概括各层功能。",
        "answer": "<p>应用层：实现应用协议，如 HTTP、DNS；运输层：进程间通信，TCP/UDP；网际层：IPv4/IPv6 寻址与跨网转发；网络接口层：将数据封装为链路帧并经实际介质传输。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 420 180\" role=\"img\" aria-label=\"TCP/IP 四层参考模型\" style=\"width:100%;height:auto;max-width:420px\"><rect x=\"85\" y=\"12\" width=\"250\" height=\"39\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"210\" y=\"36.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">应用层</text><rect x=\"85\" y=\"51\" width=\"250\" height=\"39\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"210\" y=\"75.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">运输层</text><rect x=\"85\" y=\"90\" width=\"250\" height=\"39\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"210\" y=\"114.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">网际层</text><rect x=\"85\" y=\"129\" width=\"250\" height=\"39\" rx=\"0\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"210\" y=\"153.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"400\" fill=\"var(--ink)\">网络接口层</text></svg><p class=\"fig-cap\">TCP/IP 四层参考模型</p></figure>",
        "explanation": "四层模型与五层教学模型需区分；五层将网络接口层再拆为数据链路层和物理层。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-tcpip",
            "text": "TCP/IP 体系结构"
          }
        ],
        "id": "practice-net-c-e3"
      },
      {
        "kind": "essay",
        "question": "<p>广域网有四个分组交换结点 1、2、3、4，链路为 1—3、3—2、3—4、4—2，各链路代价均为 1。对每个结点列出到其他三个结点的最短路径下一跳。 再使用默认路由简化各结点的转发表。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 310\" role=\"img\" aria-label=\"四个分组交换结点及其互连链路\" style=\"width:100%;height:auto;max-width:600px\"><line x1=\"98\" y1=\"78\" x2=\"210\" y2=\"222\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"210\" y1=\"222\" x2=\"502\" y2=\"78\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"210\" y1=\"222\" x2=\"390\" y2=\"222\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"390\" y1=\"222\" x2=\"502\" y2=\"78\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"73\" y=\"55\" width=\"50\" height=\"46\" rx=\"4\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><text x=\"98\" y=\"84\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"600\" fill=\"var(--ink)\">1</text><line x1=\"98\" y1=\"55\" x2=\"62\" y2=\"25\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"49\" y=\"16\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><line x1=\"98\" y1=\"55\" x2=\"134\" y2=\"25\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"121\" y=\"16\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><rect x=\"477\" y=\"55\" width=\"50\" height=\"46\" rx=\"4\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><text x=\"502\" y=\"84\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"600\" fill=\"var(--ink)\">2</text><line x1=\"502\" y1=\"55\" x2=\"466\" y2=\"25\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"453\" y=\"16\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><line x1=\"502\" y1=\"55\" x2=\"538\" y2=\"25\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"525\" y=\"16\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><rect x=\"185\" y=\"199\" width=\"50\" height=\"46\" rx=\"4\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><text x=\"210\" y=\"228\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"600\" fill=\"var(--ink)\">3</text><line x1=\"210\" y1=\"245\" x2=\"174\" y2=\"275\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"161\" y=\"266\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><line x1=\"210\" y1=\"245\" x2=\"246\" y2=\"275\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"233\" y=\"266\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><rect x=\"365\" y=\"199\" width=\"50\" height=\"46\" rx=\"4\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><text x=\"390\" y=\"228\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"600\" fill=\"var(--ink)\">4</text><line x1=\"390\" y1=\"245\" x2=\"354\" y2=\"275\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"341\" y=\"266\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/><line x1=\"390\" y1=\"245\" x2=\"426\" y2=\"275\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"413\" y=\"266\" width=\"26\" height=\"18\" rx=\"2\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"var(--panel-solid)\"/></svg><p class=\"fig-cap\">四结点广域网拓扑；所有结点间链路代价为 1</p></figure>",
        "answer": "<table class=\"tbl\"><thead><tr><th>当前结点</th><th>到1</th><th>到2</th><th>到3</th><th>到4</th></tr></thead><tbody><tr><td>1</td><td>本地</td><td>3</td><td>3</td><td>3</td></tr><tr><td>2</td><td>3</td><td>本地</td><td>3</td><td>4</td></tr><tr><td>3</td><td>1</td><td>2</td><td>本地</td><td>4</td></tr><tr><td>4</td><td>3</td><td>2</td><td>3</td><td>本地</td></tr></tbody></table><p>一种等价的简化方式（默认路由仅针对图中其他结点）：结点 1：默认→3；结点 2：到4→4，默认→3；结点 3：到1→1、到2→2、到4→4；结点 4：到2→2，默认→3。各结点本地交付优先。</p>",
        "explanation": "图示及四条连接与原资料一致；显式列出最短路下一跳后，可把相同下一跳的路由合并为默认路由。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ],
        "id": "practice-net-c-e4"
      },
      {
        "kind": "essay",
        "question": "<p>R1 接口 0 连接 128.30.33.0/25，接口 1 连接 128.30.33.128/25；同一第二子网内还有 R2，可通往 128.30.36.0/24。列出 R1 的三条路由，并说明主机 H1（128.30.33.13/25）向 H2（128.30.33.138/25）发送数据报的过程。</p><figure class=\"fig\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 768 485\" role=\"img\" aria-label=\"三个 IPv4 子网及 R1 R2 的接口地址\" style=\"width:100%;height:auto;max-width:768px\"><line x1=\"34\" y1=\"92\" x2=\"485\" y2=\"92\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"620\" y=\"81\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">子网 1：128.30.33.0/25</text><text x=\"620\" y=\"103\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">掩码 255.255.255.128</text><line x1=\"34\" y1=\"235\" x2=\"485\" y2=\"235\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"620\" y=\"224\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">子网 2：128.30.33.128/25</text><text x=\"620\" y=\"246\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">掩码 255.255.255.128</text><line x1=\"34\" y1=\"378\" x2=\"485\" y2=\"378\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"620\" y=\"367\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"600\" fill=\"var(--ink)\">子网 3：128.30.36.0/24</text><text x=\"620\" y=\"389\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">掩码 255.255.255.0</text><line x1=\"100\" y1=\"60\" x2=\"100\" y2=\"92\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"64\" y=\"17\" width=\"72\" height=\"42\" rx=\"5\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"100\" y=\"43\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">H1</text><text x=\"100\" y=\"14\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.33.13</text><line x1=\"296\" y1=\"92\" x2=\"296\" y2=\"145\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"268\" y=\"145\" width=\"56\" height=\"40\" rx=\"13\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"296\" y=\"170\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">R1</text><line x1=\"296\" y1=\"185\" x2=\"296\" y2=\"235\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"219\" y=\"125\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.33.1</text><text x=\"321\" y=\"118\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">接口 0</text><text x=\"210\" y=\"217\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.33.130</text><text x=\"328\" y=\"210\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">接口 1</text><line x1=\"108\" y1=\"235\" x2=\"108\" y2=\"288\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"80\" y=\"288\" width=\"56\" height=\"40\" rx=\"13\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"108\" y=\"313\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">R2</text><line x1=\"108\" y1=\"328\" x2=\"108\" y2=\"378\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"195\" y=\"270\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.33.129</text><text x=\"70\" y=\"345\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">接口 1</text><text x=\"200\" y=\"355\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.36.2</text><text x=\"75\" y=\"258\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"400\" fill=\"var(--ink)\">接口 0</text><line x1=\"410\" y1=\"235\" x2=\"410\" y2=\"266\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"374\" y=\"267\" width=\"72\" height=\"42\" rx=\"5\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"410\" y=\"293\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">H2</text><text x=\"410\" y=\"326\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.33.138</text><line x1=\"330\" y1=\"378\" x2=\"330\" y2=\"410\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"294\" y=\"411\" width=\"72\" height=\"42\" rx=\"5\" stroke=\"var(--ink)\" stroke-width=\"1.25\" fill=\"none\"/><text x=\"330\" y=\"437\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"var(--ink)\">H3</text><text x=\"330\" y=\"470\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"400\" fill=\"var(--ink)\">128.30.36.12</text></svg><p class=\"fig-cap\">三子网互连图（依据原资料重绘，保留网络前缀、接口编号与主机 IP）</p></figure>",
        "answer": "<table class=\"tbl\"><thead><tr><th>目的网络</th><th>子网掩码</th><th>下一跳</th></tr></thead><tbody><tr><td>128.30.33.0</td><td>255.255.255.128</td><td>接口 0</td></tr><tr><td>128.30.33.128</td><td>255.255.255.128</td><td>接口 1</td></tr><tr><td>128.30.36.0</td><td>255.255.255.0</td><td>R2（128.30.33.129）</td></tr></tbody></table><p>H1 将目的地址与 /25 掩码 255.255.255.128 按位与得到 128.30.33.128，与自身网络 128.30.33.0 不同，故交默认网关 R1。R1 匹配第二条直连路由，在接口1 所在链路通过 ARP 得到 H2 的 MAC，封装并交付。</p>",
        "explanation": "IP 地址末字节 138 与 128 按位与等于 128。路由器按目的前缀转发，直连路由不需要再经 R2。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          }
        ],
        "id": "practice-net-c-e5"
      }
    ]
  },
  {
    "id": "practice-net-d",
    "title": "非官方补充练习（残卷整理）",
    "source": "《计算机网络》2013年二卷合一答案(终极版).pdf 后半部分；仅保留可核实的填空原题6、8、12及问答1～5，原卷不完整。",
    "answerSource": "非官方练习题；参考答案与解析由本站独立整理，非官方答案",
    "meta": "8 题 · 非官方 · 非完整卷",
    "sections": [
      {
        "title": "一、填空题（可辨认题目）",
        "short": "填空",
        "questionIds": [
          "practice-net-d-f1",
          "practice-net-d-f2",
          "practice-net-d-f3"
        ]
      },
      {
        "title": "二、问答题（可辨认题目）",
        "short": "问答",
        "questionIds": [
          "practice-net-d-e1",
          "practice-net-d-e2",
          "practice-net-d-e3",
          "practice-net-d-e4",
          "practice-net-d-e5"
        ]
      }
    ],
    "questions": [
      {
        "kind": "fill",
        "question": "TCP/UDP 伪首部参与计算____。",
        "answer": "校验和｜运输层校验和｜检验和",
        "explanation": "伪首部包含源与目的 IP、协议号和运输层长度等相关信息，用于校验，不实际作为运输层报文首部发送。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-tcp-h2",
            "text": "TCP 首部字段"
          }
        ],
        "id": "practice-net-d-f1"
      },
      {
        "kind": "fill",
        "question": "10 个站点分别独占一台 10 Mbit/s 以太网交换机的 10 Mbit/s 端口，交换容量充足时，每个站的端口速率为____ Mbit/s。",
        "answer": "10",
        "explanation": "交换机的每端口带宽通常独立，不按 10 个站点均分；全双工双向各 10 Mbit/s。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "以太网扩展"
          }
        ],
        "id": "practice-net-d-f2"
      },
      {
        "kind": "fill",
        "question": "网络协议的三个要素是____、____和____。",
        "answer": "语法、语义、同步｜语法、语义、时序｜语法、语义、定时",
        "explanation": "语法规定结构和格式，语义规定意义和动作，同步（时序）规定事件顺序和速率匹配。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-arch-h2",
            "text": "网络协议"
          }
        ],
        "id": "practice-net-d-f3"
      },
      {
        "kind": "essay",
        "question": "比较共享式以太网的 CSMA/CD 与传统固定时分复用 TDM，各有哪些优缺点？",
        "answer": "CSMA/CD 动态竞争共享信道，适合突发性数据通信；空闲站无需占用固定时隙，但高负载时可能发生碰撞和退避，时延不确定。固定 TDM 预先分配周期性时隙，避免时隙间冲突，服务较可预测，但空闲站时隙可能浪费。",
        "explanation": "固定 TDM 与统计时分复用需区分；现代全双工以太网无碰撞。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-supp-csma",
            "text": "CSMA 与介质访问"
          },
          {
            "deck": 3,
            "sec": "sec-ch3-basic-h2",
            "text": "信道与传输"
          }
        ],
        "id": "practice-net-d-e1"
      },
      {
        "kind": "essay",
        "question": "<p>给定如下路由表：</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>子网掩码</th><th>下一跳</th></tr></thead><tbody><tr><td>128.96.39.0</td><td>255.255.255.128</td><td>接口 0</td></tr><tr><td>128.96.39.128</td><td>255.255.255.128</td><td>接口 1</td></tr><tr><td>128.96.40.0</td><td>255.255.255.128</td><td>R2</td></tr><tr><td>192.4.153.0</td><td>255.255.255.192</td><td>R3</td></tr><tr><td>默认（0.0.0.0/0）</td><td>0.0.0.0</td><td>R4</td></tr></tbody></table><p>分别判断目的地址 128.96.39.10、128.96.40.12、128.96.40.151 的下一跳，并写出匹配依据。</p>",
        "answer": "① 128.96.39.10 与 /25 掩码按位与为 128.96.39.0，接口0。② 128.96.40.12 与 /25 掩码按位与为 128.96.40.0，R2。③ 128.96.40.151 与 /25 掩码按位与为 128.96.40.128，未命中具体表项，R4。",
        "explanation": "/25 的末字节掩码为 128，范围为 0–127 与 128–255；选择匹配的最长前缀，均不匹配时才使用默认路由。原资料写收到5个分组但仅列出3个目的IP；本站仅保留可核实的3项，不虚构缺失地址。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 分组转发"
          }
        ],
        "id": "practice-net-d-e2"
      },
      {
        "kind": "essay",
        "question": "比较 IP、ARP、RARP 和 ICMP 的功能。",
        "answer": "IP 负责逻辑寻址及尽最大努力的分组交付；ARP 由本链路 IPv4 地址解析 MAC；RARP 是根据硬件地址获取 IPv4 地址的历史协议，已基本被 BOOTP/DHCP 取代；ICMP 负责 IP 差错报告和查询，例如目的不可达、超时及回显请求/应答。",
        "explanation": "ICMP 封装于 IP 内，但不保证所有差错都产生 ICMP；ARP 与 RARP 并非普通 IP 数据报的上层载荷。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          },
          {
            "deck": 6,
            "sec": "sec-ch6-arp-h1",
            "text": "ARP"
          },
          {
            "deck": 2,
            "sec": "sec-ch2-supp-rarp",
            "text": "RARP（补充）"
          }
        ],
        "id": "practice-net-d-e3"
      },
      {
        "kind": "essay",
        "question": "比较电路交换与分组交换的优点及局限。",
        "answer": "电路交换先建立通路，资源在通信期间专用，传输时延和速率较稳定，适合连续数据；但建立连接需要时间，空闲时浪费资源。分组交换按分组统计共享链路，利用率高、可灵活路由，适合突发数据；但有首部开销、排队时延、拥塞及可能的丢包或乱序。",
        "explanation": "分组交换的可靠性不能一概而论；数据报与虚电路均属分组交换。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "数据交换"
          }
        ],
        "id": "practice-net-d-e4"
      },
      {
        "kind": "essay",
        "question": "比较传统集线器、透明网桥和二层以太网交换机的功能，并解释交换机的工作过程。",
        "answer": "集线器是物理层多端口中继器，共享冲突域，向其他端口重复信号；网桥和二层交换机工作在数据链路层，根据源 MAC 学习入端口，已知单播查表转发，未知单播和广播通常在所属 VLAN 内泛洪。交换机可看作高性能多端口网桥，各端口独立碰撞域；全双工端口不产生以太网碰撞。",
        "explanation": "网桥和普通交换机默认不隔离同一 VLAN 的广播域；VLAN 可逻辑划分广播域。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "以太网扩展"
          },
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "id": "practice-net-d-e5"
      }
    ]
  },
  {
    "id": "practice-net-2018-b",
    "title": "计算机网络 B 卷（2018 文件名，来源待核）",
    "source": "计算机网络2018-1-1-打印-缩印（参考答案）.doc；正文标注计算机网络(B)，未显示学校和学年，暂列非官方练习。",
    "answerSource": "文档附参考答案，本站核对并注明RIP等题的口径歧义。",
    "meta": "20 题 · 附综合图示 · 来源待核",
    "sections": [
      {
        "title": "一、填空题",
        "short": "填空",
        "questionIds": [
          "practice-net-2018-b-f1",
          "practice-net-2018-b-f2",
          "practice-net-2018-b-f3",
          "practice-net-2018-b-f4"
        ]
      },
      {
        "title": "二、选择题",
        "short": "单选",
        "questionIds": [
          "practice-net-2018-b-s1",
          "practice-net-2018-b-s2",
          "practice-net-2018-b-s3",
          "practice-net-2018-b-s4",
          "practice-net-2018-b-s5",
          "practice-net-2018-b-s6",
          "practice-net-2018-b-s7",
          "practice-net-2018-b-s8",
          "practice-net-2018-b-s9",
          "practice-net-2018-b-s10"
        ]
      },
      {
        "title": "三、RIP协议分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e1-1"
        ]
      },
      {
        "title": "四、TCP流量控制分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e2-1"
        ]
      },
      {
        "title": "五、网桥原理分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e3-1"
        ]
      },
      {
        "title": "六、交换机原理解答题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e4-1"
        ]
      },
      {
        "title": "七、IP数据封装分析题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e5-1"
        ]
      },
      {
        "title": "八、路由器原理解答题",
        "short": "综合",
        "questionIds": [
          "practice-net-2018-b-e6-1"
        ]
      }
    ],
    "questions": [
      {
        "id": "practice-net-2018-b-f1",
        "kind": "fill",
        "question": "网络体系结构中物理层以（____）为单位传输数据，数据链路层以（____）为单位传输数据。",
        "answer": "比特、帧",
        "explanation": "物理层传输比特流，数据链路层把网络层数据封装成帧后交给物理层发送，两者的协议数据单元不同。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-pdu",
            "text": "协议数据单元"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-f2",
        "kind": "fill",
        "question": "OSI/RM的网络层提供的两种服务分别是虚电路服务和（____）。",
        "answer": "数据报｜数据报服务",
        "explanation": "虚电路服务先建立逻辑连接，数据报服务不需要预先建立连接，分组可独立根据目的地址转发。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP 数据报服务"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-f3",
        "kind": "fill",
        "question": "RIP协议是一种基于（____）的路由选择协议。",
        "answer": "距离矢量算法｜距离向量算法",
        "explanation": "RIP采用距离向量算法，以跳数为度量，通过与邻居交换路由信息来更新路由表，16跳表示不可达。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-rip",
            "text": "RIP"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-f4",
        "kind": "fill",
        "question": "在TCP协议中，采用（____）来区分不同的应用进程。",
        "answer": "IP+端口号｜IP地址和端口号｜端口号",
        "explanation": "本机以端口分用，跨主机使用IP地址及端口定位；TCP连接由双方IP和端口组成四元组。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-overview",
            "text": "运输层"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-s1",
        "kind": "single",
        "question": "WINDOWS系统中，下列（　）命令用来显示主机当前的TCP/IP配置信息，包括IP地址与网卡硬件地址等信息。",
        "answer": "D",
        "explanation": "ipconfig /all可查看完整网络配置。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-address",
            "text": "IP 地址"
          }
        ],
        "options": [
          "route",
          "ping",
          "arp",
          "ipconfig"
        ]
      },
      {
        "id": "practice-net-2018-b-s2",
        "kind": "single",
        "question": "以下（　）不是CSMA/CD协议的主要内容。",
        "answer": "D",
        "explanation": "CSMA/CD包含载波侦听、多点接入和碰撞检测，属于共享介质访问控制；流量控制则协调发送与接收能力。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA/CD"
          }
        ],
        "options": [
          "碰撞检测",
          "多点接入",
          "载波监听",
          "流量控制"
        ]
      },
      {
        "id": "practice-net-2018-b-s3",
        "kind": "single",
        "question": "用来组建VLAN的设备是（　）。",
        "answer": "D",
        "explanation": "二层交换机支持基于端口等方式划分VLAN。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-vlan",
            "text": "VLAN"
          }
        ],
        "options": [
          "网关",
          "路由器",
          "集线器",
          "交换机"
        ]
      },
      {
        "id": "practice-net-2018-b-s4",
        "kind": "single",
        "question": "不同自治系统之间进行路由选择使用的路由协议是（　）。",
        "answer": "C",
        "explanation": "BGP在不同自治系统之间交换网络可达性信息，RIP和OSPF主要用于自治系统内部路由选择。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-routing",
            "text": "路由选择"
          }
        ],
        "options": [
          "RIP",
          "OSPF",
          "BGP",
          "ICMP"
        ]
      },
      {
        "id": "practice-net-2018-b-s5",
        "kind": "single",
        "question": "网络层及其以上使用的地址是（　）。",
        "answer": "B",
        "explanation": "IP地址属于网络层逻辑地址，用于跨网络寻址；MAC地址属于链路层，用于本地链路的帧交付。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-address",
            "text": "IP 地址"
          }
        ],
        "options": [
          "物理地址",
          "逻辑地址",
          "MAC地址",
          "硬件地址"
        ]
      },
      {
        "id": "practice-net-2018-b-s6",
        "kind": "single",
        "question": "使用CIDR技术把172.16.129.0/24、172.16.130.0/24、172.16.131.0/24、172.16.132.0/24汇聚成一个超网，汇聚后的网络地址和掩码是（　）。",
        "answer": "A",
        "explanation": "第三字节129～132的最长公共前缀为5位，总前缀21位；聚合还覆盖额外地址。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-cidr",
            "text": "CIDR"
          }
        ],
        "options": [
          "172.16.128.0/21",
          "172.16.128.0/22",
          "172.16.129.0/22",
          "172.16.129.0/21"
        ]
      },
      {
        "id": "practice-net-2018-b-s7",
        "kind": "single",
        "question": "私有地址用于配置公司内部网络，下面选项中，（　）不属于私有地址。",
        "answer": "C",
        "explanation": "私有172段为172.16.0.0/12，即第二字节16～31。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-address",
            "text": "IP 地址"
          }
        ],
        "options": [
          "172.16.2.3",
          "192.168.3.2",
          "172.32.10.2",
          "10.11.1.2"
        ]
      },
      {
        "id": "practice-net-2018-b-s8",
        "kind": "single",
        "question": "三次握手方法用于（　）。",
        "answer": "B",
        "explanation": "TCP建立连接通常通过SYN、SYN+ACK、ACK三次握手同步双方初始序号；释放连接通常使用四次挥手。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-connect",
            "text": "TCP 连接"
          }
        ],
        "options": [
          "传输层连接的释放",
          "传输层连接的建立",
          "传输层的拥塞控制",
          "传输层的流量控制"
        ]
      },
      {
        "id": "practice-net-2018-b-s9",
        "kind": "single",
        "question": "DNS的作用是（　）。",
        "answer": "C",
        "explanation": "DNS通过分布式命名系统提供域名到IP地址等记录的查询，ARP才负责本地链路的IPv4地址到MAC地址映射。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-dns",
            "text": "DNS"
          }
        ],
        "options": [
          "将物理地址翻译为逻辑地址",
          "为主机分配IP地址",
          "将主机域名翻译为IP地址",
          "访问FTP的应用程序"
        ]
      },
      {
        "id": "practice-net-2018-b-s10",
        "kind": "single",
        "question": "若信息码字为10111，生成多项式G(X)=X³+X+1，则计算出的CRC校验码为（　）。",
        "answer": "A",
        "explanation": "10111000除以1011，模2余数011。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "CRC"
          }
        ],
        "options": [
          "011",
          "111",
          "101",
          "001"
        ]
      },
      {
        "id": "practice-net-2018-b-e1-1",
        "kind": "essay",
        "question": "<p>假定网络中某路由器RA的路由表如图1所示，现在RA收到其邻居路由器RB发来的路由信息如图2所示。请根据RIP协议将RA更新后的路由表填写在图3中。</p><p>图1 RA的路由表</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>距离</th><th>下一跳</th></tr></thead><tbody><tr><td>Net1</td><td>3</td><td>RC</td></tr><tr><td>Net3</td><td>4</td><td>RF</td></tr><tr><td>Net4</td><td>3</td><td>RB</td></tr><tr><td>Net5</td><td>3</td><td>RE</td></tr></tbody></table><p>图2 RB发送的路由表（原文B标记保留）</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>距离</th></tr></thead><tbody><tr><td>Net1</td><td>3 B</td></tr><tr><td>Net2</td><td>4 B</td></tr><tr><td>Net3</td><td>6 B</td></tr><tr><td>Net4</td><td>4 B</td></tr></tbody></table><p>图3 RA更新后的路由表</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>距离</th><th>下一跳</th><th>理由</th></tr></thead><tbody><tr><td>Net1</td><td>____</td><td>____</td><td>____</td></tr><tr><td>Net2</td><td>____</td><td>____</td><td>____</td></tr><tr><td>Net3</td><td>____</td><td>____</td><td>____</td></tr><tr><td>Net4</td><td>____</td><td>____</td><td>____</td></tr><tr><td>Net5</td><td>____</td><td>____</td><td>____</td></tr></tbody></table>",
        "answer": "<p>原资料参考答案把图2距离视为已经加1后的候选距离：</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>距离</th><th>下一跳</th><th>理由</th></tr></thead><tbody><tr><td>Net1</td><td>3</td><td>RC</td><td>同距离，保留</td></tr><tr><td>Net2</td><td>4</td><td>RB</td><td>新路由</td></tr><tr><td>Net3</td><td>4</td><td>RF</td><td>旧路由更短</td></tr><tr><td>Net4</td><td>4</td><td>RB</td><td>相同下一跳，更新</td></tr><tr><td>Net5</td><td>3</td><td>RE</td><td>无新信息</td></tr></tbody></table><p>若图2是RB实际发送的原始距离（按题干字面），RA须再加1，此时Net2与Net4距离均为5，其余相同。原资料的题干与答案存在这一口径歧义。</p>",
        "explanation": "RIP收到邻居通告后加1；同下一跳更新，不同下一跳取更短。两种口径明确区分。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-rip",
            "text": "RIP"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-e2-1",
        "kind": "essay",
        "question": "<p>下图为TCP使用滑动窗口机制进行流量控制的一个实例。A向B单向发送数据，B通告rwnd=200字节，每个TCP报文段100字节，seq初始值为1。大写ACK是确认位，小写ack是确认号，请填写图中空缺内容。</p><figure class=\"fig\"><svg viewBox=\"0 0 820 465\" role=\"img\" aria-label=\"TCP 滑动窗口流量控制时序图\" style=\"width:100%;height:auto\"><text x=\"40\" y=\"22\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">A</text><text x=\"390\" y=\"22\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">B</text><path d=\"M40 35 V450 M390 35 V450\" stroke=\"var(--ink)\" stroke-dasharray=\"4 4\"/><text x=\"215\" y=\"52\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=1，DATA</text><line x1=\"40\" y1=\"60\" x2=\"390\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 55 L390 60 L381 65\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"64\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">A发送1～100</text><text x=\"215\" y=\"96\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=（____），DATA</text><line x1=\"40\" y1=\"104\" x2=\"390\" y2=\"104\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 99 L390 104 L381 109\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"108\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">发送101～200，还能发送（____）字节</text><text x=\"215\" y=\"140\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">ACK=（____），ack=（____），rwnd=300</text><line x1=\"390\" y1=\"148\" x2=\"40\" y2=\"148\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M49 143 L40 148 L49 153\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">还能继续发送（____）字节</text><text x=\"215\" y=\"184\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=201，DATA</text><line x1=\"40\" y1=\"192\" x2=\"390\" y2=\"192\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 187 L390 192 L381 197\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"196\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">发送201～300</text><text x=\"215\" y=\"228\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=（____），DATA</text><line x1=\"40\" y1=\"236\" x2=\"390\" y2=\"236\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 231 L390 236 L381 241\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"240\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">发送301～400</text><text x=\"215\" y=\"272\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=401，DATA</text><line x1=\"40\" y1=\"280\" x2=\"205\" y2=\"280\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M205 275 l10 10 M205 285 l10 -10\" stroke=\"var(--warn)\" stroke-width=\"2\"/><text x=\"604\" y=\"284\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">发送401～500，此报文丢失</text><text x=\"215\" y=\"316\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">ACK=1，ack=（____），rwnd=200</text><line x1=\"390\" y1=\"324\" x2=\"40\" y2=\"324\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M49 319 L40 324 L49 329\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"328\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">还能继续发送（____）字节</text><text x=\"215\" y=\"360\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=501，DATA</text><line x1=\"40\" y1=\"368\" x2=\"390\" y2=\"368\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 363 L390 368 L381 373\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"372\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">还能继续发送（____）字节</text><text x=\"215\" y=\"404\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">Seq=401，DATA</text><line x1=\"40\" y1=\"412\" x2=\"390\" y2=\"412\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><path d=\"M381 407 L390 412 L381 417\" fill=\"none\" stroke=\"var(--ink)\"/><text x=\"604\" y=\"416\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">重传序号（____）的数据</text></svg><p class=\"fig-cap\">TCP 滑动窗口流量控制时序图（根据参考答案文档重绘）</p></figure>",
        "answer": "按图中空格自上而下：101、0、1、201、300、301、401、100、0、401～500。<p>401～500 丢失后，接收端已累计确认到400，窗口右边界为601；发送方已发到500，所以还可发送501～600，共100字节。发送后剩余可用窗口为0，随后重传401～500。</p>",
        "explanation": "发送窗口上界为ack+rwnd（不包含上界），确认号为下一个期待字节。重传401～500不占用新序号。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-flow",
            "text": "TCP 流量控制"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-e3-1",
        "kind": "essay",
        "question": "<p>5个站分别连接在三个局域网上，并用网桥B1、B2连接。初始转发表均为空。各站依次发送下列帧，填写每次新增的转发表项与各网桥处理（转发、丢弃、登记）。</p><figure class=\"fig\"><svg viewBox=\"0 0 700 170\" role=\"img\" aria-label=\"三网段、B1/B2 网桥和五台主机\" style=\"width:100%;height:auto\"><line x1=\"30\" y1=\"68\" x2=\"670\" y2=\"68\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"201\" y=\"54\" width=\"58\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"230\" y=\"73\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">B1</text><rect x=\"426\" y=\"54\" width=\"58\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"455\" y=\"73\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">B2</text><text x=\"187\" y=\"52\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">端口1</text><text x=\"274\" y=\"52\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">2</text><text x=\"413\" y=\"52\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">1</text><text x=\"499\" y=\"52\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">2</text><line x1=\"70\" y1=\"68\" x2=\"70\" y2=\"108\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"46\" y=\"108\" width=\"48\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"70\" y=\"127\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H1</text><text x=\"70\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">MAC1</text><line x1=\"150\" y1=\"68\" x2=\"150\" y2=\"108\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"126\" y=\"108\" width=\"48\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"150\" y=\"127\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H2</text><text x=\"150\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">MAC2</text><line x1=\"345\" y1=\"68\" x2=\"345\" y2=\"108\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"321\" y=\"108\" width=\"48\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"345\" y=\"127\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H3</text><text x=\"345\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">MAC3</text><line x1=\"535\" y1=\"68\" x2=\"535\" y2=\"108\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"511\" y=\"108\" width=\"48\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"535\" y=\"127\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H4</text><text x=\"535\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">MAC4</text><line x1=\"625\" y1=\"68\" x2=\"625\" y2=\"108\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"601\" y=\"108\" width=\"48\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"625\" y=\"127\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H5</text><text x=\"625\" y=\"152\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">MAC5</text></svg><p class=\"fig-cap\">三网段、B1/B2 网桥和五台主机（根据参考答案文档重绘）</p></figure><table class=\"tbl\"><thead><tr><th>发送帧</th><th>B1站地址/端口</th><th>B2站地址/端口</th><th>B1处理</th><th>B2处理</th></tr></thead><tbody><tr><td>H4→H3</td><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>H2→H5</td><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>H5→H4</td><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>H1→H5</td><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>H3→H2</td><td>____</td><td>____</td><td>____</td><td>____</td></tr></tbody></table>",
        "answer": "<table class=\"tbl\"><thead><tr><th>发送帧</th><th>B1新增</th><th>B2新增</th><th>B1处理</th><th>B2处理</th></tr></thead><tbody><tr><td>H4→H3</td><td>MAC4/2</td><td>MAC4/2</td><td>登记、转发</td><td>登记、转发</td></tr><tr><td>H2→H5</td><td>MAC2/1</td><td>MAC2/1</td><td>登记、转发</td><td>登记、转发</td></tr><tr><td>H5→H4</td><td>—</td><td>MAC5/2</td><td>—</td><td>登记、丢弃</td></tr><tr><td>H1→H5</td><td>MAC1/1</td><td>MAC1/1</td><td>登记、转发</td><td>登记、转发</td></tr><tr><td>H3→H2</td><td>MAC3/2</td><td>MAC3/1</td><td>登记、转发</td><td>登记、丢弃</td></tr></tbody></table>",
        "explanation": "学习源MAC与入端口；已知目的同入端口则过滤，未知目的泛洪。未收到帧的网桥不学习。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-e4-1",
        "kind": "essay",
        "question": "<p>使用3台交换机连接4台计算机，配置基于端口的VLAN且确保同一VLAN通信正常，ARP缓存和交换机MAC表均为空。</p><figure class=\"fig\"><svg viewBox=\"0 0 780 255\" role=\"img\" aria-label=\"三台交换机及四台 PC 的 VLAN 拓扑\" style=\"width:100%;height:auto\"><line x1=\"155\" y1=\"60\" x2=\"390\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"390\" y1=\"60\" x2=\"625\" y2=\"60\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"109\" y=\"46\" width=\"92\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"155\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">Switch2</text><rect x=\"344\" y=\"46\" width=\"92\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"390\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">Switch1</text><rect x=\"579\" y=\"46\" width=\"92\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"625\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">Switch3</text><text x=\"220\" y=\"46\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/11</text><text x=\"328\" y=\"46\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/11</text><text x=\"452\" y=\"46\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/12</text><text x=\"565\" y=\"46\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/12</text><line x1=\"155\" y1=\"74\" x2=\"70\" y2=\"144\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"112.5\" y=\"111\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/1 VLAN2</text><rect x=\"42.5\" y=\"144\" width=\"55\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"70\" y=\"163\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC1</text><text x=\"70\" y=\"189\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.0.1/24</text><text x=\"70\" y=\"207\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">00A0.1111.1111</text><line x1=\"155\" y1=\"74\" x2=\"240\" y2=\"144\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"197.5\" y=\"111\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/2 VLAN3</text><rect x=\"212.5\" y=\"144\" width=\"55\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"240\" y=\"163\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC2</text><text x=\"240\" y=\"189\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.0.2/24</text><text x=\"240\" y=\"207\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">00B0.2222.2222</text><line x1=\"625\" y1=\"74\" x2=\"540\" y2=\"144\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"582.5\" y=\"111\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/1 VLAN2</text><rect x=\"512.5\" y=\"144\" width=\"55\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"540\" y=\"163\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC3</text><text x=\"540\" y=\"189\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.0.3/24</text><text x=\"540\" y=\"207\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">00C0.3333.3333</text><line x1=\"625\" y1=\"74\" x2=\"710\" y2=\"144\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"667.5\" y=\"111\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">f0/2 VLAN3</text><rect x=\"682.5\" y=\"144\" width=\"55\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"710\" y=\"163\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC4</text><text x=\"710\" y=\"189\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.0.4/24</text><text x=\"710\" y=\"207\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">00D0.4444.4444</text></svg><p class=\"fig-cap\">三台交换机及四台 PC 的 VLAN 拓扑（根据参考答案文档重绘）</p></figure><p>（1）补充Switch3配置命令。</p><pre class=\"code\">Switch3# ____\nSwitch3(config)#vlan 2\nSwitch3(config-vlan)#exit\nSwitch3(config)#vlan 3\nSwitch3(config-vlan)#exit\nSwitch3(config)#interface FastEthernet0/1\nSwitch3(config-if)# ____\nSwitch3(config-if)#exit\nSwitch3(config)#interface FastEthernet0/2\nSwitch3(config-if)# ____\n...\nSwitch3(config)# ____\nSwitch3(config-if)#switchport mode trunk</pre><p>（2）依次执行PC1 ping PC3、PC2 ping PC3、PC4 ping PC3，缓存不超时，给出Switch1、Switch2的MAC地址表。</p><table class=\"tbl\"><thead><tr><th>Switch1 MAC（后4位）</th><th>端口</th><th>Switch2 MAC（后4位）</th><th>端口</th></tr></thead><tbody><tr><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td><td>____</td><td>____</td></tr></tbody></table>",
        "answer": "<pre class=\"code\">configure terminal\nswitchport access vlan 2\nswitchport access vlan 3\ninterface FastEthernet0/12</pre><p>MAC表如下（MAC仅列后四位，实际按VLAN分别学习）：</p><table class=\"tbl\"><thead><tr><th>MAC</th><th>VLAN</th><th>Switch1端口</th><th>Switch2端口</th></tr></thead><tbody><tr><td>1111</td><td>2</td><td>f0/11</td><td>f0/1</td></tr><tr><td>2222</td><td>3</td><td>f0/11</td><td>f0/2</td></tr><tr><td>3333</td><td>2</td><td>f0/12</td><td>f0/11</td></tr><tr><td>4444</td><td>3</td><td>f0/12</td><td>f0/11</td></tr></tbody></table>",
        "explanation": "PC2和PC4属于VLAN3，无法直接ping VLAN2的PC3，但ARP广播仍可让交换机学习源MAC；PC1与PC3同VLAN可通信。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-vlan",
            "text": "VLAN"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-e5-1",
        "kind": "essay",
        "question": "<p>下图为捕获的以太网数据帧十六进制格式（不含前同步码和CRC码），左边为地址，阴影部分为TCP首部。</p><pre class=\"code\">0000  64 09 80 13 5d 4d 00 25 11 44 62 84 08 00 45 00\n0010  00 34 29 99 40 00 40 06 0c df c0 a8 01 75 68 19\n0020  da 15 <mark>10 42 01 bb f2 c2 46 3b 00 00 00 00 80 02</mark>\n0030  <mark>ff ff 1f d1 00 00 02 04 05 b4 01 03 03 00 01 01</mark>\n0040  <mark>04 02</mark></pre><p>阴影（从偏移 0x22 起）为 TCP 首部。</p><p>填写源MAC、目的MAC、帧总长（含CRC）、源IP和源端口、目的IP和目的端口、可能的应用层协议、SYN标志，以及报文用于连接建立还是释放。</p>",
        "answer": "<p>目的MAC：64:09:80:13:5D:4D；源MAC：00:25:11:44:62:84；帧长度66+4=70字节。源IP：192.168.1.117；源端口0x1042=4162；目的IP：104.25.218.21；目的端口0x01BB=443。可能为HTTPS。标志字节0x02，SYN=1、ACK=0，是连接建立请求。</p>",
        "explanation": "以太网首部14字节，IPv4首部0x45的IHL=5，即20字节，因此TCP从偏移34开始。IP总长度0x0034=52字节。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-header",
            "text": "IP 首部"
          }
        ]
      },
      {
        "id": "practice-net-2018-b-e6-1",
        "kind": "essay",
        "question": "<p>某校园网络拓扑如下，使用静态路由，未指明的掩码均为255.255.255.0。</p><figure class=\"fig\"><svg viewBox=\"0 0 780 270\" role=\"img\" aria-label=\"校园网 RA、RB、RC 静态路由拓扑\" style=\"width:100%;height:auto\"><line x1=\"100\" y1=\"56\" x2=\"390\" y2=\"56\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"390\" y1=\"56\" x2=\"680\" y2=\"56\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"68\" y=\"42\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"100\" y=\"61\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">RA</text><rect x=\"358\" y=\"42\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"390\" y=\"61\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">RB</text><rect x=\"648\" y=\"42\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"680\" y=\"61\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">RC</text><text x=\"100\" y=\"21\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.1.1/24</text><text x=\"100\" y=\"36\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/1</text><text x=\"390\" y=\"21\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">192.168.1.2/24</text><text x=\"390\" y=\"36\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/1</text><text x=\"496\" y=\"42\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">10.1.1.2/24 fa1/0</text><text x=\"680\" y=\"21\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">10.1.1.1/24</text><text x=\"680\" y=\"36\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/1</text><line x1=\"100\" y1=\"70\" x2=\"100\" y2=\"155\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"390\" y1=\"70\" x2=\"390\" y2=\"133\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"680\" y1=\"70\" x2=\"680\" y2=\"155\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"100\" y=\"101\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/0:172.16.1.1/24</text><text x=\"390\" y=\"101\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/0:172.17.1.1/24</text><text x=\"680\" y=\"101\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">fa0/0:172.18.1.1/24</text><rect x=\"68\" y=\"156\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"100\" y=\"175\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC1</text><rect x=\"350\" y=\"133\" width=\"80\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"390\" y=\"152\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">Switch0</text><rect x=\"648\" y=\"156\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"680\" y=\"175\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC3</text><text x=\"100\" y=\"200\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">172.16.1.2/24</text><text x=\"680\" y=\"200\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">172.18.1.2/24</text><line x1=\"390\" y1=\"161\" x2=\"310\" y2=\"208\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"390\" y1=\"161\" x2=\"470\" y2=\"208\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"278\" y=\"208\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"310\" y=\"227\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC2</text><rect x=\"438\" y=\"208\" width=\"64\" height=\"28\" rx=\"4\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"470\" y=\"227\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">PC0</text><text x=\"470\" y=\"252\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">172.17.1.2/24</text></svg><p class=\"fig-cap\">校园网 RA、RB、RC 静态路由拓扑（根据参考答案文档重绘）</p></figure><p>（1）PC0默认网关IP；（2）PC2可设置的IP范围；（3）给出RB路由表（目的网络采用 /24 形式，下一跳写IP或直连）。</p><table class=\"tbl\"><thead><tr><th>目的网络</th><th>下一跳 IP</th></tr></thead><tbody><tr><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td></tr><tr><td>____</td><td>____</td></tr></tbody></table><p>（4）不能使用缺省路由时补充RC命令；（5）补充RA静态默认路由命令。</p><pre class=\"code\">RC(config)#interface FastEthernet0/1\nRC(config-if)#ip address 10.1.1.1 255.255.255.0\nRC(config-if)#exit\nRC(config)#interface FastEthernet0/0\nRC(config-if)#ip address ____\nRC(config-if)#exit\nRC(config)#ip route 172.17.1.0 255.255.255.0 10.1.1.2\nRC(config)#ip route ____\nRC(config)#ip route ____\nRA(config)# ____</pre>",
        "answer": "<p>（1）172.17.1.1；（2）172.17.1.3～172.17.1.254（排除网关及PC0）。</p><table class=\"tbl\"><thead><tr><th>RB目的网络</th><th>下一跳</th></tr></thead><tbody><tr><td>192.168.1.0/24</td><td>直连</td></tr><tr><td>172.17.1.0/24</td><td>直连</td></tr><tr><td>10.1.1.0/24</td><td>直连</td></tr><tr><td>172.16.1.0/24</td><td>192.168.1.1</td></tr><tr><td>172.18.1.0/24</td><td>10.1.1.1</td></tr></tbody></table><p>（4）（5）填空：</p><pre class=\"code\">172.18.1.1 255.255.255.0\n192.168.1.0 255.255.255.0 10.1.1.2\n172.16.1.0 255.255.255.0 10.1.1.2\nip route 0.0.0.0 0.0.0.0 192.168.1.2</pre>",
        "explanation": "直连网络由接口配置建立；非直连静态路由指向可达下一跳。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "IP 转发"
          }
        ]
      }
    ]
  }
];

export default practicePapers;
