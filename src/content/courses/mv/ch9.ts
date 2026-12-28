/* 第 9 讲 实例识别 —— 依据「lecture 9 instance recognition」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch9: GenChapter = {
  id: 'deck9',
  no: '第9讲',
  title: '实例识别',
  subtitle: '视觉词汇与词袋模型 · 倒排文件与词汇树 · 空间验证（RANSAC / 广义霍夫）· 检索评价',
  lede:
    '<p>实例识别要回答「这张图里有没有这个具体的物体/地点」，并对视角、尺度、光照、遮挡保持稳健。本讲把图像检索类比成文本检索：先用聚类把局部描述子量化成视觉词汇，再用词袋模型总结整幅图像，用倒排文件加速查找；随后用空间验证排除「词汇碰巧相同」的误匹配，最后用精确率与召回率评价检索质量。整套系统的底层工具是第 7 讲的局部不变特征（SIFT 一类）与第 8 讲的局部特征匹配。</p>',
  toc: [
    { id: 'sec-mv9-problem', text: '9.1 实例识别的问题与难点', level: 2 },
    { id: 'sec-mv9-bow', text: '9.2 视觉词汇与词袋模型', level: 2 },
    { id: 'sec-mv9-index', text: '9.3 倒排文件与词汇树', level: 2 },
    { id: 'sec-mv9-verify', text: '9.4 空间验证：RANSAC 与广义霍夫', level: 2 },
    { id: 'sec-mv9-eval', text: '9.5 检索评价与应用', level: 2 },
    { id: 'sec-mv9-summary', text: '9.6 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv9-problem',
      heading: '9.1 实例识别的问题与难点',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>什么是实例识别：找的是「具体个体」</h3>
            <p>实例识别（instance recognition）要判断的是：<strong>数据库里哪些图像描绘的是同一个具体的个体</strong>——电影里的某只钟、某家店铺、某座地标建筑、某张海报，而不是「任意一张人脸」「任意一辆车」这种类别概念。它与通用类别识别（category recognition）的区别在于关注的焦点不同：类别识别关心「这一类东西长什么样」，允许同一类内外观差异很大；实例识别关心「两张图是不是同一个东西」，要求个体层面的同一，哪怕视角、距离、光照变了也应当能对上。</p>
            <p>课件给出两类典型例子。第一类是在电影中做视觉检索：在《土拨鼠之日》（Groundhog Day, 1993）这类影片里，用户框选画面中的一只钟或一处街景，系统要在整部电影的大量帧中找回出现同一物体的片段，即「Find this clock」「Find this place」。第二类是在海量网络图像中识别特定地标：给定查询图像中的某座桥或某个穹顶，在上百万张网络照片里找出拍同一地点的照片。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/landmark-web-retrieval.jpg" alt="黄框标出查询地标，周围是从海量网络照片中检索到的同一建筑照片" loading="lazy">
              <p class="fig-cap">图 9-1 地标检索示例：黄框标出查询目标，其余是从大量网络图像中检索到的同一地标照片（原课件 L9 第 20 页）</p>
            </figure>
            <p class="src-ai">与前面讲次的联系：本讲并不是重新发明一套特征提取方法。第 7 讲介绍的 SIFT 等局部不变特征，已经能在视角、尺度、旋转、光照变化下给出较稳健的局部描述子；第 8 讲的立体匹配讨论了如何在两幅图像之间找对应点。本讲把这些局部匹配能力放大到「一幅查询图 vs 数百万幅数据库图」的规模，核心问题变成：怎样表示图像、怎样建索引、怎样快速排除不可能的候选、怎样在高分候选里再做几何核对。</p>

            <h3>为什么难：变化来源与规模压力</h3>
            <p>实例识别的难点在于，同一物体在不同照片之间的差异可能非常大，而两张不同物体之间的像素差异有时反而更小。主要变化来源包括：</p>
            <div class="src-block src-ai">
            <ul>
              <li><strong>视角变化</strong>：正面、侧面、仰视、俯视看到的是物体的不同面，局部区域的位置关系会发生投影变形；</li>
              <li><strong>尺度变化</strong>：物体在画面中占的尺寸随距离改变，远看只是一小块纹理；</li>
              <li><strong>光照变化</strong>：白天、傍晚、室内灯光会改变颜色与明暗分布，阴影位置也不同；</li>
              <li><strong>遮挡与背景杂乱</strong>：目标被行人、车辆、其他物体挡住一部分，背景中又充满与目标无关的纹理。</li>
            </ul>
            </div>
            <p>局部不变特征对这些问题提供了第一层稳健性：只在小图像块上描述外观，不要求整幅图严格对齐。但规模压力随之而来：一幅图像通常有数千个特征点，数据库可能包含数百到数百万幅图。如果把查询图的每个描述子与数据库里每个描述子逐一比较，计算量随图像数和特征数线性膨胀，在线检索无法接受。因此必须设计高效的索引与检索结构。课件列举的可能方向包括：倒排文件（inverted file）、最近邻数据结构、kd 树、哈希（hashing）等；本讲重点展开倒排文件与层次化的词汇树。</p>

            <p class="src-ai">课件给出的匹配例子集中在两类真实场景：一是同一地点在不同时间、季节、天气下拍摄的照片，光照与枝叶状态变化明显；二是不同城市中外观相近的建筑，局部块容易误配。这些场景里，匹配成功依靠的是若干小图像块的对应，而不是整幅图整体对齐；一旦某幅图中目标只占局部区域，全局像素或整图直方图都会失效。</p>
            <p>从局部特征匹配到物体/地点识别，课件给出的基本管线是：检测兴趣点 → 为每个兴趣点计算局部描述子 → 在库中找描述子最近邻 → 用投票或索引汇总候选图像 → 几何核对后输出结果。局部匹配解决「小块长得像不像」，识别系统再在其上解决「整幅图是不是同一个体」。</p>
            <p class="src-ai">用一个量级估算说明暴力最近邻为何不可行：设查询图有 2,000 个描述子，数据库有 100 万幅图、每幅约 1,000 个描述子，暴力两两比较约需 2×10<sup>9</sup> 次距离计算，在线响应无法接受。工程上常用近似最近邻（ANN）折中：kd 树按维度递归划分空间，查询时只回溯少数相邻分支；哈希方法（如视觉词哈希、二进制编码）把相似描述子映射到相邻桶。近似最近邻牺牲少量召回换取数量级的提速，正是倒排文件与词汇树之外的另一类加速思路。</p>

            <h3>整体流程与本讲路线</h3>
            <p>一套典型的实例识别系统可以概括为四步：先从查询图像提取局部特征与描述子；再借助预建索引在数据库中检索出包含相似词汇的候选图像；接着对候选做空间验证，检查匹配点是否支持同一个几何变换；最后按相似度排序，返回通过验证的结果。图 9-2 给出了这条流程线。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="实例识别整体流程：特征提取、索引检索、空间验证、排序返回">
                <defs>
                  <marker id="mv9-arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="20" y="55" width="160" height="72" rx="10"/>
                    <rect x="210" y="55" width="160" height="72" rx="10"/>
                    <rect x="400" y="55" width="160" height="72" rx="10"/>
                    <rect x="590" y="55" width="150" height="72" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="100" y="82" font-weight="700">① 局部特征提取</text>
                    <text x="100" y="104" fill="var(--ink-2)" font-size="12">SIFT 等描述子</text>
                    <text x="290" y="82" font-weight="700">② 索引检索候选</text>
                    <text x="290" y="104" fill="var(--ink-2)" font-size="12">倒排文件 / 词汇树</text>
                    <text x="480" y="82" font-weight="700">③ 空间验证</text>
                    <text x="480" y="104" fill="var(--ink-2)" font-size="12">RANSAC / 霍夫投票</text>
                    <text x="665" y="82" font-weight="700">④ 排序返回</text>
                    <text x="665" y="104" fill="var(--ink-2)" font-size="12">按相似度输出</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.5" fill="none" marker-end="url(#mv9-arr1)">
                    <line x1="180" y1="91" x2="206" y2="91"/>
                    <line x1="370" y1="91" x2="396" y2="91"/>
                    <line x1="560" y1="91" x2="586" y2="91"/>
                  </g>
                  <text x="380" y="158" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">查询图 → 候选图像列表 → 通过几何核对的结果 → 排序后的检索结果</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-2 实例识别系统的整体流程（依课件原理重绘）：先提取局部特征，再用索引快速找候选，空间验证排除误匹配，最后排序返回</p>
            </figure>
            <div class="callout key">
              <p class="callout-h">本节要点</p>
              <ul>
                <li>实例识别找的是「同一个具体个体」，区别于关注类别共性的类别识别；</li>
                <li>主要干扰来自视角、尺度、光照、遮挡，而局部不变特征是应对这些变化的底层工具；</li>
                <li>规模上必须依靠索引加速，不能把查询图与数据库图逐一比较；</li>
                <li>系统主线：特征提取 → 索引检索 → 空间验证 → 排序返回。</li>
              </ul>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-mv9-bow',
      heading: '9.2 视觉词汇与词袋模型',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>从文本检索到视觉词汇</h3>
            <p>文本检索里有一个高效工具叫倒排索引：对每一个词，记录哪些文档出现了它，于是查「某个词出现在哪些页面」时不必翻遍所有文档。图像检索想借用同样的思路：我们希望知道「某个局部特征出现在哪些图像中」。问题在于，文本天然以词为单位，而图像的局部描述子是高维向量（例如 128 维 SIFT 向量），没有天然的离散标签。</p>
            <p>解决办法是对特征空间做<strong>量化</strong>：把连续的高维描述子映射成离散的标记，这些标记就称为<strong>视觉词汇</strong>（visual word）。具体做法是从大量图像中收集一批局部描述子，对它们做聚类（最常用的是 k-means），每个聚类中心就是一个原型词汇；一幅新图像里的每个局部区域，被分配给离它最近的聚类中心，也就得到了它对应的词汇编号。相似的局部块会落到同一个聚类附近，从而被同一个词汇表示。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/visual-word-patches.jpg" alt="五行图像块，每一行内的小块属于同一个视觉词汇" loading="lazy">
              <p class="fig-cap">图 9-3 同一视觉词汇对应的图像块集合：每行小块来自不同图像，外观相近因而被量化到同一词（原课件 L9 第 36 页，引自 Sivic &amp; Zisserman, ICCV 2003）</p>
            </figure>
            <p>这一思想在纹理表示中早有先例：<strong>texton</strong>（纹理基元）就是对一组图像的滤波响应做聚类得到的聚类中心，再用典型纹理元素的分布来描述纹理与材质（Leung &amp; Malik, 1999；Varma &amp; Zisserman, 2002）。视觉词汇可以理解为把同样的「聚类中心代表一类局部模式」的思路，从纹理滤波响应推广到了任意局部描述子空间。</p>

            <h3>聚类构造词典：k-means 手算算例</h3>
            <p class="src-ai">词典构建的典型流程：从训练图像中采样描述子 → 在描述子空间运行 k-means，得到 V 个聚类中心 → 新描述子按最近中心归入对应词汇。下面用一个二维小例子走一遍 k-means，便于理解「聚类中心成为词汇」的过程。设四个点 A=(2,2)、B=(3,1)、C=(6,6)、D=(7,7)，初始两个中心 c₁=(2,2)、c₂=(7,7)，距离用欧氏距离。</p>
            <div class="src-block src-ai">
            <ul>
              <li>各点到 c₁ 的距离：A=0，B≈1.41，C≈5.66，D≈7.07；到 c₂ 的距离：A≈7.07，B≈6.40，C≈1.41，D=0；</li>
              <li>按最近中心分配：A、B 归入 c₁，C、D 归入 c₂；</li>
              <li>更新中心：c₁=((2+3)/2, (2+1)/2)=(2.5, 1.5)，c₂=((6+7)/2, (6+7)/2)=(6.5, 6.5)；</li>
              <li>再分配一次：A、B 仍靠近 c₁，C、D 仍靠近 c₂，分组不再变化，迭代收敛。两个中心就代表两个视觉词汇。</li>
            </ul>
            </div>
            <p>词典构建时还要决定几件事：从哪里采样特征（采样策略：兴趣点、均匀网格或区域检测）；用什么聚类/量化算法（无监督聚类或自监督方式）；用什么语料库提供通用词汇；词汇表大小 V 取多少。<strong>词汇太少</strong>，不同局部模式被挤进同一个词，区分度不足；<strong>词汇太多</strong>，量化与索引成本高，而且很多词只在极少数图像出现，统计上很稀疏，反而不稳。实际系统常在数千到数十万个词之间取舍。</p>

            <h3>词袋直方图与图像相似度</h3>
            <p>得到每幅图的词汇集合后，用<strong>词袋模型</strong>（Bag of Words, BoW）总结整幅图像：统计每个词汇在这幅图里出现的次数，形成一个 V 维直方图（V 是词汇表大小）。名字里的「袋」强调：模型只保留每个词出现了多少次，不管这些词在画面中的位置和先后顺序，就像文本词袋忽略句子里词的语序一样。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="词袋模型流程：描述子点经聚类成为视觉词汇，再统计为直方图">
                <defs>
                  <marker id="mv9-arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="12.5">
                  <rect x="20" y="30" width="220" height="170" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="280" y="30" width="200" height="170" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="520" y="30" width="220" height="170" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <g fill="var(--ink-2)">
                    <circle cx="60" cy="150" r="4"/><circle cx="78" cy="120" r="4"/><circle cx="95" cy="158" r="4"/>
                    <circle cx="150" cy="80" r="4"/><circle cx="172" cy="100" r="4"/><circle cx="188" cy="70" r="4"/>
                    <circle cx="120" cy="170" r="4"/><circle cx="200" cy="150" r="4"/><circle cx="50" cy="90" r="4"/>
                  </g>
                  <g fill="none" stroke="var(--deck-accent)" stroke-width="1.6">
                    <circle cx="78" cy="143" r="9"/><circle cx="170" cy="83" r="9"/><circle cx="125" cy="162" r="9"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="130" y="218">描述子特征空间中的点</text>
                    <text x="380" y="218">聚类中心 = 视觉词汇</text>
                    <text x="630" y="218">词频直方图（V 维）</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.5" fill="none" marker-end="url(#mv9-arr2)">
                    <line x1="240" y1="115" x2="276" y2="115"/>
                    <line x1="480" y1="115" x2="516" y2="115"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <rect x="545" y="150" width="16" height="30"/>
                    <rect x="572" y="110" width="16" height="70"/>
                    <rect x="599" y="160" width="16" height="20"/>
                    <rect x="626" y="95" width="16" height="85"/>
                    <rect x="653" y="130" width="16" height="50"/>
                    <rect x="680" y="170" width="16" height="10"/>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-4 词袋模型流程（依课件原理重绘）：左侧描述子点被聚类成若干中心，新描述子归入最近中心，整幅图统计为词频直方图</p>
            </figure>
            <p>两幅图的相似度可以用词频向量的归一化内积（余弦相似度）衡量。设查询图直方图 q=[5, 1, 1, 0]，数据库图 d=[1, 8, 1, 4]，词汇表 V=4。点积 q·d=5×1+1×8+1×1+0×4=14；模长 ||q||=√(25+1+1)≈5.20，||d||=√(1+64+1+16)≈9.06；余弦相似度为 14/(5.20×9.06)≈0.30。余弦值越接近 1，两幅图的词频分布越接近；用最近邻搜索即可在数据库中找相似图像。</p>

            <h3>tf-idf 加权：压低随处可见的词</h3>
            <p>直接用词频统计还有一个问题：像「天空」「墙面」「树皮」这类局部模式在绝大多数图像里都出现，虽然次数多，却几乎不提供区分信息；反过来，只在少数图像出现的罕见词，反而对「是不是同一个体」有强指示。文本检索的标准做法是 <strong>tf-idf</strong>（term frequency – inverse document frequency，词频–逆文档频率）加权，图像检索直接借用了它。</p>
            
            <div class="formula">
              tf(w, d) = n(w, d) / Σ<sub>w</sub> n(w, d)；&nbsp;&nbsp; idf(w) = ln(N / df(w))；&nbsp;&nbsp; 权重 w<sub>wd</sub> = tf(w, d) · idf(w)
            </div>

            <p class="src-ai">其中 N 是数据库图像总数，df(w) 是出现词汇 w 的图像数，n(w,d) 是词 w 在文档 d 中出现的次数。数值算例：设 N=10 幅图，词 w₇ 在 8 幅图中出现，词 w₂₃ 只在 2 幅中出现；文档 d 中共 20 个词，w₇ 出现 5 次、w₂₃ 出现 2 次。tf(w₇)=5/20=0.25，idf(w₇)=ln(10/8)≈0.22，权重≈0.056；tf(w₂₃)=2/20=0.10，idf(w₂₃)=ln(10/2)≈1.61，权重≈0.161。可见常见词 w₇ 被明显降权，罕见词 w₂₃ 被保留更高权重。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="IDF 随文档频率下降的曲线：越常见的词逆文档频率越低">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="80" y1="200" x2="700" y2="200" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="80" y1="200" x2="80" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M80 30 C 110 60, 150 95, 179 109 C 260 140, 320 155, 374 161 C 450 170, 520 183, 570 187 C 620 191, 660 197, 700 200" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <g fill="var(--ink-2)">
                    <text x="390" y="232" text-anchor="middle">文档频率占比 df / N</text>
                    <text x="28" y="115" text-anchor="middle" transform="rotate(-90 28 115)">idf = ln(N / df)</text>
                    <text x="80" y="218" text-anchor="middle">0</text>
                    <text x="700" y="218" text-anchor="middle">1</text>
                  </g>
                  <circle cx="179" cy="109" r="5" fill="var(--deck-accent)"/>
                  <circle cx="570" cy="187" r="5" fill="var(--deck-accent)"/>
                  <text x="196" y="104" fill="var(--ink-2)">罕见词 idf 高</text>
                  <text x="470" y="180" fill="var(--ink-2)">常见词 idf 低</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-12 idf 随文档频率变化的曲线（依课件原理重绘）：词在库中出现的图像越多，逆文档频率越低，区分权重被压低</p>
            </figure>
            <p class="src-ai">再用一组词频向量练习余弦相似度。设查询图 q=[3, 2, 0, 1]，两幅候选图 d₁=[2, 3, 1, 0]、d₂=[0, 1, 4, 2]。q·d₁=3×2+2×3+0+0=12，||q||=√14≈3.74，||d₁||=√14≈3.74，cos(q,d₁)=12/14≈0.857；q·d₂=0+2+0+2=4，||d₂||=√21≈4.58，cos(q,d₂)≈4/(3.74×4.58)≈0.233。d₁ 与 q 的词汇分布更接近，排在 d₂ 前面。可见余弦相似度只看方向分布，不看词频绝对大小。</p>
            <p>词典在训练图像上一次性构建完成后，对数据库中每幅图像的每个局部区域归入最近的视觉词汇，统计成词频直方图；查询图像复用同一套词汇编号，不重新聚类。这样库内所有图像与查询图才处在同一个 V 维向量空间里，直方图之间才能直接比较。</p>
            <p class="src-ai">k-means 本身有几个实操要点：结果对初始中心敏感，可能落到不同局部最优，常用多组初值取内聚误差最小者；若某个簇在迭代中空掉，需要重新指派中心或剔除；词汇表大小 V 与描述子维度、训练样本量要匹配，样本不足时强行增大 V 会让大量词只出现一两次，统计不稳。在「为新描述子找最近中心」这一步，同样可以借助 kd 树或哈希做近似最近邻，而不必遍历全部 V 个中心。</p>

            <h3>优缺点、边界与失效场景</h3>
            <div class="callout tip src-block src-ai">
              <p class="callout-h">直观理解</p>
              <p>词袋模型像把一篇文章压缩成「每个词出现几次」的统计清单：读起来快、能快速比较两篇文章的话题是否接近，但它完全不关心句子结构。图像同理，词袋直方图能紧凑概括画面由哪些局部模式构成，却丢失了这些模式之间的位置关系。</p>
            </div>
            <p>课件总结的词袋模型优点包括：对几何变换、形变、视角变化有灵活性；能对图像内容做紧凑总结；为图像集合提供了统一的向量表示；在实践中检索效果很好。它的缺点同样明确：</p>
            
            <ul>
              <li><strong>基本模型忽略几何信息</strong>：两个词分布相似但位置关系完全不同的图，词袋可能给出高分，必须事后做空间验证，或通过后续特征编码补足；</li>
              <li><strong>前景与背景混合</strong>：当词袋覆盖整幅图时，背景纹理与目标物体的词汇混在同一直方图里，目标被背景稀释；</li>
              <li><strong>最优词汇表并不明确</strong>：V 取多少、用什么语料聚类、量化粒度如何，至今没有一套普适答案，常需按数据集调参。</li>
            </ul>

            <p class="src-ai">常见失效场景：重复纹理场景（成片墙面、瓦片、草地）中不同位置的局部块几乎相同，词汇区分度低；遮挡使目标描述子大量缺失，直方图被背景词主导；词表过大时每个词命中稀疏，相似度估计不稳。这些问题正是后面倒排索引规模优化、空间验证要处理的对象。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv9-index',
      heading: '9.3 倒排文件与词汇树',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>倒排文件索引：从词汇到图像编号</h3>
            <p>得到词汇表示之后，需要在数据库中快速找候选。<strong>倒排文件索引</strong>把数据库图像预先加载到索引中，建立「词汇 → 出现该词的图像编号列表」的映射。查询时：先提取查询图像的词汇，通过倒排索引直接取出共享这些词汇的数据库图像编号，再在这些候选之间比较词频或加权直方图。这样避免了把查询与数据库中每幅图逐一比较，只有共享词汇的图像才进入打分环节。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/inverted-file-index.jpg" alt="左侧三幅数据库图像标注出视觉词，右侧是词汇到图像编号的倒排表" loading="lazy">
              <p class="fig-cap">图 9-5 倒排文件索引示意：左图局部特征标注为视觉词，右侧表把每个词映射到包含它的图像编号（原课件 L9 第 40 页）</p>
            </figure>
            <p>效率收益在两种情况下最显著：词汇表较大，单个查询命中的词汇相对稀疏。此时大部分数据库图与查询没有共享任何词，倒排索引直接跳过它们；如果词表很小、每个词都出现在绝大多数图里，候选列表几乎退化成全库，索引节省的工作量就有限。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/query-inverted-lookup.jpg" alt="左侧新查询图像标出词 w7，右侧倒排表中词 7 对应图像 1 和 2" loading="lazy">
              <p class="fig-cap">图 9-13 新查询图像经倒排表查找：词 w₇ 命中图像 1、2，候选编号直接从倒排列表取出（原课件 L9 第 49 页）</p>
            </figure>
            <p class="src-ai">建表时，对数据库每幅图完成特征提取与词汇分配后，在每个词对应的列表里追加该图编号，并可顺带记录词频或 tf-idf 权重。查询时把查询图命中的各个词的候选列表取出，对列表中出现的图像编号累加权重得分；得分高的图进入下一环节。这一过程与文本检索「词 → 文档编号列表 → 累加词项权重」完全同构，只是词来自聚类量化的描述子。需要注意：倒排表只解决「快速找到共享词汇的候选」，不负责判断这些词汇在两幅图里是否处于一致的空间位置，后者留给 9.4 的空间验证。</p>
            <p>词汇树把倒排文件挂到每个节点上：每个节点关联自己的倒排表，内部节点的倒排表由其子节点倒排表拼接而成；表内记录经过该节点的图像编号，以及视觉词在对应图像中的词频。查询描述子沿树下行时，沿途节点倒排表中的图像被累加打分，而不是只在叶子层查表。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/tree-node-inverted-files.jpg" alt="词汇树各节点连接缩略图与倒排表，高亮路径节点标注图像编号与词频" loading="lazy">
              <p class="fig-cap">图 9-14 词汇树节点级倒排文件：节点表内记录图像编号与词频，内部节点表由子节点拼接（原课件 L9 第 61 页，引自 D. Nistér）</p>
            </figure>

            <h3>为什么需要词汇树：层次化聚类</h3>
            <p>当词汇表达到百万级时，即使是倒排索引，把查询词对应的候选列表逐条累加、再逐图比较词频也会很贵。<strong>词汇树</strong>（vocabulary tree，Nistér &amp; Stewénius, CVPR 2006）用层次化 k-means 把聚类组织成一棵树，让描述子在树上沿路径完成量化与检索，从而支持大规模词汇表。</p>
            <p>建树过程：对数据库图像提取区域（如 MSER 区域）并计算特征点描述子（例如 128 维 SIFT）；使用层次化 k-means 聚类构建词汇树——在每个结果量化单元上递归运行 k-means，直到达到最大层数 L（建议不超过 6 层）。树的每个节点是一个聚类质心，叶子节点就是视觉词汇；分支因子 k 表示每个节点分出多少个子节点（建议不超过 10）。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="词汇树层次结构：根节点逐层分支到叶子，查询描述子沿高亮路径下行">
                <defs>
                  <marker id="mv9-arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="12.5">
                  <g stroke="var(--ink-2)" stroke-width="1.3" fill="none">
                    <line x1="380" y1="40" x2="150" y2="120"/>
                    <line x1="380" y1="40" x2="300" y2="120"/>
                    <line x1="380" y1="40" x2="460" y2="120"/>
                    <line x1="380" y1="40" x2="610" y2="120"/>
                    <line x1="150" y1="120" x2="90" y2="210"/>
                    <line x1="150" y1="120" x2="200" y2="210"/>
                    <line x1="300" y1="120" x2="260" y2="210"/>
                    <line x1="300" y1="120" x2="340" y2="210"/>
                    <line x1="460" y1="120" x2="420" y2="210"/>
                    <line x1="460" y1="120" x2="500" y2="210"/>
                    <line x1="610" y1="120" x2="570" y2="210"/>
                    <line x1="610" y1="120" x2="650" y2="210"/>
                  </g>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3">
                    <circle cx="380" cy="40" r="16"/>
                    <circle cx="150" cy="120" r="14"/><circle cx="300" cy="120" r="14"/><circle cx="460" cy="120" r="14"/><circle cx="610" cy="120" r="14"/>
                  </g>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <circle cx="90" cy="210" r="10"/><circle cx="200" cy="210" r="10"/>
                    <circle cx="260" cy="210" r="10"/><circle cx="340" cy="210" r="10"/>
                    <circle cx="420" cy="210" r="10"/><circle cx="500" cy="210" r="10"/>
                    <circle cx="570" cy="210" r="10"/><circle cx="650" cy="210" r="10"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="2" fill="none">
                    <line x1="380" y1="40" x2="300" y2="120"/>
                    <line x1="300" y1="120" x2="260" y2="210"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <circle cx="300" cy="120" r="14"/>
                    <circle cx="260" cy="210" r="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="380" y="44">根</text>
                    <text x="150" y="124">节点</text><text x="460" y="124">节点</text>
                    <text x="90" y="236">叶子词</text><text x="260" y="236">叶子词</text>
                    <text x="500" y="236">叶子词</text><text x="650" y="236">叶子词</text>
                  </g>
                  <text x="380" y="272" fill="var(--ink-2)" text-anchor="middle" font-size="12">查询描述子从根出发，每层与 k 个子节点比较后选最近者下行（高亮路径），叶子即所属词汇</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-6 词汇树层次结构（依课件原理重绘）：节点为聚类质心，叶子为视觉词汇，查询沿最近分支逐层下行</p>
            </figure>

            <h3>查询路径与节点权重评分</h3>
            <p>在线查询阶段，每个描述子向量从根开始逐层传播：在每一层与该节点的 k 个子节点候选聚类中心比较，选择最近的一个继续下行，直到叶子。每层比较 k 个中心，总共约 kL 次比较；只要 k 不太大，这种逐层剪枝的查询非常高效。沿树下行的路径可以用一个整数编码，直接用于后续评分。</p>
            <p>数据库图像相对于查询的相关性，取决于双方描述子在词汇树中路径的相似程度。方案为树节点分配权重：设 m<sub>i</sub> 是查询中沿节点 i 路径经过的描述子数量，n<sub>i</sub> 是数据库图像中沿节点 i 路径经过的描述子数量，w<sub>i</sub> 是节点权重（常取 idf 风格的对数权重 w<sub>i</sub>=ln(N/N<sub>i</sub>)，N<sub>i</sub> 为经过该节点的图像数）。查询向量分量 q<sub>i</sub>=m<sub>i</sub>w<sub>i</sub>，数据库向量分量 d<sub>i</sub>=n<sub>i</sub>w<sub>i</sub>，两幅图的差异用归一化后的 L1 评分衡量：</p>
            
            <div class="formula">
              s(q, d) = || q / ||q||<sub>1</sub> − d / ||d||<sub>1</sub> ||<sub>1</sub>
            </div>

            <p>该式本质是距离：值越小越相似，排序时应取最小者；累计数据库中各图的评分后，差异最小的图像就是与输入最接近的图像。</p>
            <p class="quiz-note src-ai"><strong>勘误与辨析（词汇树检索）：</strong>原课件 L9 第 60 页把上述 L1 差异称为评分并写“得分最高”，旧稿沿用成“L1 归一化距离评分，得分最高者最相似”。该式本质是距离：越小越相似；若要使用“得分最高”的排序，应明确定义负距离等相似度变换。另，普通 k-means 最近中心使用平方欧氏距离，裸点积只在各中心等范数（或已归一化为余弦度量）时等价。参见 <a href="https://doi.org/10.1109/CVPR.2006.264">Nistér &amp; Stewénius, Scalable Recognition with a Vocabulary Tree (CVPR 2006)</a>。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>词汇树的量化是「逐层最近中心」，不是在最终叶子集合上做一次最近邻；父节点选错后，子节点再好也无法被回溯。另外，树内比较若使用点积加速，必须注意中心范数问题：平方欧氏距离展开后含中心范数项，只有各中心等范数或已按余弦归一化时，裸点积才与最近中心等价。</p>
            </div>
            <p class="src-ai">与扁平 k-means 词表对比：扁平做法把所有描述子一次分到 V 个中心，查询时要在 V 个中心里找最近者；词汇树则把 V 个叶子组织成层次，查询每层只比较 k 个中心，总比较量约 kL 而非 V。叶子数量近似为 k<sup>L</sup>：例如分支因子 k=10、层数 L=6 时，叶子可达 10<sup>6</sup> 量级，而单次查询只需约 10×6=60 次中心比较。代价是建树需要在训练数据上递归聚类，且量化误差会沿路径逐层累积；分支因子与层数过大时，树变深变宽，索引和内存占用也随之上升。</p>
            <p class="src-ai">再取一组参数估算：设 k=8、L=4，叶子数约 8<sup>4</sup>=4,096，单层每层比较 8 个中心，共约 8×4=32 次距离比较；若用扁平词典，同一个描述子要与 4,096 个中心逐一比较。规模扩大到 k=10、L=6 时叶子约百万级，比较量仍只有约 60 次，这就是层次结构支持大规模词表的关键。评分时节点频次取 t<sub>i</sub>=n<sub>id</sub>/n<sub>d</sub>，即该词在图像 d 中的词频，再乘节点权重累加。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv9-verify',
      heading: '9.4 空间验证：RANSAC 与广义霍夫',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>词袋高分不等于真匹配</h3>
            <p>词袋相似度高，并不等于两幅图真的描绘同一物体。两幅图可能共享大量视觉词汇——例如都含有大量「砖石纹理」「窗户」「穹顶」类词汇，词汇分布相似，却并非同一栋建筑；或者只有一部分匹配在几何上是一致的，其余匹配来自背景杂波。课件中的对比图显示：查询图与数据库图之间画出了大量绿色匹配线，但这些匹配并非都对应同一几何结构。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/matches-before-verification.jpg" alt="查询图与数据库图之间画出大量绿色匹配线，尚未做几何一致性核对" loading="lazy">
              <p class="fig-cap">图 9-7 词袋相似度高的两幅图像之间存在大量匹配，但其中只有一部分在几何上一致（原课件 L9 第 68 页，引自 Ondřej Chum）</p>
            </figure>
            <p>因此需要<strong>空间验证</strong>：检查两图之间的匹配点是否支持同一个几何变换。如果大量对应点能被同一平移、仿射或投影变换解释，就接受该候选；否则即使词袋分数高，也判为误匹配。下面介绍两类基本策略：RANSAC 与广义霍夫变换。</p>

            <h3>最小二乘为何会被异常值破坏</h3>
            <p>先回顾为什么不能直接用最小二乘拟合。最小二乘让所有点到模型的误差平方和最小，异常值（outlier，不服从目标模型的点）离群很远，会把拟合结果整体拉偏；一个极端异常点造成的误差平方，可能压过一片正常点。实例识别中的匹配对应天然含有异常值：背景误匹配、重复纹理引起的错配都不服从目标变换，所以需要一种能「忽略异常值、只在正常点上拟合」的鲁棒方法。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch9/putative-matches-two-views.jpg" alt="同一建筑两幅视角照片之间的红绿匹配线，包含正确与错误对应" loading="lazy">
              <p class="fig-cap">图 9-15 两幅视角照片之间的候选匹配（putative matches）：其中既有服从同一几何变换的对应，也有背景误配（原课件 L9 第 85 页）</p>
            </figure>
            <p class="src-ai">几何核对在检索管线中的位置是「重排」：候选先按 BoW 词袋分数粗排，取排名靠前的若干幅进入验证；逐对估计候选模型并统计内点，内点多、变换稳定的候选再排到前面，未通过几何核对的高分候选被压低。也就是说，词袋分数负责召回候选，空间验证负责精确重排，两级配合而不是互相替代。</p>

            <h3>RANSAC 流程与迭代次数算例</h3>
            <p><strong>RANSAC</strong>（RANdom Sample Consensus，随机采样一致性）的思路是：异常值会破坏最小二乘拟合，那就随机抽取最小子集估计模型，再看有多少点与该模型一致（inliers，内点），保留内点最多的模型。以直线拟合为例，重复 N 次：</p>
            
            <ol>
              <li>随机均匀抽取 s 个点（直线 s=2）；</li>
              <li>用这 s 个点拟合直线模型；</li>
              <li>在全部点（含被抽中的点）中，统计到直线距离小于阈值 t 的内点；</li>
              <li>若内点数达到阈值 T<sub>inlier</sub> 个或更多，用所有内点重新拟合直线；</li>
              <li>保留内点数量最多的模型作为最终结果。</li>
            </ol>
            <figure class="fig">
              <img src="${MV_FIG}ch9/ransac-line-hypothesis.jpg" alt="随机抽取两个红点后由两点假设一条直线模型，散点散布在直线周围" loading="lazy">
              <p class="fig-cap">图 9-16 RANSAC 单次迭代：先随机抽取最小子集（红点），再由该子集假设一条直线模型（原课件 L9 第 77 页）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="RANSAC 示意：沿目标直线的内点与偏离直线的异常点">
                <g style="font-family:var(--font)" font-size="12.5">
                  <rect x="40" y="20" width="680" height="220" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="90" y1="190" x2="660" y2="60" stroke="var(--deck-accent)" stroke-width="2"/>
                  <g fill="var(--ink-2)">
                    <circle cx="120" cy="182" r="5"/><circle cx="170" cy="170" r="5"/><circle cx="220" cy="158" r="5"/>
                    <circle cx="270" cy="146" r="5"/><circle cx="320" cy="134" r="5"/><circle cx="370" cy="122" r="5"/>
                    <circle cx="420" cy="110" r="5"/><circle cx="470" cy="98" r="5"/><circle cx="520" cy="86" r="5"/>
                    <circle cx="570" cy="74" r="5"/><circle cx="620" cy="62" r="5"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <rect x="150" y="60" width="10" height="10"/><rect x="300" y="190" width="10" height="10"/>
                    <rect x="450" y="180" width="10" height="10"/><rect x="560" y="120" width="10" height="10"/>
                    <rect x="220" y="90" width="10" height="10"/><rect x="640" y="150" width="10" height="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="380" y="262">圆点为与候选直线一致的内点，方块为偏离直线的异常点；RANSAC 保留内点最多的模型</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-8 RANSAC 直线拟合示意（依课件原理重绘）：内点沿目标直线分布，异常点散布在周围，迭代中保留内点最多的拟合</p>
            </figure>
            <p class="src-ai">迭代次数不必拍脑袋定，可以按成功概率选取。设一次抽样抽到内点的概率为 w，最小样本数为 s，则 N 次采样至少成功一次的概率为 <code>P=1−(1−w<sup>s</sup>)<sup>N</sup></code>；给定目标成功率 p，可取 <code>N≥⌈ln(1−p)/ln(1−w<sup>s</sup>)⌉</code>。算例：直线拟合 s=2，内点比例 w=0.5，目标成功率 p=0.95，则 N≥ln(0.05)/ln(1−0.5²)=ln(0.05)/ln(0.75)≈10.4，即至少 11 次。若内点比例降到 w=0.2，N≥ln(0.05)/ln(1−0.04)≈73.4，即至少 74 次——内点越少，需要的采样次数增长很快。实际中也可在测出内点比例后自适应更新 N。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="RANSAC 所需迭代次数随内点比例下降的曲线，内点越少迭代次数增长越快">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="80" y1="200" x2="700" y2="200" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="80" y1="200" x2="80" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M119 44 C 140 80, 170 115, 196 133 C 230 150, 255 158, 274 164 C 310 172, 335 176, 351 178 C 390 183, 410 185, 429 186 C 470 189, 490 190, 506 191 C 540 193, 565 194, 584 194 C 620 195, 645 196, 661 196" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <g fill="var(--ink-2)">
                    <text x="390" y="232" text-anchor="middle">内点比例 w</text>
                    <text x="28" y="115" text-anchor="middle" transform="rotate(-90 28 115)">所需迭代次数 N</text>
                    <text x="80" y="218" text-anchor="middle">0.15</text>
                    <text x="700" y="218" text-anchor="middle">0.95</text>
                    <text x="68" y="200" text-anchor="end">0</text>
                    <text x="68" y="38" text-anchor="end">80</text>
                  </g>
                  <circle cx="119" cy="44" r="5" fill="var(--deck-accent)"/>
                  <circle cx="351" cy="178" r="5" fill="var(--deck-accent)"/>
                  <text x="135" y="40" fill="var(--ink-2)">w=0.2：约 74 次</text>
                  <text x="370" y="172" fill="var(--ink-2)">w=0.5：约 11 次</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-17 RANSAC 迭代次数与内点比例的关系（依课件原理重绘，s=2、p=0.95）：内点比例下降时迭代次数沿曲线快速上升</p>
            </figure>
            <div class="src-block src-ai">
            <pre class="code">输入：匹配点对集合 M，模型类型，内点距离阈值 t，目标成功率 p
重复 N 次：
  从 M 中随机抽取 s 个点对（s 由模型自由度决定）
  用这 s 对点拟合候选模型 θ
  统计距离小于 t 的内点集合 I
  若 |I| 超过当前最优，更新最优模型与内点集
用最优内点集合 I 重新拟合模型 θ*
输出：模型 θ* 与内点集合 I</pre>
            </div>

            <h3>变换模型：仿射、单应与基础矩阵</h3>
            <p>用于实例识别时，RANSAC 常在弱透视、近似正交相机或视角变化较小时拟合<strong>仿射变换</strong>来近似平面物体的投影；一般平面透视对应是 8 自由度的单应矩阵（homography），非平面场景则可用基础矩阵等模型。最小样本数随模型变化：直线 s=2；仿射变换至少需要 3 组非共线对应点；单应矩阵需要 4 组对应点。若找到至少 T<sub>inlier</sub> 个内点支持的变换，就认为验证成功。</p>
            <p>课件还用平移场景说明几何核对的直观含义：同一建筑在两幅图中整体平移时，正确对应点的平移向量基本一致，错误对应的向量则散乱分布；把这些向量在参数空间投票，票数集中的位移与方向就是候选平移，支持该平移的对应点即为内点。视角变化稍大时再升级到仿射或单应模型，思路相同：先估计最小模型，再用内点数量判断是否成立。</p>
            <p class="quiz-note src-ai"><strong>勘误与辨析（RANSAC 迭代次数与模型条件）：</strong>旧稿把迭代次数和内点阈值都记作 N，并漏掉了迭代次数的概率公式与仿射近似的限定条件。原课件第 84 页写明仿射近似适用于“大致正交摄像机”；平面物体在一般透视视角下的两视图关系是单应矩阵（homography），不是仿射。RANSAC 只以概率保证成功，不能保证必得正确模型。参见 <a href="https://doi.org/10.1145/358669.358692">Fischler &amp; Bolles (CACM 1981)</a>、<a href="https://doi.org/10.1017/CBO9780511811685">Hartley &amp; Zisserman《Multiple View Geometry》</a>。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>RANSAC 的成功率是概率意义上的：抽样次数不足时可能始终没抽到「干净样本」，得到次优模型；内点阈值 t 太小会漏掉真实对应，太大会把异常点拉进模型。它对高维参数空间较友好，但每次迭代都要扫描全部点检查内点，对应点很多时单轮成本不低。</p>
            </div>

            <h3>广义霍夫变换：在参数空间投票</h3>
            <p><strong>广义霍夫变换</strong>（Generalized Hough Transform, GHT）提供另一种验证思路：如果使用对尺度、旋转、平移不变的局部特征，那么每个特征匹配都会给出一个关于物体位置、尺度、方向的对齐假设；单个匹配生成的假设可能不可靠，于是让每个匹配在霍夫空间中为该假设投票，票数足够多的参数组合被接受。</p>
            <p>课件给出 Lowe 系统的细节（Lowe, SIFT, IJCV 2004）：训练阶段，对每个模型特征记录模型的二维位置、尺度和方向（相对于标准化特征框架）；测试阶段，让测试 SIFT 特征与模型特征之间的每个匹配在一个四维霍夫空间（位置 x、位置 y、尺度、方向）中投票。格子大小例如：方向 30 度一格、尺度因子 2 一档、位置为图像尺寸的 0.25 倍；每个维度为两个最接近的格子投票。找到至少三票的所有格子后，再做几何验证与最小二乘仿射估计，并搜索已经对齐一致的其他特征。</p>
            
            <table class="tbl">
              <thead><tr><th>方法</th><th>做法</th><th>复杂度与空间</th><th>适用场景</th></tr></thead>
              <tbody>
                <tr><td>RANSAC</td><td>最小子集估计模型 → 统计内点 → 保留内点最多者</td><td>每次迭代需检查所有点；适合高维参数空间</td><td>异常值多、模型参数维数较高</td></tr>
                <tr><td>广义霍夫</td><td>单个对应为所有一致参数投票，按票数累计</td><td>与对应数、投票格数线性；超过四维投票空间不可行</td><td>低维参数空间（≤4 维）、可容忍高比例异常值</td></tr>
              </tbody>
            </table>

            <p>两者的不确定性表示也不同：GHT 在模型参数空间中表达不确定性，RANSAC 在图像空间中检查支持点。实践中常先按 BoW 相似度排序做初步过滤，再用 RANSAC 或霍夫投票对靠前候选做几何核对。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv9-eval',
      heading: '9.5 检索评价与应用',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>精确率与召回率</h3>
            <p>检索质量用两个互补指标评价。<strong>精确率</strong>（precision）= 返回结果中相关图像数 / 返回图像总数；<strong>召回率</strong>（recall）= 返回结果中相关图像数 / 数据库中相关图像总数。前者衡量「找回来的里面有多少是对的」，后者衡量「库里所有该找的，找回来多少」。</p>
            <p class="src-ai">数值算例：数据库共 10 幅图，其中相关图像共 5 幅。若系统返回 6 幅，其中 4 幅相关，则 precision=4/6≈0.67，recall=4/5=0.80；若只返回排在最前的 3 幅且全部相关，则 precision=3/3=1.00，recall=3/5=0.60。可见放宽返回范围通常能提高召回，却会拉低精确率，两者一般此消彼长。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="精确率-召回率曲线：随召回率上升，精确率下降">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="80" y1="200" x2="700" y2="200" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="80" y1="200" x2="80" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M110 45 C 220 55, 320 100, 430 130 S 600 175, 680 185" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <g fill="var(--ink-2)">
                    <text x="390" y="235" text-anchor="middle">召回率 recall</text>
                    <text x="30" y="115" text-anchor="middle" transform="rotate(-90 30 115)">精确率 precision</text>
                    <text x="80" y="218" text-anchor="middle">0</text>
                    <text x="690" y="218" text-anchor="middle">1</text>
                    <text x="68" y="200" text-anchor="end">0</text>
                    <text x="68" y="38" text-anchor="end">1</text>
                  </g>
                  <circle cx="260" cy="82" r="5" fill="var(--deck-accent)"/>
                  <circle cx="520" cy="158" r="5" fill="var(--deck-accent)"/>
                  <text x="390" y="20" fill="var(--ink-2)" text-anchor="middle">precision–recall 曲线：召回升高时精确率通常下降</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-9 精确率–召回率曲线（依课件原理重绘）：不同方法可画成各自的 PR 曲线，比较曲线下覆盖范围</p>
            </figure>
            <p>把返回结果按相似度排序，依次取前 1、前 2、…… 幅计算 precision 与 recall，就能得到一条 precision–recall 曲线，用于比较不同特征、词表规模或加权方式。实例识别的目标是在保持较高召回的同时维持较高精确：既不要漏掉同地标照片，也不要把大量无关图片排到前面。</p>
            <p class="src-ai">评价一套检索系统时，通常先给定查询图像集合与预先标注好的相关图像表：每幅查询图对应库里哪些图是「同一目标」。系统返回排序后的候选列表后，按上面的定义逐档计算精确率与召回率。若要把多条 PR 曲线压缩成单一指标，常用平均精度（AP）一类的汇总量，即对不同召回档位下的精确率取平均；具体数据集还会区分「同类不同个体」「近景远景」等难度档位。需要强调：指标反映的是当前特征、词典、索引与验证组合的整体表现，换特征或换数据库后，PR 曲线需要重新测量，不能照搬一组数字。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="AP 计算示意：排序结果中相关位置标注各档精确率，取平均得到 AP">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="60" y="110" width="56" height="44" rx="6"/><rect x="124" y="110" width="56" height="44" rx="6"/>
                    <rect x="188" y="110" width="56" height="44" rx="6"/><rect x="252" y="110" width="56" height="44" rx="6"/>
                    <rect x="316" y="110" width="56" height="44" rx="6"/><rect x="380" y="110" width="56" height="44" rx="6"/>
                    <rect x="444" y="110" width="56" height="44" rx="6"/><rect x="508" y="110" width="56" height="44" rx="6"/>
                    <rect x="572" y="110" width="56" height="44" rx="6"/><rect x="636" y="110" width="56" height="44" rx="6"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <rect x="60" y="110" width="56" height="44" rx="6"/>
                    <rect x="188" y="110" width="56" height="44" rx="6"/>
                    <rect x="316" y="110" width="56" height="44" rx="6"/>
                    <rect x="508" y="110" width="56" height="44" rx="6"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="88" y="137">相关</text><text x="216" y="137">相关</text>
                    <text x="344" y="137">相关</text><text x="536" y="137">相关</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="88" y="178">P@1=1.00</text><text x="216" y="178">P@3=0.67</text>
                    <text x="344" y="178">P@5=0.60</text><text x="536" y="178">P@8=0.50</text>
                  </g>
                  <text x="390" y="60" fill="var(--ink-2)" text-anchor="middle">排序结果（左 → 右为排名先后），高亮为相关图像；AP 取各相关档位精确率的平均</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-18 AP 计算示意（依课件原理重绘）：相关结果排在第 1、3、5、8 位，逐档精确率取平均即该查询的平均精度</p>
            </figure>
            <p class="src-ai">手算算例：排序返回 10 个结果，其中相关图像 4 个，位于第 1、3、5、8 位。在每个相关结果出现的档位计算精确率：P@1=1/1=1.00，P@3=2/3≈0.67，P@5=3/5=0.60，P@8=4/8=0.50；AP 为这些档位精确率的平均：(1.00+0.67+0.60+0.50)/4≈0.69。mAP（平均精度均值）是多个查询 AP 的平均，用来整体比较两套特征或索引方案；单条 PR 曲线回答某个查询的表现，mAP 回答系统整体水平。</p>
            <p class="src-ai">指标使用上的常见误区：只看精确率会掩盖召回偏低的系统，只看召回率又可能被大量误配灌水；比较两套方法时应在同一查询集、同一标注下对比 PR 曲线或 mAP，而不是各自调整阈值后挑最优数字。候选数 K 同样影响结果：K 太小会漏掉正确目标，K 太大会让后续几何重排的计算压力明显增大，实际系统常在召回与重排成本之间折中取值。</p>
            <p>检索协议上，数据集通常划分为训练图像（用于构建词典与索引）、查询图像与对应的相关标注；评价时不允许查询图本身出现在训练库里，也不能用测试标注反过来调整词典。跨时间、跨视角的同类地点要分别标注，避免把「像但不是同一个体」的图算作相关。</p>

            <h3>典型应用与系统结构</h3>
            <p>课件列举的典型应用包括：</p>
            
            <ul>
              <li><strong>移动旅游指南</strong>：现场自我定位、物体/建筑识别、为照片或视频叠加增强信息（如亚琛大教堂一类的地标识别）；</li>
              <li><strong>大规模网络图像检索</strong>：从数万到数十万张网络照片中检索同一建筑或场景，并用框标出目标位置；</li>
              <li><strong>电影海报识别</strong>：手机拍照后在已索引的数万张海报中按图检索；</li>
              <li><strong>Video Google 式视频内物体检索</strong>：在视频帧集合中找回出现同一物体的片段（Sivic &amp; Zisserman, ICCV 2003）；查询可以是整帧，也可以是用户框选的一个局部区域，系统只统计该区域内的词汇参与匹配。</li>
            </ul>
            <figure class="fig">
              <img src="${MV_FIG}ch9/movie-poster-phone-retrieval.jpg" alt="手机拍摄电影海报后回传检索结果的 kooaba 演示页面" loading="lazy">
              <p class="fig-cap">图 9-19 手机拍摄海报后回传检索：移动端拍照 → 上传已索引海报库 → 匹配结果发回手机（原课件 L9 第 97 页，kooaba 演示）</p>
            </figure>

            <figure class="fig">
              <img src="${MV_FIG}ch9/large-scale-landmark-retrieval.jpg" alt="四组地标检索结果，每行一个目标，黄框标出检测到的目标位置" loading="lazy">
              <p class="fig-cap">图 9-10 大规模地标检索结果：四行分别对应不同查询目标，黄框标出各图中检测到的目标（原课件 L9 第 96 页，引自 Philbin, CVPR 2007）</p>
            </figure>
            <p>这些系统的共同结构正是本讲主线：局部特征提取 + 视觉词汇量化 + 倒排索引/词汇树检索 + 空间验证。词袋层先快速缩小候选范围，RANSAC 或霍夫投票再在几何层面确认同一性，最后按评分排序输出。</p>
            <p class="src-ai">移动端场景对系统还有额外约束：手机端算力与带宽有限，通常只负责拍照与提取描述子，索引库与重排放在服务端；端侧可以先做粗筛或只上传特征向量，减少传输量。旅游指南类应用还要在定位失败时用图像检索反推地点，因此地标检索的召回率比单帧精确率更优先，宁可多返回几幅候选再由几何核对过滤。</p>
            <p class="src-ai">从应用边界看，这套手工特征 + 词袋的范式适合目标有丰富局部纹理、视角变化不极端、数据库规模在数十万量级以内的场景；当目标缺乏重复纹理（纯白墙面、光滑表面）、视角接近正侧对转，或数据库达到亿级时，检索精度与效率都会遇到瓶颈。后续课程的深度学习表示会用卷积/Transformer 特征替代手工描述子，但「候选检索 → 几何或特征一致性核对 → 按指标排序」的系统骨架仍然保留。另外，实例识别常与地点识别、图像克隆检测、版权图查重等任务共用同一套检索评价思路：都需要先定义相关/不相关，再用精确率与召回率衡量排序列表质量。</p>
            <div class="callout tip src-block src-ai">
              <p class="callout-h">本节小结</p>
              <p>精确率回答「返回的对不对」，召回率回答「该找的漏没漏」；PR 曲线把两者随返回数量的变化画在一起，是比较检索方法的通用语言。落地系统时，先按业务要求确定可接受的精确率下限，再在该约束下争取更高召回，而不是只看单一分数。</p>
            </div>

            <h3>本讲作业与前后联系</h3>
            <p>本讲作业：编写伪代码实现一个基于 SIFT 的图像检索系统，并实现系统性能度量的评价；阅读 Sivic 与 Zisserman 的《Video Google: A Text Retrieval Approach to Object Matching in Videos》（ICCV 2003）。从知识脉络看，本讲向前承接第 7 讲的局部不变特征与第 8 讲的局部匹配，向后衔接更复杂的物体/场景表示：当手工设计的局部特征与词袋被深度特征取代时，检索与验证的整体框架（量化表示、索引加速、几何核对、PR 评价）仍然沿用。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv9-summary',
      heading: '9.6 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="本讲知识地图：局部特征、视觉词汇、索引检索、空间验证与评价四个环节">
                <defs>
                  <marker id="mv9-arr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="20" y="45" width="160" height="120" rx="10"/>
                    <rect x="210" y="45" width="160" height="120" rx="10"/>
                    <rect x="400" y="45" width="160" height="120" rx="10"/>
                    <rect x="590" y="45" width="150" height="120" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="100" y="72">局部特征</text>
                    <text x="290" y="72">视觉词汇</text>
                    <text x="480" y="72">索引检索</text>
                    <text x="665" y="72">验证与评价</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle">
                    <text x="100" y="100">SIFT 描述子</text>
                    <text x="100" y="122">视角/尺度/光照稳健</text>
                    <text x="290" y="100">k-means 量化</text>
                    <text x="290" y="122">词袋直方图 · tf-idf</text>
                    <text x="480" y="100">倒排文件</text>
                    <text x="480" y="122">词汇树层次检索</text>
                    <text x="665" y="100">RANSAC · 广义霍夫</text>
                    <text x="665" y="122">精确率 · 召回率</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.5" fill="none" marker-end="url(#mv9-arr4)">
                    <line x1="180" y1="105" x2="206" y2="105"/>
                    <line x1="370" y1="105" x2="396" y2="105"/>
                    <line x1="560" y1="105" x2="586" y2="105"/>
                  </g>
                  <text x="380" y="205" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">链路：提取描述子 → 量化成词袋 → 索引找候选 → 几何核对 → 按 PR 指标排序返回</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-11 本讲知识地图（依课件原理重绘）：从局部特征到检索评价的完整链路，四个环节一一对应正文 9.1–9.5</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 210" role="img" aria-label="候选重排流程：词袋粗排取 Top-K，几何验证后按内点重排返回">
                <defs>
                  <marker id="mv9-arr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="20" y="55" width="130" height="72" rx="10"/>
                    <rect x="175" y="55" width="130" height="72" rx="10"/>
                    <rect x="330" y="55" width="130" height="72" rx="10"/>
                    <rect x="485" y="55" width="130" height="72" rx="10"/>
                    <rect x="625" y="55" width="115" height="72" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="85" y="84">① BoW 粗排</text>
                    <text x="240" y="84">② 取 Top-K</text>
                    <text x="395" y="84">③ 几何验证</text>
                    <text x="550" y="84">④ 内点计数</text>
                    <text x="682" y="84">⑤ 重排返回</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="85" y="106">词频/加权分</text>
                    <text x="240" y="106">高分候选</text>
                    <text x="395" y="106">RANSAC / 霍夫</text>
                    <text x="550" y="106">一致变换支持点</text>
                    <text x="682" y="106">通过核对者在前</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.5" fill="none" marker-end="url(#mv9-arr5)">
                    <line x1="150" y1="91" x2="171" y2="91"/>
                    <line x1="305" y1="91" x2="326" y2="91"/>
                    <line x1="460" y1="91" x2="481" y2="91"/>
                    <line x1="615" y1="91" x2="621" y2="91"/>
                  </g>
                  <text x="380" y="168" fill="var(--ink-2)" text-anchor="middle">粗排负责召回候选，几何核对负责精确重排，两级串联构成完整检索闭环</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 9-20 候选重排流程（依课件原理重绘）：词袋粗排后进入几何验证，按内点支持程度重新排序输出</p>
            </figure>

            <h4>自测题</h4>
            <div class="src-block src-ai">
            <ol>
              <li>实例识别与类别识别的目标有何不同？各举一个课件中的例子。</li>
              <li>词袋模型把一幅图像表示成什么？为什么说它「忽略几何信息」？这种忽略会带来什么问题？</li>
              <li>tf-idf 中 idf 项的作用是什么？为什么常见词要被降权？写出 tf 与 idf 的计算式。</li>
              <li>RANSAC 中「内点」和「异常点」分别指什么？若内点比例 w=0.4、最小样本数 s=2、目标成功率 p=0.95，至少需要多少次迭代？</li>
              <li>广义霍夫变换在几个维度的参数空间投票？为什么说它超过四维就不可行？它与 RANSAC 在不确定性表示上有何不同？</li>
              <li>词汇树相比扁平 k-means 词表，单次查询的中心比较次数如何随分支因子 k、层数 L 变化？写出叶子数与比较次数的关系。</li>
              <li>某查询返回 10 个结果，其中 4 个相关，位于第 1、3、5、8 位，求该查询的 AP。</li>
              <li>为什么词袋高分候选仍需空间验证？举出两类词袋无法区分、但几何核对可以区分的情形。</li>
            </ol>
            </div>

            <h4>参考答案</h4>
            <div class="src-block src-ai">
            <ol>
              <li>实例识别找「同一个具体个体」（同一只钟、同一座桥、同一栋地标），要求个体层面的同一；类别识别找「同一类东西」（任意人脸、任意车辆），允许类内外观差异。课件例子：电影中「Find this clock / Find this place」、海量网络照片中找同一地标。</li>
              <li>表示成 V 维词频（或 tf-idf 加权）直方图，只记录每个视觉词汇出现多少次，不记录位置与顺序。忽略几何意味着两图词汇分布相似但位置关系完全不同也可能得高分；必须事后用空间验证核对，且前景背景词汇会混在一起。</li>
              <li>idf 压低在数据库中随处可见、区分度低的词，提高罕见词的权重。tf(w,d)=n(w,d)/Σ n(w,d)；idf(w)=ln(N/df(w))，N 为图像总数，df(w) 为出现该词的图像数；词权重为 tf·idf。</li>
              <li>内点是与当前候选模型一致、距离小于阈值 t 的对应点；异常点是不服从目标模型的误匹配。N≥⌈ln(1−0.95)/ln(1−0.4²)⌉=⌈ln(0.05)/ln(0.84)⌉≈⌈17.2⌉=18 次。</li>
              <li>Lowe 系统在位置 x、位置 y、尺度、方向共四维霍夫空间投票。GHT 复杂度与投票格数线性相关，维度升高后格子数量组合爆炸，超过四维不可行；GHT 在模型参数空间表达不确定性，RANSAC 在图像空间中检查支持点（内点）。</li>
              <li>叶子数约为 k<sup>L</sup>，每层比较 k 个中心、共 L 层，单次查询比较量约 kL；扁平词典则要遍历全部 V 个中心。例如 k=8、L=4 时叶子约 4,096，比较量约 8×4=32 次，而非 4,096 次。</li>
              <li>相关位置为 1、3、5、8：P@1=1/1=1.00，P@3=2/3≈0.67，P@5=3/5=0.60，P@8=4/8=0.50；AP=(1.00+0.67+0.60+0.50)/4≈0.69。</li>
              <li>词袋只统计词频、忽略空间位置：两幅图包含同样的窗户、砖石词汇但布局不同，或前景与背景词汇混在同一直方图里，词袋仍可能给出高分。空间验证检查匹配点是否支持同一个平移、仿射或单应变换，把词汇碰巧相同的误匹配排除，再按内点支持程度重排。</li>
            </ol>
            </div>

            <h4>延伸阅读与动手练习</h4>
            <div class="src-block src-ai">
            <ul>
              <li>OpenCV 4.x 官方文档，可查阅特征检测与描述子匹配（SIFT、ORB、Brute-Force、FLANN）相关接口，动手做两幅图之间的对应点匹配：<a href="https://docs.opencv.org/4.x/">docs.opencv.org/4.x</a></li>
              <li>R. Szeliski,《Computer Vision: Algorithms and Applications》，书站提供公开章节 PDF，可查阅特征匹配与基于实例的识别章节：<a href="https://szeliski.org/Book/">szeliski.org/Book/</a></li>
              <li>Wikipedia: Bag-of-words model in computer vision，梳理视觉词汇、词袋直方图与 tf-idf 加权的来龙去脉：<a href="https://en.wikipedia.org/wiki/Bag-of-words_model_in_computer_vision">en.wikipedia.org · Bag-of-words model in computer vision</a></li>
              <li>Wikipedia: RANSAC，含算法流程、迭代次数公式与适用模型说明：<a href="https://en.wikipedia.org/wiki/Random_sample_consensus">en.wikipedia.org · Random sample consensus</a></li>
            </ul>
            </div>
            <div class="callout key">
              <p class="callout-h">本讲小结</p>
              <ul>
                <li>局部不变特征既可用于多视角几何匹配，也可用于查找物体与场景；</li>
                <li>词袋表示：量化特征空间得到离散视觉词汇，再按词汇分布总结整幅图像；</li>
                <li>倒排索引预先建立「词汇 → 图像」映射，词汇树用层次聚类支持大规模词表；</li>
                <li>匹配局部特征后必须做空间验证：鲁棒拟合方法包括 RANSAC 与广义霍夫变换；</li>
                <li>检索质量用精确率与召回率（PR 曲线）评价，目标是高召回同时保持高精确。</li>
              </ul>
            </div>`,
        },
      ],
    },
  ],
};

export default ch9;
