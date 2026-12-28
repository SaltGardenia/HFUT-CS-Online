/* 第 4 讲 纹理 —— 依据「lecture 4 texture」整理并扩充 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch4: GenChapter = {
  id: 'deck4',
  no: '第4讲',
  title: '纹理',
  subtitle: '纹理表示 · 滤波器组与响应统计 · 非参数纹理合成 · 最小误差边界与纹理迁移',
  lede:
    '<p>纹理是由重复局部图案组成的区域属性，通常是材料与外观的重要线索。本讲先说明纹理能解决哪些任务（从纹理估计形状、分割与分类、分析与表示、合成），再给出最直接的表示方法——用滤波器组测量局部响应并统计；最后进入纹理合成：把马尔可夫随机场的思想用到像素上，用邻域匹配逐像素或逐块生成新纹理。</p>',
  toc: [
    { id: 'sec-mv4-what', text: '4.1 什么是纹理', level: 2 },
    { id: 'sec-mv4-repr', text: '4.2 纹理表示：滤波器组与响应统计', level: 2 },
    { id: 'sec-mv4-synth', text: '4.3 纹理合成：从马尔可夫链到块采样', level: 2 },
    { id: 'sec-mv4-app', text: '4.4 应用与小结', level: 2 },
    { id: 'sec-mv4-self', text: '4.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv4-what',
      heading: '4.1 什么是纹理',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>4.1.1 动机：边缘之上的区域属性</h3>
            <p class="src-ai">前面几讲讨论的梯度滤波器、边缘阈值化、形态学算子与连通域分析，处理的都是图像里最基础的「构件」：像素、边缘、二值区域。但人眼理解一幅画面时，常常不是先数清楚有多少条边，而是先注意到一片区域的整体外观——砖墙的错缝、织物的编织、草地的颗粒、石材的裂纹。这类在局部反复出现、在区域层面呈现规律性的视觉模式，就是<strong>纹理</strong>。</p>
            <p>从表示的角度看，纹理特征要比滤波器和边缘高一个层次：它既不是单个像素的灰度值，也不是单条边缘的方向与位置，而是<strong>局部区域内一组模式的出现频率、方向分布与强度统计</strong>。同一片区域里可能有上百条小边缘，单独看每条都意义不大，但把它们的方向、尺度和密度汇总起来，就能区分出「木纹」「布料」「砂石」这类材料。</p>

            <h3>4.1.2 纹理的直观定义与谱系</h3>
            <p>课件给出的直觉是：纹理由<strong>重复的局部图案</strong>组成。这个谱系的一端是高度规律、近似周期重复的模式，例如砖墙、窗格、织物编织、规则点阵；另一端是高度随机、没有明确周期的模式，例如草地、砂石、树皮、水面反光；中间则是大量「有统计规律但不逐点重复」的自然纹理。下图左半部分是一张规则点阵纹理，圆点在网格上重复排列，属于谱系最规律的一端。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/periodic-dot-grid.png" alt="规则点阵纹理：圆点按网格周期重复排列" loading="lazy">
              <p class="fig-cap">图 4-1 规律重复的点阵纹理：局部斑点在规则网格上周期出现（原课件 L4 第 9 页）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="纹理谱系示意图：从规则重复到随机分布">
                <g style="font-family:var(--font)" font-size="13">
                  <text x="120" y="30" fill="var(--ink)" text-anchor="middle" font-weight="700">规律重复（周期）</text>
                  <text x="380" y="30" fill="var(--ink)" text-anchor="middle" font-weight="700">介于两者之间</text>
                  <text x="640" y="30" fill="var(--ink)" text-anchor="middle" font-weight="700">随机分布（统计）</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="40" y="50" width="160" height="120" rx="8"/>
                    <rect x="300" y="50" width="160" height="120" rx="8"/>
                    <rect x="560" y="50" width="160" height="120" rx="8"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <circle cx="60" cy="70" r="4"/><circle cx="100" cy="70" r="4"/><circle cx="140" cy="70" r="4"/><circle cx="180" cy="70" r="4"/>
                    <circle cx="60" cy="100" r="4"/><circle cx="100" cy="100" r="4"/><circle cx="140" cy="100" r="4"/><circle cx="180" cy="100" r="4"/>
                    <circle cx="60" cy="130" r="4"/><circle cx="100" cy="130" r="4"/><circle cx="140" cy="130" r="4"/><circle cx="180" cy="130" r="4"/>
                    <circle cx="60" cy="155" r="4"/><circle cx="100" cy="155" r="4"/><circle cx="140" cy="155" r="4"/><circle cx="180" cy="155" r="4"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <circle cx="320" cy="72" r="3"/><circle cx="352" cy="86" r="4"/><circle cx="388" cy="68" r="3"/><circle cx="424" cy="84" r="4"/>
                    <circle cx="330" cy="112" r="4"/><circle cx="366" cy="120" r="3"/><circle cx="402" cy="106" r="4"/><circle cx="436" cy="122" r="3"/>
                    <circle cx="318" cy="146" r="3"/><circle cx="356" cy="152" r="4"/><circle cx="394" cy="140" r="3"/><circle cx="428" cy="154" r="4"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <circle cx="582" cy="66" r="3"/><circle cx="616" cy="80" r="2.5"/><circle cx="652" cy="70" r="3.5"/><circle cx="688" cy="86" r="2.5"/>
                    <circle cx="596" cy="102" r="3"/><circle cx="632" cy="116" r="2.5"/><circle cx="668" cy="100" r="3"/><circle cx="700" cy="118" r="2.5"/>
                    <circle cx="580" cy="138" r="2.5"/><circle cx="620" cy="150" r="3"/><circle cx="658" cy="142" r="2.5"/><circle cx="692" cy="152" r="3"/>
                  </g>
                  <text x="120" y="196" fill="var(--ink-2)" text-anchor="middle" font-size="12">砖墙、织物、规则窗格</text>
                  <text x="380" y="196" fill="var(--ink-2)" text-anchor="middle" font-size="12">木纹、编织、叶片排列</text>
                  <text x="640" y="196" fill="var(--ink-2)" text-anchor="middle" font-size="12">草地、砂石、水面噪点</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-2 纹理谱系：从周期重复到随机分布，中间存在连续过渡（依课件原理重绘）</p>
            </figure>

            <h3>4.1.3 纹理与尺度：同一片东西，远近不同身份不同</h3>
            <p>纹理概念<strong>强依赖于观察尺度</strong>。课件里的对照很直观：一片叶子如果几乎占满画面，它是一个可以看清轮廓、叶脉、边缘的物体；而远处一整棵树的树冠，在画面上只是一片由无数小叶组成的纹理。同一片森林，近景里是一棵棵树，远景里则退化为一块绿色纹理。因此判断「某处是不是纹理」，必须先约定分析窗口有多大：窗口内看到的是可分辨的个体结构，还是个体结构被汇总成的区域外观。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>不要把纹理理解成某一类图像的固有属性。是否构成纹理取决于尺度：宏观上的一块墙面，凑近看是一条条砖缝；宏观上的一片草坪，拉远看是一片颜色。后续选择窗口大小（见 4.2）时，尺度问题会再次出现。</p></div>

            <h3>4.1.4 纹理相关的四类任务</h3>
            <p>课件把视觉中围绕纹理开展的工作分成四类，后续表示与合成方法都服务于其中某一类：</p>
            <ul>
              <li><strong>从纹理估计形状（shape from texture）</strong>：利用纹理从点到点的变形推断表面方向或三维形状。同一块表面上的纹理本应看起来一致，但透视缩短会让远处的图案变小、倾斜的表面上的图案被压缩；反过来，从这些变形可以反推表面朝向。</li>
              <li><strong>分割与分类</strong>：把纹理一致的图像区域归到同一组，例如把航空照片中的农田、草地、道路分开；或者用纹理特征描述整张图属于哪类场景、哪种材料。</li>
              <li><strong>分析与表示</strong>：设计能够总结局部重复模式的描述子（特征向量），使相似纹理在特征空间里靠近、不同纹理远离。这是 4.2 节的主题。</li>
              <li><strong>合成</strong>：根据一小块样例生成任意大小的新纹理贴图，用于虚拟环境、填补孔洞、表面贴图等。这是 4.3 节的主题。</li>
            </ul>

            <h3>4.1.5 纹理为什么在感知中重要</h3>
            <p>纹理之所以值得单独一讲，有两层原因。<strong>感知层面</strong>：纹理通常直接指示材料特性——看到点状颗粒知道是果皮，看到平行纤维知道是木材；当不同物体形状相似、仅凭轮廓难以区分时，纹理往往是关键的外观线索。心理物理学研究（Julesz, 1975）还发现，有些纹理差异在「前注意」阶段就可被人眼区分，不需要扫视或仔细盯视，说明视觉系统对局部模式的统计差异非常敏感。</p>
            <p><strong>技术层面</strong>：人眼靠局部模式的统计差异分辨纹理，对应到图像上就是用一组尺度可调的线性滤波器去测量局部结构—— Bergen 与 Adelson（Nature, 1988）的实验表明，模式的尺度影响可辨别性，而尺寸匹配的线性滤波器响应能够刻画这种差异。这正好引出 4.2 节的滤波器组表示。</p>

            <h3>4.1.6 与相邻概念的区别：边缘、区域与纹理</h3>
            <p class="src-ai">把纹理和前面讲过的概念对照清楚，有助于后续选特征。<strong>边缘</strong>是局部的灰度过渡，回答「这条线在哪、朝哪个方向」；<strong>连通区域</strong>是二值化后提取出的一块像素集合，回答「这片区域边界在哪、面积多大」；<strong>纹理</strong>则是对一块区域内部局部模式的汇总描述，回答「这片区域由什么样的小结构、按什么方向和密度构成」。同一张图里，边缘是纹理的构成素材之一，但边缘检测本身不提供区域层面的材料判断。</p>
            <p class="src-ai">以形状从纹理为例进一步体会：平整墙面上的砖缝本应是均匀重复的，一旦墙面倾斜或弯曲，透视投影会让远处的砖变小、倾斜方向上的砖被压缩，原本正圆的纹理单元在图像里变成椭圆。这种从点到点的系统性变形，正是推断表面朝向和三维形状的线索；反过来，如果只提取单条边缘，就看不到这种区域层面的统计规律。</p>
            <p class="src-ai">需要留意，纹理不只有「好看的图案」这一种形态：粗糙的砂石、斑驳的墙面、絮状的云、颗粒状的噪点，只要局部结构在区域内重复出现并呈现稳定的统计规律，都属于纹理范畴。后续表示与合成方法都要同时照顾规律端和随机端，不能只在周期纹理上成立。</p>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>纹理是局部区域内重复模式的频率、方向与强度分布，处于边缘、像素等基础构件之上。</li>
              <li>纹理谱系从规律周期模式连续过渡到随机统计模式；纹理判断依赖观察尺度。</li>
              <li>围绕纹理有四类任务：由纹理估计形状、分割分类、分析表示、合成。</li>
              <li>纹理是材料与外观的重要线索，前注意视觉即可分辨部分纹理差异。</li>
            </ul></div>

            <h3>4.1.7 补充：文本基、分析与合成之分</h3>
            <p>在滤波器语言里，组成纹理的最小局部结构常被称为<strong>文本基（texton）</strong>：反复出现的边缘、斑点、短条等基本单元，相当于纹理的「字母」。课件也指出一个实际困难：很难事先枚举完备的一组文本基去覆盖所有自然纹理，因此工程上通常不手工定义文本基，而是用一组方向、尺度各异的滤波器去响应它们，再从响应统计中归纳纹理。柠檬果皮上密集的点状凹坑、树皮上的纵向裂纹，都是典型的材料纹理线索：仅凭轮廓看不出材料，表面纹理却能直接提示果皮、木材等属性。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/lemon-peel-texture.jpg" alt="柠檬果皮表面密集点状凹坑纹理" loading="lazy">
              <p class="fig-cap">图 4-14 点状颗粒纹理：果皮表面的细密凹坑是材料识别线索（原课件 L4 第 17 页）</p>
            </figure>
            <p class="src-ai">把纹理任务再分成两个方向，有助于理解后续章节：<strong>分析（analysis）</strong>是给定一张输入图，与参考纹理比较，判断二者「相同」还是「不同」，服务于分类、检索与分割；<strong>合成（synthesis）</strong>是给定一小块有限样例，生成其他同样材质的新样本，服务于贴图、修复与迁移。前者回答「像不像」，后者回答「生得像不像」，两条路线在 4.2 节（表示）与 4.3 节（合成）分别展开。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/analysis-vs-synthesis-goals.png" alt="纹理分析与纹理合成目标对照：分析判断相同或不同，合成生成新样本" loading="lazy">
              <p class="fig-cap">图 4-15 纹理分析与合成的目标对照：左为合成目标，右为分析目标（原课件 L4 第 14 页）</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-mv4-repr',
      heading: '4.2 纹理表示：滤波器组与响应统计',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>4.2.1 直觉：找看起来像模式的滤波器</h3>
            <p>既然纹理由重复局部图案组成，最自然的表示思路是：<strong>设计一组看起来像这些模式的滤波器</strong>——斑点、条纹、边缘、小块状结构，让它们去响应图像中相似的局部结构，再在一个小窗口内统计响应的幅度与分布。响应强，说明该位置存在与滤波器形状相符的局部模式；把窗口内所有滤波器的响应汇总，就得到描述这块纹理的特征。</p>
            <p class="src-ai">滤波器本身可以是上一讲的梯度算子，也可以是条状、斑点状、带方向的二阶或高斯导函数。关键不在于某个滤波器的具体系数，而在于「滤波器形状 ↔ 局部模式」这一对应关系，以及后续如何汇总响应。</p>

            <h3>4.2.2 最简单的例子：两个方向的导数滤波器</h3>
            <p>先用 x、y 两个方向的导数滤波器演示。对图像做水平方向导数（∂/∂x）与垂直方向导数（∂/∂y），得到两幅响应图；再在每个分析窗口内分别取平均绝对响应：</p>
            <div class="formula">f<sub>x</sub> = mean<sub>窗口</sub> |∂I/∂x|，　f<sub>y</sub> = mean<sub>窗口</sub> |∂I/∂y|，　窗口特征向量 v = (f<sub>x</sub>, f<sub>y</sub>)</div>
            
            <p class="src-ai">以一个 5×5 的竖直边界小块为例（左半亮 180、右半暗 60）：</p>
            <div class="src-block src-ai"><pre class="code"><code>180 180 180  60  60
180 180 180  60  60
180 180 180  60  60
180 180 180  60  60
180 180 180  60  60</code></pre></div>
            <p class="src-ai">水平方向导数只在亮暗交界那一列有较大响应（灰度差约 120），其余位置左右灰度一致、响应接近 0；垂直方向导数在各行之间灰度不变，响应全程接近 0。于是这个窗口的 f<sub>x</sub> 较大、f<sub>y</sub> 接近 0，对应<strong>竖直边缘为主</strong>的窗口。反之：f<sub>y</sub> 大、f<sub>x</sub> 小的窗口以水平边缘为主；两个方向都小的窗口是平坦区；两个方向都不小，则说明窗口内边缘方向杂乱或呈块状。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">方向别搞反</p><p>∂/∂x 测量沿水平方向的灰度变化，对<strong>竖直边缘</strong>响应强；∂/∂y 测量沿垂直方向的灰度变化，对<strong>水平边缘</strong>响应强。方向对应记反是这一节最常见的错误。</p></div>

            <h3>4.2.3 响应统计：从响应图到特征向量</h3>
            <p>单个滤波器的响应只是逐像素的强度，纹理描述需要在窗口内做汇总。常用的统计量包括：响应的平均值、标准差、均值与标准差，以及典型特征出现次数的直方图。只取平均绝对响应，相当于把窗口内所有响应压缩成一个强度数字；若两类纹理平均强度相近、但强响应出现的频次分布不同，平均量就会混淆它们，这时改用响应直方图，统计各强度档位出现的次数，区分度会更好。课件示例给出三个窗口在两个方向上的平均绝对响应：Win#1 = (4, 10)，Win#2 = (18, 7)，Win#9 = (20, 20)。把它们画在二维特征空间里，横轴为 mean ∂/∂x、纵轴为 mean ∂/∂y。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="二维纹理特征空间散点图：三个窗口的平均响应与区域含义">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="90" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="90" y1="250" x2="90" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="700" y="272" fill="var(--ink)" text-anchor="end">维度 1：mean ∂/∂x</text>
                  <text x="70" y="36" fill="var(--ink)" text-anchor="end">维度 2：mean ∂/∂y</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-dasharray="4 3">
                    <rect x="90" y="200" width="120" height="50"/>
                  </g>
                  <text x="150" y="229" fill="var(--ink-2)" text-anchor="middle" font-size="12">平坦区</text>
                  <circle cx="170" cy="150" r="6" fill="var(--deck-accent)"/>
                  <text x="184" y="146" fill="var(--ink)">Win#1 (4, 10)</text>
                  <circle cx="430" cy="185" r="6" fill="var(--deck-accent)"/>
                  <text x="444" y="181" fill="var(--ink)">Win#2 (18, 7)</text>
                  <circle cx="560" cy="90" r="6" fill="var(--deck-accent)"/>
                  <text x="574" y="86" fill="var(--ink)">Win#9 (20, 20)</text>
                  <text x="300" y="60" fill="var(--ink-2)" font-size="12">水平边缘为主：f<tspan baseline-shift="sub">y</tspan> 大</text>
                  <text x="500" y="232" fill="var(--ink-2)" font-size="12">竖直边缘为主：f<tspan baseline-shift="sub">x</tspan> 大</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-3 二维响应特征空间：距离近说明纹理相似，距离远说明纹理不同（依课件 L4 第 31–32 页重绘）</p>
            </figure>
            <p>两个窗口纹理是否相似，可用特征向量间的距离衡量。以欧氏距离（L2）为例：</p>
            <div class="formula">d(v<sub>i</sub>, v<sub>j</sub>) = √[ Σ<sub>k</sub> (v<sub>ik</sub> − v<sub>jk</sub>)² ]</div>
            
            <p class="src-ai">代入上面三个向量：d(Win#1, Win#2) = √(14² + 3²) = √205 ≈ 14.3；d(Win#1, Win#9) = √(16² + 10²) = √356 ≈ 18.9；d(Win#2, Win#9) = √(2² + 13²) = √173 ≈ 13.2。可见 Win#2 与 Win#9 在特征空间中相对更近，Win#1 离二者都较远。特征空间里相距近的窗口纹理相似，相距远的纹理不同；这些向量还可以直接送入分类器做材料或场景判别。</p>

            <h3>4.2.4 推广到滤波器组：多尺度、多方向、多类型</h3>
            <p>两个滤波器显然不够：真实纹理里有粗有细、方向各异，既有边缘也有斑点和短条。于是把方法推广到<strong>滤波器组（filter bank）</strong>：使用 d 个不同尺度、不同方向、不同类型的滤波器，每个像素得到一个 d 维响应向量，再在窗口内取平均绝对响应（或其他统计量），形成 d 维纹理特征。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/filter-bank-edges-bars-spots.jpg" alt="由边缘、条状、斑点三类滤波器构成的滤波器组排布" loading="lazy">
              <p class="fig-cap">图 4-4 滤波器组示例：多行多列排布的边缘、条状与斑点滤波器（原课件 L4 第 39 页）</p>
            </figure>
            <p>滤波器组里通常包含三类设计模式：<strong>边缘</strong>（一阶导数方向响应）、<strong>条状</strong>（二阶或带通方向响应）、<strong>斑点</strong>（中心对称的块/点响应，如高斯差分）；方向覆盖多个角度，尺度覆盖从细到粗。实际构造中，方向滤波器常由高斯函数在不同方向上求导得到，改变高斯宽度就改变尺度；斑点响应则由中心对称的高斯或高斯差分核给出。下图展示的一组多元高斯及其导函数响应，沿行列方向呈现出方向、拉伸程度的变化，最末两行是对称的斑点状响应。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/multiscale-filter-bank-responses.jpg" alt="多尺度多方向高斯滤波器组的响应排布" loading="lazy">
              <p class="fig-cap">图 4-5 多元高斯及其导函数构成的多尺度滤波器组响应（原课件 L4 第 41 页）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="滤波器组排布示意：三类模式、多个方向与两个尺度">
                <g style="font-family:var(--font)" font-size="12.5">
                  <text x="30" y="60" fill="var(--ink)" font-weight="700">边缘</text>
                  <text x="30" y="125" fill="var(--ink)" font-weight="700">条状</text>
                  <text x="30" y="190" fill="var(--ink)" font-weight="700">斑点</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="110" y="40" width="120" height="40" rx="6"/><rect x="270" y="40" width="120" height="40" rx="6"/><rect x="430" y="40" width="120" height="40" rx="6"/><rect x="590" y="40" width="120" height="40" rx="6"/>
                    <rect x="110" y="105" width="120" height="40" rx="6"/><rect x="270" y="105" width="120" height="40" rx="6"/><rect x="430" y="105" width="120" height="40" rx="6"/><rect x="590" y="105" width="120" height="40" rx="6"/>
                    <rect x="110" y="170" width="120" height="40" rx="6"/><rect x="270" y="170" width="120" height="40" rx="6"/><rect x="430" y="170" width="120" height="40" rx="6"/><rect x="590" y="170" width="120" height="40" rx="6"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="2" stroke-linecap="round">
                    <line x1="170" y1="52" x2="170" y2="68"/><line x1="330" y1="52" x2="330" y2="68"/>
                    <line x1="490" y1="52" x2="500" y2="68"/><line x1="650" y1="52" x2="660" y2="68"/>
                    <line x1="170" y1="117" x2="170" y2="133"/><line x1="330" y1="117" x2="330" y2="133"/>
                    <line x1="490" y1="117" x2="500" y2="133"/><line x1="650" y1="117" x2="660" y2="133"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <circle cx="170" cy="190" r="7"/><circle cx="330" cy="190" r="7"/><circle cx="490" cy="190" r="7"/><circle cx="650" cy="190" r="7"/>
                  </g>
                  <text x="170" y="235" fill="var(--ink-2)" text-anchor="middle">0°</text>
                  <text x="330" y="235" fill="var(--ink-2)" text-anchor="middle">45°</text>
                  <text x="490" y="235" fill="var(--ink-2)" text-anchor="middle">90°</text>
                  <text x="650" y="235" fill="var(--ink-2)" text-anchor="middle">135°</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-6 滤波器组设计维度：模式类型 × 方向 × 尺度（依课件 L4 第 39 页原理重绘）</p>
            </figure>

            <h3>4.2.5 窗口尺度与相似度度量</h3>
            <p>前面假设已经知道统计响应所用的窗口大小。窗口尺度同样需要选择：窗口太小，统计样本不足、响应受单个结构支配；窗口太大，又会把不同纹理混在一起。课件给出的思路是<strong>自动选窗</strong>：逐步增大窗口，观察纹理描述（特征向量）何时不再随窗口增大而明显变化，那个尺度就是稳定的分析窗口。</p>
            <p>得到 d 维特征后，相似度除了欧氏距离，也可以根据任务选择其他度量；特征向量可送入最近邻、SVM 等分类器。这套表示在材料分类、基于纹理的图像检索、场景类别识别、航空图像分割等任务中都有应用（见 4.4 节）。</p>
            <p class="src-ai">需要强调滤波器组的设计目标：局部结构在真实纹理里会有方向、尺度上的冗余变化，单个滤波器只能响应其中一小部分；多尺度、多方向、多类型的组合，就是为了让无论图案朝哪个方向、多粗多细，都能被组内某个滤波器捕捉到，使 d 维向量尽量完整地描述窗口内的结构变化。若组内滤波器彼此高度重复，特征维度会虚增但区分度不升反降，因此滤波器设计也讲究覆盖全面又不过度冗余。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">边界与失效场景</p><ul>
              <li>平均绝对响应只保留了强度的一阶汇总，会丢掉响应的方向分布细节；更细的表示可改用响应直方图或多尺度统计量。</li>
              <li>滤波器方向与尺度若没覆盖到纹理的主导方向和尺度，响应就会偏弱，特征区分度下降。</li>
              <li>光照整体偏亮偏暗会改变响应幅度，实际系统常配合灰度归一化或局部对比度归一化使用。</li>
            </ul></div>

            <h3>4.2.6 其他经典描述子：直方图、GLCM 与自相关</h3>
            <p>滤波器组响应只是纹理表示的一条路线。在经典手工特征体系里，还有三类常用描述子：灰度直方图统计量、灰度共生矩阵（GLCM）与自相关函数。了解它们与滤波器组的异同，有助于在不同任务上选特征。</p>
            <p class="src-ai"><strong>灰度直方图</strong>把窗口内各灰度档位出现的频次汇总成一条分布曲线，再从分布上提取标量特征：灰度均值 μ、方差 σ²、能量（直方图平方和）Σp<sub>k</sub>²、熵 H = −Σp<sub>k</sub> log p<sub>k</sub> 等。它计算简单、对平移不敏感，但完全丢掉了像素的空间排列——两块明暗相同但排布相反的纹理，直方图可以几乎一致，因此单靠直方图分不开方向性纹理。</p>
            <p class="src-ai"><strong>灰度共生矩阵（GLCM）</strong>记录相隔某一偏移量 (Δx, Δy) 的一对像素取灰度 (i, j) 的共现次数。给定偏移后统计全图，再归一化为概率矩阵 P(i, j)。从 GLCM 可提取对比度 Σ P(i,j)(i−j)²、同质性 Σ P(i,j)/(1+|i−j|)、能量 Σ P(i,j)²、熵等二阶统计量。下面用一个 4×4 小例子手算：取偏移 (Δx=1, Δy=0)，即只看水平右邻。</p>
            <div class="src-block src-ai"><pre class="code"><code>I = 0 1 2 3
    1 2 3 0
    2 3 0 1
    3 0 1 2
水平共现对：(0,1)×3、(1,2)×3、(2,3)×3、(3,0)×3
GLCM 归一化后 P(0,1)=P(1,2)=P(2,3)=P(3,0)=0.25，其余为 0</code></pre></div>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="GLCM 共现对示意：偏移量为水平右邻时统计灰度对">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="120" y="60" width="120" height="120" rx="6"/>
                    <rect x="380" y="60" width="120" height="120" rx="6"/>
                  </g>
                  <g fill="var(--ink)" font-size="12" text-anchor="middle">
                    <text x="150" y="90">0</text><text x="190" y="90">1</text><text x="230" y="90">2</text>
                    <text x="150" y="125">1</text><text x="190" y="125">2</text><text x="230" y="125">3</text>
                    <text x="150" y="160">2</text><text x="190" y="160">3</text><text x="230" y="160">0</text>
                  </g>
                  <line x1="170" y1="90" x2="210" y2="90" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <circle cx="170" cy="90" r="4" fill="var(--deck-accent)"/>
                  <circle cx="210" cy="90" r="4" fill="var(--deck-accent)"/>
                  <text x="250" y="150" fill="var(--ink-2)" font-size="12">偏移 (1, 0)</text>
                  <g fill="var(--ink)" font-size="12">
                    <text x="400" y="95">GLCM P(i, j)</text>
                    <text x="400" y="125">P(0,1) = 0.25</text>
                    <text x="400" y="150">P(1,2) = 0.25</text>
                    <text x="400" y="175">… 其余共现对为 0</text>
                  </g>
                  <text x="240" y="210" fill="var(--ink-2)" text-anchor="middle" font-size="12">左：灰度图与共现对  右：共现概率矩阵</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-16 GLCM 共现对与概率矩阵示意（依课件原理重绘）</p>
            </figure>
            <p class="src-ai"><strong>自相关（autocorrelation）</strong>则衡量图像在不同位移下与自身的相似程度，用来刻画纹理的重复周期：周期越规则，自相关曲线在对应位移处出现的峰值越明显。与 GLCM 相比，自相关更偏全局周期性，GLCM 更偏局部灰度搭配。</p>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>描述方法</th><th>利用的信息</th><th>擅长区分</th><th>主要局限</th></tr></thead>
              <tbody>
                <tr><td>灰度直方图</td><td>灰度分布</td><td>明暗对比强烈的材料</td><td>丢失空间排布，分不清方向纹理</td></tr>
                <tr><td>GLCM 共生矩阵</td><td>局部灰度搭配</td><td>纹理粗细、颗粒均匀度</td><td>对偏移量与灰度档位敏感，维度较高</td></tr>
                <tr><td>滤波器组响应</td><td>局部边缘/斑点/方向</td><td>多方向、多尺度结构</td><td>需设计滤波器组，统计窗口要选尺度</td></tr>
              </tbody>
            </table></div>
            <p class="src-ai">在方向滤波器的具体构造上，<strong>Gabor 滤波器</strong>是常用选择：它是加了高斯包络的正弦调谐波，方向 θ、尺度 σ、频率 f 可调，对特定方向和尺度的条纹响应最强；公式可写成 g(x,y) = exp(−(x′²+γ²y′²)/(2σ²))·cos(2πf x′+φ)，其中 x′、y′ 是旋转到滤波器方向后的坐标。<strong>可控滤波器（steerable filter）</strong>则允许通过少数基滤波器的线性组合连续旋转方向，省去为每个角度单独设计核。二者都属于滤波器组路线，差别只在核的构造方式。</p>
            <p class="src-ai">使用这些经典描述子时要注意参数选择：GLCM 的偏移量决定考察的邻接方向，灰度档位划分太细则矩阵稀疏、噪声敏感，太粗又会抹平细节；通常对多个偏移量分别统计后再汇总特征。Gabor 组则要按纹理的主导方向和尺度排布 θ 与 σ，方向角度间距、尺度层数不足时响应会漏检；同一组滤波器上再做归一化，可以削弱整体光照偏置带来的幅度波动。</p>
            <div class="src-block src-ai"><pre class="code"><code># GLCM 计算片段（NumPy 思路）
import numpy as np
I = np.array([[0,1,2,3],[1,2,3,0],[2,3,0,1],[3,0,1,2]])
glcm = np.zeros((4, 4))
for r in range(I.shape[0]):
    for c in range(I.shape[1] - 1):
        glcm[I[r, c], I[r, c+1]] += 1
glcm /= glcm.sum()          # 归一化为共现概率</code></pre></div>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>纹理表示 = 形似局部模式的滤波器 + 窗口内响应统计（均值、标准差、直方图）。</li>
              <li>两个方向导数滤波器给出二维特征：f<sub>x</sub> 对应竖直边缘，f<sub>y</sub> 对应水平边缘，二者皆小为平坦区。</li>
              <li>滤波器组覆盖多尺度、多方向、多类型（边缘、条状、斑点），形成 d 维特征向量。</li>
              <li>特征空间距离（如 L2）衡量纹理相似度；窗口尺度可取描述趋于稳定的尺度。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv4-synth',
      heading: '4.3 纹理合成：从马尔可夫链到块采样',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>4.3.1 合成目标与挑战</h3>
            <p>纹理合成的目标是：给定一小块纹理样例，生成任意大小的新样本，并且看起来「像同一种材料」。典型用途包括虚拟环境贴图、图像修复（填补孔洞）、表面贴图与媒体内容制作。挑战在于：方法必须能同时覆盖 4.1 节说的整个谱系——从高度重复的周期纹理到高度随机的随机纹理，对两端都要成立。</p>
            <p class="src-ai">本节两条路线先后出现：先是 Efros 与 Leung（ICCV 1999）的<strong>逐像素非参数采样</strong>；随后是 Efros 与 Freeman（SIGGRAPH 2001）的<strong>按块合成与最小误差边界切割</strong>，用一次填整块的方式解决逐像素搜索太慢的问题。</p>

            <h3>4.3.2 从马尔可夫链到马尔可夫随机场</h3>
            <p>先回顾一维的马尔可夫链：一个随机变量序列，马尔可夫假设指每个状态只依赖前一个状态（一阶马尔可夫链），依赖关系由条件概率给出；推广到 N 阶则依赖前面 N 个状态。课件用文本合成举例：从训练文档里统计单词（或字母）序列的转移概率，给定上文后按概率抽取下一个词，就能生成语法看似合理、但由样例语料拼凑出的新句子。例如统计到「dog」后面接「is」「eat」等词的各自概率，生成时就在这些候选间按概率抽样；统计依据完全来自样例文本，不预设语法规则或词义模型。</p>
            <p>把一维链推广到二维或多维，就得到<strong>马尔可夫随机场（MRF）</strong>：对于一阶 MRF，给定邻居 A、B、C、D 的取值，中心像素 X 取某一灰度的概率只由这组邻域决定，与远处像素的直接依赖被切断。</p>
            <figure class="fig">
              <svg viewBox="0 0 700 210" role="img" aria-label="MRF 邻域示意：中心像素 X 的条件概率由邻居 A B C D 决定">
                <g style="font-family:var(--font)" font-size="14">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="250" y="80" width="60" height="60" rx="8"/>
                    <rect x="150" y="80" width="60" height="60" rx="8"/>
                    <rect x="350" y="80" width="60" height="60" rx="8"/>
                    <rect x="250" y="150" width="60" height="60" rx="8"/>
                    <rect x="250" y="10" width="60" height="60" rx="8"/>
                  </g>
                  <text x="280" y="117" fill="var(--deck-accent)" text-anchor="middle" font-weight="700">X</text>
                  <text x="180" y="117" fill="var(--ink)" text-anchor="middle">A</text>
                  <text x="380" y="117" fill="var(--ink)" text-anchor="middle">B</text>
                  <text x="280" y="187" fill="var(--ink)" text-anchor="middle">C</text>
                  <text x="280" y="47" fill="var(--ink)" text-anchor="middle">D</text>
                  <text x="480" y="100" fill="var(--ink)">p(X | A, B, C, D)</text>
                  <text x="480" y="130" fill="var(--ink-2)" font-size="12.5">X 的取值只由邻域决定</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-7 一阶 MRF 邻域：中心像素的条件分布只依赖四个邻居（依课件 L4 第 81 页重绘）</p>
            </figure>
            <p class="src-ai">在工程实现里，MRF 常写成<strong>能量函数</strong>来最小化：E(x) = E<sub>data</sub>(x, I) + λ·E<sub>smooth</sub>(x)。数据项衡量当前像素取值与观测图像是否吻合，平滑项衡量相邻像素取值是否连贯，λ 控制两项的权重。合成或分割时不是直接抽样条件概率，而是在邻域约束下求能量最小的标号；这类相邻耦合的优化问题常用<strong>图割（graph cut）</strong>等组合优化方法求解，把像素当作节点、邻接关系当作边，按最小割划分标号。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="MRF 能量组成：数据项与平滑项加权求和">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4" rx="8">
                    <rect x="70" y="60" width="200" height="100" rx="8"/>
                    <rect x="490" y="60" width="200" height="100" rx="8"/>
                  </g>
                  <text x="170" y="98" fill="var(--ink)" text-anchor="middle">数据项 E<tspan baseline-shift="sub" font-size="11">data</tspan></text>
                  <text x="170" y="126" fill="var(--ink-2)" text-anchor="middle" font-size="12">像素取值与观测图像吻合</text>
                  <text x="590" y="98" fill="var(--ink)" text-anchor="middle">平滑项 E<tspan baseline-shift="sub" font-size="11">smooth</tspan></text>
                  <text x="590" y="126" fill="var(--ink-2)" text-anchor="middle" font-size="12">相邻像素取值连贯</text>
                  <line x1="270" y1="110" x2="330" y2="110" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="430" y1="110" x2="490" y2="110" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="380" y="116" fill="var(--ink)" text-anchor="middle">+ λ ·</text>
                  <text x="380" y="178" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">E(x) = E<tspan baseline-shift="sub" font-size="11">data</tspan>(x, I) + λ·E<tspan baseline-shift="sub" font-size="11">smooth</tspan>(x)，图割求最小能量</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-17 MRF 能量组成：数据项与平滑项加权求和（依课件原理重绘）</p>
            </figure>

            <h3>4.3.3 Efros–Leung 非参数采样：逐像素生成</h3>
            <p>把文本合成的思路搬到图像上：不再是「根据已有的上文单词插入下一个词」，而是<strong>根据周围已合成的像素值插入下一个像素的灰度</strong>。这一方法的核心假设正是 MRF 的邻域假设：一个像素的值只依赖它的邻域。它是非参数的——不显式拟合纹理模型或概率分布，直接在样例图里查找匹配邻域。</p>
            <p>合成单个像素的步骤如下：</p>
            <ol>
              <li>在样本图中找出所有与当前已合成邻域匹配的窗口；</li>
              <li>用 SSD（误差平方和）衡量匹配程度：SSD = Σ<sub>k</sub> (邻域值<sub>k</sub> − 候选窗口值<sub>k</sub>)²；完全匹配的邻域通常不存在，因此保留误差在最优值 (1+ε) 倍以内的候选（简化实现也可保留前若干个最佳匹配）；</li>
              <li>从候选窗口中随机抽取一个（可均匀抽样，也可按误差加权、更倾向于更好的匹配），把它的中心像素赋给待合成位置；</li>
              <li>从随机 3×3 种子开始逐层向外增长：每轮从与已填区域相邻的未填像素中，优先选择已填邻居更多者（同分随机），直到填满输出。</li>
            </ol>
            
            <p class="quiz-note src-ai"><strong>勘误与辨析（Efros–Leung 1999）：</strong>旧稿曾把增长顺序写成“按扫描顺序”，原论文并非如此：算法从随机 3×3 种子开始向外逐层增长，每轮只在已填区域的边界上选择待填像素，并优先选择已有更多已填邻居者（同分随机）。不同增长顺序会改变可用邻域的形状并造成方向性偏差。参见 <a href="https://people.eecs.berkeley.edu/~efros/research/NPS/efros-iccv99.pdf">Efros &amp; Leung, ICCV 1999 原论文</a>。</p>
            <p>邻域窗口大小是关键参数：窗口越大，约束越强，结果越不容易「长歪」，但搜索更慢、多样性也更差；窗口太小则邻域信息不足，容易长出样例中没有的结构。下面是该方法在织物类纹理上的合成结果，样例与输出在视觉上属于同一材料。</p>
            <p class="src-ai">用一个 3×3 邻域手算 SSD：已合成邻域 A 为 [120,122,118; 121,124,120; 119,122,121]，候选 B 为 [118,120,116; 119,122,118; 117,120,119]，对应像素差约为 2，SSD(A,B) ≈ 9×2² = 36；另一候选 C 为 [100,104,98; 102,108,100; 99,105,101]，差值在 16～20 之间，SSD(A,C) ≈ 3230。两者差距悬殊，显然 B 是更匹配的邻域；实际算法在全部候选中取误差在最优值 (1+ε) 倍以内者，再从中抽样。</p>
            <div class="src-block src-ai"><pre class="code"><code># Efros-Leung 逐像素采样（伪代码）
seed = 随机 3×3 块放入输出
while 输出未填满:
    收集与已填区域相邻的未填像素
    待填像素 = 已填邻居最多者（同分随机）
    在样例图中滑动同尺寸邻域窗口
    按 SSD 升序排列候选窗口
    候选集 = SSD ≤ (1+ε) × SSD_min 的窗口
    从候选集中按误差加权抽样一个
    将候选窗口的中心像素写入待填位置</code></pre></div>
            <figure class="fig">
              <img src="${MV_FIG}ch4/synthesized-french-canvas.png" alt="Efros-Leung 方法合成的帆布织物纹理结果" loading="lazy">
              <p class="fig-cap">图 4-8 逐像素非参数采样生成的织物纹理（原课件 L4 第 88 页）</p>
            </figure>

            <h3>4.3.4 失效案例：垃圾增长与逐字复制</h3>
            <p>该方法简单且效果出奇地好，一个直观结论是「合成比分析容易」；但它也有明确的失败模式。课件列出两类典型失败：</p>
            <ul>
              <li><strong>垃圾增长（growing garbage）</strong>：邻域匹配约束不足时，合成出样例中根本不存在的结构，纹理逐渐「长歪」。</li>
              <li><strong>逐字复制（verbatim copying）</strong>：候选匹配过于集中或样例偏小，输出大段照搬样例窗口，而不是生成新的、连续的纹理。</li>
            </ul>
            
            <figure class="fig">
              <img src="${MV_FIG}ch4/growing-garbage-failure.jpg" alt="垃圾增长失败案例：合成出样例中不存在的结构" loading="lazy">
              <p class="fig-cap">图 4-9 失效案例：约束不足时出现的垃圾增长（原课件 L4 第 91 页）</p>
            </figure>
            <p>此外，逐像素在整幅样例图上搜索匹配，计算量非常大；对大尺寸输出或高分辨率纹理，速度是主要瓶颈。</p>

            <h3>4.3.5 改进：按块合成与最小误差边界切割</h3>
            <p>Efros 与 Freeman（2001）的 Image Quilting 把合成单位从像素换成<strong>块</strong>。观察依据是：相邻像素高度相关，样例中相邻的块本身就保持着结构连续性。做法与逐像素采样一致，但目标变成 P(B | N(B))——给定已有邻域，采样一个完整块 B；一次填入整块像素，速度大幅提高，也更有利于保持大尺度结构。</p>
            <p>块与块之间允许重叠。直接把块贴上去，重叠处会出现明显接缝；解决办法是在重叠区域计算两块之间的差异（纵向边界上的重叠误差平方和），用<strong>动态规划</strong>找一条累计误差最小的边界切割路径，沿这条路径把两块无缝拼接。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="块拼接与最小误差边界切割示意：两个重叠块沿最小误差路径拼接">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="90" y="50" width="240" height="150" rx="6"/>
                    <rect x="250" y="50" width="240" height="150" rx="6"/>
                  </g>
                  <text x="170" y="128" fill="var(--ink)" text-anchor="middle">块 B1</text>
                  <text x="390" y="128" fill="var(--ink)" text-anchor="middle">块 B2</text>
                  <rect x="250" y="50" width="80" height="150" fill="none" stroke="var(--ink-2)" stroke-dasharray="5 4"/>
                  <path d="M290 50 L284 80 L296 110 L288 140 L294 170 L290 200" fill="none" stroke="var(--deck-accent)" stroke-width="2.2" stroke-linecap="round"/>
                  <text x="290" y="38" fill="var(--ink-2)" text-anchor="middle" font-size="12">重叠区</text>
                  <text x="470" y="90" fill="var(--ink)" font-size="12.5">沿累计误差最小的</text>
                  <text x="470" y="112" fill="var(--ink)" font-size="12.5">路径切割拼接</text>
                  <text x="470" y="146" fill="var(--ink-2)" font-size="12.5">路径由动态规划求得</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-10 最小误差边界切割：重叠区内按 DP 选最小累计误差路径（依课件 L4 第 96–97 页原理重绘）</p>
            </figure>
            <p class="src-ai">接缝代价可以手算一遍：设重叠区宽 1 列、共 4 行，每行两块在重叠位置的灰度差构成代价矩阵 c（行自上而下，列 0～2 表示路径可在三列间横向移动）：</p>
            <div class="src-block src-ai"><pre class="code"><code>c = 2 3 4
    5 2 3
    3 4 2
    4 2 5
DP 递推 E(r,c) = c(r,c) + min(E(r−1,c−1), E(r−1,c), E(r−1,c+1))
累计代价 E = 2 3 4
            7 4 6
            7 8 6
            11 8 11
末行最小值 8，回溯得路径 (0,0)→(1,1)→(2,2)→(3,1)</code></pre></div>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="DP 接缝代价网格：四行三列累计代价与最小路径">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="180" y="40" width="120" height="42" rx="4"/><rect x="320" y="40" width="120" height="42" rx="4"/><rect x="460" y="40" width="120" height="42" rx="4"/>
                    <rect x="180" y="92" width="120" height="42" rx="4"/><rect x="320" y="92" width="120" height="42" rx="4"/><rect x="460" y="92" width="120" height="42" rx="4"/>
                    <rect x="180" y="144" width="120" height="42" rx="4"/><rect x="320" y="144" width="120" height="42" rx="4"/><rect x="460" y="144" width="120" height="42" rx="4"/>
                    <rect x="180" y="196" width="120" height="42" rx="4"/><rect x="320" y="196" width="120" height="42" rx="4"/><rect x="460" y="196" width="120" height="42" rx="4"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="240" y="67">2</text><text x="380" y="67">3</text><text x="520" y="67">4</text>
                    <text x="240" y="119">7</text><text x="380" y="119">4</text><text x="520" y="119">6</text>
                    <text x="240" y="171">7</text><text x="380" y="171">8</text><text x="520" y="171">6</text>
                    <text x="240" y="223">11</text><text x="380" y="223">8</text><text x="520" y="223">11</text>
                  </g>
                  <polyline points="240,61 380,113 520,165 380,217" fill="none" stroke="var(--deck-accent)" stroke-width="2.4" stroke-linecap="round"/>
                  <circle cx="240" cy="61" r="5" fill="var(--deck-accent)"/><circle cx="380" cy="113" r="5" fill="var(--deck-accent)"/>
                  <circle cx="520" cy="165" r="5" fill="var(--deck-accent)"/><circle cx="380" cy="217" r="5" fill="var(--deck-accent)"/>
                  <text x="120" y="140" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">行自上而下</text>
                  <text x="660" y="140" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">累计最小代价 8</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-18 DP 接缝代价网格：递推累计代价并回溯最小路径（依课件原理重绘）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch4/quilting-woven-result.jpg" alt="按块合成的编织物纹理结果，块间经最小误差路径拼接" loading="lazy">
              <p class="fig-cap">图 4-19 按块合成的编织物结果：相邻块重叠区沿最小误差路径拼接（原课件 L4 第 98 页）</p>
            </figure>
            <p class="src-ai">块大小、重叠宽度与切割误差度量同样需要权衡：块越大结构保持越好，但多样性下降；重叠越宽接缝越自然，但候选块的约束越强。这一思路后来也被许多纹理与图像拼接方法继承。</p>
            <p class="src-ai">两条路线放在一起对比：逐像素采样邻域约束最细，能容纳较灵活的纹理变化，但每填一个像素都要全图搜索，计算量大；按块合成以整块为单位，速度快、大尺度结构更稳，但块内结构被整体照搬，局部自由度下降。实际系统常在逐像素精修与按块加速之间折中，例如先粗拼大块再在边界附近做小邻域精修。</p>

            <h3>4.3.6 纹理迁移：把纹理画到另一个物体上</h3>
            <p><strong>纹理迁移（texture transfer）</strong>进一步把「纹理」与「形状」分离：从一个物体上提取纹理，绘制到另一个物体上。难点在于形状与纹理纠缠在一起，直接采样会把目标物体的轮廓也改掉。可行技巧是：先给出目标形状的边界与粗略明暗（阴影）作为先验；采样时除了邻域匹配，再增加一条约束——候选位置的纹理要与底层目标图像在相应位置相似，从而在保留目标形状的前提下把源纹理贴上去。</p>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>MRF 把马尔可夫假设推广到二维：像素取值只由邻域决定；Efros–Leung 据此做逐像素非参数采样。</li>
              <li>合成流程：找匹配邻域 → SSD 容差内取候选 → 随机/按权抽样中心像素 → 从 3×3 种子向外按邻居数优先增长。</li>
              <li>典型失败：垃圾增长、逐字复制；逐像素搜索速度慢。</li>
              <li>Image Quilting 以块为合成单位，重叠区用动态规划求最小误差边界切割，更快且更保结构。</li>
              <li>纹理迁移分离形状与纹理，采样时附加与底层目标图像相似的约束。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv4-app',
      heading: '4.4 应用与小结',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>4.4.1 分析类应用：从纹理读懂场景</h3>
            <p>4.2 节的滤波器组特征直接支撑了一批分析任务。其一是<strong>材料（物质）分类</strong>：给定一块未知纹理区域，与带标注的训练样本比较纹理特征，判断它属于叶片、木材、草地、箔片、丝绒、秸秆中的哪一类。下图左侧是待分类的新图像，右侧是按类别组织的标注训练样本，特征相近即判为同类。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/material-classification-grid.jpg" alt="按叶片、木材、草地、箔片、丝绒、秸秆分类的纹理材料样本网格" loading="lazy">
              <p class="fig-cap">图 4-11 纹理材料分类：新图像与各类标注训练样本比较（原课件 L4 第 67 页）</p>
            </figure>
            <p>其二是<strong>图像检索</strong>：用纹理特征作为索引，在图库中找出外观相似的图像；经典工作用地球移动距离（EMD）比较纹理分布，发表于 International Journal of Computer Vision, 40(2), 2000。其三是<strong>场景类别描述</strong>：研究表明，相当一部分场景识别本质上可以归结为纹理识别，街道、浴室、卧室、厨房、客厅等场景在整体纹理上就有明显区别。其四是<strong>航空图像分割</strong>：俯视遥感图里农田、草地、铺装、厂房各有各的纹理，可按纹理特征把区域分开。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch4/aerial-satellite-segmentation.jpg" alt="机场与周边农田、城镇的航空遥感影像" loading="lazy">
              <p class="fig-cap">图 4-12 航空遥感影像：不同地物呈现不同纹理，可用于分割（原课件 L4 第 70 页）</p>
            </figure>
            <p class="src-ai">一条典型的纹理分类流水线可以拆成固定的几步：输入图先做灰度归一化，再送入滤波器组得到多方向、多尺度响应图，在分析窗口内汇总响应统计量形成特征向量，最后交给分类器输出材料或场景标签。分割任务则是把这一流程滑窗跑遍整幅图，在每个位置给出类别标号，再按空间一致性整理成区域。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 180" role="img" aria-label="纹理分类流水线：归一化、滤波响应、统计汇总、分类器到标签">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="20" y="62" width="108" height="56" rx="8"/><rect x="160" y="62" width="108" height="56" rx="8"/>
                    <rect x="300" y="62" width="108" height="56" rx="8"/><rect x="440" y="62" width="108" height="56" rx="8"/>
                    <rect x="580" y="62" width="140" height="56" rx="8"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="74" y="96">输入纹理</text><text x="214" y="96">归一化</text>
                    <text x="354" y="96">滤波器组响应</text><text x="494" y="96">统计汇总</text>
                    <text x="650" y="96">分类器 → 标签</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.4" fill="none">
                    <line x1="128" y1="90" x2="160" y2="90"/><line x1="268" y1="90" x2="300" y2="90"/>
                    <line x1="408" y1="90" x2="440" y2="90"/><line x1="548" y1="90" x2="580" y2="90"/>
                  </g>
                  <text x="380" y="150" fill="var(--ink-2)" text-anchor="middle" font-size="12">分割：同一流水线滑窗跑遍全图，逐位置给出类别标号</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-20 纹理分类流水线：从归一化到分类标签的处理步骤（依课件原理重绘）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch4/shape-from-texture-wall.png" alt="砖墙纹理随表面朝向发生透视缩短与变形，可反推表面朝向" loading="lazy">
              <p class="fig-cap">图 4-21 由纹理推断形状：砖墙单元在透视下缩短、倾斜，反映墙面朝向（原课件 L4 第 13 页）</p>
            </figure>
            <p>再加上 4.1 节提到的<strong>由纹理估计形状</strong>：利用纹理图案在表面上的透视缩短与变形反推朝向，分析类应用覆盖了材料、场景、地物与几何四个方向。在实际系统中，纹理特征通常与颜色、形状等特征联合使用：仅凭纹理难以区分颜色差异很大的同类材料，仅凭颜色又容易把光照阴影误判为不同区域，多类特征互补才能得到稳定的分类与分割结果。</p>
            <p class="src-ai">按领域再展开一层：材料分类用于木材、织物、石材、皮肤等表面的识别与质检；遥感分割利用农田、森林、道路、建筑屋面的纹理差异划分地物；纹理合成服务于游戏与三维建模的贴图、影视补景与图像修复；在超分辨率与风格化任务中，纹理统计也常用来约束生成结果保持材质颗粒一致。这些场景共享同一套表示思路，差别只在特征窗口、分类器与约束条件的取舍。</p>

            <h3>4.4.2 合成类应用：贴图、修复与媒体制作</h3>
            <p>4.3 节的合成方法则服务于另一组任务：虚拟环境中的表面贴图、图像修复与孔洞填补、三维模型外观贴敷，以及影视、游戏与媒体中大量手工或半自动的纹理处理、风格转换。课件也展示了媒体中人工制作的纹理合成案例：把一种材料的外观铺到另一个主体上，本质上是纹理迁移思想的手动版本。</p>
            <p class="src-ai">从工程角度看，合成类应用的共同要求是：新生成区域与已有区域在边界处连续，不出现明显接缝或重复图案；对周期纹理要保持对齐与重复节奏，对随机纹理要保持颗粒统计一致。图像修复（填洞）是其中约束最紧的一类：孔洞四周已有真实图像作为边界条件，合成只能在边界允许的范围内向外生长，这与 4.3 节逐像素合成时「优先填邻居多的边界像素」的策略直接对应。</p>
            <p class="src-ai">需要注意合成方法的边界：当样例过小、结构尺度超过邻域窗口，或目标区域的几何约束很强时，仍可能出现 4.3.4 节说的垃圾增长与逐字复制；风格迁移一类任务若只靠局部邻域匹配，容易丢失全局大尺度布局，需要额外的形状先验或全局约束兜底。选型时应先判断纹理属于周期还是随机、结构尺度多大，再决定窗口、块大小与重叠宽度。</p>

            <h3>4.4.3 本讲小结与前后讲联系</h3>
            <p>本讲要点可以归纳为三句话：纹理表示试图<strong>总结局部结构的重复模式</strong>；滤波器组测量局部邻域的响应变化，特征空间可以是多维的；邻域统计不仅可以用来分类，还可以反过来「采样」出新的纹理区域——这就是基于实例的合成方法。</p>
            <div class="src-block src-ai"><ul>
              <li><strong>向前联系</strong>：本讲的滤波器与上一讲的梯度、边缘检测一脉相承；二值图像与连通域分析则解决了「区域如何提取」的问题，纹理特征在提取出的区域上汇总。</li>
              <li><strong>向后联系</strong>：滤波器组与多尺度响应的思想，会在后续特征提取、局部描述子等内容中继续出现；基于实例的邻域匹配思想，也与图像拼接、修复等中级视觉方法相通。</li>
              <li><strong>方法定位</strong>：本讲方法属于经典的手工特征路线；后续课程介绍的学习型特征会自动从数据中获取滤波器与表示，但「局部结构 + 邻域统计」的基本直觉仍然成立。</li>
            </ul></div>
            <p class="src-ai">回顾本讲的两条主线可以看到，分析与合成常常互为印证：表示方法把纹理压缩成可比较的特征向量，合成方法则反过来利用邻域统计直接生成新的纹理区域；同一条「局部结构 + 邻域统计」的线索，既支撑了分类分割，也支撑了贴图与修复。理解这一对应关系，比记住单个算法的步骤更重要。</p>
            <div class="callout key"><p class="callout-h">作业提示</p><p>实现非参数纹理合成算法，分析窗口大小、形状以及不同匹配误差度量（不只 SSD）对合成效果的影响；阅读《Texture Synthesis by Non-parametric Sampling》（ICCV 1999）与《Image Quilting for Texture Synthesis and Transfer》（SIGGRAPH 2001）。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv4-self',
      heading: '4.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="本讲知识地图：纹理任务分为分析表示与合成两条主线">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="300" y="20" width="160" height="46" rx="8"/>
                    <rect x="90" y="130" width="240" height="56" rx="8"/>
                    <rect x="430" y="130" width="240" height="56" rx="8"/>
                  </g>
                  <text x="380" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">纹理（局部重复模式）</text>
                  <line x1="340" y1="66" x2="210" y2="130" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="420" y1="66" x2="550" y2="130" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="210" y="155" fill="var(--ink)" text-anchor="middle">分析表示</text>
                  <text x="210" y="176" fill="var(--ink-2)" text-anchor="middle" font-size="12">滤波器组 + 响应统计 → 特征向量</text>
                  <text x="550" y="155" fill="var(--ink)" text-anchor="middle">合成生成</text>
                  <text x="550" y="176" fill="var(--ink-2)" text-anchor="middle" font-size="12">MRF 邻域匹配：逐像素 / 按块采样</text>
                  <text x="210" y="215" fill="var(--ink-2)" text-anchor="middle" font-size="12">形状估计 · 分割 · 分类 · 检索</text>
                  <text x="550" y="215" fill="var(--ink-2)" text-anchor="middle" font-size="12">贴图 · 填洞 · 纹理迁移</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-13 本讲知识地图：同一局部模式线索分出分析与合成两条主线（依课件原理重绘）</p>
            </figure>
            <p class="src-ai">下面四道自测题覆盖定义、表示、合成与失效边界，建议先独立作答，再对照参考答案。</p>
            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>为什么说纹理特征处于比边缘、像素更高的层次？判断一处图像区域是否构成纹理，为什么必须约定观察尺度？</li>
              <li>给定两个方向导数滤波器，某窗口测得 f<sub>x</sub> = 2、f<sub>y</sub> = 19；另一窗口测得 f<sub>x</sub> = 18、f<sub>y</sub> = 3。请分别判断两个窗口以什么方向的边缘为主，并说明 f<sub>x</sub>、f<sub>y</sub> 各对应哪个方向的灰度变化。</li>
              <li>简述 Efros–Leung 非参数纹理合成的完整流程；说明它属于参数方法还是非参数方法，以及「垃圾增长」和「逐字复制」分别指什么。</li>
              <li>Image Quilting 为什么要把合成单位从像素换成块？重叠块之间的接缝是用什么方法、按什么准则消除的？</li>
            </ol></div>
            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>纹理是局部区域内一组局部模式的频率、方向分布与强度统计，不是单个像素或单条边缘的属性，因此处于更高层次。尺度方面：同一结构在近景是可分辨的物体，在远景退化为区域外观（如一片叶子 vs 一整棵树冠），所以是否构成纹理取决于分析窗口大小。</li>
              <li>第一个窗口 f<sub>y</sub> 大、f<sub>x</sub> 小，以水平边缘为主；第二个窗口 f<sub>x</sub> 大、f<sub>y</sub> 小，以竖直边缘为主。f<sub>x</sub> 是沿水平方向（x 方向）的灰度变化，对竖直边缘响应强；f<sub>y</sub> 是沿垂直方向（y 方向）的灰度变化，对水平边缘响应强。</li>
              <li>流程：从随机 3×3 种子开始；在样例图中查找与已合成邻域匹配的窗口，用 SSD 度量并保留最优值 (1+ε) 倍以内的候选；从候选中随机（或按误差加权）抽取一个，取其中心像素填入待合成位置；每轮在已填区域边界上优先选择已填邻居更多的未填像素（同分随机），向外逐层增长直到填满。该方法不显式拟合纹理模型或概率分布，属于非参数方法。垃圾增长指约束不足时合成出样例中不存在的结构、纹理长歪；逐字复制指输出大段照搬样例窗口，没有生成连续的新纹理。</li>
              <li>逐像素搜索在整幅样例上匹配，速度很慢；换成块后一次填入整块像素，速度大幅提高，也更有利于保持大尺度结构。重叠块在重叠区内计算差异，用动态规划寻找累计误差最小的边界切割路径，沿路径把两块无缝拼接。</li>
            </ol></div>

            <h4>补充自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>同样是 4×4 灰度图，为什么 GLCM 比灰度直方图更能区分方向性纹理？请写出两个常用的 GLCM 二阶特征。</li>
              <li>Gabor 滤波器的方向 θ、尺度 σ、频率 f 分别控制响应的什么方面？可控滤波器（steerable filter）相比为每个角度单独设计核，便利在哪里？</li>
              <li>MRF 能量函数中的数据项与平滑项各起什么作用？平滑权重 λ 过大或过小分别会导致什么结果？</li>
              <li>Image Quilting 中块大小与重叠宽度应如何权衡？DP 切割路径是在重叠区内按什么代价、以什么准则回溯得到的？</li>
            </ol></div>
            <h4>补充参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>直方图只汇总各灰度档位的频次，丢失空间排布；GLCM 统计相隔偏移的灰度对共现次数，保留局部灰度搭配，因此排布与方向不同的纹理可以被分开。常用二阶特征包括对比度、同质性（能量、熵亦可）。</li>
              <li>方向 θ 选择响应条纹的朝向；尺度 σ 控制滤波器核的空间宽度，对应粗尺度或细尺度；频率 f 控制条纹的疏密。可控滤波器可用少数基滤波器的线性组合连续旋转方向，不必为每个角度单独设计核，方向调节更灵活。</li>
              <li>数据项约束像素取值与观测图像吻合，平滑项约束相邻像素取值连贯。λ 过大时过度平滑，细节与边界被抹掉；λ 过小时平滑约束不足，结果噪声大、区域不连贯。</li>
              <li>块越大越有利于保持大尺度结构，但合成多样性下降；块小则相反。重叠越宽接缝越自然，但对候选块的约束越强。DP 在重叠区内逐行累计灰度差异（差值平方和）代价，取累计代价最小者回溯出切割路径。</li>
            </ol></div>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="纹理合成方法时间线：1999 逐像素、2001 按块、后续图割与学习型特征">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="80" y1="95" x2="700" y2="95" stroke="var(--ink-2)" stroke-width="1.6"/>
                  <g fill="var(--deck-accent)">
                    <circle cx="180" cy="95" r="7"/><circle cx="350" cy="95" r="7"/><circle cx="520" cy="95" r="7"/><circle cx="660" cy="95" r="7"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="180" y="62">1999</text><text x="350" y="62">2001</text><text x="520" y="62">后续</text><text x="660" y="62">学习型</text>
                    <text x="180" y="128">Efros–Leung</text><text x="350" y="128">Image Quilting</text>
                    <text x="520" y="128">MRF 与图割优化</text><text x="660" y="128">自动获取特征</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="11.5">
                    <text x="180" y="150">逐像素非参数采样</text><text x="350" y="150">按块 + DP 接缝</text>
                    <text x="520" y="150">能量最小化求解</text><text x="660" y="150">局部结构直觉仍成立</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 4-22 纹理合成方法时间线：从逐像素采样到按块合成，再到优化与学习型路线（依课件原理重绘）</p>
            </figure>

            <h3>延伸阅读与动手练习</h3>
            <div class="src-block src-ai"><ul>
              <li>经典论文：Efros A. A., Leung T. K., <em>Texture Synthesis by Non-parametric Sampling</em>, ICCV 1999；Efros A. A., Freeman W. T., <em>Image Quilting for Texture Synthesis and Transfer</em>, SIGGRAPH 2001。可从作者主页 Efros 的 Berkeley 页面检索原文：<a href="https://people.eecs.berkeley.edu/~efros/">https://people.eecs.berkeley.edu/~efros/</a>。</li>
              <li>教材参考：Richard Szeliski《Computer Vision: Algorithms and Applications》纹理章节，书站：<a href="https://szeliski.org/Book/">https://szeliski.org/Book/</a>。</li>
              <li>工具练习：在 OpenCV 文档中查阅导数（Sobel）、高斯模糊与图像统计相关接口，尝试对一组自然纹理图计算多方向滤波响应并聚类：<a href="https://docs.opencv.org/4.x/">https://docs.opencv.org/4.x/</a>。</li>
              <li>动手练习：实现一个简化版逐像素纹理合成，分别把邻域窗口设为 3×3、5×5、7×7，观察结果稳定性与多样性的变化；再把匹配误差从 SSD 换成归一化互相关（NCC），比较接缝与失真差异。</li>
            </ul></div>`,
        },
      ],
    },
  ],
};

export default ch4;
