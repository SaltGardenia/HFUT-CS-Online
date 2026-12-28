/* 第 7 讲 局部不变特征检测 —— 依据「lecture 7 local invariant feature detection」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch7: GenChapter = {
  id: 'deck7',
  no: '第7讲',
  title: '局部不变特征检测',
  subtitle: '局部特征三要素 · Harris 角点 · LoG 尺度选择 · SIFT 描述与匹配',
  lede:
    '<p>多视图匹配（拼接、三维重建、实例识别）依赖同一个物体在不同图像中的对应点。本讲给出一套完整的局部特征流程：检测（找到可重复的兴趣点）、描述（为兴趣点周围提取向量）、匹配（在描述子之间找对应）。重点是 Harris 角点为什么对旋转不变却对尺度敏感，以及 LoG 如何自动选择尺度、SIFT 如何用方向直方图得到对旋转和光照更稳健的描述子。</p>',
  toc: [
    { id: 'sec-mv7-props', text: '7.1 局部特征的组成与期望属性', level: 2 },
    { id: 'sec-mv7-harris', text: '7.2 Harris 角点检测', level: 2 },
    { id: 'sec-mv7-scale', text: '7.3 尺度选择与 LoG 斑点检测', level: 2 },
    { id: 'sec-mv7-sift', text: '7.4 SIFT 描述子与匹配', level: 2 },
    { id: 'sec-mv7-selfcheck', text: '7.5 本讲自测、拓展阅读与小结', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv7-props',
      heading: '7.1 局部特征的组成与期望属性',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>7.1.1 为什么需要局部特征</h3>
            <p class="src-ai">前面几讲处理的是<strong>单幅图像内部</strong>的问题：滤波求边缘、分割与聚类拟合、检测直线与圆。从这一讲开始，问题转向<strong>多幅图像之间</strong>：同一个建筑、同一个物体或同一片场景，在不同相机位置、不同焦距、不同光照下被拍到两张甚至更多图像，我们要判断第二幅图里的哪个位置对应第一幅图里的哪个位置。全景拼接、宽基线立体、运动跟踪、移动机器人导航、三维重建、特定物体或场景识别，本质上都建立在这种「对应关系」之上。</p>
            <p class="src-ai">如果整幅图像整体都很相似，匹配可以直接在像素层面对比；但真实图像往往存在遮挡、杂乱背景、视角变化和局部形变，整图比对既慢又不可靠。局部特征的思路是：不在整幅图像上找对应，而是先从每幅图中挑出一批<strong>稳定、独特、可重复出现</strong>的小区域（兴趣点及其邻域），再只为这些小区域建立对应。这样即使图像大部分被背景或遮挡占据，只要少数几个小区域能对上，整张图的几何关系就可以估计出来。</p>
            <p class="src-ai">典型场景可以帮助理解为什么必须走局部路线：多张手机照片拼成全景图时，相邻照片只有边缘部分重叠；三维重建中，同一面墙在两张照片里的透视方向不同；地标识别时，查询照片里可能混入游客、阴影和不同季节的植被。这些任务都不要求把整幅图对齐，只要求在重叠或可见的局部找到若干可靠对应点。后续讲次中，由这些对应点估计单应矩阵、基础矩阵或三维位置，都建立在本讲给出的检测与匹配结果之上。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/feature-dots-mountain.jpg" alt="雪山图像上检测出的一批局部兴趣点" loading="lazy">
              <p class="fig-cap">图 7-1 在一张场景图上检测出的局部兴趣点（原课件 L7 第 16 页）：检测器只在纹理丰富、结构独特的位置布点，平坦天空与单调坡面几乎不产生候选点。</p>
            </figure>
            <h3>7.1.2 检测、描述、匹配三个环节</h3>
            <p>一条完整的局部特征流水线由三个依次衔接的环节组成，课件中反复出现这三步的分工：</p>
            <ol>
              <li><strong>检测（detection）</strong>：在图像中识别兴趣点（关键点）的位置，输出一组带坐标、有时还带尺度与方向的候选点；</li>
              <li><strong>描述（description）</strong>：对每个兴趣点周围的局部区域提取一个定长的向量（描述子，descriptor），用向量的外观刻画这个局部结构；</li>
              <li><strong>匹配（matching）</strong>：在两幅图的描述子集合之间找对应关系，通常按距离最近原则配对，并加约束剔除模糊配对。</li>
            </ol>
            
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="局部特征流水线：检测、描述、匹配三个环节依次衔接">
                <g style="font-family:var(--font)">
                  <rect x="30" y="48" width="200" height="92" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="280" y="48" width="200" height="92" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="530" y="48" width="200" height="92" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M234 94 h38 m-10 -7 l10 7 l-10 7" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M484 94 h38 m-10 -7 l10 7 l-10 7" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="130" y="82" fill="var(--ink)" font-size="16" font-weight="700" text-anchor="middle">① 检测</text>
                  <text x="130" y="110" fill="var(--ink-2)" font-size="12" text-anchor="middle">兴趣点坐标、尺度、方向</text>
                  <text x="130" y="130" fill="var(--ink-2)" font-size="12" text-anchor="middle">Harris / LoG / DoG 检测器</text>
                  <text x="380" y="82" fill="var(--ink)" font-size="16" font-weight="700" text-anchor="middle">② 描述</text>
                  <text x="380" y="110" fill="var(--ink-2)" font-size="12" text-anchor="middle">局部邻域 → 定长向量</text>
                  <text x="380" y="130" fill="var(--ink-2)" font-size="12" text-anchor="middle">SIFT 等直方图描述子</text>
                  <text x="630" y="82" fill="var(--ink)" font-size="16" font-weight="700" text-anchor="middle">③ 匹配</text>
                  <text x="630" y="110" fill="var(--ink-2)" font-size="12" text-anchor="middle">描述子距离最近配对</text>
                  <text x="630" y="130" fill="var(--ink-2)" font-size="12" text-anchor="middle">最近邻 + 比率检验</text>
                  <text x="380" y="172" fill="var(--ink-2)" font-size="12" text-anchor="middle">三步分别在每幅图上独立运行检测，再跨图比较描述子</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-2 局部特征三环节（依课件原理重绘）：检测只依赖单幅图像自身结构，描述把局部外观向量化，匹配在两幅图的向量之间建立对应。</p>
            </figure>
            <h3>7.1.3 好的局部特征应当具备什么属性</h3>
            <p>课件把理想局部特征的要求归纳为四条，理解这四条后，后面所有检测器与描述子的设计都可以对照它们来评判：</p>
            <table class="tbl">
              <thead><tr><th>属性</th><th>含义</th><th>不达标的后果</th></tr></thead>
              <tbody>
                <tr><td><strong>重复性</strong></td><td>尽管存在几何与光度变换，同一个结构在几张图像中都能被检出来</td><td>两幅图各自检出一批点，却几乎没有重合，无法配对</td></tr>
                <tr><td><strong>显著性（独特性）</strong></td><td>每个特征的描述都足够独特，能可靠区分它对应哪个点</td><td>一片重复纹理或匀质区域上的点彼此雷同，配对出现歧义</td></tr>
                <tr><td><strong>紧凑与高效</strong></td><td>特征数量远少于像素数，计算与匹配开销可控</td><td>候选点过密，描述与匹配随图像尺寸平方级膨胀</td></tr>
                <tr><td><strong>局部性</strong></td><td>特征只占图像中较小的区域，对杂乱背景和遮挡鲁棒</td><td>区域过大时，局部结构被周边背景或遮挡稀释，描述失效</td></tr>
              </tbody>
            </table>
            
            <h3>7.1.4 检测与描述之间的目标张力</h3>
            <p>检测和描述追求的目标并不完全一致：检测希望「这个位置在两幅图中都出现」，偏向重复性；描述希望「这个位置的外观能和别的位置区分开」，偏向独特性。两者有时还会互相牵制：大片重复纹理里的点虽然容易检出，却彼此雷同，显著性差；结构非常独特的位置又可能因为视角变化或遮挡在另一幅图里不再可见。检测器和描述子的设计，本质上是在这两组要求之间取平衡。更关键的是，检测程序必须<strong>独立地</strong>在每幅图上运行，事先并不知道另一幅图里有什么、匹配目标是谁，因此只能依赖图像自身的局部结构来选择候选点。</p>
            <p class="src-ai">与前面讲次的衔接也值得注意：滤波求边缘、纹理摘要这些低层算子描述的是像素级局部信息，还没有回答「哪些点值得拿去跨图配对」。本讲把这些低层响应组织成兴趣点，再为兴趣点设计向量描述，相当于在低层图像表示和多视图几何之间架起一座桥。</p>
            <p>图像里哪类结构最适合承担这个任务？<strong>平坦区域</strong>到处都一样，既不重复出现在特定位置，也无法区分；<strong>边缘</strong>沿切线方向移动时外观几乎不变，点在边缘上可以左右滑动，坐标不稳定；只有<strong>角点</strong>（两个边缘方向交汇）和<strong>斑点</strong>（与周围灰度明显不同的小块）在所有方向上都有显著变化，位置容易被重复锁定。如果在一张实景图上手动挑选匹配点，人眼也会本能地落在屋檐转角、窗框交叉、石块棱角和纹理斑块上，而不是天空、墙面或纯色路面；自动检测器要复现的正是这种选择。本讲后面两节正好对应这两类稳定结构：7.2 讲 Harris 角点检测，7.3 讲 LoG/DoG 斑点检测；7.4 再回到描述与匹配，用 SIFT 把检出的点变成可比较的向量。</p>
            <h3>7.1.5 跨图匹配要克服的两类变换</h3>
            <p>两幅图像之间的差异可分为<strong>几何变换</strong>与<strong>光度变换</strong>两类。几何变换包括平移、平面内旋转、缩放（尺度）以及视角变化；光度变换包括整体亮度的缩放与偏移、对比度变化、模糊和噪声。检测器要在几何变换之后仍能回到同一位置，描述子要在两类变换之下保持向量接近。</p>
            <p class="src-ai">本讲后续内容正是按消除这两类变换的线索展开：Harris 的特征值分析获得旋转不变性，LoG/DoG 的尺度空间选择消除缩放影响，SIFT 的主方向对齐消除平面旋转，向量归一化抵消整体亮度缩放。理解「哪一步对应消除哪类变换」，可以把零散的算法步骤串成一条线。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="平移、旋转、缩放、亮度四类几何与光度变换示意">
                <g style="font-family:var(--font)">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="40" y="30" width="150" height="120" rx="10"/>
                    <rect x="220" y="30" width="150" height="120" rx="10"/>
                    <rect x="400" y="30" width="150" height="120" rx="10"/>
                    <rect x="580" y="30" width="150" height="120" rx="10"/>
                  </g>
                  <path d="M95 100 l30 0 m-8 -7 l8 7 l-8 7" stroke="var(--deck-accent)" stroke-width="1.6" fill="none"/>
                  <circle cx="95" cy="80" r="10" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <circle cx="125" cy="80" r="10" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <path d="M295 110 a26 26 0 1 1 18 -24" stroke="var(--deck-accent)" stroke-width="1.6" fill="none"/>
                  <path d="M313 80 l8 2 l-5 7" fill="var(--deck-accent)"/>
                  <rect x="283" y="92" width="24" height="24" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="448" y="92" width="34" height="34" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <rect x="462" y="78" width="20" height="20" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <circle cx="635" cy="90" r="16" fill="var(--ink-2)" fill-opacity="0.25"/>
                  <circle cx="675" cy="90" r="16" fill="var(--ink-2)" fill-opacity="0.55"/>
                  <text x="115" y="178" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">平移</text>
                  <text x="295" y="178" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">旋转</text>
                  <text x="475" y="178" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">缩放</text>
                  <text x="655" y="178" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">亮度变化</text>
                  <text x="380" y="206" fill="var(--ink-2)" font-size="12" text-anchor="middle">前三类属于几何变换，亮度变化属于光度变换；局部特征需对这些变化保持稳定。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-12 跨图匹配要克服的四类变换（依课件原理重绘）：平移、旋转、缩放改变局部结构的位置与朝向，亮度缩放与偏移改变灰度分布。</p>
            </figure>
            <div class="callout key src-block src-ai"><p class="callout-h">本节要点</p><ul>
              <li>局部特征流水线：检测 → 描述 → 匹配，检测在单幅图上独立完成，匹配跨图进行。</li>
              <li>四条理想属性：重复性、显著性、紧凑高效、局部性。</li>
              <li>平坦区与边缘位置不稳定，角点和斑点才是可重复、可区分的候选结构。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv7-harris',
      heading: '7.2 Harris 角点检测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>7.2.1 直觉：窗口朝各个方向移动时，强度怎么变</h3>
            <p>角点检测器最朴素的想法是：在待考察位置放一个小窗口，观察把窗口向四周平移一小段距离后，窗口内的图像强度变化有多大。</p>
            <ul>
              <li><strong>平坦区域</strong>：窗口向任何方向移动，邻域灰度都差不多，强度变化很小；</li>
              <li><strong>边缘</strong>：沿边缘切线方向移动几乎不变，垂直于边缘方向移动才明显变化；</li>
              <li><strong>角点</strong>：无论朝哪个方向移动，强度都会发生显著变化，位置被两个方向的结构「夹住」。</li>
            </ul>
            
            <p>因此角点是一类「独特的兴趣点」：它在所有方向上都有响应，比平坦区和边缘更容易在另一幅图中被重新检出。这一节的任务就是把上面这句话写成可计算的量。</p>
            <h3>7.2.2 二次型与结构矩阵 M</h3>
            <p>设窗口中心为 <code>(x, y)</code>，窗口平移量为 <code>(u, v)</code>，窗口内像素 <code>(x, y)</code> 的灰度为 <code>I(x, y)</code>，平移后灰度差为 <code>I(x+u, y+v) − I(x, y)</code>。窗口内强度变化总量写为：</p>
            <div class="formula">E(u, v) = Σ<sub>w</sub> w(x, y) · [ I(x+u, y+v) − I(x, y) ]²</div>
            
            <p>其中 <code>w(x, y)</code> 是窗口权重，常用高斯窗，使靠近中心的像素贡献更大。对灰度差做一阶泰勒展开，<code>I(x+u, y+v) − I(x, y) ≈ I<sub>x</sub>·u + I<sub>y</sub>·v</code>，平方后整理成二次型：</p>
            <div class="formula">E(u, v) ≈ [u&nbsp;v] M [u; v]，&nbsp; M = Σ<sub>w</sub> w · [ I<sub>x</sub>²&nbsp;&nbsp;I<sub>x</sub>I<sub>y</sub>; I<sub>x</sub>I<sub>y</sub>&nbsp;&nbsp;I<sub>y</sub>² ]</div>
            
            <p>矩阵 M 称为<strong>结构矩阵</strong>（也叫自相关矩阵）：对角元是两个方向梯度平方的加权和，非对角元是梯度乘积的加权和。它把窗口内的梯度方向分布压缩成一个 2×2 矩阵，二次型 <code>E(u, v)</code> 在平面上的等高线形状，就由 M 的两个特征值决定。</p>
            <p class="src-ai">把灰度差平方逐项展开可以看清 M 各元素的来源：<code>(I<sub>x</sub>u + I<sub>y</sub>v)² = I<sub>x</sub>²u² + 2I<sub>x</sub>I<sub>y</sub>uv + I<sub>y</sub>²v²</code>，写成矩阵形式正是 <code>[u&nbsp;v] M [u; v]</code>。对角元 I<sub>x</sub>²、I<sub>y</sub>² 分别度量两个坐标轴方向上的梯度强度，非对角元 I<sub>x</sub>I<sub>y</sub> 度量两个梯度方向的耦合；窗口内所有像素按权重 w 累加后，就得到该位置的结构张量。</p>
            <p class="src-ai">与 Moravec 检测器对照：Moravec 只在水平、竖直、对角等几个离散方向上平移窗口、取最小灰度变化；Harris 用结构矩阵的特征值覆盖连续的所有平移方向，因此对斜向边缘和角点的判断更稳定，这也是 Harris 方法被广泛沿用的原因之一。</p>
            <p class="src-ai">实际求梯度时，I<sub>x</sub>、I<sub>y</sub> 一般用差分算子或 Sobel 类模板从平滑后的图像上估计；先高斯平滑再求导，可以抑制像素噪声对梯度平方和乘积的放大。在 Harris 之前，Moravec 检测器已经用「向几个固定方向平移窗口、比较灰度变化」的思路找角点；Harris 与 Stephens 的改进是把方向连续化，用矩阵刻画任意平移方向上的响应，而不只检查水平、竖直和对角几个离散方向。</p>
            <h3>7.2.3 用特征值解读局部结构</h3>
            <p>设 M 的两个特征值为 <code>λ<sub>1</sub> ≥ λ<sub>2</sub> ≥ 0</code>（由构造 M 半正定，特征值非负）。它们分别对应梯度变化最强和最弱的方向：</p>
            <ul>
              <li><strong>平坦区</strong>：λ<sub>1</sub>、λ<sub>2</sub> 都很小，窗口内梯度弱，任何方向平移都几乎不改变强度；</li>
              <li><strong>边缘</strong>：一个特征值大、另一个很小，梯度只集中在垂直边缘的方向，沿边缘方向变化迟钝；</li>
              <li><strong>角点</strong>：两个特征值都大且比较接近，两个方向都有强梯度，窗口朝任何方向移动都响应明显。</li>
            </ul>
            
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="用结构矩阵特征值椭圆区分平坦区、边缘与角点">
                <g style="font-family:var(--font)">
                  <g stroke="var(--ink-2)" stroke-width="1.2" fill="none">
                    <line x1="70" y1="130" x2="210" y2="130"/>
                    <line x1="140" y1="60" x2="140" y2="200"/>
                    <line x1="320" y1="130" x2="460" y2="130"/>
                    <line x1="390" y1="60" x2="390" y2="200"/>
                    <line x1="570" y1="130" x2="710" y2="130"/>
                    <line x1="640" y1="60" x2="640" y2="200"/>
                  </g>
                  <circle cx="140" cy="130" r="20" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <ellipse cx="390" cy="130" rx="48" ry="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <ellipse cx="640" cy="130" rx="44" ry="34" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="140" y="228" fill="var(--ink)" font-size="14" font-weight="700" text-anchor="middle">平坦区</text>
                  <text x="140" y="246" fill="var(--ink-2)" font-size="12" text-anchor="middle">λ₁、λ₂ 都小</text>
                  <text x="390" y="228" fill="var(--ink)" font-size="14" font-weight="700" text-anchor="middle">边缘</text>
                  <text x="390" y="246" fill="var(--ink-2)" font-size="12" text-anchor="middle">λ₁ ≫ λ₂</text>
                  <text x="640" y="228" fill="var(--ink)" font-size="14" font-weight="700" text-anchor="middle">角点</text>
                  <text x="640" y="246" fill="var(--ink-2)" font-size="12" text-anchor="middle">λ₁ ≈ λ₂ 且都大</text>
                  <text x="214" y="126" fill="var(--ink-2)" font-size="11">λ₁</text>
                  <text x="146" y="66" fill="var(--ink-2)" font-size="11">λ₂</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-3 结构矩阵特征值对应的局部结构（依课件原理重绘）：椭圆短长轴分别对应 λ₂、λ₁；圆形小椭圆为平坦区，拉长椭圆为边缘，大而圆的椭圆为角点。</p>
            </figure>
            <h3>7.2.4 Harris 响应函数：不必显式求特征值</h3>
            <p>直接对每个像素求 2×2 矩阵的特征值代价偏高，Harris 提出用矩阵的行列式与迹组合出一个标量响应：</p>
            <div class="formula">R = det(M) − k · trace(M)²，&nbsp; det(M) = λ₁λ₂，&nbsp; trace(M) = λ₁ + λ₂</div>
            
            <p>其中经验系数 <code>k</code> 通常取 0.04～0.06。行列式衡量两个方向强度的乘积，迹的平方衡量整体强度水平；当两个特征值都大时，det 项占优，R 为大正数；当一大一小时，det 很小而 trace 项偏大，R 为负；两者都小时 R 接近零。判断类型要同时看 R 的符号与大小：R 为较大的正数是角点，R 为较大的负数是边缘，|R| 很小是平坦区（或噪声）。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/harris-r-regions.png" alt="按 R 的符号与大小划分平坦区、边缘与角点的示意" loading="lazy">
              <p class="fig-cap">图 7-4 按 Harris 响应 R 划分的三类区域（原课件 L7 第 34 页）：角点位于 R 为大正数的区域，边缘位于 R 为负的区域，|R| 很小处为平坦区。</p>
            </figure>
            <h3>7.2.5 手算一个小例子</h3>
            <p class="src-ai">为了把公式落实，下面用三个简化的结构矩阵算 R（取 k = 0.05，数值只用于说明计算流程）。</p>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>情形</th><th>M</th><th>特征值</th><th>det / trace</th><th>R</th><th>判定</th></tr></thead>
              <tbody>
                <tr><td>角点</td><td>[[8, 2], [2, 8]]</td><td>10, 6</td><td>det=60，trace=16</td><td>60 − 0.05×256 = 47.2</td><td>R≫0，角点</td></tr>
                <tr><td>边缘</td><td>[[8, 0], [0, 0.2]]</td><td>8, 0.2</td><td>det=1.6，trace=8.2</td><td>1.6 − 0.05×67.24 ≈ −1.76</td><td>R&lt;0，边缘</td></tr>
                <tr><td>平坦</td><td>[[0.2, 0], [0, 0.2]]</td><td>0.2, 0.2</td><td>det=0.04，trace=0.4</td><td>0.04 − 0.05×0.16 = 0.032</td><td>|R| 小，平坦</td></tr>
              </tbody>
            </table></div>
            <p class="src-ai">以角点为例：M 非对角元为 2，说明两个梯度方向耦合；特征值 10 与 6 都不小且相近，det=60 明显大于 k·trace²=12.8，R 为大正数。边缘情形只有一个方向有梯度，det 被小特征值压到 1.6，迹平方项 3.36 反超，R 转负。可以看到 R 的符号确实由「两个特征值是否同时偏大」决定。</p>
            <p class="src-ai">第二组算例继续用结构矩阵直接计算（仍取 k = 0.05）。设 M = [[5, 3], [3, 5]]，其特征值为 8、2，det=16，trace=10，R = 16 − 0.05×100 = 11.0，为正但不算大，属于「弱角点」；若 M = [[5, 0], [0, 5]]，两个特征值均为 5，det=25，trace=10，R = 25 − 5 = 20.0，两个方向同样强，是更典型的角点。对比可见，另一个方向梯度偏小时 R 会被显著压低，即使最强方向梯度不小，也不会被判为可靠角点。</p>
            <h3>补充：Shi-Tomasi 响应与 Harris 的对比</h3>
            <p>除 Harris 响应外，另一种常见做法是直接用较小特征值作为响应，即 Shi-Tomasi（Good Features to Track）判据：<code>R = min(λ<sub>1</sub>, λ<sub>2</sub>)</code>，最小特征值仍大于阈值的点保留为角点。两种方法都以「两个方向梯度都强」为角点条件，区别在于判据形式与参数调节。</p>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>检测器</th><th>响应函数</th><th>角点判据</th><th>特点</th></tr></thead>
              <tbody>
                <tr><td>Harris</td><td>R = det(M) − k·trace(M)²</td><td>R 为较大正数</td><td>无需显式求特征值；经验系数 k（0.04～0.06）需按场景调节</td></tr>
                <tr><td>Shi-Tomasi</td><td>R = min(λ₁, λ₂)</td><td>最小特征值大于阈值</td><td>直接以最弱方向强度排序；无 k 可调，常用于视频跟踪等场景</td></tr>
              </tbody>
            </table></div>
            <p class="src-ai">Shi-Tomasi 不比较行列式与迹的平方项，而是只要最弱方向的梯度仍然足够强就保留该点；它在光照波动和噪声下排序更稳，跟踪任务中经常优先使用。两种检测器定位到的点位置大体一致，后续描述子提取都可以在同一批候选点上进行。</p>
            <h3>7.2.6 检测流程与性质边界</h3>
            <p>完整的 Harris 检测分三步：</p>
            <ol>
              <li>对图像求梯度 I<sub>x</sub>、I<sub>y</sub>，在每个窗口内加权求和得到 M 与响应 R；</li>
              <li>保留 R 大于阈值的候选点；阈值随图像对比度、窗口尺度变化，不能套用固定数值；</li>
              <li>执行<strong>非极大值抑制</strong>：只保留邻域内 R 的局部最大值，避免一个角点周围排出一大片响应接近的点。</li>
            </ol>
            <figure class="fig">
              <img src="${MV_FIG}ch7/corner-detection-two-views.jpg" alt="同一建筑两个视角上检出的一批角点分布" loading="lazy">
              <p class="fig-cap">图 7-13 两个视角上的角点检测结果（原课件 L7 第 26 页）：左图纹理密集处布点较多，右图视角变化后仍在轮廓与纹理交汇处检出对应兴趣点。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch7/harris-corners-cow-toy.jpg" alt="奶牛玩具两个视角上叠加的红色角点标记" loading="lazy">
              <p class="fig-cap">图 7-14 玩具模型上的 Harris 角点叠加结果（原课件 L7 第 40 页）：红色标记集中在轮廓转折与纹理边缘处，平坦表面上几乎不布点。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 200" role="img" aria-label="Harris 角点检测五步流程：求梯度、累加结构矩阵、计算响应、阈值筛选、非极大值抑制">
                <g style="font-family:var(--font)">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="24" y="56" width="128" height="80" rx="10"/>
                    <rect x="176" y="56" width="128" height="80" rx="10"/>
                    <rect x="328" y="56" width="128" height="80" rx="10"/>
                    <rect x="480" y="56" width="128" height="80" rx="10"/>
                    <rect x="632" y="56" width="104" height="80" rx="10"/>
                  </g>
                  <path d="M156 96 h16 m-6 -6 l6 6 l-6 6" stroke="var(--deck-accent)" stroke-width="1.5" fill="none"/>
                  <path d="M308 96 h16 m-6 -6 l6 6 l-6 6" stroke="var(--deck-accent)" stroke-width="1.5" fill="none"/>
                  <path d="M460 96 h16 m-6 -6 l6 6 l-6 6" stroke="var(--deck-accent)" stroke-width="1.5" fill="none"/>
                  <path d="M612 96 h16 m-6 -6 l6 6 l-6 6" stroke="var(--deck-accent)" stroke-width="1.5" fill="none"/>
                  <text x="88" y="88" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">① 求梯度</text>
                  <text x="88" y="112" fill="var(--ink-2)" font-size="12" text-anchor="middle">Ix、Iy</text>
                  <text x="240" y="88" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">② 累加 M</text>
                  <text x="240" y="112" fill="var(--ink-2)" font-size="12" text-anchor="middle">窗口加权求和</text>
                  <text x="392" y="88" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">③ 计算 R</text>
                  <text x="392" y="112" fill="var(--ink-2)" font-size="12" text-anchor="middle">det − k·trace²</text>
                  <text x="544" y="88" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">④ 阈值筛选</text>
                  <text x="544" y="112" fill="var(--ink-2)" font-size="12" text-anchor="middle">保留 R 偏大处</text>
                  <text x="684" y="88" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">⑤ NMS</text>
                  <text x="684" y="112" fill="var(--ink-2)" font-size="12" text-anchor="middle">局部极大值</text>
                  <text x="380" y="172" fill="var(--ink-2)" font-size="12" text-anchor="middle">前三步在每个像素上独立计算，后两步决定最终输出的候选角点集合。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-15 Harris 检测五步流程（依课件原理重绘）：梯度与结构矩阵在像素层计算，阈值与非极大值抑制在候选层筛选。</p>
            </figure>
            <div class="src-block src-ai"><pre class="code"><code># 伪代码：Harris 角点检测主要步骤
Ix = Sobel(I, dx=1)
Iy = Sobel(I, dy=1)
M = window_sum(w * [Ix*Ix, Ix*Iy; Ix*Iy, Iy*Iy])
R = det(M) - k * trace(M)**2
corners = threshold(R, R > t)
corners = non_max_suppression(corners, window=3)</code></pre></div>
            <p>Harris 角点具有<strong>旋转不变性</strong>：旋转图像只是把梯度方向整体转了一个角度，M 相当于被正交变换共轭，特征值 λ<sub>1</sub>、λ<sub>2</sub> 保持不变，R 也不变。对整体亮度线性缩放，梯度同比例变化，R 虽被放大但排序基本不变，因此对亮度的整体增减有一定鲁棒性。但它<strong>没有尺度不变性</strong>：检测器用的是固定大小窗口，图像缩小后，原来的角点在窗口内可能只占一个边缘片段，甚至退化成平坦区，不再被稳定检出。要获得尺度不变性，必须显式地在多个尺度上检测，这正是 7.3 的内容。</p>
            <p class="src-ai">使用中还要注意两类失效：一是噪声明显的图像里，平滑不足会让平坦区也出现零星大响应，需要先滤波并配合阈值筛选；二是规则重复纹理（如棋盘格、窗户阵列）会产生大批相似角点，检出数量虽多，描述时却容易混淆。工程上常把 Harris 的角点定位与拉普拉斯的尺度估计结合，得到带尺度的角点；本讲 7.3 先解决斑点的尺度选择，7.4 再把定位与尺度交给 SIFT 统一处理。</p>
            <p class="quiz-note src-ai"><strong>勘误与辨析（Harris 响应分类）：</strong>旧稿把“R 为负”直接等同于边缘，忽略了绝对值很小的负值也属于平坦区。正确判断要结合符号与大小：R≫0 为角点，R≪0 为边缘，|R| 小为平坦区；阈值还会随图像对比度与窗口尺度变化。参见 <a href="https://doi.org/10.5244/C.2.23">Harris &amp; Stephens, A Combined Corner and Edge Detector (1988)</a>。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><ul>
              <li>M 由梯度的平方与乘积构成，不是灰度值本身；梯度弱的区域即使灰度层次丰富，M 的元素也可能很小。</li>
              <li>k 只是经验系数，调大 k 会让更多点被归为边缘；k 的取值不改变特征值本身。</li>
              <li>非极大值抑制是必要步骤：只做阈值筛选会在角点周围得到成簇重复点。</li>
            </ul></div>
            <p class="src-ai">与前后讲联系：梯度计算依赖前面滤波与边缘检测一讲；Harris 解决了「点在哪里」，但没解决「点在多大尺度上成立」，也没解决「点长什么样、怎么和另一幅图配对」，后者分别由 7.3 的尺度选择和 7.4 的 SIFT 描述子承接。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv7-scale',
      heading: '7.3 尺度选择与 LoG 斑点检测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>7.3.1 问题：检测器为什么需要尺度</h3>
            <p>7.2 已经指出 Harris 对旋转不变、对尺度敏感：固定窗口只能响应特定大小的结构。同一只斑点在近景图像中占几十像素、在远景图像中只占几个像素，用同一个窗口观察，远处斑点可能被当成噪声或边缘。人眼判断「这是一个斑点」时，本身就隐含了「它有多大」的信息；图像检测器也必须在<strong>位置</strong>和<strong>尺度</strong>两个维度上同时做出选择，才能在不同分辨率下重复检出同一个结构。</p>
            <h3>7.3.2 自动尺度选择的直觉</h3>
            <p>自动尺度选择的基本思路是：让某个签名函数 f 在「位置」和「尺度」两个维度上都达到局部最大值。具体做法是对图像施加一系列尺度递增的滤波器，观察响应随尺度变化的曲线；曲线峰值对应的尺度，就是这个结构的特征尺度。换一张分辨率不同的图像，同一物体对应的响应曲线形状相似，峰值尺度会随物体大小等比例变化，从而实现尺度不变。</p>
            <p>这里有一个容易忽略的前提：尺度空间必须保持<strong>尺度方差的连续性</strong>。相邻尺度之间的 σ 要按比例平滑递增，否则响应曲线会在两个尺度之间漏掉真正的峰值，检出来的尺度要么偏小、要么偏大。</p>
            <p class="src-ai">从物理直观上看，尺度空间就是对图像做逐级高斯平滑：σ 很小时，细纹理、小边缘和噪声都保留下来；σ 增大后，细结构被平滑掉，响应逐渐集中到更大的色块和斑点上。同一位置在不同 σ 下的响应连起来就是一条尺度曲线，曲线的峰标明「这个位置在多大尺度上是一个结构」。把不同分辨率图像中的同一斑点画成曲线，两条峰的位置会随物体大小等比例移动，这正是尺度不变性的来源。</p>
            <h3>7.3.3 签名函数：高斯拉普拉斯 LoG</h3>
            <p>二维斑点检测常用的签名函数是<strong>高斯拉普拉斯</strong>（Laplacian of Gaussian，LoG）：先把图像与高斯核 G<sub>σ</sub> 平滑，再求拉普拉斯 ∇²。LoG 是圆对称算子，中心呈深色凹陷、外围呈亮环，对亮斑点和暗斑点都有强响应，且不偏爱某一个方向。</p>
            <p class="src-ai">直接对原始尺度的 LoG 取极值会有偏差：未归一化的响应通常随尺度增大而衰减，曲线峰值天然偏向最小尺度。做自动尺度选择时应使用<strong>尺度归一化 LoG</strong>：</p>
            <div class="src-block src-ai"><div class="formula">归一化响应 = σ² · (I * ∇²G<sub>σ</sub>)</div></div>
            <p class="src-ai">乘以 σ² 后，不同尺度上的响应才可以放在同一条曲线上比较；亮斑与暗斑的符号相反：亮背景上的暗斑和暗背景上的亮斑在 LoG 下得到相反符号的响应，实现时按约定取极值或取绝对值，不必只挑单一符号。对每个位置在尺度维度上画响应曲线，取归一化响应的峰值作为该结构的特征尺度；再在位置—尺度空间中找局部极大值，就得到尺度不变的兴趣点。</p>
            <h3>7.3.4 用 DoG 近似 LoG</h3>
            <p>直接计算拉普拉斯需要二阶导数，对噪声敏感；工程上常用<strong>高斯差分</strong>（Difference of Gaussians，DoG）近似 LoG。两个相邻尺度高斯核之差与 LoG 有近似关系：</p>
            <div class="formula">G<sub>kσ</sub> − G<sub>σ</sub> ≈ (k − 1) σ² ∇²G<sub>σ</sub></div>
            
            <p>右边恰好带有尺度归一化所需的 σ² 因子，因此 DoG 既是 LoG 的高效近似，又天然是尺度归一化的。实现上只需要对同一幅图做多级高斯模糊、相邻两张相减，避免了显式求二阶导，计算量明显更小；SIFT 实际采用的就是 DoG 尺度空间。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/dog-approximates-log.png" alt="一维拉普拉斯曲线与高斯差分曲线形状对比" loading="lazy">
              <p class="fig-cap">图 7-5 一维情形下 LoG（蓝）与 DoG（红）曲线形状高度接近（原课件 L7 第 63 页）：两者都在中心凹陷、两侧各有一个旁瓣，DoG 以相邻高斯相减的方式逼近拉普拉斯。</p>
            </figure>
            <h3>7.3.5 高斯金字塔与 DoG 尺度空间</h3>
            <p class="src-ai">尺度空间在实现上组织成<strong>金字塔</strong>：先在一个八度（octave）内用 σ 按等比递增的高斯核对图像逐级模糊；该八度结束后把图像降采样一半，进入下一个八度，在更小的图像上重复模糊。八度之间降采样而不是一直用全尺寸图像继续增大 σ，是为了控制计算量：大尺度结构在缩小后的图像上仍占足够像素，无需在全分辨率上反复做大核卷积。相邻两张高斯图像相减得到一张 DoG 图，八度内的 DoG 图排成差分金字塔。兴趣点在 DoG 图的相邻尺度与空间邻域中寻找局部极值，再用插值细化位置与尺度。</p>
            <p class="src-ai">角点与斑点是两类互补的兴趣结构：角点由两个方向的边缘交汇而成，定位精度高，适合刻画物体轮廓转折；斑点是一块与周围灰度不同的圆形区域，响应覆盖范围更大，适合刻画纹理块和局部色块。LoG/DoG 检出的斑点尺度可以直接作为后续描述邻域的大小，这也是 SIFT 把检测与描述衔接起来的方式。</p>
            <h3>补充：跨尺度极值与亚像素定位</h3>
            <p class="src-ai">DoG 极值不能只在单张图内比较：候选点要与同一层 3×3 空间邻域，以及上、下相邻尺度层的对应位置一起比较，只有在这 3×3×3 邻域中响应达到局部最大（或最小），才成为候选关键点。仅在同一张图里找局部峰，会把跨尺度才显形的斑点漏掉。</p>
            <p class="src-ai">粗定位之后，再对 DoG 响应在位置与尺度上做二阶泰勒展开，把极值插值到离散网格之间，得到亚像素位置和亚尺度估计；对比度不足、边缘响应过强的点随后按阈值剔除。这一步细化直接决定后续描述子邻域的中心与大小。</p>
            <p class="src-ai">尺度序列数字例：一个八度内取 S=3 级，相邻高斯尺度比例 k = 2<sup>1/3</sup> ≈ 1.26；若起始 σ₀ = 1.6，本层四个尺度约为 1.60、2.02、2.55、3.21，降采样进入下一八度后，序列从对应 3.21 的尺度重新起步。尺度按等比递增而不是等差递增，正是为了保证尺度方差的连续性。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="DoG 跨尺度 3 乘 3 乘 3 极值邻域：上下相邻尺度层与同层空间邻域共同比较">
                <g style="font-family:var(--font)">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="90" y="40" width="150" height="110" rx="10"/>
                    <rect x="305" y="40" width="150" height="110" rx="10"/>
                    <rect x="520" y="40" width="150" height="110" rx="10"/>
                  </g>
                  <text x="165" y="30" fill="var(--ink-2)" font-size="12" text-anchor="middle">上一层尺度</text>
                  <text x="380" y="30" fill="var(--ink)" font-size="12" font-weight="700" text-anchor="middle">当前尺度层</text>
                  <text x="595" y="30" fill="var(--ink-2)" font-size="12" text-anchor="middle">下一层尺度</text>
                  <g stroke="var(--ink-2)" stroke-width="1">
                    <line x1="135" y1="70" x2="195" y2="70"/><line x1="135" y1="110" x2="195" y2="110"/>
                    <line x1="135" y1="70" x2="135" y2="110"/><line x1="195" y1="70" x2="195" y2="110"/>
                    <line x1="350" y1="70" x2="410" y2="70"/><line x1="350" y1="110" x2="410" y2="110"/>
                    <line x1="350" y1="70" x2="350" y2="110"/><line x1="410" y1="70" x2="410" y2="110"/>
                    <line x1="565" y1="70" x2="625" y2="70"/><line x1="565" y1="110" x2="625" y2="110"/>
                    <line x1="565" y1="70" x2="565" y2="110"/><line x1="625" y1="70" x2="625" y2="110"/>
                  </g>
                  <circle cx="165" cy="90" r="7" fill="var(--ink-2)" fill-opacity="0.4"/>
                  <circle cx="380" cy="90" r="9" fill="var(--deck-accent)"/>
                  <circle cx="595" cy="90" r="7" fill="var(--ink-2)" fill-opacity="0.4"/>
                  <g stroke="var(--deck-accent)" stroke-width="1.2" stroke-dasharray="4 3" fill="none">
                    <line x1="165" y1="90" x2="380" y2="90"/>
                    <line x1="380" y1="90" x2="595" y2="90"/>
                  </g>
                  <text x="380" y="188" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">中心候选点必须在 3×3 空间邻域与上下相邻尺度层中同时为极值</text>
                  <text x="380" y="214" fill="var(--ink-2)" font-size="12" text-anchor="middle">同层 8 个空间邻域点 + 上下层各 9 个位置，共 26 个比较对象；极值再经泰勒展开细化到亚像素。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-16 DoG 跨尺度极值邻域（依课件原理重绘）：候选点与同层空间邻域、上下相邻尺度层共同比较，极值经插值细化位置与尺度。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="高斯金字塔与相邻差分构成 DoG 尺度空间示意">
                <g style="font-family:var(--ink)">
                  <text x="30" y="34" fill="var(--ink)" font-size="14" font-weight="700">高斯图像金字塔（八度 1，大尺寸）</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="30" y="52" width="120" height="92"/>
                    <rect x="170" y="52" width="120" height="92"/>
                    <rect x="310" y="52" width="120" height="92"/>
                    <rect x="450" y="52" width="120" height="92"/>
                  </g>
                  <g fill="var(--ink-2)" font-size="12" text-anchor="middle">
                    <text x="90" y="104">σ</text>
                    <text x="230" y="104">kσ</text>
                    <text x="370" y="104">k²σ</text>
                    <text x="510" y="104">k³σ</text>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.5" fill="none">
                    <line x1="150" y1="70" x2="170" y2="70"/>
                    <line x1="290" y1="70" x2="310" y2="70"/>
                    <line x1="430" y1="70" x2="450" y2="70"/>
                  </g>
                  <text x="30" y="186" fill="var(--ink)" font-size="14" font-weight="700">DoG 差分金字塔（相邻高斯相减）</text>
                  <g fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4">
                    <rect x="100" y="204" width="120" height="76"/>
                    <rect x="240" y="204" width="120" height="76"/>
                    <rect x="380" y="204" width="120" height="76"/>
                  </g>
                  <g fill="var(--ink-2)" font-size="12" text-anchor="middle">
                    <text x="160" y="248">DoG 1</text>
                    <text x="300" y="248">DoG 2</text>
                    <text x="440" y="248">DoG 3</text>
                  </g>
                  <text x="580" y="104" fill="var(--ink-2)" font-size="12">降采样一半</text>
                  <path d="M580 118 h36 m-10 -7 l10 7 l-10 7" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="630" y="66" width="86" height="66"/>
                  </g>
                  <text x="673" y="104" fill="var(--ink-2)" font-size="12" text-anchor="middle">八度 2</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-6 高斯金字塔与 DoG 差分金字塔（依课件原理重绘）：同一八度内高斯尺度按等比递增，相邻高斯相减得到 DoG；八度结束后降采样进入下一八度，极值在相邻尺度与空间邻域中共同检测。</p>
            </figure>
            <h3>7.3.6 算例与检测结果</h3>
            <p class="src-ai">定性算例：设一个亮斑的半径约为 r，与其匹配的 LoG 核尺度大约取 σ ≈ r / √2 量级（圆形对称算子的中心凹陷与斑点尺度对应）；把 σ 从小到大扫描，当核的尺度与斑点大小吻合时归一化响应出现峰值。斑点越小，峰值 σ 越小；斑点越大，峰值 σ 越大。检测结果用半径与 σ 成正比的圆圈标在图上，圆圈大小即检出的特征尺度。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/scale-space-blobs-butterfly.jpg" alt="蝴蝶图像上按不同尺度检出的斑点圆圈集合" loading="lazy">
              <p class="fig-cap">图 7-7 尺度空间斑点检测示例（原课件 L7 第 67 页）：红圈大小不一，对应不同位置检出的特征尺度；小纹理给出小尺度响应，翅面大斑块给出大尺度响应。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>补全说明（自动尺度选择）：</strong>不乘 <code>σ²</code> 时，归一化前的 LoG 响应通常随尺度增大而衰减，直接取峰值会偏向最小尺度。Lindeberg 的尺度选择使用尺度归一化微分算子；DoG 与归一化 LoG 的关系为 <code>G<sub>kσ</sub>−G<sub>σ</sub>≈(k−1)σ²∇²G<sub>σ</sub></code>。参见 <a href="https://doi.org/10.1023/A:1008045108935">Lindeberg (IJCV 1998)</a>。</p>
            <div class="callout key src-block src-ai"><p class="callout-h">本节要点</p><ul>
              <li>尺度不变性要求在位置—尺度二维空间找局部极值，而不是只在固定窗口上检测。</li>
              <li>LoG 圆对称、对亮暗斑点都响应；必须用 σ² 归一化后再跨尺度比较峰值。</li>
              <li>DoG 以相邻高斯相减近似归一化 LoG，实现高效，是 SIFT 尺度空间的基础。</li>
            </ul></div>
            <p class="src-ai">与前后讲联系：LoG/DoG 承接 Harris 的尺度缺陷，检出带尺度的兴趣点；7.4 在此基础上再估计主方向、提取直方图描述子，把「位置和尺度」进一步变成「可跨图比较的向量」。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv7-sift',
      heading: '7.4 SIFT 描述子与匹配',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>7.4.1 原始块描述子为什么脆弱</h3>
            <p>检出兴趣点之后，最简单的描述方式是把邻域内像素强度按顺序串成一个向量，直接用灰度本身作为特征。这种做法对很小的位移、旋转都非常敏感：邻域稍微移动一两个像素，向量的大部分分量就会改变；邻域被旋转后，灰度排列整体错位，向量几乎无法再比较。真实图像之间普遍存在小位移、平面旋转、光照变化，原始块向量的匹配率会很低。SIFT（Scale-Invariant Feature Transform）的目标，就是构造一种对几何与光度变化更稳健的局部表示。</p>
            <h3>7.4.2 主方向：先把局部块归一化到规范方向</h3>
            <p>SIFT 描述子的第一步是为每个兴趣点估计<strong>主方向</strong>：在关键点邻域内统计梯度方向直方图，取峰值方向作为该点的主方向。后续所有描述子的坐标都按主方向旋转，使局部块对齐到规范朝向。这样，原图即使被平面内旋转，描述子提取时会把块再转回来，得到的向量基本一致，从而获得旋转不变性。存在多个显著峰值时，可复制出带不同方向的关键点以提高稳健性。</p>
            <p class="src-ai">方向分配的细节值得补充：邻域梯度通常按 36 个方向分箱（每 10 度一 bin），梯度幅值按到关键点的距离做高斯加权，离中心越远的梯度贡献越小。直方图主峰方向作为主方向；若次峰达到主峰幅值的 80% 以上，会为该关键点再生成一个带次方向的副本，同一位置因而可以对应多个描述子。主方向本身也会用相邻 bin 的峰值做插值细化。</p>
            <h3>7.4.3 直方图描述子的构造步骤</h3>
            <p>主方向确定后，描述子按以下步骤构造（Lowe 2004）：</p>
            <ol>
              <li>在关键点周围取一个局部块，按关键点尺度确定块的物理大小，并按主方向旋转坐标系；</li>
              <li>把块细分成若干子区域（经典实现为 4×4 网格）；</li>
              <li>在每个子区域内，按像素梯度方向分箱统计直方图（经典实现为 8 个方向），梯度幅值按距离加权；</li>
              <li>把所有子区域的直方图按顺序串联，得到 4×4×8 = 128 维向量；</li>
              <li>对向量做 L2 归一化；再截断较大分量（如超过 0.2 的部分）并重新归一化，抑制对比度拉伸等光照影响。</li>
            </ol>
            <p class="src-ai">统计子区域直方图时，每个像素梯度按距离做高斯加权，远离中心的梯度贡献递减；4×4 网格在按主方向旋转后的坐标系中划分，因此局部小位移只会把少量计数在相邻方向 bin 或相邻子区域之间挪动。截断 0.2 再二次归一化，是把过强分量压到上限后重新归一，避免少数大分量主导整幅描述子。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="方向直方图：主峰作为主方向，达到主峰 80% 的次峰生成副本关键点">
                <g style="font-family:var(--font)">
                  <line x1="80" y1="180" x2="700" y2="180" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <line x1="80" y1="180" x2="80" y2="40" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1">
                    <rect x="100" y="150" width="12" height="30"/>
                    <rect x="130" y="130" width="12" height="50"/>
                    <rect x="160" y="110" width="12" height="70"/>
                    <rect x="190" y="80" width="12" height="100"/>
                    <rect x="220" y="155" width="12" height="25"/>
                    <rect x="250" y="140" width="12" height="40"/>
                    <rect x="280" y="120" width="12" height="60"/>
                    <rect x="310" y="148" width="12" height="32"/>
                    <rect x="340" y="135" width="12" height="45"/>
                    <rect x="370" y="158" width="12" height="22"/>
                    <rect x="400" y="146" width="12" height="34"/>
                    <rect x="430" y="126" width="12" height="54"/>
                    <rect x="460" y="108" width="12" height="72"/>
                    <rect x="490" y="118" width="12" height="62"/>
                    <rect x="520" y="142" width="12" height="38"/>
                    <rect x="550" y="156" width="12" height="24"/>
                    <rect x="580" y="150" width="12" height="30"/>
                    <rect x="610" y="162" width="12" height="18"/>
                    <rect x="640" y="155" width="12" height="25"/>
                  </g>
                  <rect x="190" y="80" width="12" height="100" fill="var(--deck-accent)"/>
                  <rect x="460" y="108" width="12" height="72" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <line x1="80" y1="100" x2="700" y2="100" stroke="var(--deck-accent)" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <text x="706" y="104" fill="var(--deck-accent)" font-size="11">0.8× 主峰</text>
                  <text x="196" y="68" fill="var(--ink)" font-size="12" font-weight="700" text-anchor="middle">主峰 · 主方向</text>
                  <text x="466" y="96" fill="var(--ink)" font-size="12" text-anchor="middle">次峰 ≥80%</text>
                  <text x="390" y="214" fill="var(--ink-2)" font-size="12" text-anchor="middle">36 个方向 bin；主峰定主方向，次峰达标时复制一个带次方向的关键点。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-17 方向分配直方图（依课件原理重绘）：梯度按 36 方向分箱并高斯加权，主峰作为主方向，达到主峰 80% 的次峰生成副本关键点。</p>
            </figure>
            <p class="src-ai">直方图之所以比原始灰度稳健，是因为微小的像素位移只会把少量计数在相邻方向或相邻子区域间挪动，整个人口分布变化很小；相邻像素的灰度抖动被聚合进同一方向 bin，不会引起向量整体改写。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/sift-gradient-histogram.png" alt="局部梯度网格聚合为子区域方向直方图再串联成描述子" loading="lazy">
              <p class="fig-cap">图 7-8 从局部梯度网格到 SIFT 描述子（原课件 L7 第 73 页）：左图块内每个像素以箭头表示梯度方向与幅值，右图每个子区域聚合成一张方向直方图，所有直方图串联后归一化为最终描述子。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="SIFT 关键点主方向与 4 乘 4 直方图网格、128 维描述子示意">
                <g style="font-family:var(--font)">
                  <rect x="60" y="60" width="150" height="150" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <g stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="3 3">
                    <line x1="97.5" y1="60" x2="97.5" y2="210"/>
                    <line x1="135" y1="60" x2="135" y2="210"/>
                    <line x1="172.5" y1="60" x2="172.5" y2="210"/>
                    <line x1="60" y1="97.5" x2="210" y2="97.5"/>
                    <line x1="60" y1="135" x2="210" y2="135"/>
                    <line x1="60" y1="172.5" x2="210" y2="172.5"/>
                  </g>
                  <circle cx="135" cy="135" r="6" fill="var(--deck-accent)"/>
                  <path d="M135 135 l46 -30" stroke="var(--deck-accent)" stroke-width="1.8" fill="none"/>
                  <path d="M176 101 l8 1 l-5 7" fill="var(--deck-accent)"/>
                  <text x="196" y="96" fill="var(--ink-2)" font-size="12">主方向</text>
                  <text x="135" y="236" fill="var(--ink)" font-size="12" text-anchor="middle">4×4 子区域网格（按主方向旋转）</text>
                  <path d="M230 135 h60 m-12 -7 l12 7 l-12 7" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="320" y="96" fill="var(--ink)" font-size="13" font-weight="700">每格 8 方向直方图</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="320" y="112" width="120" height="96"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.4">
                    <line x1="336" y1="190" x2="336" y2="160"/>
                    <line x1="352" y1="190" x2="352" y2="172"/>
                    <line x1="368" y1="190" x2="368" y2="150"/>
                    <line x1="384" y1="190" x2="384" y2="168"/>
                    <line x1="400" y1="190" x2="400" y2="158"/>
                    <line x1="416" y1="190" x2="416" y2="176"/>
                  </g>
                  <path d="M450 135 h60 m-12 -7 l12 7 l-12 7" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="540" y="96" fill="var(--ink)" font-size="13" font-weight="700">串联 + 归一化</text>
                  <g fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.3">
                    <rect x="540" y="118" width="180" height="60"/>
                  </g>
                  <g fill="var(--ink-2)" font-size="11" text-anchor="middle">
                    <text x="585" y="153">h₁ … h₁₆</text>
                    <text x="630" y="172">128 维向量</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-9 SIFT 描述子构造链路（依课件原理重绘）：关键点带主方向，邻域按方向旋转后切成 4×4 子区域，每格 8 方向直方图，串联为 128 维向量并归一化。</p>
            </figure>
            <h3>7.4.4 归一化的小算例</h3>
            <p class="src-ai">用一个简化的四维直方图向量说明归一化：原始计数 <code>h = (4, 2, 0, 1)</code>，其 L2 范数 ‖h‖ = √(16+4+0+1) = √21 ≈ 4.58。归一化后 <code>h/‖h‖ ≈ (0.87, 0.44, 0, 0.22)</code>。这样即使两幅图整体亮度差一倍，原始计数同乘 2，归一化后向量基本不变；截断大分量再二次归一化，进一步抑制整体对比度拉伸带来的偏置。</p>
            <h3>7.4.5 不变性与边界</h3>
            <p>按设计，SIFT 对图像<strong>尺度</strong>与平面内<strong>旋转</strong>具有近似不变性；对光照变化、相机视角、遮挡与杂乱有部分鲁棒性；在视角变化下，平面外旋转可达约 60 度仍能匹配（课件给出的经验范围）。它计算较快，可在普通计算机上实时运行，并有大量公开实现可用。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/sift-keypoints-night-fountain.jpg" alt="傍晚特雷维喷泉图像上彩色方框标注的 SIFT 关键点" loading="lazy">
              <p class="fig-cap">图 7-18 弱光场景下检出的 SIFT 关键点（原课件 L7 第 76 页）：彩色方框给出关键点位置、尺度与主方向；整体偏暗、光照不均时，纹理与轮廓处仍能稳定布点。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>表述校正（SIFT 的“不变性”）：</strong>旧稿写“尺度与旋转完全不变”过于绝对。SIFT 的不变性来自离散尺度采样、主方向归一化与局部直方图的设计，受采样精度、主方向歧义、有限邻域和遮挡影响，并非数学上的绝对不变。参见 <a href="https://doi.org/10.1023/B:VISI.0000029664.99615.94">Lowe (IJCV 2004)</a>。</p>
            <h3>7.4.6 最近邻匹配与比率检验</h3>
            <p>描述子变成向量后，匹配在向量空间进行：对第一幅图的每个描述子，在第二幅图中找外观最相似的候选，常用距离是欧氏距离（也可用 SSD，即误差平方和）。最简单的策略是把所有描述子两两比较，取距离最近者，或取阈值距离内的候选。</p>
            <p>但只看最近邻距离还不够：在重复纹理、杂乱背景处，往往存在多个彼此相似的候选，最近邻与次近邻距离很接近，配对并不可靠。Lowe 提出<strong>比率检验</strong>：比较最近邻距离 d₁ 与次近邻距离 d₂，保留比值 d₁/d₂ 较小的配对。比值低说明最佳匹配明显优于次佳匹配，匹配可信；比值高说明多个候选难分高下，属于模糊匹配，应丢弃。这个简单阈值显著提高了匹配的稳健性。</p>
            <p class="src-ai">描述子动辄上百维，两幅图的描述子集合又可能各有上千个，两两精确比较的开销很大；工程上常借助近似最近邻数据结构先缩小候选范围，再在少量候选上计算精确距离和比率检验。除单向最近邻外，有时还会做双向检验：A 图某点的最近邻是 B 图某点，反过来 B 图该点的最近邻也应是 A 图该点，互为最近邻的配对才保留，进一步剔除单向误配。</p>
            <p class="src-ai">比率检验数字例：某描述子最近邻距离 d₁=0.42、次近邻 d₂=0.70，比值 0.60；另一候选 d₁=0.66、d₂=0.72，比值 0.92。取常用阈值 0.8 时，前者保留、后者丢弃。阈值越低判定越严格，误配减少的同时也会漏掉一部分正确匹配；阈值需按纹理重复程度在场景中调节。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/ratio-test-pdf.png" alt="正确匹配与错误匹配的最近邻距离比率分布对比" loading="lazy">
              <p class="fig-cap">图 7-10 比率检验的距离分布（原课件 L7 第 84 页）：正确匹配的比率集中在低值区间，错误匹配的比率集中在高值区间；取低比率阈值即可把两类分开。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch7/sift-match-lines-venice.jpg" alt="威尼斯两幅屋顶图像之间绿圈关键点与蓝色匹配连线" loading="lazy">
              <p class="fig-cap">图 7-19 两幅图像之间的 SIFT 匹配结果（原课件 L7 第 85 页）：绿圈为检出关键点，蓝线连接两幅图中配对成功的描述子；比率检验之后，重复纹理处的模糊配对被剔除。</p>
            </figure>
            <h3>7.4.7 匹配之后：剔除外点（延伸）</h3>
            <p class="src-ai">比率检验只能剔除「描述子本身模糊」的配对：重复纹理、遮挡和大片相似背景造成的误配，其最近邻与次近邻仍可能拉开距离，从而通过检验。进入后续几何估计前，通常还需要 RANSAC 一类方法：在候选匹配上反复抽样估计几何模型（如两幅平面图像之间的单应矩阵、立体之间的基础矩阵），把不符合模型的匹配判为外点剔除。本讲只要求理解最近邻与比率检验，RANSAC 的模型求解与内点判断留待多视图几何讲次展开。</p>
            <h3>7.4.8 应用与本讲作业</h3>
            <p>局部不变特征是多视图几何的基础构件，典型应用包括：宽基线立体视觉、运动跟踪、全景图自动拼接、移动机器人导航、三维重建、特定物体与场景识别，以及 Google Goggles、Photo Tourism 这类大规模图像定位与浏览系统。与整图方法相比，局部特征通过选择独特点降低了复杂度，不需要预先分割图像或物体，且对杂乱与遮挡天然鲁棒。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch7/photo-tourism-point-cloud.png" alt="Photo Tourism 由多幅城市照片匹配点重建的稀疏三维点云" loading="lazy">
              <p class="fig-cap">图 7-20 局部特征支撑的三维重建示例（原课件 L7 第 91 页）：多幅城市照片之间的匹配点累积为稀疏点云，最终还原出环形剧场等结构；匹配点的数量与可靠性直接决定重建质量。</p>
            </figure>
            <p class="src-ai">从历史脉络看，Harris 一类角点检测器先解决了「哪里有独特位置」，LoG/DoG 再补上「这个位置在多大尺度上成立」，SIFT 则进一步为每个点估计朝向并生成直方图向量，三者合起来才构成完整的尺度与旋转不变特征链。理解这一链条后，再看后续更高效的变体（如加快匹配、降低维度的改进描述子），都可以对照本讲的检测、方向、直方图、归一化四个环节来分析差异。</p>
            <p>本讲作业：实现一个具有尺度不变特性的关键点检测器（可参考教材习题 4.1，先写伪代码再实现）；阅读 Lowe 的《Distinctive Image Features from Scale-Invariant Keypoints》（IJCV 2004）。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><ul>
              <li>描述子的旋转不变性来自主方向对齐，不是直方图本身天然抗旋转；主方向估计错误会让整组描述子跑偏。</li>
              <li>128 维向量归一化是为了抵消整体亮度缩放，不等于对所有光照变化都免疫。</li>
              <li>比率检验比较的是「最近/次近」两个距离的比值，不是绝对距离；阈值要按场景调节，过低会丢匹配，过高会留错配。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv7-selfcheck',
      heading: '7.5 本讲自测、拓展阅读与小结',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <p class="src-ai">本讲围绕「同一个物体在不同图像中如何被重新找到」展开：先把流程拆成检测、描述、匹配三环节；再用 Harris 从梯度分布中识别角点；用 LoG/DoG 在尺度空间中选择斑点；最后用 SIFT 直方图把兴趣点变成可比较的向量，并用比率检验筛选可靠配对。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 320" role="img" aria-label="本讲知识地图：检测、描述、匹配三环节及其要点与典型应用">
                <g style="font-family:var(--font)">
                  <rect x="40" y="18" width="210" height="52" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="275" y="18" width="210" height="52" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="510" y="18" width="210" height="52" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M254 44 h18 m-7 -6 l7 6 l-7 6" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M489 44 h18 m-7 -6 l7 6 l-7 6" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="145" y="50" fill="var(--ink)" font-size="15" font-weight="700" text-anchor="middle">① 检测</text>
                  <text x="380" y="50" fill="var(--ink)" font-size="15" font-weight="700" text-anchor="middle">② 描述</text>
                  <text x="615" y="50" fill="var(--ink)" font-size="15" font-weight="700" text-anchor="middle">③ 匹配</text>
                  <rect x="40" y="92" width="210" height="150" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="275" y="92" width="210" height="150" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="510" y="92" width="210" height="150" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="56" y="118" fill="var(--deck-accent)" font-size="12.5" font-weight="700">Harris 角点</text>
                  <text x="56" y="140" fill="var(--ink-2)" font-size="12">双边缘交汇，定位稳定</text>
                  <text x="56" y="160" fill="var(--ink-2)" font-size="12">旋转不变，尺度敏感</text>
                  <text x="56" y="188" fill="var(--deck-accent)" font-size="12.5" font-weight="700">LoG / DoG 斑点</text>
                  <text x="56" y="210" fill="var(--ink-2)" font-size="12">尺度空间取局部极值</text>
                  <text x="56" y="230" fill="var(--ink-2)" font-size="12">σ² 归一化选特征尺度</text>
                  <text x="291" y="118" fill="var(--deck-accent)" font-size="12.5" font-weight="700">主方向对齐</text>
                  <text x="291" y="140" fill="var(--ink-2)" font-size="12">局部块旋转到规范朝向</text>
                  <text x="291" y="160" fill="var(--ink-2)" font-size="12">由此获得旋转不变性</text>
                  <text x="291" y="188" fill="var(--deck-accent)" font-size="12.5" font-weight="700">直方图描述子</text>
                  <text x="291" y="210" fill="var(--ink-2)" font-size="12">4×4 子区域 × 8 方向</text>
                  <text x="291" y="230" fill="var(--ink-2)" font-size="12">串联归一化为 128 维</text>
                  <text x="526" y="118" fill="var(--deck-accent)" font-size="12.5" font-weight="700">最近邻配对</text>
                  <text x="526" y="140" fill="var(--ink-2)" font-size="12">欧氏距离找最近候选</text>
                  <text x="526" y="160" fill="var(--ink-2)" font-size="12">比率检验 d₁/d₂</text>
                  <text x="526" y="188" fill="var(--deck-accent)" font-size="12.5" font-weight="700">稳健性筛选</text>
                  <text x="526" y="210" fill="var(--ink-2)" font-size="12">低比值匹配才保留</text>
                  <text x="526" y="230" fill="var(--ink-2)" font-size="12">互为最近邻剔除误配</text>
                  <rect x="40" y="268" width="680" height="34" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="380" y="290" fill="var(--ink)" font-size="12.5" text-anchor="middle">典型应用：全景拼接 · 宽基线立体 · 运动跟踪 · 三维重建 · 物体与场景识别</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-11 本讲知识地图（依课件原理重绘）：检测给出位置与尺度，描述把局部外观向量化，匹配在两图间建立可靠对应，最终支撑各类多视图应用。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="匹配后处理流程：最近邻配对、比率检验筛选、延伸的 RANSAC 外点剔除">
                <g style="font-family:var(--font)">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="30" y="60" width="150" height="80" rx="10"/>
                    <rect x="230" y="60" width="150" height="80" rx="10"/>
                    <rect x="430" y="60" width="150" height="80" rx="10"/>
                    <rect x="610" y="60" width="120" height="80" rx="10"/>
                  </g>
                  <path d="M184 100 h42 m-10 -7 l10 7 l-10 7" stroke="var(--deck-accent)" stroke-width="1.6" fill="none"/>
                  <path d="M384 100 h42 m-10 -7 l10 7 l-10 7" stroke="var(--deck-accent)" stroke-width="1.6" fill="none"/>
                  <path d="M584 100 h22 m-8 -7 l8 7 l-8 7" stroke="var(--ink-2)" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/>
                  <text x="105" y="92" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">描述子集合</text>
                  <text x="105" y="116" fill="var(--ink-2)" font-size="12" text-anchor="middle">两幅图各自 128 维向量</text>
                  <text x="305" y="92" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">最近邻配对</text>
                  <text x="305" y="116" fill="var(--ink-2)" font-size="12" text-anchor="middle">欧氏距离找最近候选</text>
                  <text x="505" y="92" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">比率检验</text>
                  <text x="505" y="116" fill="var(--ink-2)" font-size="12" text-anchor="middle">d₁/d₂ 低于阈值保留</text>
                  <text x="670" y="92" fill="var(--ink)" font-size="13" font-weight="700" text-anchor="middle">RANSAC</text>
                  <text x="670" y="116" fill="var(--ink-2)" font-size="12" text-anchor="middle">外点剔除（延伸）</text>
                  <text x="380" y="178" fill="var(--ink-2)" font-size="12" text-anchor="middle">前三步为本讲要求；RANSAC 在后续多视图几何讲次展开，用于剔除残留误配。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 7-21 匹配后处理流程（依课件原理重绘）：最近邻给出候选配对，比率检验剔除模糊配对，RANSAC（延伸）进一步剔除外点。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>为什么平坦区域和边缘不适合作为可重复匹配点？Harris 结构矩阵的哪两个特征值组合，用来区分平坦区、边缘和角点？</li>
              <li>Harris 检测器为什么对旋转不变、对尺度敏感？要让兴趣点获得尺度不变性，检测环节需要补做什么？</li>
              <li>什么是尺度归一化 LoG？为什么直接用未乘 σ² 的 LoG 取极值会偏向小尺度？DoG 与归一化 LoG 是什么近似关系？</li>
              <li>SIFT 描述子通过哪一步获得旋转不变性？比率检验如何工作？为什么最近邻与次近邻距离比值偏高时应当丢弃该匹配？</li>
              <li>写出 Harris 结构矩阵 M 的组成；λ₁、λ₂ 一大一小对应什么局部结构？Shi-Tomasi 判据用什么作为响应函数？</li>
              <li>为什么 DoG 可以近似归一化 LoG？写出近似关系式；跨尺度极值要在多大的邻域内比较？</li>
              <li>SIFT 描述子的 128 维是怎么构成的？L2 归一化与截断 0.2 后二次归一化分别起什么作用？</li>
              <li>比率检验中 d₁/d₂ 偏高为什么要丢弃？RANSAC 在匹配之后主要解决什么问题？</li>
            </ol></div>
            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>平坦区灰度各处相近，点的位置无法锁定；边缘沿切线方向可滑动，坐标不稳定。Harris 用 M 的两个特征值 λ₁、λ₂ 分类：两者都小为平坦区，一大一小为边缘，两者都大且相近为角点。</li>
              <li>旋转只把梯度方向整体转动，M 经正交变换共轭，特征值不变，故旋转不变；但检测器窗口大小固定，图像缩小后原角点在窗口内退化为边缘或噪声，故尺度敏感。要获得尺度不变性，需在多个尺度上构建尺度空间（高斯金字塔/DoG），在位置与尺度二维空间中找极值。</li>
              <li>尺度归一化 LoG 指 σ²·(I*∇²G<sub>σ</sub>)，乘以 σ² 后不同尺度响应才可同曲线比较；未归一化响应随尺度增大衰减，取峰值天然偏向最小尺度。DoG 满足 G<sub>kσ</sub>−G<sub>σ</sub> ≈ (k−1)σ²∇²G<sub>σ</sub>，以相邻高斯相减近似归一化 LoG，且避免显式二阶求导。</li>
              <li>SIFT 先在邻域梯度方向直方图中取主方向，把局部块旋转到规范朝向后再统计子区域直方图，由此获得旋转不变性。匹配时取最近邻距离 d₁ 与次近邻距离 d₂：d₁/d₂ 小说明最佳候选明显优于其他候选，可信；比值高说明多个候选彼此雷同，属于模糊匹配，应丢弃。</li>
              <li>M = Σ<sub>w</sub> w · [[I<sub>x</sub>², I<sub>x</sub>I<sub>y</sub>], [I<sub>x</sub>I<sub>y</sub>, I<sub>y</sub>²]]；λ₁≫λ₂ 为边缘，λ₁≈λ₂ 且都大为角点，两者都小为平坦区。Shi-Tomasi 取 R = min(λ₁, λ₂)，最小特征值仍大于阈值即保留为角点。</li>
              <li>DoG 满足 G<sub>kσ</sub>−G<sub>σ</sub> ≈ (k−1)σ²∇²G<sub>σ</sub>，右端带 σ² 因子，因此 DoG 既是 LoG 的高效近似，又天然完成尺度归一化；极值在同层 3×3 空间邻域加上下相邻尺度层构成的 3×3×3 邻域中比较。</li>
              <li>邻域切成 4×4 子区域，每格统计 8 方向直方图，串联得到 4×4×8 = 128 维向量。L2 归一化抵消整体亮度缩放；截断 0.2 压制过强分量后重新归一，降低对比度拉伸对描述子的偏置。</li>
              <li>比值高说明最近邻与次近邻难分高下，属于模糊配对，保留容易产生误配；RANSAC 在候选匹配上反复抽样估计几何模型（单应矩阵或基础矩阵），把不符合模型的匹配判为外点剔除，为后续几何估计提供可靠内点。</li>
            </ol></div>
            <h4>延伸阅读与动手练习</h4>
            <div class="src-block src-ai"><ul>
              <li>David G. Lowe, <a href="https://doi.org/10.1023/B:VISI.0000029664.99615.94">Distinctive Image Features from Scale-Invariant Keypoints</a>, IJCV 2004（SIFT 原始论文，建议精读描述子构造与匹配比率检验两节）。</li>
              <li>Richard Szeliski, <a href="https://szeliski.org/Book/">Computer Vision: Algorithms and Applications</a> 公开书站，第 4 章「兴趣点与局部特征」可对照本讲内容扩展阅读。</li>
              <li><a href="https://docs.opencv.org/4.x/">OpenCV 4.x 官方文档</a>：可查阅 Harris 角点检测器、SIFT 特征检测器与描述子匹配的 API 说明，对照官方示例完成一次两幅图的特征匹配练习。</li>
              <li><a href="http://www.vlfeat.org/overview/sift.html">VLFeat SIFT 实现说明</a>：查看公开 SIFT 实现的参数与输出格式，理解 4×4×8 描述子向量的实际组织方式。</li>
            </ul></div>
            <div class="callout key src-block src-ai"><p class="callout-h">一句话小结</p><p>检测器解决「点在哪里、多大尺度、什么朝向」，描述子解决「点长什么样」，匹配解决「哪个点对应哪个点」；三者组合起来，才构成跨图像可重复、可区分、可配对的局部不变特征。</p></div>`,
        },
      ],
    },
  ],
};

export default ch7;
