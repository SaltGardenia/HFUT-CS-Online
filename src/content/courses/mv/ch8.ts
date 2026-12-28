/* 第 8 讲 立体视觉 —— 依据「lecture 8 stereo」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch8: GenChapter = {
  id: 'deck8',
  no: '第8讲',
  title: '立体视觉',
  subtitle: '深度线索与视差 · 平行光轴几何 · 极线约束与校正 · 立体匹配与全局优化',
  lede:
    '<p>单张图像无法唯一确定深度：三维场景投影到二维时丢掉了沿视线方向的信息。立体视觉用两个（或多个）视角之间的位置变化恢复深度。本讲先说明人类立体视觉与视差，再推导平行光轴下的深度公式，然后引入极线几何把对应点搜索从二维降到一维，最后讨论稠密/稀疏匹配、软约束以及动态规划与图割等全局方法。</p>',
  toc: [
    { id: 'sec-mv8-depth', text: '8.1 多视角与深度线索', level: 2 },
    { id: 'sec-mv8-parallel', text: '8.2 平行光轴几何与视差', level: 2 },
    { id: 'sec-mv8-epipolar', text: '8.3 极线几何与图像校正', level: 2 },
    { id: 'sec-mv8-match', text: '8.4 立体匹配与全局优化', level: 2 },
    { id: 'sec-mv8-selfcheck', text: '8.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv8-depth',
      heading: '8.1 多视角与深度线索',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>从单张图像为什么定不了深度</h3>
            <p>相机成像的本质是一次透视投影：三维场景中的点沿视线方向投影到像平面上，变成二维像素。这条投影过程是「多对一」的——在同一条射线上、离相机远近不同的无穷多个点，都会落到像平面的同一个像素上。反过来，当我们只看到一个像素的灰度或颜色时，无法判断它对应的物体究竟在近处还是远处：沿这条射线往远处走，理论上可以叠放任意多层结构。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="单相机投影中同一射线上远近不同的点落到同一像素" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="120" y1="150" x2="240" y2="150" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="240" y1="90" x2="240" y2="210" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="120" y1="150" x2="660" y2="150" stroke="var(--deck-accent)" stroke-width="1.5" stroke-dasharray="6 4"/>
                  <circle cx="120" cy="150" r="5" fill="var(--ink)"/>
                  <circle cx="240" cy="150" r="4" fill="var(--ink)"/>
                  <circle cx="400" cy="150" r="6" fill="var(--ink-2)"/>
                  <circle cx="580" cy="150" r="6" fill="var(--ink-2)"/>
                  <text x="96" y="172" fill="var(--ink)" text-anchor="middle">光心 O</text>
                  <text x="240" y="80" fill="var(--ink)" text-anchor="middle">像平面</text>
                  <text x="252" y="140" fill="var(--ink)">p</text>
                  <text x="400" y="138" fill="var(--ink-2)" text-anchor="middle">近处点 P1</text>
                  <text x="580" y="138" fill="var(--ink-2)" text-anchor="middle">远处点 P2</text>
                  <text x="400" y="196" fill="var(--ink-2)" text-anchor="middle">P1、P2 位于同一条射线上，投影到同一像素 p</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-1 单视角的深度模糊：同一射线上远近不同的点无法由单张图像区分（依课件原理重绘）。</p>
            </figure>
            <p>图 8-1 中，光心 O 发出的射线穿过像平面上的像素 p，继续延伸到场景中的 P1 与 P2。P1 离相机近、P2 离相机远，但它们在图像上的投影位置完全相同。任何只依赖单张图像的算法，看到的都是同一个 p，因此必须额外引入线索才能猜测哪个点更近、表面朝向如何。这就是「从单一视角看，结构与深度本质上是模糊的」这一论断的几何含义。</p>
            <h3>人类与机器可用的深度线索</h3>
            <p>人类在日常生活中并不靠两台相机观察世界，却能感知立体形状，这是因为视觉系统会综合多种间接线索。常见的单目（单视角）线索包括：</p>
            
            <ul>
              <li><strong>纹理透视</strong>：表面纹理随距离透视缩短，近处纹理粗大、远处细密，由此推断表面朝向与距离；</li>
              <li><strong>透视效果</strong>：平行线向远处汇聚、近大远小，是最直接的几何线索；</li>
              <li><strong>明暗处理（shading）</strong>：同一表面上亮度随朝向与光照方向变化，由灰度渐变反推曲面形状；</li>
              <li><strong>对焦/散焦</strong>：只有落在焦平面上的物体清晰，模糊程度本身携带深度信息；</li>
              <li><strong>运动视差</strong>：相机或头部移动时，近处物体相对背景位移更快；</li>
              <li><strong>双眼视差</strong>：左右眼看到的图像存在位置差异，大脑融合后得到立体深度。</li>
            </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch8/depth-cues-painting.jpg" alt="一幅靠透视、纹理与遮挡表现三维结构的黑白画作" loading="lazy">
              <p class="fig-cap">图 8-2 透视、纹理、遮挡与明暗共同构成深度线索（原课件 L8 第 18 页）。</p>
            </figure>
            <p>这类由某一种图像线索推断形状的方法在视觉文献中统称为 <strong>Shape from X</strong>：从明暗（Shading）、纹理（Texture）、焦点（Focus）、运动（Motion）等恢复形状。它们的共同点是：依赖场景或成像的特定假设，给出的往往是相对深度或定性形状，在假设不成立时会产生错觉。</p>
            <p><strong>立体视觉</strong>走的是另一条路：从两个（或多个）不同视角的图像之间的「运动/位置变化」推断形状。如果说 Shape from X 是从单张图像的内部线索猜测结构，立体视觉则是用两个视角之间的几何对应关系做三角测量，直接恢复三维结构。</p>
            <h3>人眼立体视觉与视差</h3>
            <p>人眼的光学结构为立体视觉提供了硬件基础：瞳孔与虹膜控制通过晶状体的光量；视网膜包含感光细胞，图像在此形成；中央凹是视锥细胞最密集的区域，负责最敏锐的中心视觉。当双眼注视一个物体时，眼球会转向该目标（汇聚），场景中其他物体在左右眼视网膜上的成像位置便不再对称，这种成像位置差异就是<strong>视差</strong>。近处物体视差大，远处物体视差小，无穷远物体在双眼视轴平行时视差趋于零。</p>
            <p>关于「人眼是在融合之前还是之后识别局部亮度模式」，Julesz 于 1960 年设计了著名的<strong>随机点立体图</strong>（random-dot stereogram）：在白背景上随机喷洒黑点，生成左右两幅看似毫无结构的随机点图。单眼观看时，两幅图都只是一片随机噪声；把左右眼图像融合后，观察者却能看到由点的水平位移形成的凸起方块等三维结构。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch8/random-dot-stereogram.jpg" alt="左右两幅随机点图融合后浮现出一个凸起方块的立体结构" loading="lazy">
              <p class="fig-cap">图 8-3 随机点立体图：单眼观看是随机噪声，立体融合后出现三维结构（原课件 L8 第 32 页）。</p>
            </figure>
            <p>这一现象说明：局部亮度模式本身没有可辨认的形状，立体结构却仍然被感知出来，因此双眼融合并不直接发生在视网膜层面，而必须涉及中枢神经系统的加工。课件中还提到，历史上立体摄影由 Wheatstone 于 1838 年发明：从略微不同的两个视角拍摄同一对象，再以每只眼睛只能看到其中一张的方式呈现；后世的实体观景镜、自动立体图（单张随机点立体图）都沿用了这一原理。</p>
            <h3>立体视觉的采集方式与两个前提</h3>
            <p>工程上的立体视觉系统对应两类采集方式：<strong>双目摄像机同时拍摄</strong>，两台相机同步获取同一时刻的两幅图像；或者<strong>一台相机移动、场景静止</strong>，相机在不同位置拍摄多帧。前者适合动态场景，后者设备简单，但要求场景在采集期间保持不变。</p>
            <p>无论哪种方式，要从两幅图像恢复三维深度，都必须掌握两类信息：</p>
            
            <ol>
              <li><strong>相机姿态信息（标定）</strong>：两台相机的内参（焦距、像主点等）与相对位置、朝向；没有标定信息，对应点之间无法换算成三维坐标；</li>
              <li><strong>图像点之间的对应关系</strong>：在左图和右图中找出同一空间点各自的成像位置，这就是立体匹配问题。</li>
            </ol>

            <p class="src-ai">除前面列出的六类线索外，日常视觉还会利用若干容易被忽略的单目依据：<strong>遮挡次序</strong>——被前景物体遮住一部分的物体更远，轮廓相交处的前后关系直接给出深度顺序；<strong>纹理梯度</strong>——表面纹理单元在远处变小、变密，密度随距离变化的速率反映表面朝向；<strong>大气透视</strong>——远处景物对比度下降、色调偏冷偏灰，空气中的散射使远近在颜色上产生差别；<strong>已知尺寸</strong>——对门、车、人等熟悉物体，由成像大小反推距离。这些线索都依赖场景先验，一旦物体尺寸未知或光线反常，判断就会出错。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch8/stereo-two-cameras.jpg" alt="两台并排固定在支架上的双目相机实物" loading="lazy">
              <p class="fig-cap">图 8-12 双目摄像机同时拍摄：两台相机光心相隔固定基线，同步获取同一时刻的两幅图像（原课件 L8 第 42 页）。</p>
            </figure>
            <p class="src-ai">对比单目线索可以看出两者的分工：明暗、纹理、散焦等方法回答「这个表面朝哪、形状如何」，但依赖光照与纹理假设；双目立体视觉回答「这个点离我多远」，依靠的是两个视角之间的几何对应。实际系统常常把两类线索结合：先用局部特征（第 7 讲的角点、斑点与描述子）在两幅图中定位候选对应点，再用极线几何与视差几何把它们换算成深度。若相机是单台移动拍摄，还要求场景在各帧之间静止，且相机位姿已知或可由运动恢复。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>单目线索（纹理、明暗、散焦等）恢复的是相对形状或定性深度，通常不能给出以米为单位的绝对尺度；立体视觉在已知标定参数的前提下才能由视差换算出绝对深度。本讲的局部特征检测与描述子承接第 7 讲，而由匹配结果做三角测量、点云重建则属于后续三维重建内容。</p>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-mv8-parallel',
      heading: '8.2 平行光轴几何与视差',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>平行双目模型的假设</h3>
            <p>先从最简单、也最贴近工程实践的配置开始：假设两台相机已经标定，光轴互相平行、焦距相同、像平面共面，两台相机只在水平方向相隔一段距离，称为<strong>基线</strong>（baseline，记为 B 或 T）。世界点 P 在左右图像上的投影分别为 p<sub>l</sub>、p<sub>r</sub>。设 P 到相机平面的深度为 Z，像平面上以像素为单位的等效焦距为 f<sub>x</sub>，两个投影点的横坐标之差为<strong>视差</strong> d = x<sub>l</sub> − x<sub>r</sub>。</p>
            <p class="src-ai">回到针孔相机模型：像平面上的像素坐标由「相机坐标投影到归一化平面，再经过内参矩阵缩放」得到。归一化平面上的坐标只和三维点的方向有关，缩放尺度由焦距与像元间距决定，因此 f<sub>x</sub> 描述的是水平方向上单位深度对应的像素数。左右相机采用同一模型、同一焦距，唯一差别是光心在水平方向错开了基线 B，这正是视差的来源。</p>
            <p class="src-ai">这组假设的意义在于：左右图像除了水平方向的位移外，垂直坐标完全对齐，匹配只发生在同一扫描行上，几何关系可以用一对相似三角形直接写出。需要强调的是，「光轴平行、共面、等高」是一种经过标定与校正后的理想状态，而不是相机出厂时的天然姿态。</p>
            <h3>相似三角形推导深度公式</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 340" role="img" aria-label="平行双目几何：两相机光心、基线、世界点与左右投影点构成相似三角形" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="160" y1="250" x2="600" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="200" y1="140" x2="200" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="560" y1="140" x2="560" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <circle cx="160" cy="250" r="5" fill="var(--ink)"/>
                  <circle cx="600" cy="250" r="5" fill="var(--ink)"/>
                  <line x1="160" y1="250" x2="380" y2="80" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="600" y1="250" x2="380" y2="80" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="200" y1="219" x2="560" y2="219" stroke="var(--deck-accent)" stroke-width="1.3" stroke-dasharray="5 4"/>
                  <circle cx="380" cy="80" r="5" fill="var(--deck-accent)"/>
                  <circle cx="200" cy="219" r="4" fill="var(--ink)"/>
                  <circle cx="560" cy="219" r="4" fill="var(--ink)"/>
                  <line x1="380" y1="80" x2="380" y2="250" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 3"/>
                  <text x="150" y="272" fill="var(--ink)" text-anchor="middle">O_l</text>
                  <text x="610" y="272" fill="var(--ink)" text-anchor="middle">O_r</text>
                  <text x="380" y="70" fill="var(--ink)" text-anchor="middle">P (Z)</text>
                  <text x="186" y="214" fill="var(--ink)">p_l</text>
                  <text x="570" y="214" fill="var(--ink)">p_r</text>
                  <text x="380" y="272" fill="var(--ink-2)" text-anchor="middle">基线 B</text>
                  <text x="392" y="170" fill="var(--ink-2)">f</text>
                  <text x="380" y="300" fill="var(--ink-2)" text-anchor="middle">视差 d = x_l − x_r，深度 Z 与视差成反比</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-4 平行双目成像几何：相似三角形给出 Z = f<sub>x</sub>·B/d（依课件原图重绘）。</p>
            </figure>
            <p>由图 8-4，左右两个光心与世界点 P 构成大三角形；像平面上的投影点 p<sub>l</sub>、p<sub>r</sub> 与 P 构成对应的小三角形。两组三角形相似，按横坐标方向的比例关系可以写出：</p>
            <div class="src-block src-ai">
            <div class="formula">B / Z = (B − d) / (Z − f<sub>x</sub>)</div>
            </div>
            <p>整理后得到本讲的核心公式：</p>
            
            <div class="formula">Z = f<sub>x</sub> · B / d</div>

            <p>其中各符号含义必须逐一明确：f<sub>x</sub> 是以<strong>像素</strong>为单位的等效焦距（物理焦距除以像元间距换算得到，包含像平面方向的缩放）；B 是两相机光心之间的基线长度；d 是左右图像上以像素计的视差；Z 是 P 到相机平面的深度。注意 B 与 Z 必须使用同一物理长度单位（如都用米或都用毫米），f<sub>x</sub> 与 d 都以像素计，量纲才能闭合。</p>
            <p>公式最关键的结论是：<strong>深度与视差成反比</strong>。视差越大，物体越近；视差越小，物体越远；当视差趋于零时，深度趋于无穷远。同时这也意味着深度估计对近处更敏感：视差变化 1 像素，近处引起的深度变化小，远处引起的深度变化被反比例关系放大，因此远处深度的误差通常比近处更大。</p>
            <h3>数值算例：由视差手算深度</h3>
            <p class="src-ai">设已标定双目系统的等效焦距 f<sub>x</sub> = 700 像素，基线 B = 0.12 m。在左右图像中测得某点的视差如下，分别估算深度：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>视差 d（像素）</th><th>计算 Z = f·B / d</th><th>深度 Z</th></tr></thead>
              <tbody>
                <tr><td>14</td><td>700 × 0.12 / 14</td><td>6.00 m</td></tr>
                <tr><td>28</td><td>700 × 0.12 / 28</td><td>3.00 m</td></tr>
                <tr><td>7</td><td>700 × 0.12 / 7</td><td>12.00 m</td></tr>
              </tbody>
            </table>
            </div>
            <p class="src-ai">可以看到：视差翻倍（14→28），深度减半（6→3 m）；视差减半（14→7），深度翻倍（6→12 m），完全符合反比例关系。若同一物体在另一组相机上测得 d = 0，公式给出 Z → ∞，对应远到基线已无法产生可分辨视差的物体。</p>
            <p>只要能在两幅图中为每个像素找到对应点、算出视差，就可以得到一幅<strong>视差图</strong> D(x, y)，满足校正后右图对应位置 (x′, y′) = (x + D(x, y), y)；再由深度公式把视差图换算成相对深度图。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch8/disparity-map.jpg" alt="由左右图像匹配得到的灰度视差图，近处物体灰度偏亮、远处偏暗" loading="lazy">
              <p class="fig-cap">图 8-5 立体匹配输出的视差图：亮度对应视差大小，再由深度公式换算相对深度（原课件 L8 第 47 页）。</p>
            </figure>
            <h3>深度误差的传播规律</h3>
            <p class="src-ai">深度由视差经反比例关系得到，因此视差上的同一误差在不同深度处造成的深度误差并不相同。把 Z = fB/d 对视差求微分，有 δZ ≈ −(fB/d²)·δd。也就是说，深度误差与视差的平方成反比：近处视差大，同样的 1 像素视差误差引起的深度偏差小；远处视差小，深度误差被 d² 项放大，同样误差可能造成很大的深度偏差。这解释了为什么立体视觉对近处物体测距更准、远处深度更容易发散，也解释了为什么远处物体常被估计成一片噪声很重的区域。</p>
            <p class="src-ai">再看基线与焦距的作用：分子上的 f 与 B 越大，同一视差对应的深度越大，测距能力越强。工程上常通过加大基线提升远处分辨力，但基线过大后两视角重叠区域变窄、遮挡增多，且相机朝向必须更仔细地对准；焦距过长则视野变窄。因此基线、焦距、视场角和工作距离需要一起折中选择。</p>
            <p class="src-ai">视差图本身还保留了平行双目下的另一个直观性质：同一深度平面上的点视差相同，深度突变处视差突变。因此从视差图上可以直接看出前后景层次，灰度越亮（视差越大）表示离相机越近，这与图 8-5 中近处物体偏亮、远处偏暗一致。</p>
            <h3>第二组手算算例与边界情形</h3>
            <p class="src-ai">再用一组不同参数核对公式：设等效焦距 f<sub>x</sub> = 800 像素，基线 B = 0.10 m，分别代入测得的视差：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>视差 d（像素）</th><th>计算 Z = f·B / d</th><th>深度 Z</th></tr></thead>
              <tbody>
                <tr><td>20</td><td>800 × 0.10 / 20</td><td>4.00 m</td></tr>
                <tr><td>40</td><td>800 × 0.10 / 40</td><td>2.00 m</td></tr>
                <tr><td>10</td><td>800 × 0.10 / 10</td><td>8.00 m</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="深度与视差成反比的双曲线：视差越大深度越小，远处误差被放大" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="100" y1="240" x2="700" y2="240" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="100" y1="40" x2="100" y2="240" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M135 80 L206 160 L347 200 L488 213 L629 220" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <circle cx="206" cy="160" r="5" fill="var(--ink)"/>
                  <circle cx="347" cy="200" r="5" fill="var(--ink)"/>
                  <text x="206" y="150" fill="var(--ink)" text-anchor="middle">d=20, Z=4 m</text>
                  <text x="360" y="192" fill="var(--ink)" text-anchor="middle">d=40, Z=2 m</text>
                  <text x="700" y="260" fill="var(--ink-2)" text-anchor="end">视差 d（像素）</text>
                  <text x="90" y="36" fill="var(--ink-2)" text-anchor="end">深度 Z（m）</text>
                  <text x="400" y="282" fill="var(--ink-2)" text-anchor="middle">曲线为 Z = fB/d：随 d 减小，Z 上升且坡度变陡，远处深度误差被反比例放大</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-13 深度—视差双曲线：同一系统内深度随视差按反比变化，近处平缓、远处陡峭（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">使用公式时还要注意几种边界情形：<strong>视差为零</strong>说明该点在两视线方向上几乎重合，按公式深度趋于无穷远，通常对应远景或光轴前方很远的物体；<strong>视差为负</strong>意味着左右投影点的左右次序颠倒，常见于点位于两相机会聚面之后或基线前方的特殊位置，不能按普通近点处理；<strong>遮挡点</strong>在某一视角中根本不可见，不存在合法对应视差，应在匹配时单独标记为遮挡，而不是强行凑一个最小值。单位上必须再次核对：f<sub>x</sub> 与 d 以像素计，B 与 Z 以同一长度单位计；若内参给的是物理焦距（毫米）与像元尺寸，需要先换算成像素焦距再代入。</p>
            <p class="src-ai">平行双目还有一套常用的坐标系约定：两相机光心连线为水平基线，光轴垂直于基线向前；图像横坐标向右为正，纵坐标向下为正。相机前方同一空间点在左图的横坐标 x<sub>L</sub> 大于右图 x<sub>R</sub>，因此视差 d = x<sub>L</sub> − x<sub>R</sub> 为正，视差越大点越近。如果重建中出现成片负视差，首先应检查左右图像是否放反、基线方向与横坐标定义是否一致，而不是直接修改深度结果。基线长度、焦距与工作距离需要一起折中：近距离小基线系统视野重叠好、遮挡少，远距离大基线系统分辨力强，但两视角差异增大，匹配难度随之上升。</p>
            <h3>公式成立的前提与边界</h3>
            
            <ul>
              <li><strong>标定与校正前提</strong>：上式只在两相机已标定、且校正为光轴平行、焦平面共面、同一扫描行对齐、等效焦距相同的平行双目时直接成立。实际相机难以做到机械平行，通常需要先做图像校正（见 8.3 节）。</li>
              <li><strong>尺度前提</strong>：只有内参与基线已知时，公式给出的才是绝对深度；若只有图像之间的相对关系，只能恢复相对深度。</li>
              <li><strong>基线权衡</strong>：基线越大，近处物体视差越大、深度分辨越好，但两视角重叠区域减少、遮挡增多；基线过小则远处视差不足，深度难以分辨。</li>
              <li><strong>失效情形</strong>：无纹理区域找不到稳定对应点、遮挡区域在某一视角不可见、标定误差都会使视差不可靠，进而污染深度结果。</li>
            </ul>

            <div class="callout tip src-block src-ai">
              <p class="callout-h">直观理解</p>
              <p>可以把双眼视差类比为用尺子量距离：基线相当于量尺的两个端点，视差相当于两端观测到的夹角变化；基线越长、焦距越长，同样的距离测出的视差越大，距离读数越精细。深度公式里 f 与 B 同时出现在分子，正是这个道理。</p>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-mv8-epipolar',
      heading: '8.3 极线几何与图像校正',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>一般情形：对应点到底在哪</h3>
            <p>平行双目是理想配置，实际两台相机的光轴可以既不平行、也不一定等高。给定左图中的一点 p，右图中它的对应点 p′ 落在哪里？如果完全不加约束，就要在右图整幅图像素范围内搜索，代价极高。极线几何（epipolar geometry）给出了由两相机相对姿态决定的硬约束：对应点不必在整幅图里找，它一定落在一条确定的直线上。</p>
            <h3>极线几何的基本术语</h3>
            <p>先定义四个术语（见图 8-6）：</p>
            
            <ul>
              <li><strong>基线（baseline）</strong>：连接两台相机光心 O 与 O′ 的直线；</li>
              <li><strong>极点（epipole）</strong>：基线与每台相机图像平面的交点，左右各一个；</li>
              <li><strong>极平面（epipolar plane）</strong>：包含基线和世界点 P 的平面；</li>
              <li><strong>极线（epipolar line）</strong>：极平面与图像平面的交线。</li>
            </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch8/epipolar-geometry.jpg" alt="两相机光心、基线、极点、极平面与左右极线构成的极线几何示意" loading="lazy">
              <p class="fig-cap">图 8-6 极线几何术语：O、O′ 为光心，e、e′ 为极点，l、l′ 为左右极线，灰色面为极平面（原课件 L8 第 53 页）。</p>
            </figure>
            <p>左图中的点 p 与光心 O 确定一条射线，该射线与基线共同张成极平面；这个平面与右图像平面相交，得到一条极线 l′。右图中 P 的投影 p′ 必然落在 l′ 上。反过来，右图点 p′ 对应的左图极线为 l。所有极平面都绕基线旋转，因此<strong>每幅图中的所有极线都经过极点</strong>。</p>
            <h3>对极约束与基本矩阵</h3>
            <p class="src-ai">把上述几何写成代数形式：若 p 与 p′ 是一对对应齐次坐标，对极约束可写成</p>
            <div class="src-block src-ai">
            <div class="formula">p′ᵀ F p = 0</div>
            </div>
            <p class="src-ai">其中 F 是 3×3 的<strong>基本矩阵</strong>（fundamental matrix），它同时编码了两相机的内参与相对姿态。推导要点是：左图射线与右图射线必须共面，两射线方向向量在基线上的混合积为零；用叉积把共面条件展开，就得到 F 的双线性形式。若两相机已标定、坐标已归一化到相机坐标系，对应的矩阵称为<strong>本质矩阵</strong> E，形式相同，但只描述相对旋转和平移。</p>
            <p class="src-ai">F 可以由一组已知对应点估计出来，典型的<strong>八点法</strong>步骤为：</p>
            <div class="src-block src-ai">
            <ol>
              <li>采集至少 8 对（实际常用 15～20 对以上提高鲁棒性）可靠的左右对应点；</li>
              <li>每对点代入 p′ᵀ F p = 0，得到关于 F 九个元素的一个线性方程；</li>
              <li>在 F 元素整体相差一个尺度的约束下，用线性最小二乘解出 F；</li>
              <li>对 F 做奇异值分解，强制其秩为 2（本质上描述的是共线几何），得到最终矩阵。</li>
            </ol>
            </div>
            <p class="src-ai">数值上直接用原始像素坐标求解容易受坐标尺度与分布影响，常用做法是先把点坐标归一化（平移到质心、缩放至单位方差），求解后再把矩阵变换回原始坐标，这一步称为归一化八点法。点的分布也有要求：对应点不能集中在少数几条线上，否则方程矩阵病态，解出的 F 不稳定。退化情形包括两相机光心重合（纯旋转，没有视差可恢复深度）、所有对应点落在同一平面等，此时基本矩阵不能唯一或可靠地估计。</p>
            <p class="src-ai">区分两个相关矩阵：<strong>本质矩阵 E</strong> 在已标定的相机归一化坐标中描述两视图的相对旋转和平移，只含几何姿态；<strong>基本矩阵 F</strong> 同时包含内参，可以直接在原始像素坐标之间表达对极约束。E 的推导只涉及两射线共面，F 则在内参换算之后成立。</p>
            <p class="src-ai">E 与 F 可通过内参矩阵互相换算：设左右相机内参为 K、K′，则 E = K′ᵀ F K；反过来 F = K′⁻ᵀ E K⁻¹。这层换算说明，标定是否准确会直接影响对极约束的精度：内参偏差会让极线位置偏移，进而把匹配搜索带偏。</p>
            <p class="src-ai">极线可以直接由矩阵乘出来。把左图点写成齐次坐标 p = (x, y, 1)ᵀ，右图极线的齐次三元组 l′ = (a, b, c)ᵀ 由一次矩阵乘得到：</p>
            <div class="src-block src-ai">
            <div class="formula">l′ = F p　（右图极线方程：a·x′ + b·y′ + c = 0）</div>
            </div>
            <p class="src-ai">手算步骤为：代入 p 的三个分量，按矩阵乘法展开得到 a、b、c 三个数；它们就是右图直线 a x′ + b y′ + c = 0 的系数；右图候选对应点只要满足该直线方程即落在极线上。同理，左图极线由 l = Fᵀ p′ 求出。八点法解出 F 后，这一矩阵乘是每对匹配前的固定约束，计算量很小。</p>
            <p class="src-ai">得到左右对应点并完成三角测量后，即可由视差恢复三维坐标。以平行双目、左右图像横坐标 x<sub>L</sub>、x<sub>R</sub> 为例，深度 Z 由 Z = fB/d 给出，平面内两个坐标再按相似三角形换算：</p>
            <div class="src-block src-ai">
            <div class="formula">X = Z · x<sub>R</sub> / f，　Y = Z · y<sub>R</sub> / f</div>
            </div>
            <figure class="fig">
              <img src="${MV_FIG}ch8/triangulation-3d.jpg" alt="由标定、校正、对应关系到三角测量得到三维坐标的流程与深度图" loading="lazy">
              <p class="fig-cap">图 8-14 三角测量：已知视差图、基线与焦距（标定参数），由两条成像射线交汇求出对应点在三维空间中的位置（原课件 L8 第 87 页）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="左右两条成像射线在场景中交汇于三维点 P 的三角测量示意" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <line x1="140" y1="240" x2="620" y2="240" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <circle cx="140" cy="240" r="5" fill="var(--ink)"/>
                  <circle cx="620" cy="240" r="5" fill="var(--ink)"/>
                  <line x1="140" y1="240" x2="380" y2="90" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="620" y1="240" x2="380" y2="90" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <circle cx="380" cy="90" r="6" fill="var(--deck-accent)"/>
                  <line x1="380" y1="90" x2="380" y2="240" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 3"/>
                  <text x="128" y="262" fill="var(--ink)" text-anchor="middle">O_l</text>
                  <text x="632" y="262" fill="var(--ink)" text-anchor="middle">O_r</text>
                  <text x="380" y="78" fill="var(--ink)" text-anchor="middle">P (X, Y, Z)</text>
                  <text x="380" y="262" fill="var(--ink-2)" text-anchor="middle">基线 B</text>
                  <text x="380" y="20" fill="var(--ink-2)" text-anchor="middle">两条射线唯一交汇于 P；射线方向由相机姿态与投影点确定</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-15 三角测量射线交汇：左右射线在场景中相交得到三维点，标定参数决定射线方向（依课件原理重绘）。</p>
            </figure>
            <p>对极约束的实际价值是：它把对应点匹配从<strong>二维搜索简化为沿极线的一维搜索</strong>。在右图上只需要检查 l′ 这条线上的候选，而不必遍历整幅图像；在平行校正后的图像对上，这条极线就是对应的水平扫描行。</p>
            <h3>立体图像校正</h3>
            <p>实际相机难以精确平行，极线往往是倾斜的。<strong>立体图像校正</strong>（rectification）就是对左右两幅图分别施加几何变换（单应），使对应极线变成水平扫描线：校正后，同一空间点在两幅图中的垂直坐标相同，匹配只沿水平方向进行，视差定义为横坐标之差，8.2 节的 Z = fB/d 公式可以直接套用。</p>
            <p class="src-ai">在理想平行双目配置下，两光心连线水平、像平面平行，基线与像平面平行，极点落在像平面的无穷远处，所有极线都是平行的水平扫描线。校正的目标正是把一般姿态下的倾斜极线「拉回」这种标准形式：先由标定求出左右相机的旋转与单应，再对原图重采样生成校正后的图像对。重采样会引入插值模糊，图像边缘和空洞区域需要补边或裁剪，校正质量直接决定后续匹配能否沿水平行稳定搜索。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 290" role="img" aria-label="校正前后极线对比：校正前极线倾斜，校正后极线为水平扫描线" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <text x="190" y="28" fill="var(--ink)" text-anchor="middle">校正前：极线倾斜</text>
                  <rect x="50" y="46" width="260" height="150" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="330" y="46" width="260" height="150" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="50" y1="86" x2="310" y2="126" stroke="var(--deck-accent)" stroke-width="1.3"/>
                  <line x1="330" y1="86" x2="590" y2="126" stroke="var(--deck-accent)" stroke-width="1.3"/>
                  <line x1="50" y1="136" x2="310" y2="166" stroke="var(--deck-accent)" stroke-width="1.3" stroke-dasharray="5 4"/>
                  <line x1="330" y1="136" x2="590" y2="166" stroke="var(--deck-accent)" stroke-width="1.3" stroke-dasharray="5 4"/>
                  <text x="180" y="228" fill="var(--ink-2)" text-anchor="middle">对应点在倾斜极线上，需沿斜线搜索</text>
                  <text x="670" y="28" fill="var(--ink)" text-anchor="middle">校正后：极线水平</text>
                  <rect x="610" y="46" width="70" height="150" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="700" y="46" width="70" height="150" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="610" y1="86" x2="770" y2="86" stroke="var(--deck-accent)" stroke-width="1.3"/>
                  <line x1="610" y1="126" x2="770" y2="126" stroke="var(--deck-accent)" stroke-width="1.3" stroke-dasharray="5 4"/>
                  <line x1="610" y1="166" x2="770" y2="166" stroke="var(--deck-accent)" stroke-width="1.3"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-7 图像校正前后的极线对比：校正把倾斜极线拉成同一水平扫描行（依课件原理重绘）。</p>
            </figure>
            <p>工程上完整流程是：离线标定求出内外参与极线几何 → 分别计算左右校正单应 → 重采样得到校正后的图像对 → 再做立体对应与三角测量。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch8/stereo-rectification.jpg" alt="标定、校正、立体对应、三角测量的流程以及校正前后图像对与水平对应线" loading="lazy">
              <p class="fig-cap">图 8-8 立体视觉完整流程：离线标定、图像校正、立体对应与三角测量（原课件 L8 第 56 页）。</p>
            </figure>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>校正只是把已有的极线几何拉成水平行，并不改变两相机的相对姿态；如果只做了让两图行大致对齐的普通单应校正，而没有真正恢复平行双目配置，就不能直接套用 Z = fB/d 得到绝对尺度。未标定或标定不准时，输出只能是相对深度；此外校正会带来重采样误差，图像边缘区域可能出现无内容的空洞。</p>
            </div>
            <h3>与前后内容的联系</h3>
            <p class="src-ai">极线几何由两台相机的姿态定义，是连接「标定」与「匹配」的桥梁：它把 8.4 节的匹配问题限制在一维搜索线上，也为后续由匹配点做三角测量提供了射线约束。八点法估计基本矩阵的思路，在多视图几何与三维重建中会反复使用。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv8-match',
      heading: '8.4 立体匹配与全局优化',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>匹配代价：沿极线比较图像区域</h3>
            <p>极线约束只回答「对应点在哪条线上」，在线上仍可能有多个候选。<strong>稠密匹配</strong>对每条极线上的每个像素（或窗口），到右图同一极线上逐个位置比较，取匹配代价最小的位置作为对应。常用的不相似度/代价度量包括：</p>
            
            <ul>
              <li><strong>SSD（灰度差平方和）</strong>：左右窗口对应像素灰度差平方求和，代价越小越匹配；</li>
              <li><strong>绝对差之和 SAD</strong>：灰度差绝对值求和，计算比 SSD 更轻量；</li>
              <li><strong>归一化互相关 NCC</strong>：衡量两个窗口灰度分布的线性相关程度，取值越大越相似，是相似度而非代价。</li>
            </ul>

            <p class="src-ai">这里必须注意符号方向：SSD、SAD 是不相似度，取最小；NCC 是相似度，取最大。如果统一写成最小化能量的形式，NCC 需要取负或改用 <code>1 − NCC</code> 作为代价。把相似度直接当成代价去「最小化」，方向就反了。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="窗口沿极线滑动时匹配代价曲线在正确视差处出现最小值" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <rect x="80" y="50" width="280" height="55" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="420" y="50" width="280" height="55" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="220" y="82" fill="var(--ink-2)" text-anchor="middle">左图窗口（x, y）</text>
                  <text x="560" y="82" fill="var(--ink-2)" text-anchor="middle">右图沿极线滑动的窗口</text>
                  <line x1="120" y1="160" x2="680" y2="160" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M120 180 Q220 175 280 150 T400 130 Q460 110 520 160 T680 175" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <circle cx="400" cy="130" r="5" fill="var(--ink)"/>
                  <text x="400" y="120" fill="var(--ink)" text-anchor="middle">代价最小处</text>
                  <text x="400" y="200" fill="var(--ink-2)" text-anchor="middle">视差 d（沿极线）</text>
                  <text x="120" y="150" fill="var(--ink-2)">代价</text>
                  <text x="400" y="240" fill="var(--ink-2)" text-anchor="middle">正确匹配位置的代价曲线出现谷底；无纹理处曲线平缓，谷底不明确</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-9 沿极线的窗口匹配代价曲线：最小值对应正确视差（依课件原理重绘）。</p>
            </figure>
            <h3>四类软约束</h3>
            <p>除极线这条「硬」几何约束外，实际场景还满足若干可利用的「软」约束：</p>
            
            <ul>
              <li><strong>相似性</strong>：匹配点所在的图像区域外观应当相似，这是代价度量所依据的基本假设；</li>
              <li><strong>唯一性</strong>：左图每个点在右图最多只有一个匹配（遮挡点除外），一对多匹配通常是错配；</li>
              <li><strong>顺序性</strong>：同一不透明表面上的点，在两幅图中的左右顺序保持一致——左图 A 在 B 左侧，右图 A 仍应在 B 左侧；</li>
              <li><strong>视差梯度（平滑性）</strong>：表面分段连续，相邻像素的视差应在局部平缓变化，深度边缘处才允许跳变。</li>
            </ul>

            <h3>稠密匹配与稀疏匹配的权衡</h3>
            <p><strong>稠密匹配</strong>追求每个像素都有视差，窗口大小是核心权衡：窗口要足够大，以包含足够的强度变化、避免无纹理区域的歧义；又要足够小，使窗口内只含视差相同的像素，不在深度不连续处把前后景混在一起。窗口过大，边界处会被前景/背景混合；窗口过小，平坦区域缺乏可区分的纹理。除了灰度直接比较，还可以使用对亮度变化更稳健的度量，例如基于局部灰度排序的 Census 变换：把窗口内像素与中心像素的大小关系编码成比特串，再用汉明距离比较，它对整体亮度偏移和部分光照变化更不敏感。</p>
            <p class="src-ai">平滑项的形式也影响结果：常用截断线性或二次惩罚，对视差差异超过阈值的部分不再加重，以免平滑项把真实的深度边缘也抹平；惩罚强度越大，视差图越光滑，但代价是细节被削弱。遮挡像素在能量中通常作为一类特殊标签处理，允许其不参与相邻像素的视差约束。</p>
            <p><strong>稀疏匹配</strong>只检测角点等稀疏特征，用特征描述子与特征距离匹配，再用极线几何缩小范围。它效率高、在存在可重复局部特征的位置能依靠描述子抵抗一定外观变化；但无纹理区域通常检测不到可重复的关键点，稀疏法只能得到零匹配或无法恢复该处深度，输出的深度是稀疏且不完整的。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>对比项</th><th>稠密匹配</th><th>稀疏匹配</th></tr></thead>
              <tbody>
                <tr><td>覆盖范围</td><td>每个像素（含无纹理区）</td><td>仅关键点位置</td></tr>
                <tr><td>依赖条件</td><td>局部灰度/纹理可比较</td><td>存在可重复检测的局部特征</td></tr>
                <tr><td>计算量</td><td>大，逐像素逐窗口比较</td><td>小，只在特征集上匹配</td></tr>
                <tr><td>主要弱点</td><td>无纹理、遮挡、透视缩短处歧义</td><td>缺纹理区无关键点，深度不完整</td></tr>
              </tbody>
            </table>
            </div>
            <p>典型失效场景包括：<strong>无纹理区域</strong>墙面或纯色平面，窗口内灰度几乎不变，代价曲线平缓、谷底不明确；<strong>遮挡</strong>使某点只在一个视角可见；<strong>透视缩短</strong>让同一表面在两图中压缩程度不同；此外低对比度、镜面反射导致的亮度不一致、相机标定误差和过大的视角变化，都会降低匹配质量。</p>
            <h3>匹配代价的窗口算例与度量对比</h3>
            <p class="src-ai">用一个 2×2 小窗口手算 SSD 与 SAD，体会代价方向。设左图窗口灰度为 L = [[100, 110], [120, 130]]，右图两个候选窗口分别为 R1 = [[102, 108], [118, 132]]、R2 = [[130, 120], [100, 90]]。对 R1：SSD = 2² + (−2)² + (−2)² + 2² = 16，SAD = 2 + 2 + 2 + 2 = 8；对 R2：SSD = 30² + 10² + (−20)² + (−40)² = 3000，SAD = 30 + 10 + 20 + 40 = 100。R1 代价明显更小，应选为对应；R2 灰度分布相反，被代价排除。NCC 则从相关角度看：R1 与 L 的灰度起伏方向一致，相关系数高；R2 起伏方向相反，相关系数低。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>度量</th><th>计算方式</th><th>光照鲁棒性</th><th>优化方向</th></tr></thead>
              <tbody>
                <tr><td>SSD</td><td>对应像素灰度差平方和</td><td>对整体亮度偏移敏感</td><td>取最小</td></tr>
                <tr><td>SAD</td><td>对应像素灰度差绝对值和</td><td>计算轻量，鲁棒性与 SSD 接近</td><td>取最小</td></tr>
                <tr><td>NCC</td><td>窗口灰度归一化互相关</td><td>对亮度、对比度线性变化较鲁棒</td><td>取最大（代价取 −NCC 或 1−NCC）</td></tr>
                <tr><td>Census</td><td>局部排序编码比特串的汉明距离</td><td>对整体光照变化较稳健</td><td>取最小</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <img src="${MV_FIG}ch8/textureless-matching.jpg" alt="走廊无纹理区域左右图像带与多峰的互相关曲线" loading="lazy">
              <p class="fig-cap">图 8-16 纹理缺失区域的匹配：墙面灰度接近平坦，互相关曲线出现多个局部峰值，谷底不唯一（原课件 L8 第 69 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch8/occlusion-diagram.jpg" alt="前景物体在左图或右图中被遮挡的几何示意" loading="lazy">
              <p class="fig-cap">图 8-17 遮挡问题：靠近基线的前景在某一视角中遮住后方区域，被遮部分只在一个图像中可见，没有合法对应点（原课件 L8 第 73 页）。</p>
            </figure>
            <p class="src-ai">为剔除错配，稠密匹配常补一道<strong>左右一致性校验</strong>：先由左图向右图匹配得到视差 D<sub>L</sub>(x, y)，再由右图向左图反向匹配得到 D<sub>R</sub>；若某点在两侧互指的视差不一致（超过一个像素阈值），就判为可疑匹配或遮挡，不参与后续平滑与深度输出。代价曲线取得的谷底通常位于两个离散视差之间，还可在最小代价附近做<strong>亚像素插值</strong>（如二次拟合代价曲线），把视差细化到小数像素，提升深度图精度。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="左右一致性校验：互指一致的匹配保留，单向匹配判为遮挡或错配" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <rect x="60" y="50" width="260" height="140" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="440" y="50" width="260" height="140" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="190" y="40" fill="var(--ink)" text-anchor="middle">左图</text>
                  <text x="570" y="40" fill="var(--ink)" text-anchor="middle">右图</text>
                  <circle cx="120" cy="100" r="5" fill="var(--ink)"/>
                  <circle cx="520" cy="100" r="5" fill="var(--ink)"/>
                  <line x1="125" y1="100" x2="515" y2="100" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <line x1="515" y1="108" x2="125" y2="108" stroke="var(--deck-accent)" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <text x="320" y="92" fill="var(--ink-2)" text-anchor="middle">互指一致：保留</text>
                  <circle cx="120" cy="160" r="5" fill="var(--ink-2)"/>
                  <circle cx="600" cy="160" r="5" fill="var(--ink-2)"/>
                  <line x1="125" y1="160" x2="595" y2="160" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <text x="320" y="182" fill="var(--ink-2)" text-anchor="middle">单向匹配：判为遮挡或错配，剔除</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-18 左右一致性校验：双向匹配互指一致才保留，单向命中按遮挡或错配处理（依课件原理重绘）。</p>
            </figure>
            <div class="src-block src-ai">
            <pre class="code"># 扫描线 SSD 稠密匹配（平行校正后）伪代码
for each row y:
    for each pixel x in left image:
        best_d, best_cost = None, INF
        for d in d_min .. d_max:
            cost = SSD(left[x, y], right[x + d, y], window W)
            if cost &lt; best_cost:
                best_cost, best_d = cost, d
        disparity[x, y] = best_d
# 之后：左右一致性校验 → 亚像素插值 → 全局平滑优化</pre>
            </div>
            <p class="src-ai">工程上的深度获取不止被动双目一条路线。<strong>被动式</strong>方法（双目、运动恢复）依靠自然纹理与外观差异，不需要额外发射装置，但在弱纹理、重复纹理或光照不足时容易失败；<strong>主动式</strong>方法主动投射结构光斑点/条纹，或用飞行时间（ToF）测距，即使表面缺乏纹理也能得到深度，代价是需要投射硬件、功耗与成本更高，且在强光或透明/反光物体上仍会出错。消费级体感设备多采用结构光或 ToF 方案，而自动驾驶、室外大场景通常以被动双目结合其他传感器为主。</p>
            <p class="src-ai">把本讲匹配环节串成一条完整流水线：先在左右图像上做兴趣点检测与描述（承接第 7 讲的局部特征），再由极线几何把每个候选限制到一条极线上；沿极线用 SSD、SAD、NCC 等度量逐窗口比较得到初始视差，经过左右一致性校验剔除遮挡与错配，必要时做亚像素插值；最后用扫描线 DP 或图割做全局平滑，输出空间一致的视差图，再结合标定参数三角测量得到深度。实际调参时，窗口大小、平滑项强度、视差搜索范围三者相互牵制：窗口与平滑项偏大则深度边缘被糊住，偏小则平坦区域噪声大；搜索范围过大既增加计算量，也更容易引入错误匹配。评测时一般使用已知真实深度的标准图像对，比较输出视差与真值的误差率，而不是只凭主观观感判断效果。</p>
            <h3>全局优化：能量函数、动态规划与图割</h3>
            <p>逐点独立匹配容易在局部出错，获得空间一致视差的做法是把匹配写成<strong>全局能量最小化</strong>问题。设像素 i 的视差为 D<sub>i</sub>，能量由两部分组成：</p>
            <div class="src-block src-ai">
            <div class="formula">E(D) = Σ<sub>i</sub> C(i, D<sub>i</sub>) + Σ<sub>(i,j)∈N</sub> V(D<sub>i</sub>, D<sub>j</sub>)</div>
            </div>
            <p class="src-ai">第一项是<strong>数据项</strong> C：匹配代价/不一致度，衡量窗口外观与候选视差的吻合程度；第二项是<strong>平滑项</strong> V：相邻像素视差不一致时施加的惩罚，鼓励局部视差平缓。最小化这个能量，就是在「贴合图像」和「视差平滑」之间取折中。</p>
            <p>求解方法分两类：</p>
            
            <ul>
              <li><strong>扫描线动态规划（DP）</strong>：把每条极线上的匹配看成左右扫描线之间的最短路径问题，用动态规划求出行内一致的最优匹配，并可顺带处理遮挡像素。它能保证行内一致，但扫描线之间相互独立，容易产生沿水平方向的<strong>条纹伪影</strong>。</li>
              <li><strong>图割（graph cuts）</strong>：在完整二维网格上建立能量，用图割算法近似最小化带二维平滑项的能量，让视差在二维空间上一致。需要注意：图割得到的是近似最优，并不保证视觉上必然更平滑或更准确，效果仍取决于数据项、平滑项与参数设计。</li>
            </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch8/dp-grid-path.jpg" alt="左右扫描线构成的匹配网格，动态规划求出满足顺序约束的最短路径" loading="lazy">
              <p class="fig-cap">图 8-10 扫描线动态规划：网格上的最短路径对应满足顺序约束的一组匹配（原课件 L8 第 82 页）。</p>
            </figure>
            <p>误差来源在课件中归纳为：低对比度/无纹理区域、遮挡、相机标定误差、违反亮度恒定性（如镜面反射）、以及大幅度运动或位置变化。全局方法只能缓解其中一部分，无法消除建模与成像本身带来的错误。</p>
            <p class="quiz-note src-ai"><strong>勘误与辨析（立体匹配的代价方向与稀疏匹配）：</strong>旧稿把 NCC 列入“取最小”的匹配代价，又把全局能量中最小化的数据项称为“相似度”，两者符号都与通常定义相反；能量中的 <code>C</code> 必须是代价或不一致度，正相似度需取负或改用 <code>1−NCC</code>。旧稿还写“稀疏匹配对纹理缺失更鲁棒”，这不成立：无纹理区域通常没有可重复关键点，稀疏法得到零匹配或无法恢复该处深度，优势主要是效率与在有特征处的描述子鲁棒性。参见 <a href="https://doi.org/10.1023/A:1014573219977">Scharstein &amp; Szeliski (IJCV 2002)</a> 与 <a href="https://szeliski.org/Book/">Szeliski《Computer Vision》</a> 立体对应章节。</p>
            <h3>应用与作业</h3>
            <p>立体匹配得到视差图后，结合标定参数做三角测量即可恢复点云；进一步还可用于虚拟视角视频插值、深度增强现实等。本讲作业要求：设计一种立体对应方法并编写伪代码，分析如何用动态规划等手段提升性能；阅读 Boykov、Veksler 与 Zabih 的《Fast Approximate Energy Minimization via Graph Cuts》（PAMI 2001）。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv8-selfcheck',
      heading: '8.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <p class="src-ai">本讲的主线是：单视角存在深度模糊 → 双目视差经三角测量恢复深度 → 极线几何把匹配降为一维搜索 → 校正后沿水平行匹配 → 代价与软约束驱动局部或全局匹配。核心公式为 Z = f<sub>x</sub>·B/d，核心几何约束为 p′ᵀ F p = 0，核心优化目标是数据项加平滑项的能量最小化。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="立体视觉知识流程总结：深度模糊到双目视差、极线约束、校正匹配、视差图与深度" style="width:100%">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="none" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="20" y="70" width="130" height="70" rx="8"/>
                    <rect x="170" y="70" width="130" height="70" rx="8"/>
                    <rect x="320" y="70" width="130" height="70" rx="8"/>
                    <rect x="470" y="70" width="130" height="70" rx="8"/>
                    <rect x="620" y="70" width="120" height="70" rx="8"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.6" fill="none">
                    <line x1="150" y1="105" x2="170" y2="105"/>
                    <line x1="300" y1="105" x2="320" y2="105"/>
                    <line x1="450" y1="105" x2="470" y2="105"/>
                    <line x1="600" y1="105" x2="620" y2="105"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="85" y="98">单视角</text><text x="85" y="118">深度模糊</text>
                    <text x="235" y="98">双目视差</text><text x="235" y="118">三角测量</text>
                    <text x="385" y="98">极线几何</text><text x="385" y="118">一维搜索</text>
                    <text x="535" y="98">校正与匹配</text><text x="535" y="118">代价 + 软约束</text>
                    <text x="680" y="98">视差图</text><text x="680" y="118">相对深度</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="12">
                    <text x="380" y="190">Z = f_x · B / d　　·　　p′ᵀ F p = 0　　·　　E = ΣC(i, D_i) + ΣV(D_i, D_j)</text>
                    <text x="380" y="218">局部匹配与全局优化（动态规划 / 图割）在数据贴合与视差平滑之间取折中</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-11 本讲知识流程总结：从深度模糊到视差图与深度恢复的主线（依课件原理重绘）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="被动式与主动式深度获取方法分类对照" style="width:100%">
                <g style="font-family:var(--font)" font-size="13">
                  <rect x="60" y="50" width="300" height="130" rx="10" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="400" y="50" width="300" height="130" rx="10" fill="none" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="210" y="80" fill="var(--ink)" text-anchor="middle">被动式：双目 / 运动恢复</text>
                  <text x="550" y="80" fill="var(--ink)" text-anchor="middle">主动式：结构光 / ToF</text>
                  <text x="210" y="115" fill="var(--ink-2)" text-anchor="middle">依赖自然纹理与光照</text>
                  <text x="210" y="145" fill="var(--ink-2)" text-anchor="middle">无额外发射硬件，成本低</text>
                  <text x="550" y="115" fill="var(--ink-2)" text-anchor="middle">投射光线或测飞行时间</text>
                  <text x="550" y="145" fill="var(--ink-2)" text-anchor="middle">弱纹理可用，硬件功耗更高</text>
                  <text x="380" y="205" fill="var(--ink-2)" text-anchor="middle">两类方法都受标定误差、遮挡与反光表面影响</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 8-19 深度获取方法分类：被动式与主动式在纹理依赖、硬件成本上的取舍（依课件原理重绘）。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai">
            <ol>
              <li>为什么单张图像无法唯一确定场景中某点的深度？至少说出两个可以利用的单目深度线索。</li>
              <li>平行双目系统中，f<sub>x</sub> = 800 像素、B = 0.10 m，某点视差 d = 20 像素，求其深度 Z；若该点视差变为 40 像素，深度变为多少？</li>
              <li>写出极线几何的四个基本术语，并说明极线约束为什么能把匹配从二维搜索降为一维搜索。</li>
              <li>在立体匹配中，SSD、SAD 与 NCC 的优化方向有何不同？若把 NCC 写进最小化能量，应当如何处理符号？</li>
              <li>稠密匹配与稀疏匹配在无纹理区域各有什么表现？为什么说稀疏匹配并不对纹理缺失更鲁棒？</li>
              <li>已知左图齐次点 p = (x, y, 1) 与基本矩阵 F，右图极线如何求出？为什么沿极线的一维搜索比整幅图的二维搜索高效？</li>
              <li>左窗口 L = [[100, 110], [120, 130]]，候选窗口 R1 = [[102, 108], [118, 132]]，手算 R1 的 SSD；SSD 与 NCC 的优化方向是否相同？</li>
              <li>什么是左右一致性校验？为什么遮挡点应当标记为遮挡，而不是强行凑一个匹配？</li>
              <li>被动双目与结构光、ToF 等主动式深度方法，在纹理依赖、硬件成本和适用光照上各有什么区别？</li>
              <li>三角测量中，已由视差得到深度 Z，像平面坐标与焦距已知，如何求出三维坐标中的 X、Y？</li>
            </ol>
            </div>
            <h4>参考答案</h4>
            <div class="src-block src-ai">
            <ol>
              <li>同一射线上远近不同的点投影到同一像素，单张图像无法区分沿视线方向的位置；单目线索如纹理透视缩短、透视汇聚、明暗渐变、散焦模糊、运动视差等（任举两个即可）。</li>
              <li>Z = 800 × 0.10 / 20 = 4.00 m；视差变为 40 像素时 Z = 800 × 0.10 / 40 = 2.00 m，视差翻倍、深度减半。</li>
              <li>基线（两光心连线）、极点（基线与像平面交点）、极平面（含基线与世界点的平面）、极线（极平面与像平面交线）。给定左图点 p，其对应点必落在右图极线上，因此只需沿这条线搜索，不必遍历整幅图像。</li>
              <li>SSD、SAD 是不相似度，取最小；NCC 是相似度，取最大。若纳入最小化能量，应取 −NCC 或 1 − NCC 作为代价，不能直接把 NCC 当代价最小化。</li>
              <li>稠密匹配在无纹理区仍逐像素比较，但窗口内灰度缺乏变化，代价曲线平缓、歧义高；稀疏匹配在无纹理区往往检测不到可重复关键点，得到零匹配或该处深度缺失。稀疏法的优势是效率与有特征处的描述子鲁棒性，而不是对纹理缺失更鲁棒。</li>
              <li>由 l′ = F p 得到极线三元组 (a, b, c)，右图极线方程为 a·x′ + b·y′ + c = 0；候选点只需在这条线上比较，搜索量从图像面积级降到极线长度级。</li>
              <li>SSD = 2² + (−2)² + (−2)² + 2² = 16；SSD 取最小，NCC 取最大，方向不同，纳入同一最小化能量时 NCC 需取 −NCC 或改用 1 − NCC。</li>
              <li>先由左图向右图、再由右图向左图各做一遍匹配，互指视差一致（阈值内）才保留；遮挡点只在一个视角可见，没有合法对应，强行匹配会产生错误深度，应单独标记为遮挡。</li>
              <li>被动双目依赖自然纹理与外观差异，无额外发射硬件、成本低，但弱纹理或光照不足时易失败；主动式投射结构光/条纹或测量飞行时间，弱纹理也能测距，硬件与功耗成本更高，强光、透明或反光物体上仍会受限。</li>
              <li>按相似三角形换算：X = Z · x<sub>R</sub> / f，Y = Z · y<sub>R</sub> / f，其中 x<sub>R</sub>、y<sub>R</sub> 为对应图像点坐标，f 为焦距。</li>
            </ol>
            </div>
            <h3>延伸阅读与动手练习</h3>
            <div class="src-block src-ai">
            <ul>
              <li><a href="https://docs.opencv.org/4.x/">OpenCV 官方文档</a>：可查阅 StereoBM、StereoSGBM 等立体匹配接口与标定、校正相关函数，动手做一对左右图像的视差图实验。</li>
              <li><a href="https://szeliski.org/Book/">Szeliski《Computer Vision: Algorithms and Applications》公开书站</a>：立体视觉与对应章节系统讲解深度线索、极线几何、稠密与稀疏匹配及全局优化。</li>
              <li>拓展阅读：Scharstein 与 Szeliski 的立体对应综述（见本讲勘误注中的 DOI 链接）系统比较了局部与全局匹配方法的分类与评测。</li>
              <li>动手练习：用一组标定后的左右图像，先实现 SSD 窗口匹配得到视差图，再尝试加入唯一性与顺序约束，观察无纹理区域和深度边缘处的错误，思考平滑项应当如何设计。</li>
            </ul>
            </div>`,
        },
      ],
    },
  ],
};

export default ch8;
