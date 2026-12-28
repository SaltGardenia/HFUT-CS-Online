/* 第 3 讲 边缘与二值图像分析 —— 依据「lecture 3 edge and binary image analysis」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch3: GenChapter = {
  id: 'deck3',
  no: '第3讲',
  title: '边缘与二值图像分析',
  subtitle: 'Canny 边缘 · Chamfer 距离与距离变换 · 阈值化 · 膨胀/腐蚀/开/闭 · 连通分量与区域属性',
  lede:
    '<p>上一讲得到的是图像梯度：本讲先把梯度变成可用的边缘曲线——Canny 检测器靠非最大抑制把宽脊削成单像素边缘，再用双阈值滞后把断续的弱边接回强边；随后解决「两条轮廓怎么比较」，用距离变换与 Chamfer 距离把形状匹配变成查表求和。后半讲进入二值图像分析：阈值化把灰度图变成前景/背景掩码，形态学算子清理噪声、填补孔洞，连通分量把像素聚成一个个斑点，区域属性再用面积、质心、边界框等描述每个斑点。</p>',
  toc: [
    { id: 'sec-mv3-chamfer', text: '3.1 Canny 边缘、Chamfer 距离与距离变换', level: 2 },
    { id: 'sec-mv3-binary', text: '3.2 二值图像与阈值化', level: 2 },
    { id: 'sec-mv3-morph', text: '3.3 形态学算子', level: 2 },
    { id: 'sec-mv3-cc', text: '3.4 连通分量与区域属性', level: 2 },
    { id: 'sec-mv3-self', text: '3.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv3-chamfer',
      heading: '3.1 Canny 边缘、Chamfer 距离与距离变换',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>从梯度到边缘：边缘检测的一般步骤</h3>
            <p>上一讲已经会用差分或高斯导数滤波器求图像梯度：梯度幅值大的位置对应灰度剧变，也就是边缘候选。但直接把幅值大于某个数的像素当成边缘，得到的往往是一条条又粗又断、夹杂噪声的「脊」，还不是能用于轮廓比较、目标识别的曲线。课件把主要边缘检测流程归纳为三步：<strong>平滑</strong>（抑制噪声，避免噪声被当成边缘）、<strong>边缘增强</strong>（用对比度滤波突出灰度剧变的位置）、<strong>边缘定位</strong>（在滤波器输出的局部最大值里判断哪些真的是边缘、哪些是噪声，再通过阈值与细化把宽脊削成单像素曲线）。</p>
            <p class="src-ai">直观上说，梯度幅值图像像一片起伏的山地：真正的边缘是山脊，噪声是零散的小土包。定位要做两件事——沿着山脊只保留最凸的那一点（细化），再决定一条山脊是否值得画出来（阈值）。本讲的二值分析也会反复用到同样的思路：先得到候选像素，再清理、再分组。</p>

            <h3>Canny 边缘检测器</h3>
            <p><strong>Canny 检测器</strong>是课件重点介绍的经典算法，按顺序包含四个环节：</p>
            <ul>
              <li><strong>高斯导数滤波</strong>：先用高斯平滑抑制噪声，再求梯度，同时得到每个像素的梯度幅值与方向；</li>
              <li><strong>非最大抑制（Non-Maximum Suppression, NMS）</strong>：沿着梯度方向检查像素是否为局部最大值，把较宽的渐变「脊」削成单像素宽度；</li>
              <li><strong>滞后阈值（hysteresis thresholding）</strong>：设高、低两个阈值，高于高阈值的是强边缘像素，介于两者之间的是弱边缘像素；</li>
              <li><strong>边缘链接</strong>：从强边缘像素出发做连通分量分析，弱边缘只有与强边缘连通才被保留为边缘，否则按噪声丢弃。</li>
            </ul>
            
            <p>非最大抑制的细节值得展开：梯度方向通常斜向 45° 一类角度，像素正上、正下、正左、正右的邻居并不正好落在梯度方向上，需要在两个插值邻居（课件中记为 p、r）之间比较幅值，只有当前像素比这两个插值邻居都大，才保留下来。这样每条脊只留最凸的一点。</p>
            <p><strong>滞后阈值为什么要用两个阈值</strong>：若只用一个阈值，噪声敏感与边缘断续难以兼得——阈值高则边缘断掉，阈值低则噪声上线。双阈值把像素分成强、弱两类：强边直接收下，弱边暂时挂起，再通过连通性判断它是不是强边的延续。课件示例中可以看到：经过细化后，某段边缘上的像素未能通过高阈值，若它与已确认的强边缘相连，滞后机制仍会把它续上。MATLAB 中对应 <code>edge(image, 'canny')</code>。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>非最大抑制不是「取邻域最大值」，而是沿梯度方向剔除脊上两侧的点；滞后阈值也不是「弱边一律丢弃」，弱边要靠与强边的连通关系决定去留。另外，Canny 输出的是<strong>低级边缘</strong>：它跟踪的是灰度剧变，并不理解物体轮廓；人眼看出的「感知轮廓」（如被遮挡物补全的边界）需要更高层的特征组合，Berkeley 分割数据库（BSDS）一类工作正是在向人类标注的边界学习哪种特征组合更接近「良好轮廓」。</p></div>

            <h3>Canny 流水线的中间结果</h3>
            <p>把 Canny 各环节串起来看，课件在 Lena 图像上依次给出了中间结果：原始灰度图先经高斯导数滤波得到梯度幅值图，幅值图上的边缘是一条条宽脊；非最大抑制沿梯度方向把宽脊削成单像素；再用低、高双阈值把像素分成弱边缘与强边缘，从强边缘出发连通分量分析，弱边只有与强边相连才保留，最后得到单像素宽度、连续的最终边缘曲线。理解这条流水线时，关键是分清每一步改变了什么：滤波改变的是幅值大小，NMS 改变的是边缘宽度，滞后阈值改变的是边缘取舍。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 180" role="img" aria-label="Canny 流水线五环节示意：原图、梯度幅值、非最大抑制、滞后阈值、最终边缘">
                <defs>
                  <marker id="mv3-r3-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="20" y="50" width="128" height="66" rx="10"/>
                    <rect x="176" y="50" width="128" height="66" rx="10"/>
                    <rect x="332" y="50" width="128" height="66" rx="10"/>
                    <rect x="488" y="50" width="128" height="66" rx="10"/>
                    <rect x="644" y="50" width="96" height="66" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="84" y="78">原始灰度图</text>
                    <text x="240" y="78">梯度幅值</text>
                    <text x="396" y="78">非最大抑制</text>
                    <text x="552" y="78">滞后阈值</text>
                    <text x="692" y="78">最终边缘</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="84" y="100">高斯平滑输入</text>
                    <text x="240" y="100">宽脊 · 幅值高</text>
                    <text x="396" y="100">削成单像素</text>
                    <text x="552" y="100">强/弱边分类链接</text>
                    <text x="692" y="100">连续曲线</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv3-r3-arr)">
                    <line x1="148" y1="83" x2="173" y2="83"/>
                    <line x1="304" y1="83" x2="329" y2="83"/>
                    <line x1="460" y1="83" x2="485" y2="83"/>
                    <line x1="616" y1="83" x2="641" y2="83"/>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-12 Canny 流水线五环节：滤波求幅值、NMS 削宽脊、双阈值链接弱边，逐步得到单像素连续边缘（依课件中间结果重绘）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch3/lena-original.jpg" alt="Canny 流水线所用的 Lena 灰度原图" loading="lazy">
              <p class="fig-cap">图 3-13 Canny 流水线输入的 Lena 灰度原图：后续梯度幅值、NMS 与滞后阈值都在这张图上依次处理（原课件 L3 第 5 页）。</p>
            </figure>

            <h3>模板匹配：图像块作为过滤器</h3>
            <p>课件在进入形状比较前回顾了滤波与模板匹配。给定一个场景图像和一个小模板（如「Where's Waldo」中的人物小块），把模板在场景上滑动，每个位置计算模板与对应图像块的相似性，响应最高的位置即检测结果。相似性的朴素形式是点积：模板与图像块逐元素相乘再求和，「最像过滤器」的区域响应最高。</p>
            <p>回顾掩码的两类属性有助于理解：<strong>平滑掩码</strong>元素为正、总和为 1，常量区域滤波后保持不变，掩码越大平滑越强，属于低通滤波；<strong>导数掩码</strong>正负号相反、总和为 0，在常量区域没有响应，只在高对比度处产生绝对值较高的响应。模板匹配用的是「图像块作为过滤器」，点积本身就是一种相关性度量。</p>

            <h3>形状匹配的动机：逐像素比较为什么不够</h3>
            <p>进入本讲主线：两个手写数字（如课件中 Belongie 等给出的两个「5」），逐像素位置比较差异可能很大，但人一眼就能看出形状相似。原因是书写存在平移、小幅变形与笔画粗细差异，像素级对齐并不反映形状层面的相似。我们需要一种对小幅形变、笔画位置抖动较宽容的形状距离。</p>
            <p><strong>Chamfer 距离</strong>把模板点集 T 与图像特征点集 I 都看成边缘点（或前景点）的集合，定义为模板上每个点到图像中最近特征点距离的平均值：</p>
            <div class="formula">d(T, I) = (1 / |T|) · Σ<sub>t∈T</sub> min<sub>i∈I</sub> || t − i ||</div>
            
            <p class="src-ai">它衡量的是「模板的每个点，离图像里某个特征有多近」，而不要求点与点一一对应。下面用一个小手算例子建立直觉：模板点 T = {(2,2), (2,4), (4,3)}，图像特征点 I = {(2,2), (3,4), (5,3)}。三个模板点到 I 的最近距离分别为 0、1、1，于是 d(T,I) = (0+1+1)/3 ≈ 0.67。若模板整体偏移，各点最近距离普遍增大，Chamfer 值随之上升；若图像上多出几条杂波边缘，只要模板点附近仍有对应特征，平均值不会被杂波显著拉高。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/dt-edge-map.jpg" alt="鼠标、钢笔、筷子等物体的边缘点图，作为距离变换的特征点集" loading="lazy">
              <p class="fig-cap">图 3-1 边缘点图：距离变换与 Chamfer 匹配使用的特征可以是边缘点或前景点（原课件 L3 第 30 页）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与辨析（Chamfer 匹配的边界）：</strong>原课件说的是容忍小幅形状变化与 clutter（杂波），旧稿把 clutter 改写成了“遮挡”。上述单向平均 <code>d(T,I)=1/|T|·Σ min||t−i||</code> 对<strong>图像侧多出的杂波</strong>较宽容，但模板自身的特征缺失或被遮挡时最近距离会变大，而且一般 <code>d(T,I)≠d(I,T)</code>，不满足严格度量公理；需要对称性时应另做双向 Chamfer。参见 <a href="https://doi.org/10.1016/S0734-189X(86)80047-0">Borgefors (1986)</a> 与 <a href="https://doi.org/10.1109/CVPR.2003.1211346">Thayananthan 等 (CVPR 2003)</a>。</p>

            <h3>距离变换：把最近邻搜索变成查表</h3>
            <p>按定义直接计算 Chamfer 距离，要为模板上每个点在图像点集中找最近邻，朴素实现是双重循环，开销很大。<strong>距离变换（Distance Transform, DT）</strong>为图像中每个像素 p 分配一个非负数值，表示 p 到图像中最近特征（边缘点、前景点等）的距离：</p>
            <div class="formula">D(p) = min<sub>f∈F</sub> dist(p, f)</div>
            
            <p>得到距离变换图后，Chamfer 距离退化为在距离图上对模板点采样求和：模板每个点直接查 D(t) 再平均，不再需要最近邻搜索。课件示例中，原图边缘处的距离值接近 0，远离边缘的位置距离值逐渐增大，热力图上冷色近、暖色远。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/dt-heatmap.jpg" alt="距离变换热力图：边缘附近为蓝色低值，远离边缘处为暖色高值" loading="lazy">
              <p class="fig-cap">图 3-2 距离变换热力图：位置处的数值表示该点距最近边缘点有多远（原课件 L3 第 30 页）。</p>
            </figure>
            <p class="src-ai"><strong>一维距离变换的两遍扫描</strong>可以手算验证。设长度为 8 的一维数组，特征点位于下标 1、3、6，其余位置初始化为无穷大：</p>
            <div class="src-block src-ai"><pre class="code"><code>初始化 D = [∞, 0, ∞, 0, ∞, ∞, 0, ∞]
前向 j = 1…7:  D[j] = min(D[j], D[j-1] + 1)
后向 j = 6…0:  D[j] = min(D[j], D[j+1] + 1)
前向后结果 = [∞, 0, 1, 0, 1, 2, 0, 1]
两遍完成后 = [1, 0, 1, 0, 1, 1, 0, 1]</code></pre></div>
            <p>前向一遍只继承左侧最近特征的距离，后向一遍再继承右侧最近特征的距离，两遍取小即得每个点到最近特征的 L1 距离。二维距离变换在此基础上先沿行做一维变换、再沿列做一维变换；若采用欧氏距离，需要专门的欧氏距离变换算法，不能简单地行列各加一遍 L1。MATLAB 中对应 <code>bwdist</code>。</p>
            <p class="src-ai">二维版本的两遍扫描可以对照一维理解：前向遍历从上到下、从左到右，每个像素只参考上方与左方已算出的邻居，继承其距离加一步长；后向遍历从下到上、从右到左，再参考下方与右方邻居。两遍之后，每个像素拿到的就是四个方向上最近特征的最小 L1 距离。课件示例中，黑色前景点在网格内取值为 0，其余格子按到最近黑点的距离逐层递增，前向与后向两步分别补全上左方向与下右方向的传播。需要注意：这套两遍扫描得到的是城区距离（L1）；若要得到欧氏距离，斜向步长应取 √2 而非 1，且标准算法需要在邻域内做更细致的比较。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/dt-2d-grid.jpg" alt="二维距离变换网格示例：前向与后向两遍扫描逐步填充距离值" loading="lazy">
              <p class="fig-cap">图 3-14 二维距离变换网格：前向遍历继承上方与左方邻居，后向遍历继承下方与右方邻居，特征点处取值为 0（原课件 L3 第 32 页）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="一维距离变换两遍扫描示意：初始化、前向、后向三行数组">
                <g style="font-family:var(--font)" font-size="13">
                  <text x="20" y="48" fill="var(--ink-2)">初始化（特征点为 0，其余为 ∞）</text>
                  <text x="20" y="118" fill="var(--ink-2)">前向一遍后</text>
                  <text x="20" y="188" fill="var(--ink-2)">后向一遍后（最终距离变换）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="180" y="26" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="240" y="26" width="60" height="34" fill="var(--deck-accent)"/>
                    <rect x="300" y="26" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="360" y="26" width="60" height="34" fill="var(--deck-accent)"/>
                    <rect x="420" y="26" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="480" y="26" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="540" y="26" width="60" height="34" fill="var(--deck-accent)"/>
                    <rect x="600" y="26" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="180" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="240" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="300" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="360" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="420" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="480" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="540" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="600" y="96" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="180" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="240" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="300" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="360" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="420" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="480" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="540" y="166" width="60" height="34" fill="var(--panel-2)"/>
                    <rect x="600" y="166" width="60" height="34" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="210" y="48">∞</text><text x="270" y="48" fill="#fff">0</text><text x="330" y="48">∞</text><text x="390" y="48" fill="#fff">0</text><text x="450" y="48">∞</text><text x="510" y="48">∞</text><text x="570" y="48" fill="#fff">0</text><text x="630" y="48">∞</text>
                    <text x="210" y="118">∞</text><text x="270" y="118">0</text><text x="330" y="118">1</text><text x="390" y="118">0</text><text x="450" y="118">1</text><text x="510" y="118">2</text><text x="570" y="118">0</text><text x="630" y="118">1</text>
                    <text x="210" y="188">1</text><text x="270" y="188">0</text><text x="330" y="188">1</text><text x="390" y="188">0</text><text x="450" y="188">1</text><text x="510" y="188">1</text><text x="570" y="188">0</text><text x="630" y="188">1</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-3 一维距离变换两遍扫描：前向继承左侧最近特征，后向继承右侧最近特征（依课件原理重绘）。</p>
            </figure>
            <p><strong>Chamfer 匹配的性质</strong>（课件口径）：实现廉价、匹配速度快，能容忍微小的形状变化与图像杂波；对尺度与旋转敏感，姿态变化时需要准备大量模板形状覆盖。早期行人检测等系统用过这类 Chamfer 匹配方案。它与后续讲的轮廓描述、形状上下文一脉相承，都是在「点集」层面比较形状，而不是比较灰度像素。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv3-binary',
      heading: '3.2 二值图像与阈值化',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>什么是二值图像</h3>
            <p><strong>二值图像</strong>只有两个像素值，分别表示前景与背景，用来标记感兴趣的区域。相比灰度图，二值图计算速度快、存储省，可用的处理技术简单，还能产生面积、质心这类紧凑的形状描述符；缺点是难以获得「干净」的轮廓，真实场景噪声常见，二值表示可能过于粗糙，而且丢失了灰度层次与三维信息。课件最后也把二值分析的优缺点并列列出：它是一条从灰度到形状描述的捷径，但前提是阈值化与清理做得足够好。</p>

            <h3>阈值化：从灰度矩阵到二值掩码</h3>
            <p>把灰度图像或中间矩阵变成二值掩码的过程叫<strong>阈值化</strong>：给定阈值 t，满足条件的像素置为前景（1），其余置为背景（0）。阈值化有用的前提是「感兴趣物体的强度分布与背景不同」。阈值可以作用在不同的中间结果上，课件给出四类典型例子：</p>
            <table class="tbl">
              <thead><tr><th>作用对象</th><th>判定式</th><th>寻找的目标</th></tr></thead>
              <tbody>
                <tr><td>梯度幅值</td><td><code>find(gradient_mag &gt; t)</code></td><td>强边缘像素（边缘检测的二值化）</td></tr>
                <tr><td>当前图与空背景之差</td><td><code>find(diff &gt; t)</code></td><td>背景减法中的运动/新增物体</td></tr>
                <tr><td>原始强度</td><td><code>find(im &lt; 65)</code></td><td>暗像素（如深色物体提取）</td></tr>
                <tr><td>色调范围</td><td><code>find(hue &gt; t1 &amp; hue &lt; t2)</code></td><td>特定颜色的像素</td></tr>
              </tbody>
            </table>
            
            <p class="src-ai"><strong>背景减法</strong>是阈值化最常见的落地场景之一：先采集一张没有运动目标的「空背景」参考图 B，逐像素求差分 d(x,y) = |f(x,y) − B(x,y)|，再对差分图取阈值，显著大于 t 的位置判为前景。课件示例中，差分图里只有行走的人及其周围少量反光残留被凸显，背景树木被压暗。实际部署时参考图需要定期更新，否则光照渐变、树叶摇动、摄像头漂移都会在差分图上留下成片残差；相邻两帧之间做帧间差分，可省去维护参考图，但目标内部容易出现空洞。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/background-subtraction.jpg" alt="背景减法差分图：行走的人被凸显，背景被压暗" loading="lazy">
              <p class="fig-cap">图 3-15 背景减法差分结果：与空背景显著不同的行走目标被阈值提取，其余背景像素压暗（原课件 L3 第 43 页）。</p>
            </figure>
            <p class="src-ai"><strong>颜色阈值</strong>通常不在 RGB 空间直接切：三个通道的亮度会随光照一起升降，分别阈值容易随曝光漂移。转入 HSV 一类颜色空间后，色调（hue）是绕色环的角度，对整体明暗较稳健；只在选定的 hue 区间内取前景，即可把红色、蓝色等特定颜色区域分离出来。阈值区间的宽窄由颜色纯度决定：饱和纯色可窄取，混入灰度的颜色要放宽区间。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="灰度直方图双峰与阈值位置示意：背景峰与前景峰之间的谷底作为分界">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="70" y1="190" x2="710" y2="190" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="70" y1="190" x2="70" y2="30" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <path d="M90 188 C 120 186, 130 80, 170 60 C 210 40, 230 120, 260 170 C 290 200, 330 186, 380 186 C 430 186, 450 70, 500 55 C 550 40, 580 120, 610 172 C 640 198, 680 188, 700 188" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <line x1="380" y1="40" x2="380" y2="190" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="6 5"/>
                  <text x="170" y="48" fill="var(--ink-2)" text-anchor="middle">背景峰（暗像素集中）</text>
                  <text x="500" y="43" fill="var(--ink-2)" text-anchor="middle">前景峰（亮像素集中）</text>
                  <text x="380" y="215" fill="var(--ink-2)" text-anchor="middle">阈值 t（两峰之间谷底）</text>
                  <text x="70" y="210" fill="var(--ink-2)">0</text>
                  <text x="690" y="210" fill="var(--ink-2)">255</text>
                  <text x="40" y="110" fill="var(--ink-2)" transform="rotate(-90 40 110)">像素数</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-16 灰度直方图双峰：背景与前景各聚成一团时，两峰之间的谷底是自然阈值位置；峰谷重叠越严重，阈值越难取。</p>
            </figure>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>阈值策略</th><th>做法</th><th>适用情形</th><th>主要风险</th></tr></thead>
              <tbody>
                <tr><td>全局阈值</td><td>整幅图共用一个 t</td><td>光照均匀、目标与背景灰度对比明显</td><td>光照渐变时一侧欠分割、另一侧过分割</td></tr>
                <tr><td>局部（自适应）阈值</td><td>把图像分成小块，各块按局部直方图或邻域均值取阈值</td><td>背景光照不均、阴影、渐变背景</td><td>小块过大失去自适应作用，过小易被纹理干扰</td></tr>
                <tr><td>差分/颜色阈值</td><td>先对背景差或 hue 区间打分，再阈值化</td><td>运动目标、特定颜色目标</td><td>参考图漂移、颜色随光照漂移</td></tr>
              </tbody>
            </table></div>
            <p class="src-ai">手算一个小例子：一行灰度值为 40、90、160、220，取阈值 t=100，规则为大于等于 t 置 1，则输出 0、0、1、1；若规则改为小于 t 置前景，则输出 1、1、0、0。可见阈值方向（大于/小于）、阈值大小与前景定义必须同时明确。阈值选择上，物体与背景灰度呈双峰分布时，两峰之间的谷底是自然的分界；灰度重叠严重时，全局阈值容易顾此失彼，可能需要分区域的自适应阈值。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/threshold-dark-pixels.jpg" alt="暗像素阈值化得到的二值掩码：白色前景为提取出的暗物体区域" loading="lazy">
              <p class="fig-cap">图 3-4 基于强度的阈值化：寻找暗像素后得到的二值掩码（原课件 L3 第 44 页）。</p>
            </figure>
            <div class="callout tip src-block src-ai"><p class="callout-h">直观理解</p><p>阈值化本质是一次「硬判决」：把连续的灰度压成非黑即白。判决之后，原图中灰度渐变的过渡带全部消失，因此阈值附近的像素对结果影响极大——这也是后续需要形态学清理与连通分量分组的根本原因。</p></div>

            <h3>阈值的选择与常见失败情形</h3>
            <p class="src-ai">把阈值化写成公式，设灰度图为 f(x,y)，阈值为 t，二值掩码 g(x,y) 为：</p>
            <div class="src-block src-ai"><div class="formula">g(x,y) = 1（前景），若 f(x,y) ≥ t；否则 g(x,y) = 0（背景）</div></div>
            <p class="src-ai">阈值 t 怎么选？最常用的依据是灰度直方图：若物体与背景的灰度各自聚成一团，直方图上出现两个峰，两峰之间的谷底就是较自然的分界。Otsu 方法是一种经典的自动阈值思路：遍历候选阈值，找使前景与背景两类之间方差最大、类内方差最小的划分；它不要求记住具体数值，只需理解「按灰度把像素分成最分得开的两组」。当物体与背景灰度重叠较多、或同一目标内部灰度渐变时，单一全局阈值容易顾此失彼，这时可以把图像分成若干小块分别取阈值（自适应阈值），或先做光照均匀化再阈值化。</p>
            <p>课件四类阈值输入背后是同一套思路：<strong>背景减法</strong>先存一张「空背景」参考图，逐像素求差，差分图上显著大于 t 的位置就是新出现的运动物体，常用于监控场景；<strong>颜色阈值</strong>通常在 HSV 一类颜色空间里限定色调（hue）区间，因为直接对 RGB 三个通道分别阈值会随光照明显漂移，而色调对亮度变化更稳健。强度阈值（如找暗像素）最简单，但只在目标与背景灰度对比明显时可靠。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>阈值化失败往往不是阈值大小选错，而是输入打分矩阵本身不可分：阴影、反光、渐变背景、相似颜色的相邻物体都会让直方图双峰消失。此时应先改善成像或换用边缘、颜色、运动等其他线索，而不是反复挪动阈值。二值掩码对阈值附近的像素极其敏感：阈值微调一格，边缘轮廓就可能多出一圈或少一圈，这也是形态学清理不可省略的原因。</p></div>
            <p class="src-ai">从流水线位置看，阈值化是把连续世界压成离散决策的关口：上游的滤波、增强质量直接决定掩码好坏，下游的形态学、连通分量都只能在这张掩码上修补，无法恢复已经被切掉的信息。因此做二值分析时，先确认直方图可分、输入线索可靠，再进入后续步骤，比在脏掩码上反复清理更有效。</p>

            <h3>阈值化之后的典型问题与分析流水线</h3>
            <p>课件在多处追问：如何处理「嘈杂」的二值输出？常见问题包括：前景区域内的<strong>孔洞</strong>、零散的<strong>超小碎片</strong>、本该分开的区域<strong>粘连</strong>在一起；反过来，也要把多个感兴趣区域划分开，完成计数并计算每个对象的更多特征。完整的二值图像分析基础步骤是一条流水线：</p>
            <figure class="fig">
              <svg viewBox="0 0 760 170" role="img" aria-label="二值图像分析流水线：阈值化、形态学清理、连通分量、区域属性">
                <defs>
                  <marker id="mv3-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="20" y="55" width="150" height="60" rx="10"/>
                    <rect x="215" y="55" width="150" height="60" rx="10"/>
                    <rect x="410" y="55" width="150" height="60" rx="10"/>
                    <rect x="605" y="55" width="135" height="60" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="95" y="80">阈值化</text>
                    <text x="290" y="80">形态学清理</text>
                    <text x="485" y="80">连通分量</text>
                    <text x="672" y="80">区域属性</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="95" y="100">灰度 → 掩码</text>
                    <text x="290" y="100">去噪 / 填洞 / 断粘连</text>
                    <text x="485" y="100">像素聚成斑点</text>
                    <text x="672" y="100">面积 / 质心 / 框</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv3-arr)">
                    <line x1="170" y1="85" x2="212" y2="85"/>
                    <line x1="365" y1="85" x2="407" y2="85"/>
                    <line x1="560" y1="85" x2="602" y2="85"/>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-5 二值图像分析流水线：阈值化 → 形态学清理 → 连通分量 → 区域属性（依课件步骤重绘）。</p>
            </figure>
            <p>本节先解决第一步「阈值化」；第三节讲第二步形态学清理（膨胀、腐蚀、开、闭）；第四节讲第三步连通分量与第四步区域属性。课件中阈值化的例子覆盖梯度图、背景差分、强度与颜色四类输入，正说明二值掩码可以挂在任何「打分矩阵」上——只要打分越高越可能是目标，就可以选一个阈值把它切成前景。</p>
            <p class="src-ai">从数据表示看，二值图像每个像素只取 0/1，存储时可以压缩成位图，遍历与比较都比灰度图快；正因为表示紧凑，面积、质心、边界框这些描述子才能直接从像素集合算出。但二值化丢掉了灰度层次：原图中一条柔和的阴影边界在掩码里变成硬边，目标内部的纹理也全部消失。因此课件把二值分析定位为「得到紧凑形状描述符」的中间层，而不是最终表示——识别与理解常常还要回到灰度、颜色或更高层特征。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv3-morph',
      heading: '3.3 形态学算子',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>结构元素与两个基本算子</h3>
            <p>形态学算子通过扫描<strong>结构元素</strong>（structure element）与二值图像之间的交集/并集操作来改变前景区域的形状，主要用于清理阈值化的结果。结构元素是各种形状、大小的掩码（方形、圆形、十字形等），它在图像上滑动，决定每个位置的前景如何变换。两个最基本的操作是<strong>膨胀</strong>与<strong>腐蚀</strong>。</p>
            <ul>
              <li><strong>膨胀（dilation）</strong>：若当前像素是前景，就把结构元素与输入图像做「或」（并集）运算。效果是扩展连通分量、增加前景、填补小孔洞，物体整体变大。</li>
              <li><strong>腐蚀（erosion）</strong>：只有结构元素非零条目覆盖的每个像素都是前景，才保留当前像素。效果是收缩特征、移除桥梁、分支与小噪声，物体整体变小。</li>
            </ul>
            
            <p>课件先给了一维例子便于理解：输入序列为 1 0 0 0 1 1 1 0 1 1，结构元素为三个 1 的滑动窗口。膨胀时，窗口覆盖范围内只要有一个前景，输出即置 1，于是孤立的 1 向两侧各长出一格，空隙被填上；腐蚀时，窗口内必须全为 1 才输出 1，于是边缘与细窄处被削掉。可以把膨胀想象成「前景向外长一圈」，腐蚀想象成「前景向内退一圈」。</p>
            <p class="src-ai">用集合观点看：膨胀是把结构元素的原点依次对准每个前景像素，把元素覆盖的位置并入前景，等价于前景与结构元素做并集；腐蚀则要求结构元素整体落在前景内部，其原点位置才保留。结构元素通常关于原点对称，但形状可以是方形、圆盘、十字或细长线段——元素形状决定了形态学「往哪个方向长、按哪个方向退」：圆盘元素近似各向同性，线段元素会沿其走向保留或消除细结构。</p>
            <p class="src-ai">一维腐蚀可以逐格验算：窗口滑到某个位置时，三格中只要出现一个 0，输出就是 0；因此长度不足三格的孤立前景段会被整段削去，只留下长度不小于窗口的部分。把这个结论推广到二维：比结构元素小的亮斑、细桥和毛刺会在腐蚀中消失，主体则向内收缩一圈。</p>

            <h3>二维手算算例</h3>
            <p class="src-ai">下面用一个 5×5 二值矩阵和 3×3 全 1 结构元素做二维手算。原图是居中的 3×3 实心块：</p>
            <div class="src-block src-ai"><pre class="code"><code>原图 B:            3×3 结构元素 S:
0 0 0 0 0          1 1 1
0 1 1 1 0          1 1 1
0 1 1 1 0          1 1 1
0 1 1 1 0
0 0 0 0 0</code></pre></div>
            <p class="src-ai"><strong>腐蚀</strong>：一个前景像素要保留，其 3×3 邻域必须全部是前景。块边缘像素的邻域含有背景格，被腐蚀掉；只有正中心像素的邻域全为前景，腐蚀结果只剩中心一个 1。<strong>膨胀</strong>：中心像素周围 3×3 邻域被置 1，把这个中心像素重新胀回 3×3 块。把腐蚀结果再胀回，得到的仍是原来的 3×3 块——这正是开操作保持主体形状的直观体现。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/dilation-before.jpg" alt="膨胀前面孔二值图：前景内部散布小孔洞与小碎块" loading="lazy">
              <p class="fig-cap">图 3-6 膨胀前的二值图：前景面孔内部带有孔洞和零散小碎块（原课件 L3 第 48 页）。</p>
            </figure>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>腐蚀不是「把前景颜色变深」，而是形状上的收缩；结构元素的形状决定被保留下来的细节方向——圆形元素近似各向同性地收缩，细长元素会保留与其方向相近的结构。腐蚀次数过多会把目标整体吃掉，膨胀次数过多会把相邻目标粘在一起。</p></div>

            <h3>开操作与闭操作</h3>
            <p>由膨胀与腐蚀组合出两个常用操作：</p>
            <ul>
              <li><strong>开操作（opening）= 先腐蚀后膨胀</strong>：移除小物体、细桥与毛刺，同时保持主体形状不变。课件示例中，圆盘形元素把细线和小圆点分开，开操作后线条被去除，只留下可计数的圆点。</li>
              <li><strong>闭操作（closing）= 先膨胀后腐蚀</strong>：填补小孔洞、弥合小裂缝，同时保持主体形状不变。课件示例中，闭操作把圆盘轮廓内的小空洞填掉，只保留大孔洞。</li>
            </ul>
            <figure class="fig">
              <img src="${MV_FIG}ch3/closing-before-after.jpg" alt="闭操作前后对比：左图小孔密布，右图小孔被填、大孔洞保留" loading="lazy">
              <p class="fig-cap">图 3-17 闭操作分离大小孔洞：圆盘形结构元素直径介于小孔与大孔之间，闭后小孔被填、大孔保留（原课件 L3 第 75 页）。</p>
            </figure>
            
            <figure class="fig">
              <img src="${MV_FIG}ch3/opening-circles-lines.jpg" alt="开操作前后对比：左图线条与圆点混杂，右图线条被去除只剩圆点" loading="lazy">
              <p class="fig-cap">图 3-7 开操作分离圆点与线条：先用圆盘形结构元素腐蚀去掉细线，再膨胀恢复圆点大小（原课件 L3 第 74 页）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="开操作与闭操作对偶关系框图：开为先腐后膨，闭为先膨后腐">
                <defs>
                  <marker id="mv3-r3-dual" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13">
                  <text x="60" y="55" fill="var(--ink-2)">开操作</text>
                  <rect x="150" y="30" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="380" y="30" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="225" y="60" fill="var(--ink)" text-anchor="middle" font-weight="700">腐蚀</text>
                  <text x="455" y="60" fill="var(--ink)" text-anchor="middle" font-weight="700">膨胀</text>
                  <line x1="300" y1="55" x2="377" y2="55" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv3-r3-dual)"/>
                  <text x="600" y="60" fill="var(--ink-2)">去除小物与毛刺</text>
                  <text x="60" y="145" fill="var(--ink-2)">闭操作</text>
                  <rect x="150" y="120" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="380" y="120" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="225" y="150" fill="var(--ink)" text-anchor="middle" font-weight="700">膨胀</text>
                  <text x="455" y="150" fill="var(--ink)" text-anchor="middle" font-weight="700">腐蚀</text>
                  <line x1="300" y1="145" x2="377" y2="145" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv3-r3-dual)"/>
                  <text x="600" y="150" fill="var(--ink-2)">填补小洞与裂缝</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-18 开/闭对偶关系：开操作先腐后膨去小物，闭操作先膨后腐填小洞，两算子交换腐蚀与膨胀的先后顺序。</p>
            </figure>
            <p class="src-ai">在膨胀、腐蚀、开、闭之外，形态学还常引出两类进阶操作，课件未展开，这里作为拓展理解：<strong>细化（骨架提取）</strong>反复剥去前景外层像素，把粗轮廓收成单像素宽的骨架，保留拓扑结构；<strong>击中击不中变换</strong>用一对互补结构元素同时匹配前景与背景的特定排布，用于定位端点、角点等形状模式。二者都建立在邻域全前景/全背景的判断之上，是腐蚀思想的延伸。</p>
            <p class="src-ai">灰度形态学也可以手算感受：把二值的「全前景才保留」换成邻域取值——膨胀取邻域灰度最大值，腐蚀取邻域最小值。对一块 3×3 灰度小块做最大值膨胀，亮细节被向外扩散；做最小值腐蚀，暗细节被向外扩散。开闭操作在灰度图上同样由这两个极值操作组合，分别去除亮小物与暗小洞。</p>
            <p>膨胀与腐蚀在一定意义上是对偶操作：对前景先膨胀再腐蚀（闭）与先腐蚀再膨胀（开）分别对付「洞」和「刺」。需要注意开操作与闭操作不满足交换律——先开后闭与先闭后开结果一般不同，实际顺序要按噪声形态决定：碎毛刺多先开，孔洞多先闭。结构元素的尺寸要介于「想去掉的细节」和「想保留的主体」之间：想去掉的碎片比元素小，想保留的主体比元素大。课件另给出灰度形态学的推广：灰度图像上膨胀取邻域最大值，腐蚀取邻域最小值，开闭操作同样由二者组合；最大值膨胀会提亮小的亮细节，最小值腐蚀会压暗暗细节。</p>
            <p class="src-ai">放到二值噪声的语境里看：阈值化后的小碎点相当于前景噪声，适合用开操作（先腐蚀去掉小点，再膨胀恢复主体）；前景内部的小孔洞相当于背景噪声，适合用闭操作（先膨胀填洞，再腐蚀缩回）。若碎点与孔洞同时存在，常先开后闭，必要时配合连通分量按面积筛掉残留小斑。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 270" role="img" aria-label="腐蚀、膨胀、开操作、闭操作效果对比示意">
                <g style="font-family:var(--font)" font-size="12.5" fill="var(--ink)">
                  <text x="20" y="30" fill="var(--ink-2)">原始前景（3×3 块）</text>
                  <text x="220" y="30" fill="var(--ink-2)">腐蚀：向内退一圈</text>
                  <text x="420" y="30" fill="var(--ink-2)">膨胀：向外长一圈</text>
                  <text x="600" y="30" fill="var(--ink-2)">开 = 腐后膨 / 闭 = 膨后腐</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="20" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="46" y="50" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="72" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="20" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="46" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="72" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="20" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="46" y="102" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="72" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="220" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="246" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="272" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="220" y="76" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="246" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="272" y="76" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="220" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="246" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="272" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="420" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="446" y="50" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="472" y="50" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="420" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="446" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="472" y="76" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="420" y="102" width="26" height="26" fill="var(--panel-2)"/>
                    <rect x="446" y="102" width="26" height="26" fill="var(--deck-accent)"/>
                    <rect x="472" y="102" width="26" height="26" fill="var(--panel-2)"/>
                  </g>
                  <text x="220" y="160" fill="var(--ink-2)">细刺与小碎片被去除</text>
                  <text x="420" y="160" fill="var(--ink-2)">小孔洞被填补、边缘变粗</text>
                  <text x="600" y="160" fill="var(--ink-2)">主体形状保持不变</text>
                  <text x="220" y="190" fill="var(--ink-2)">（只留邻域全前景的核心）</text>
                  <text x="420" y="190" fill="var(--ink-2)">（孤立点向四周扩展一格）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-8 形态学四算子效果对比：腐蚀收缩、膨胀扩展，开操作去小物，闭操作填小洞（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">工程上形态学常用于工业质检与目标提取：从阈值化后的零件图上去除毛刺和反光斑点，从车牌、文字二值图上填补笔画断裂，从监控掩码中合并被分割的运动区域。算子选择跟着噪声形态走：碎点用开，孔洞用闭，粘连先用腐蚀断开，再按连通分量取回目标。</p>
            <p>MATLAB 对应函数为 <code>imdilate</code>（膨胀）、<code>imerode</code>（腐蚀）、<code>imopen</code>（开）、<code>imclose</code>（闭），结构元素用 <code>strel</code> 构造。工程上典型顺序是：先开操作去掉小碎片与细桥，再按需要闭操作填补孔洞；若粘连严重，可先用腐蚀断开细颈，再做后续连通分量分析。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv3-cc',
      heading: '3.4 连通分量与区域属性',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>连通性：4 邻域与 8 邻域</h3>
            <p>清理后的二值图还需要把多个目标拆开，这就是<strong>连通分量</strong>：识别彼此连通的前景像素区域，并给每个区域一个标签。连通性先定义「哪些像素算邻居」：<strong>4 连通</strong>只看上下左右四个正方向；<strong>8 连通</strong>在此基础上再纳入四个对角方向。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 270" role="img" aria-label="4 邻域与 8 邻域对比：左侧四方向箭头，右侧八方向箭头，外加对角相连陷阱示意">
                <defs>
                  <marker id="mv3-conn-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13" fill="var(--ink)">
                  <text x="75" y="35" fill="var(--ink-2)">4 连通邻居</text>
                  <text x="315" y="35" fill="var(--ink-2)">8 连通邻居</text>
                  <text x="555" y="35" fill="var(--ink-2)">对角陷阱</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="60" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="90" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="120" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="60" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="90" y="85" width="30" height="30" fill="var(--deck-accent)"/>
                    <rect x="120" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="60" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="90" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="120" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="300" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="330" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="360" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="300" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="330" y="85" width="30" height="30" fill="var(--deck-accent)"/>
                    <rect x="360" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="300" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="330" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="360" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="540" y="55" width="30" height="30" fill="var(--deck-accent)"/>
                    <rect x="570" y="55" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="600" y="55" width="30" height="30" fill="var(--deck-accent)"/>
                    <rect x="540" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="570" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="600" y="85" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="540" y="115" width="30" height="30" fill="var(--deck-accent)"/>
                    <rect x="570" y="115" width="30" height="30" fill="var(--panel-2)"/>
                    <rect x="600" y="115" width="30" height="30" fill="var(--deck-accent)"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv3-conn-arr)">
                    <line x1="105" y1="100" x2="105" y2="62"/>
                    <line x1="105" y1="100" x2="105" y2="128"/>
                    <line x1="105" y1="100" x2="68" y2="100"/>
                    <line x1="105" y1="100" x2="142" y2="100"/>
                    <line x1="345" y1="100" x2="345" y2="62"/>
                    <line x1="345" y1="100" x2="345" y2="128"/>
                    <line x1="345" y1="100" x2="308" y2="100"/>
                    <line x1="345" y1="100" x2="382" y2="100"/>
                    <line x1="345" y1="100" x2="313" y2="68"/>
                    <line x1="345" y1="100" x2="377" y2="68"/>
                    <line x1="345" y1="100" x2="313" y2="132"/>
                    <line x1="345" y1="100" x2="377" y2="132"/>
                  </g>
                  <text x="75" y="175" fill="var(--ink-2)">上下左右四个正方向</text>
                  <text x="300" y="175" fill="var(--ink-2)">再加四个对角方向</text>
                  <text x="540" y="175" fill="var(--ink-2)">四角为前景，中心为空</text>
                  <text x="540" y="200" fill="var(--ink-2)">4 连通下互不相连</text>
                  <text x="540" y="222" fill="var(--ink-2)">8 连通下四角相连</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-9 4 连通与 8 连通：对角像素在 4 连通下不算相连，在 8 连通下相连（依课件原图重绘）。</p>
            </figure>
            <p class="src-ai">一个常见陷阱：三个前景格呈对角分布（左上、右下各一个，中间区域为背景），4 连通下它们属于两个分量，8 连通下才视为连通。选择 4 还是 8 连通会直接改变分量个数，标注时必须前后一致；前景用一种连通性时，背景通常用另一种，避免出现「对角缝隙既算前景连通又算背景连通」的悖论。</p>

            <h3>连通分量标记算法</h3>
            <p><strong>递归（种子填充）法</strong>：找到一个未标记的前景像素，分配新标签；搜索它的邻居并递归重复，直到没有新像素；再扫描寻找下一个未标记前景。思路最直观，复杂度与像素数线性相关，但需要把图像放在内存里，递归深度可能过大而爆栈，课件也列出了递归、每次两行、并行传播等不同实现策略。</p>
            <p><strong>两遍扫描的顺序算法</strong>只需要对图像遍历两次：第一遍从左到右、从上到下处理像素，标记时只考虑已经处理过的前方与上方邻居（4 连通下为左邻居与上邻居）；若邻居已有标签，复制其中之一；若左右/上下邻居标签不同，记录等价关系到等价表；没有已标记邻居时分配新标签。第二遍再把等价标签统一为其中最小的标签，同一连通段的像素最终拥有相同标签。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/cc-labeling-matrix.jpg" alt="连通分量标记示例：左侧原始二值矩阵，右侧带 1 到 5 标签的标记结果" loading="lazy">
              <p class="fig-cap">图 3-10 连通分量标记：二值矩阵与其标签结果，不同数字对应不同分量（原课件 L3 第 80 页）。</p>
            </figure>
            <p class="src-ai">对照上图可以手走一遍：第一行左上角两个 1 互为左邻，得到标签 1；右侧沿边缘连成一列的 1 另成标签 2；下半部分的块状区域在扫描中遇到不同标签时记入等价表，第二遍按最小标签合并。标签号本身没有大小含义，只用来区分分量。</p>
            <p class="src-ai">等价关系的合并可以用并查集（union-find）维护：第一遍遇到不同标签时把两个集合合并，第二遍查每个标签所属集合的代表元（取最小标签）。这样即使第一遍标签编号反复增长，最终每个分量也只对应一个代表标签。两遍扫描的时间复杂度同样与像素数线性相关，且不需要递归栈，适合整图规模较大的场景。</p>
            <div class="src-block src-ai"><pre class="code"><code>种子填充（队列版）伪代码：
输入：二值图 B，连通类型 C（4 或 8）
标签矩阵 L 初始化为 0；下一个标签 label = 1
对每个前景像素 p：
  若 L[p] = 0：
    L[p] = label；队列 Q 入队 p
    当 Q 非空：
      q = 出队；遍历 q 在 C 下的邻居 n
      若 B[n] 为前景且 L[n] = 0：
        L[n] = label；n 入队
    label = label + 1
每个像素至多入队一次，复杂度 O(n)，n 为像素总数</code></pre></div>
            <p class="src-ai">除课件列出的面积、质心、边界框、圆度外，常用区域描述子还可以从矩与轮廓两个角度补充。<strong>矩</strong>的角度：面积是零阶矩，质心坐标由一阶矩除以面积得到；更高阶矩可描述区域朝向与细长程度。<strong>周长</strong>是区域边界上的像素数（或按相邻边、对角边分别计长）；<strong>紧凑度</strong>常用周长平方与面积之比衡量，越接近圆形该比值越小，细长区域比值偏大。手算补充：若区域由 (2,2)、(2,3)、(3,2)、(3,3) 四个像素组成，面积为 4，质心 x = (2+2+3+3)/4 = 2.5，y 同理 2.5，边界框覆盖 x、y 各 2～3。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="区域属性示意：不规则斑点外接边界框、质心位置与面积标注">
                <g style="font-family:var(--font)" font-size="13">
                  <path d="M180 170 C 150 120, 200 80, 260 90 C 320 100, 340 150, 300 185 C 260 210, 200 205, 180 170 Z" fill="var(--deck-accent)" fill-opacity="0.25" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <rect x="150" y="70" width="200" height="140" fill="none" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="7 5"/>
                  <circle cx="250" cy="140" r="6" fill="var(--deck-accent)"/>
                  <text x="250" y="128" fill="var(--ink)" text-anchor="middle" font-weight="700">质心</text>
                  <text x="380" y="100" fill="var(--ink-2)">边界框：最小/最大坐标围成的矩形</text>
                  <text x="380" y="135" fill="var(--ink-2)">面积：区域内像素个数</text>
                  <text x="380" y="170" fill="var(--ink-2)">周长：边界像素数</text>
                  <text x="150" y="58" fill="var(--ink-2)">斑点（连通分量）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-19 区域属性示意：同一斑点上可同时读出外接边界框、质心、面积与周长；圆度再用边界到质心距离的分布刻画紧凑程度。</p>
            </figure>
            <div class="callout tip"><p class="callout-h">与作业的联系</p><p>课件作业要求：理解二值图像连通区域，编写「种子填充法」标记连通区域的伪代码并讨论算法复杂度；编程实现连通区域标记并计算面积等统计量。种子填充可用栈或队列代替递归避免爆栈，每个像素入栈一次，时间复杂度为 O(n)，n 为像素数。</p></div>

            <h3>区域属性描述子</h3>
            <p>得到连通分量后，可以为每个斑点（blob）计算简单特征。课件列出的常用属性包括：</p>
            <ul>
              <li><strong>面积</strong>：区域中的像素个数；</li>
              <li><strong>质心</strong>：区域内像素坐标的平均 x 与平均 y；</li>
              <li><strong>边界框</strong>：区域像素坐标的最小、最大值围成的矩形；</li>
              <li><strong>圆度</strong>：按课件口径，用区域内点到质心的平均距离与其标准差的比率刻画形状紧凑程度。</li>
            </ul>
            
            <p class="src-ai">手算例子：一个分量由像素 (1,1)、(1,2)、(2,1) 组成。面积 = 3；质心 x = (1+1+2)/3 = 4/3 ≈ 1.33，y = (1+2+1)/3 = 4/3 ≈ 1.33；边界框 x 方向 1～2、y 方向 1～2。再如一行细长的前景与一块紧凑的前景，面积可能相同，但质心位置、边界框长宽比与圆度明显不同，这些描述子正是用来区分二者的。</p>
            <p class="src-ai">补充几点使用细节：面积是像素计数，若已知图像分辨率，可按每像素对应的实际尺寸换算成物理面积；质心是像素坐标的算术平均，对孤立毛刺敏感，必要时先做形态学清理再算；边界框是轴对齐的最小外接矩形，只反映坐标范围，不反映朝向；需要朝向时可进一步估计区域主轴方向（对应 MATLAB <code>Orientation</code>）。把这些描述子组合起来，就构成每个斑点的特征向量，供计数、分类或匹配使用。</p>
            <p>MATLAB 中 <code>bwlabel</code> 完成标记，<code>regionprops</code> 提取属性，常用属性名包括 <code>Area</code>、<code>Centroid</code>、<code>BoundingBox</code>、<code>Orientation</code> 等；<code>hist</code> 可查看强度分布。典型应用场景包括 OCR 字符分割（把每个字符切成独立分量再识别）与医学图像中的肝脏等器官分割（在阈值化与形态学清理后，按分量提取目标区域）。</p>
            <p class="src-ai">在 OCR 流程中，二值化后的文本行先经形态学连接断裂笔画，再由连通分量切出单个字符，分量的边界框直接作为字符裁剪窗口；在医学分割中，阈值化得到的器官候选区域常有孔洞和周边组织碎块，先闭操作填洞、开操作去碎块，再保留面积最大或位置符合先验的分量。可见连通分量与区域属性是把「像素集合」变成「可计数、可测量对象」的关键一步。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch3/ocr-captcha.jpg" alt="reCAPTCHA 字符验证码：两个扭曲单词被切为独立字符供识别" loading="lazy">
              <p class="fig-cap">图 3-20 OCR 类应用示例：验证码中的扭曲单词先二值化，再按连通分量切出字符区域，逐块送入识别（原课件 L3 第 91 页）。</p>
            </figure>

            <h3>二值分析流水线回顾</h3>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>步骤</th><th>目的</th><th>常用工具/描述子</th></tr></thead>
              <tbody>
                <tr><td>阈值化</td><td>灰度 → 二值掩码</td><td>强度 / 梯度 / 背景差 / 颜色阈值</td></tr>
                <tr><td>形态学清理</td><td>去噪、填洞、断粘连</td><td>膨胀、腐蚀、开、闭</td></tr>
                <tr><td>连通分量</td><td>把像素分成独立斑点</td><td>种子填充、两遍扫描</td></tr>
                <tr><td>区域属性</td><td>描述每个斑点</td><td>面积、质心、边界框、圆度、方向</td></tr>
              </tbody>
            </table></div>
            <p class="src-ai">本讲新概念可串成两条线：一条是「梯度 → 边缘图 → 轮廓比较」，用到导数滤波器、Chamfer 距离与距离变换；另一条是「阈值 → 斑点/区域」，用到平滑与形态学、连通分量、区域属性。再往后，纹理与颜色分布将作为新的局部特征进入描述体系。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv3-self',
      heading: '3.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <p class="src-ai">本讲围绕「梯度如何变成边缘曲线」与「二值像素如何变成形状描述」两条主线：Canny 检测器用高斯导数求梯度、非最大抑制细化、双阈值滞后链接；Chamfer 距离以模板点集到图像点集的平均最近距离度量形状相似，距离变换把最近邻搜索变成查表；阈值化把打分矩阵切成前景/背景，形态学开闭清理掩码，连通分量标记斑点，区域属性给出面积、质心、边界框等描述子。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 290" role="img" aria-label="本讲知识地图：边缘线与二值分析线两条主线串联各概念">
                <defs>
                  <marker id="mv3-map-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g style="font-family:var(--font)" font-size="13">
                  <text x="20" y="28" fill="var(--ink-2)">边缘与轮廓线</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="30" y="45" width="200" height="64" rx="10"/>
                    <rect x="280" y="45" width="200" height="64" rx="10"/>
                    <rect x="530" y="45" width="200" height="64" rx="10"/>
                    <rect x="30" y="165" width="160" height="64" rx="10"/>
                    <rect x="225" y="165" width="160" height="64" rx="10"/>
                    <rect x="420" y="165" width="160" height="64" rx="10"/>
                    <rect x="610" y="165" width="120" height="64" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="130" y="72">图像梯度</text>
                    <text x="380" y="72">Canny 边缘</text>
                    <text x="630" y="72">轮廓比较</text>
                    <text x="110" y="192">阈值化</text>
                    <text x="305" y="192">形态学清理</text>
                    <text x="500" y="192">连通分量</text>
                    <text x="670" y="192">区域属性</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="130" y="94">差分 / 高斯导数</text>
                    <text x="380" y="94">NMS · 双阈值滞后</text>
                    <text x="630" y="94">Chamfer · 距离变换</text>
                    <text x="110" y="214">灰度 → 掩码</text>
                    <text x="305" y="214">膨胀 腐蚀 开 闭</text>
                    <text x="500" y="214">4 / 8 连通标记</text>
                    <text x="670" y="214">面积 质心 框</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv3-map-arr)">
                    <line x1="230" y1="77" x2="277" y2="77"/>
                    <line x1="480" y1="77" x2="527" y2="77"/>
                    <line x1="190" y1="197" x2="222" y2="197"/>
                    <line x1="385" y1="197" x2="417" y2="197"/>
                    <line x1="580" y1="197" x2="607" y2="197"/>
                  </g>
                  <text x="20" y="145" fill="var(--ink-2)">边缘线：梯度 → 细化链接 → 形状匹配</text>
                  <text x="20" y="260" fill="var(--ink-2)">二值分析线：阈值 → 清理 → 分组 → 描述</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 3-11 本讲知识地图：两条主线从局部梯度走向边缘轮廓，从二值掩码走向斑点描述（依课件概念重绘）。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>简述 Canny 边缘检测器的四个主要环节，并说明非最大抑制与滞后阈值各自解决什么问题。</li>
              <li>设模板点集 T = {(1,1), (1,3), (3,2)}，图像特征点集 I = {(1,1), (2,3), (4,2)}，按 L1 距离计算单向 Chamfer 距离 d(T,I)。</li>
              <li>一维数组长度为 6，特征点位于下标 0、4，其余初始化为无穷大。写出两遍扫描后的距离变换结果。</li>
              <li>开操作与闭操作分别由哪两个基本算子按什么顺序组成？各自主要去除/填补什么？</li>
              <li>4 连通与 8 连通的邻居集合有何区别？在一个 2×2 方块中，四个对角像素的连通关系在两种定义下是否相同？</li>
              <li>全局阈值与局部（自适应）阈值分别更适合什么样的光照条件？局部阈值块选得过大或过小各有什么问题？</li>
              <li>用 3×3 全 1 结构元素做开操作，能否分开两条间距为 1 像素的平行细线？结合腐蚀步骤说明理由。</li>
              <li>区域质心坐标如何由像素坐标计算？若某区域像素为 (2,2)、(2,3)、(3,2)、(3,3)，求其面积与质心。</li>
            </ol></div>
            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>四个环节：高斯导数滤波求梯度幅值与方向；非最大抑制沿梯度方向把宽脊削成单像素；双阈值划分强/弱边缘；从强像素出发做连通分量分析，弱边与强边相连才保留。非最大抑制解决「边缘过粗」，滞后阈值解决「单阈值下噪声敏感与边缘断续不可兼得」。</li>
              <li>各模板点最近距离：(1,1) 到 (1,1) 为 0；(1,3) 到 (2,3) 为 1；(3,2) 到 (4,2) 为 1。d(T,I) = (0+1+1)/3 ≈ 0.67。</li>
              <li>初始化 [0, ∞, ∞, ∞, 0, ∞]；前向后得 [0, 1, 2, 3, 0, 1]；后向一遍从右向左修正相邻距离，最终 [0, 1, 2, 1, 0, 1]（下标 0、4 为特征点）。</li>
              <li>开操作 = 先腐蚀后膨胀，主要去除小物体、细桥与毛刺，保持主体形状；闭操作 = 先膨胀后腐蚀，主要填补小孔洞、弥合小裂缝，保持主体形状。</li>
              <li>4 连通邻居为上下左右四个正方向；8 连通再加上四个对角方向。2×2 方块中四个像素互为对角与正邻，两种定义下整组都连通；但在对角分开的三点构型中，4 连通下对角两点不相连，8 连通下相连，两种定义结果不同。</li>
              <li>全局阈值适合光照均匀、目标与背景对比明显的场景；局部（自适应）阈值适合阴影、渐变背景等光照不均的场景。局部块过大则失去逐区域调整作用，块过小则容易被局部纹理或噪声干扰，把同一片区域切碎。</li>
              <li>不能稳定分开。开操作先腐蚀：3×3 全 1 元素要求邻域全前景，间距 1 像素的两条细线在腐蚀后细线本身会被削断甚至消失，后续膨胀只能恢复被保留的主体，无法重新分出两条线；要分开近邻细线，通常要在阈值化前改善对比，或改用更小的结构元素并配合连通分量按形状筛选。</li>
              <li>质心 x̄ = (Σx) / A，ȳ = (Σy) / A，A 为像素个数。四个像素面积 A = 4；x̄ = (2+2+3+3)/4 = 2.5，ȳ = (2+3+2+3)/4 = 2.5，质心为 (2.5, 2.5)。</li>
            </ol></div>
            <h3>延伸阅读与动手练习</h3>
            <div class="src-block src-ai"><ul>
              <li>OpenCV 官方文档：边缘检测、形态学操作与连通分量函数的参考说明，可对照本讲概念查 API 签名与参数含义（<a href="https://docs.opencv.org/4.x/">docs.opencv.org/4.x</a>）。</li>
              <li>R. Szeliski《Computer Vision: Algorithms and Applications》公开书页：图像滤波、边缘检测与二值形态学章节可作为本讲的教材补充（<a href="https://szeliski.org/Book/">szeliski.org/Book</a>）。</li>
              <li>Wikipedia 词条：<a href="https://en.wikipedia.org/wiki/Chamfer_distance">Chamfer distance</a>、<a href="https://en.wikipedia.org/wiki/Distance_transform">Distance transform</a>、<a href="https://en.wikipedia.org/wiki/Mathematical_morphology">Mathematical morphology</a>、<a href="https://en.wikipedia.org/wiki/Connected-component_labeling">Connected-component labeling</a>，可核对定义与常见算法变种。</li>
              <li>动手练习：用 OpenCV 或 MATLAB 对一张灰度图依次做 Canny 边缘、阈值化、开/闭操作与连通分量标记，输出每个分量的面积与质心；尝试更换结构元素大小，观察开操作去除碎片、闭操作填补孔洞的临界尺寸。</li>
            </ul></div>`,
        },
      ],
    },
  ],
};

export default ch3;
