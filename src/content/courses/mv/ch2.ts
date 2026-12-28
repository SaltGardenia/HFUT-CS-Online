/* 第 2 讲 图像梯度与边缘 —— 依据「lecture 2 gradient edges-new」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch2: GenChapter = {
  id: 'deck2',
  no: '第2讲',
  title: '图像梯度与边缘',
  subtitle: '有限差分与梯度 · 高斯导数 · Canny 边缘检测 · 缝裁剪 · 模板匹配',
  lede:
    '<p>边缘是图像强度函数中快速变化的地方，它对应一阶导数的极值。本讲从有限差分出发定义图像梯度，说明为什么必须在求导前先平滑，进而得到高斯导数与高斯拉普拉斯；然后把梯度加工成 Canny 边缘，把梯度幅值当作能量做内容感知缩放（seam carving），最后用归一化互相关做模板匹配。</p>',
  toc: [
    { id: 'sec-mv2-edge', text: '2.1 边缘的成因与导数', level: 2 },
    { id: 'sec-mv2-gradient', text: '2.2 图像梯度、噪声与高斯导数', level: 2 },
    { id: 'sec-mv2-canny', text: '2.3 Canny 边缘检测', level: 2 },
    { id: 'sec-mv2-seam', text: '2.4 梯度作为能量：缝裁剪', level: 2 },
    { id: 'sec-mv2-template', text: '2.5 模板匹配', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv2-edge',
      heading: '2.1 边缘的成因与导数',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>为什么要找边缘</h3>
            <p>边缘检测的目标，是把一张二维像素阵列映射成一组曲线、线段或轮廓。图像里绝大多数像素属于大片平坦或缓慢变化的区域，真正承载物体结构信息的，往往是像素强度发生突变的位置。把这些突变位置提取出来，既可以大幅压缩数据量，又能保留物体的边界、形状和主要走向，供后续的轮廓拟合、角点检测、目标识别等环节使用。可以说，边缘是从「低级像素表示」走向「中级结构表示」的第一道关口。</p>
            <p>从物理成像的角度看，画面上的边缘主要由四类原因产生：</p>
            
              <ul>
                <li><strong>深度不连续性</strong>：物体与背景、两个前后物体之间的边界，轮廓最清晰；</li>
                <li><strong>表面方向变化</strong>：同一物体表面朝向发生弯折，如墙角、圆柱侧面，反射到相机上形成强度渐变；</li>
                <li><strong>投射阴影</strong>：物体遮挡光线在背景或自身表面投下阴影，阴影边界与物体边界并不重合；</li>
                <li><strong>反射率变化</strong>：表面颜色、材质、纹理发生变化，如衣服上的图案、书页上的字迹。</li>
              </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch2/edge-causes-ut-tower.jpg" alt="一幅灰度建筑照片，塔身、树木、喷泉与天空之间形成多种类型的边界" loading="lazy">
              <p class="fig-cap">图 2-1 同一幅画面中可以同时看到深度边界、表面方向变化、阴影与反射率边缘（原课件 L2 第 5 页）</p>
            </figure>
            <p class="src-ai">这四类成因在图像上并不总是泾渭分明：一棵大树的树冠轮廓既有深度不连续，枝叶内部又布满反射率与纹理变化；人物投在墙上的阴影边界，既不是物体边界也不是颜色边界。因此早期边缘检测器只能按灰度突变来响应，把所有成因混在一起；到本讲末尾的特征组合方法，才开始把不同成因的边缘分开处理。理解成因的意义在于：看到一条边缘时，要能判断它是物体边界、形状转折还是阴影，这直接影响后续要不要把它当作轮廓保留。</p>
            <h3>沿扫描线看：边缘与导数的关系</h3>
            <p>先把问题降成一维。沿着图像中一条水平扫描线取一行像素，把灰度强度画成位置 x 的函数 f(x)。在平坦区域 f 近似常数；在边缘处 f 发生抬升或跌落。<strong>边缘对应强度函数一阶导数的极值</strong>：阶跃越陡，导数峰越高；而二阶导数在阶跃位置附近出现由正到负的<strong>零交叉点</strong>，这一性质后面讲高斯拉普拉斯时还会用到。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="一维阶跃信号及其一阶导数、二阶导数示意：阶跃处一阶导数出现峰值，二阶导数出现零交叉">
                <g style="font-family:var(--font)" font-size="12" fill="var(--ink-2)">
                  <line x1="60" y1="40" x2="720" y2="40" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="60" y1="40" x2="60" y2="10" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <path d="M60 78 L300 78 L360 22 L720 22" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="70" y="30" fill="var(--ink)">强度 f(x)</text>
                  <line x1="60" y1="130" x2="720" y2="130" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="60" y1="130" x2="60" y2="100" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <path d="M60 130 L320 130 L360 104 L400 130 L720 130" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="70" y="112" fill="var(--ink)">一阶导数 f'(x)：阶跃处为峰值</text>
                  <line x1="60" y1="220" x2="720" y2="220" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="60" y1="220" x2="60" y2="190" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <path d="M60 220 L320 220 L340 198 L360 220 L380 242 L400 220 L720 220" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="70" y="202" fill="var(--ink)">二阶导数 f''(x)：阶跃附近零交叉</text>
                  <line x1="360" y1="10" x2="360" y2="245" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>
                  <text x="372" y="258" fill="var(--ink-2)">边缘位置</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-2 一维阶跃边缘与各阶导数的对应关系（依课件原理重绘）</p>
            </figure>
            <h3>有限差分与导数掩码</h3>
            <p>离散图像没有真正的连续导数，只能用<strong>有限差分</strong>近似。对二维函数 f(x, y)，偏导数最直接的近似是前向差分：x 方向约为 f(x+1, y) − f(x, y)，y 方向约为 f(x, y+1) − f(x, y)。写成相关滤波器，x 方向掩码为 <code>[-1, 1]</code>，y 方向掩码为 <code>[-1; 1]</code>（纵向排列）。后向差分则取 f(x, y) − f(x-1, y)，中心差分用左右两侧平均：½(f(x+1, y) − f(x-1, y))，对噪声更不敏感，估计的导数也更居中。</p>
            <p>实现上还要注意边界：图像最左、最右一列没有完整邻居，通常补零、复制边缘像素或直接不计算边界响应。卷积与相关的差别在于掩码是否翻转 180°，对反对称的差分掩码来说，翻转只改变符号；哪一个掩码方向对应「相对于 x 的变化」，取决于我们做的是卷积还是相关、以及符号约定，只要全课统一，结果只差一个整体符号。需要记住的是掩码系数的符号结构：<strong>导数掩码使用相反符号，在常数区域响应为 0，在高对比度位置获得较高的绝对值</strong>。这与平滑掩码正好相反。</p>
            
              <table class="tbl">
                <thead><tr><th>对比项</th><th>平滑掩码（如高斯）</th><th>导数掩码（如差分）</th></tr></thead>
                <tbody>
                  <tr><td>系数符号</td><td>全部为正</td><td>正负相间</td></tr>
                  <tr><td>系数之和</td><td>1</td><td>0</td></tr>
                  <tr><td>常数区域响应</td><td>与输入相同</td><td>响应为 0</td></tr>
                  <tr><td>对高频成分</td><td>抑制（低通）</td><td>放大（高通）</td></tr>
                </tbody>
              </table>
            <p>滤波器在本讲承担三类用途：增强图像（去噪、缩放）、提取信息（纹理、边缘等中间表示）、检测模式（模板匹配）。滤波的共同点是：每个像素的响应都由其局部邻域内的取值按掩码组合得到，掩码本身规定了邻域内各值的权重与符号。</p>
            <p class="src-ai">从频域直观看：相邻像素之间剧烈跳动的成分属于高频，缓慢变化的背景属于低频。平滑掩码保留低频、削去高频，是低通滤波器；导数掩码放大相邻差异，是高通滤波器。这也解释了为什么含噪图像不能直接求导——噪声本身是高频，会被导数核进一步放大。</p>
            <h3>前向、后向与中心差分</h3>
            <p>一维情况下，按取值位置的不同，差分有三种常见形式：前向差分取右侧邻域，后向差分取左侧邻域，中心差分左右各取一格再平均。三者在平滑斜坡上的响应幅值接近，在阶跃附近的峰值位置略有偏移；中心差分估计的导数最居中，也最常被二维 Sobel、Prewitt 等算子作为内部分差方式。</p>
            <p class="src-ai">用一行信号 <code>[10, 20, 30, 40]</code> 对照：前向差分相邻相减得 <code>[10, 10, 10]</code>；后向差分同样得 <code>[10, 10, 10]</code>，只是整体序号错一位；中心差分在中间各格取 ½(20 − 10) = 5、½(30 − 20) = 5、½(40 − 30) = 5，响应分布更对称。选择上前向、后向只需要一格邻域、计算最省；中心差分用两格邻域换取更居中的导数估计，噪声平均也更充分。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="前向、后向、中心三种差分掩码与取值位置对比">
                <g style="font-family:var(--font)" font-size="12.5">
                  <text x="150" y="30" text-anchor="middle" fill="var(--ink)">前向差分 f(x+1) − f(x)</text>
                  <rect x="80" y="60" width="60" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="150" y="60" width="60" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="110" y="90" text-anchor="middle" fill="var(--ink)">−1</text>
                  <text x="180" y="90" text-anchor="middle" fill="var(--ink)">+1</text>
                  <text x="150" y="140" text-anchor="middle" fill="var(--ink-2)">取右侧减左侧</text>
                  <text x="150" y="168" text-anchor="middle" fill="var(--ink-2)">一格邻域，峰值偏右</text>
                  <text x="400" y="30" text-anchor="middle" fill="var(--ink)">后向差分 f(x) − f(x-1)</text>
                  <rect x="330" y="60" width="60" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="400" y="60" width="60" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="360" y="90" text-anchor="middle" fill="var(--ink)">+1</text>
                  <text x="430" y="90" text-anchor="middle" fill="var(--ink)">−1</text>
                  <text x="400" y="140" text-anchor="middle" fill="var(--ink-2)">取左侧减右侧</text>
                  <text x="400" y="168" text-anchor="middle" fill="var(--ink-2)">一格邻域，峰值偏左</text>
                  <text x="630" y="30" text-anchor="middle" fill="var(--ink)">中心差分 ½[f(x+1) − f(x-1)]</text>
                  <rect x="560" y="60" width="50" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="615" y="60" width="50" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="670" y="60" width="50" height="50" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="585" y="90" text-anchor="middle" fill="var(--ink)">−1</text>
                  <text x="640" y="90" text-anchor="middle" fill="var(--ink)">0</text>
                  <text x="695" y="90" text-anchor="middle" fill="var(--ink)">+1</text>
                  <text x="630" y="140" text-anchor="middle" fill="var(--ink-2)">左右各取一格平均</text>
                  <text x="630" y="168" text-anchor="middle" fill="var(--ink-2)">两格邻域，导数最居中</text>
                  <line x1="40" y1="205" x2="720" y2="205" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>
                  <text x="380" y="230" text-anchor="middle" fill="var(--ink-2)">三种掩码系数之和均为 0：常数区域响应为 0，变化越大响应绝对值越高</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-12 前向、后向、中心差分的掩码取值位置与响应特点（依课件原理重绘）</p>
            </figure>
            <h3>数值算例</h3>
            <p class="src-ai">一行灰度为 <code>[30, 30, 30, 70, 70, 70]</code>。前向差分在相邻位置相减，得到 <code>[0, 0, 40, 0, 0]</code>，40 出现在由暗到亮的过渡处；若用中心差分，在过渡两侧分别取 ½(70 − 30) = 20。两种差分都把最大响应定位在阶跃附近，只是峰值宽度与高度不同。这说明导数响应的大小与对比度直接相关：对比度越大，边缘越强。把这一行再求一次差分，二阶导数在阶跃左侧为负、右侧为正，中间跨过零值，这就是后面 LoG 零交叉判据的一维原型。</p>
            <p class="src-ai">与上一讲的衔接：上一讲的盒式滤波、高斯滤波、中值滤波都是平滑手段，回答「怎样把图像变干净」；本讲的差分算子回答「怎样从干净图像里读出变化」。两种滤波器在掩码性质上正好相反，对比着记忆最不容易混。本节的一维直觉会在 2.2 扩展为二维梯度向量。</p>
            <p class="src-ai">还要明确边缘图是一种<strong>中间表示</strong>：它丢弃了灰度绝对值和大面积纹理，只保留突变位置，因此既便于后续处理，也意味着信息已经有损。后续轮廓拟合、角点检测、目标识别等环节都在这层中间表示上进行，而不是直接在原始像素上计算。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>边缘在图像上通常不是单像素的一条线，而是有一定宽度的一条「脊」；导数极值只是定位边缘的第一步。另外，差分掩码对孤立噪声同样敏感，不能直接把差分结果当作最终边缘，下一节就会解释为什么要先平滑。</p>
            </div>
            <p class="src-ai">本节与上一讲的线性滤波衔接：平滑滤波器负责去噪，导数滤波器负责提取变化；下一节把两个方向的差分组合成完整的梯度向量。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv2-gradient',
      heading: '2.2 图像梯度、噪声与高斯导数',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>梯度：一个向量，不只是一个数</h3>
            <p>一维图像里导数只有一个方向；二维图像中，强度在每个位置向<strong>x</strong>和<strong>y</strong>两个方向变化，合起来构成梯度向量：</p>
            
              <div class="formula">∇f = (∂f/∂x, ∂f/∂y)</div>

            <p>梯度指向强度变化最快的方向。边缘强度由梯度幅值给出：</p>
            
              <div class="formula">|∇f| = sqrt((∂f/∂x)² + (∂f/∂y)²)</div>

            <p>梯度方向就是边缘法线的方向，由 <code>atan2(∂f/∂y, ∂f/∂x)</code> 给出；边缘本身的切线方向与梯度方向垂直。方向判读有一条简便规律：x 方向差分主导（∂f/∂x 大）时，灰度沿水平方向变化，对应<strong>垂直边缘</strong>；y 方向差分主导时，灰度沿竖直方向变化，对应<strong>水平边缘</strong>。实际工程中也常用近似幅值 <code>|∂f/∂x| + |∂f/∂y|</code>，省去开平方，量级关系仍然正确。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="局部图像块上的梯度向量、边缘切线与法线方向示意">
                <g style="font-family:var(--font)" font-size="12.5">
                  <rect x="120" y="40" width="200" height="160" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="140" y1="180" x2="300" y2="60" stroke="var(--ink-2)" stroke-width="1.8"/>
                  <text x="150" y="215" fill="var(--ink-2)">局部邻域内的边缘切线</text>
                  <line x1="220" y1="120" x2="300" y2="70" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <path d="M300 70 l-12 -1 l4 11 z" fill="var(--deck-accent)" stroke="none"/>
                  <text x="310" y="72" fill="var(--ink)">∇f（法线方向）</text>
                  <line x1="220" y1="120" x2="280" y2="120" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 3"/>
                  <text x="282" y="134" fill="var(--ink-2)">∂f/∂x</text>
                  <line x1="220" y1="120" x2="220" y2="60" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="4 3"/>
                  <text x="196" y="56" fill="var(--ink-2)">∂f/∂y</text>
                  <rect x="430" y="60" width="260" height="120" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="450" y="90" fill="var(--ink)">梯度同时回答两件事：</text>
                  <text x="450" y="118" fill="var(--ink-2)">强度变化有多剧烈 → 幅值 |∇f|</text>
                  <text x="450" y="146" fill="var(--ink-2)">变化朝哪个方向 → 梯度方向（法线）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-3 梯度向量、边缘切线与法线的几何关系（依课件原理重绘）</p>
            </figure>
            <h3>数值算例</h3>
            <p class="src-ai">取一个 3×3 邻域：</p>
            <div class="src-block src-ai">
              <pre class="code"><code>10 20 30
10 20 30
10 20 30</code></pre>
            </div>
            <p class="src-ai">左右对称地取中心差分，x 方向 ∂f/∂x ≈ 30 − 10 = 20，y 方向 ∂f/∂y ≈ 10 − 10 = 0。梯度幅值约为 sqrt(20² + 0²) = 20，方向为水平方向，说明这是一条<strong>垂直走向的边缘</strong>（法线水平）。若邻域改成上下渐变，则 y 方向非零、x 方向为零，对应水平走向的边缘。</p>
            <h3>噪声为什么会破坏求导</h3>
            <p>把图像看作一行或一列信号，噪声表现为相邻像素之间无规律的剧烈跳动，常见形式有零星亮暗斑点（椒盐噪声）和整体细小抖动（高斯噪声）。差分是相邻像素相减，噪声造成的小起伏在差分后被放大，结果是梯度图几乎处处有高响应，真正的边缘反而淹没在噪声峰里。<strong>解决方案是先平滑再求导</strong>：先用低通滤波把高频噪声压下去，再在平滑后的信号上找一阶导数的峰值。注意顺序不能反：先求导再平滑会把已经放大的噪声峰削平，边缘定位也会变粗。</p>
            <p>由卷积的微分性质，微分与平滑的顺序可以交换：先把高斯核求导，再用这个「高斯导数」核与图像做一次卷积，就等价于先高斯平滑、再求导。这样平滑和求导在一次滤波中完成，避免了两步滤波各自带来的边缘移位。高斯核本身可以沿 x、y 两个方向分离，高斯导数同样可以拆成两个一维核先后卷积，计算量明显小于二维直接卷积。</p>
            <h3>常见差分算子对比</h3>
            <div class="src-block src-ai">
              <table class="tbl">
                <thead><tr><th>算子</th><th>掩码思路</th><th>特点</th></tr></thead>
                <tbody>
                  <tr><td>中心差分</td><td>左右（上下）各取一格相减</td><td>结构最简单，对噪声较敏感</td></tr>
                  <tr><td>Prewitt</td><td>3×3 掩码，一行负系数、一行正系数，中间列累加</td><td>在邻域内做了简单平均，抗噪性略好</td></tr>
                  <tr><td>Sobel</td><td>与 Prewitt 类似，但中间行（列）权重为 2</td><td>对中心附近的差异加权，是工程中最常用的梯度算子</td></tr>
                  <tr><td>Roberts</td><td>2×2 对角差分</td><td>定位快，但响应沿对角方向，抗噪差</td></tr>
                </tbody>
              </table>
            </div>
            <p class="src-ai">Sobel 与 Prewitt 的掩码本身已经带一层局部平均，可以看作「平滑加差分」的简化版；高斯导数则把这层平均换成可调节尺度的高斯核，理论上更规范。以 Sobel 的 x 方向掩码为例，三行系数依次为 <code>[-1, 0, 1]</code>、<code>[-2, 0, 2]</code>、<code>[-1, 0, 1]</code>，中间行权重为 2，即对中心附近的差异加权；y 方向掩码是它的转置。Prewitt 对应三行 <code>[-1, 0, 1]</code> 权重全为 1 的版本。两者响应都同时含水平、垂直两种边缘信息，使用时通常两个方向各过一遍，再合成幅值。</p>
            <h3>高斯拉普拉斯与零交叉</h3>
            <p>如果继续对梯度求导，就得到二阶导数。直接用拉普拉斯掩码会把噪声放得更大，因此通常先高斯平滑再求二阶导，即<strong>高斯拉普拉斯（LoG）</strong>。对 LoG 响应而言，边缘对应二阶导数由正变负的<strong>零交叉点</strong>，而不是极值点。工程上还常用两个不同 σ 高斯平滑结果之差（DoG）近似 LoG，省去直接构造二阶导核，这一近似在后续尺度空间特征中会再次出现。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch2/log-zero-crossing.png" alt="三阶信号图：含噪阶跃信号、高斯核、卷积结果，底部曲线在阶跃附近出现正负变化并过零" loading="lazy">
              <p class="fig-cap">图 2-4 高斯拉普拉斯在阶跃附近产生正负响应，零交叉位置即边缘（原课件 L2 第 16 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/smooth-differentiate-signal.png" alt="四面板信号图：含噪阶跃信号、高斯核、平滑后曲线、求导后的单峰响应" loading="lazy">
              <p class="fig-cap">图 2-13 先高斯平滑、再对平滑结果求导：噪声被压下去后，阶跃位置出现干净的导数单峰（原课件 L2 第 12 页）</p>
            </figure>
            <h3>尺度 σ：找什么，决定用多大窗口</h3>
            <p>高斯核的标准差 σ 就是检测尺度：σ 越大，参与平均的邻域越宽，平滑越强，检测到的边缘尺度越大、细碎纹理越少；σ 越小，核越窄，越能捕捉精细结构，同时也更容易保留噪声。尺度没有万能取值，取决于「我们在找什么」——找建筑轮廓宜用大 σ，找发丝、字迹宜用小 σ。需要同时保留多尺度结构时，就要在一组不同 σ 上分别计算（这是后续多尺度特征的思想源头）。</p>
            <p>以 σ 约为 1 的 5×5 高斯核为例，中心权重最大，向四周按钟形递减，四角权重已接近 0，全部系数之和为 1。这正是平滑掩码的典型性质：系数全部为正、总和为 1，作用在常数区域时输出与输入相同，只是把邻域内的起伏摊平。</p>
            <p class="src-ai">数值实现上高斯核只保留有限窗口：半径常取 3σ 左右，窗口之外的权重视为 0。σ 变大时窗口必须同步放大，否则核在边缘被截断，钟形尾部丢失，平滑程度会低于预期；这也是为什么同一个 σ 在不同掩码尺寸下得到的去噪效果并不完全相同。</p>
            <p>归纳起来，二维边缘检测滤波器有三类常见形式：高斯核只做平滑、不产生边缘响应；高斯导数是一阶核，响应在边缘处取极值；高斯拉普拉斯是二阶核，靠零交叉定位边缘。选择哪一类，取决于后续要极值还是零交叉、以及对噪声抑制的要求。</p>
            <h3>高斯导数核与 LoG 核的形状</h3>
            <p>一维高斯核本身是中间高、两侧低的钟形；对它求一阶导后得到奇函数：关于中心反对称，一侧为正、一侧为负，在中心处过零。x 方向与 y 方向的高斯导数互为转置，分别响应竖直边缘与水平边缘。高斯拉普拉斯核则像一顶「墨西哥帽」：中心是负瓣，两侧各有一个正瓣，用来在二维图像上找二阶导零交叉。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="高斯一阶导数核与 LoG 核的一维形状对比：前者为过零奇函数，后者为中心负瓣两侧正瓣">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="60" y1="120" x2="360" y2="120" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="210" y1="50" x2="210" y2="190" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>
                  <path d="M80 108 C130 100 150 66 185 72 C200 75 205 105 210 120 C215 135 220 165 235 168 C270 172 300 140 340 132" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="210" y="36" text-anchor="middle" fill="var(--ink)">高斯一阶导数 g′(x)：反对称、中心过零</text>
                  <text x="120" y="190" text-anchor="middle" fill="var(--ink-2)">正瓣</text>
                  <text x="290" y="190" text-anchor="middle" fill="var(--ink-2)">负瓣</text>
                  <line x1="420" y1="120" x2="720" y2="120" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="570" y1="50" x2="570" y2="190" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>
                  <path d="M430 108 C460 100 475 70 500 74 C530 78 550 110 570 150 C590 110 610 78 640 74 C665 70 680 100 710 108" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="570" y="36" text-anchor="middle" fill="var(--ink)">LoG 核：中心负瓣，两侧正瓣</text>
                  <text x="470" y="190" text-anchor="middle" fill="var(--ink-2)">正瓣</text>
                  <text x="570" y="178" text-anchor="middle" fill="var(--ink-2)">负瓣</text>
                  <text x="670" y="190" text-anchor="middle" fill="var(--ink-2)">正瓣</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-14 高斯一阶导数核与 LoG 核的一维形状对比（依课件原理重绘）</p>
            </figure>
            <p class="src-ai">DoG（高斯差分）与 LoG 的关系：当两个高斯尺度之比取固定常数时，两个平滑结果之差在形状上近似 LoG 核，因此工程上常常用 DoG 代替 LoG 做边缘与关键点检测。这样做省去了直接构造二阶导核，只需在高斯平滑金字塔上逐层相减，后续尺度空间特征还会沿用这一近似。</p>
            <div class="src-block src-ai">
              <pre class="code"><code>import cv2
blur = cv2.GaussianBlur(img, (5, 5), 1.0)
gx = cv2.Sobel(blur, cv2.CV_32F, 1, 0)
gy = cv2.Sobel(blur, cv2.CV_32F, 0, 1)
lap = cv2.Laplacian(blur, cv2.CV_32F)</code></pre>
            </div>
            <div class="callout key src-block src-ai">
              <p class="callout-h">本节要点</p>
              <ul>
                <li>梯度是向量：幅值回答边缘强弱，方向回答边缘法线朝向；</li>
                <li>求导前必须先平滑，高斯导数核把两步合并；</li>
                <li>一阶导数找极值，LoG 找零交叉；</li>
                <li>σ 控制尺度，大 σ 看粗结构，小 σ 看细细节。</li>
              </ul>
            </div>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>LoG 的判据是零交叉，不要和一阶导数的极值混淆；幅值近似式 |fx| + |fy| 只用于快速估算，精确幅值仍应开平方。另外，高斯导数对噪声的抑制能力随 σ 增大而增强，但边缘也会被定位得更粗。</p>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-mv2-canny',
      heading: '2.3 Canny 边缘检测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>从梯度图到可用的边缘轮廓</h3>
            <p>上一节得到的梯度幅值图，边缘通常表现为一条较宽的亮脊，里面夹杂噪声引起的零散响应。把梯度加工成边缘，主要有三个步骤：<strong>平滑</strong>（抑制噪声）、<strong>边缘增强</strong>（按对比度过滤）、<strong>边缘定位</strong>（判断哪些局部极大值是真边缘而不是噪声），最后做阈值与细化。</p>
            <p>最简单的定位方式是单阈值化：设阈值 t，把小于 t 的像素置 0，大于等于 t 的置 1。单阈值的两难很明显：阈值低会保留大量噪声碎点；阈值高会断掉弱边缘，连续轮廓变成一截一截的。Canny 边缘检测器就是为解决这组矛盾而设计的经典方案。</p>
            <h3>Canny 的四个步骤</h3>
            
              <ol>
                <li>用<strong>高斯导数</strong>滤波图像，得到两个方向的偏导数；</li>
                <li>计算梯度的<strong>幅值与方向</strong>；</li>
                <li><strong>非最大抑制</strong>：沿梯度方向检查像素是否为局部最大值，把宽脊细化到单像素宽；</li>
                <li><strong>双阈值与滞后</strong>：设低、高两个阈值，用高阈值开始边缘曲线，用低阈值沿连通方向延续，只保留与强边缘相连的弱边缘。</li>
              </ol>

            <p>在 MATLAB 中一行 <code>edge(image, 'canny')</code> 即可调用；OpenCV 等实现同样给出低、高两个阈值参数。Canny 在提出时围绕三条准则组织：尽可能多地检测出真实边缘（好检测率）、检测到的边缘位置尽量靠近真实边界（好定位）、每条边缘只响应一次不产生重复脊（单响应）。本讲看到的四步流程，正是这三条准则的具体实现。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="Canny 四步流水线：高斯平滑、梯度幅值与方向、非最大抑制、双阈值滞后">
                <g style="font-family:var(--font)" font-size="12.5">
                  <rect x="24" y="55" width="158" height="72" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="103" y="86" text-anchor="middle" fill="var(--ink)" font-weight="700">1. 高斯平滑</text>
                  <text x="103" y="108" text-anchor="middle" fill="var(--ink-2)">先压噪声，避免导数放大</text>
                  <path d="M186 91 l16 0 m-6 -6 l6 6 l-6 6" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <rect x="210" y="55" width="158" height="72" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="289" y="86" text-anchor="middle" fill="var(--ink)" font-weight="700">2. 梯度幅值与方向</text>
                  <text x="289" y="108" text-anchor="middle" fill="var(--ink-2)">由 gx、gy 求幅值与角度</text>
                  <path d="M372 91 l16 0 m-6 -6 l6 6 l-6 6" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <rect x="396" y="55" width="158" height="72" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="475" y="86" text-anchor="middle" fill="var(--ink)" font-weight="700">3. 非最大抑制</text>
                  <text x="475" y="108" text-anchor="middle" fill="var(--ink-2)">宽脊细化为单像素线</text>
                  <path d="M558 91 l16 0 m-6 -6 l6 6 l-6 6" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <rect x="582" y="55" width="158" height="72" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="661" y="86" text-anchor="middle" fill="var(--ink)" font-weight="700">4. 双阈值滞后</text>
                  <text x="661" y="108" text-anchor="middle" fill="var(--ink-2)">保留与强边连通的弱边</text>
                  <text x="380" y="160" text-anchor="middle" fill="var(--ink-2)">输出：连续、单像素宽、碎点较少的二值边缘轮廓</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-15 Canny 四步流水线：从平滑到滞后阈值（依课件原理重绘）</p>
            </figure>
            <h3>非最大抑制：把宽脊削成单像素线</h3>
            <p>梯度脊上相邻几个像素都有较高幅值，非最大抑制只保留脊上的最高点。具体做法：对每个像素，沿其梯度方向（法线方向）向两侧各看一个邻居；如果当前像素的幅值不大于两侧邻居，就置为 0。经典实现把梯度方向量化到若干扇区（如水平、垂直、两个对角共四类），与相邻的离散像素比较；更精细的实现会对两侧像素做线性插值后再比较，减少方向量化带来的偏差。扇区划分的依据是梯度角落在哪个 45° 区间：落在水平区间就比较左右邻居，落在对角区间就比较对角邻居，依此类推。</p>
            <figure class="fig">
              <svg viewBox="0 0 700 260" role="img" aria-label="非最大抑制的 3×3 邻域：中心像素沿梯度方向与两侧插值邻居比较">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="120" y="50" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="176" y="50" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="232" y="50" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="120" y="106" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="176" y="106" width="56" height="56" fill="var(--deck-accent)" opacity="0.25"/>
                    <rect x="232" y="106" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="120" y="162" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="176" y="162" width="56" height="56" fill="var(--panel-2)"/>
                    <rect x="232" y="162" width="56" height="56" fill="var(--panel-2)"/>
                  </g>
                  <text x="204" y="138" text-anchor="middle" fill="var(--ink)" font-weight="700">p</text>
                  <text x="148" y="196" text-anchor="middle" fill="var(--ink-2)">r₁</text>
                  <text x="260" y="78" text-anchor="middle" fill="var(--ink-2)">r₂</text>
                  <line x1="148" y1="190" x2="260" y2="78" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M260 78 l-11 2 l3 10 z" fill="var(--deck-accent)" stroke="none"/>
                  <text x="330" y="90" fill="var(--ink)">沿梯度方向比较 p 与 r₁、r₂</text>
                  <text x="330" y="120" fill="var(--ink-2)">p 不是局部最大 → 抑制为 0</text>
                  <text x="330" y="150" fill="var(--ink-2)">p 是局部最大 → 保留进入阈值环节</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-5 非最大抑制：中心像素沿法线方向与两侧插值邻居比较（依课件原理重绘）</p>
            </figure>
            <h3>双阈值与滞后：弱边缘的保留条件</h3>
            <p>抑制后，设低阈值 l 和高阈值 h：幅值 ≥ h 的记为<strong>强边缘</strong>；l ≤ 幅值 &lt; h 的记为<strong>弱边缘</strong>；低于 l 的直接舍弃。随后从强边缘像素出发做连通分量分析：弱边缘只有在 8 邻域内与某条强边缘相连时才保留，成为曲线的一部分；孤立的弱边缘视为噪声去掉。这样既保住了对比度偏低的连续轮廓，又不会把噪声碎点连成线。两个阈值的比例在实际中常取高阈值约为低阈值的 2 到 3 倍，具体数值要随图像对比度调整：对比度整体偏低时两个阈值都要下调。</p>
            <p class="src-ai">手算例子：一条横线上的幅值为 <code>[12, 35, 60, 28, 18, 70, 22]</code>，取 l = 20、h = 50。强边缘为 60、70；弱边缘为 35、28、22；12、18 低于低阈值直接舍弃。35 与强边缘 60 相邻，保留；28 与 60 相邻，保留；22 与 70 相邻，保留。最终 60 两侧的弱段都被接上，形成连续曲线；若某个弱边缘四周都是被舍弃的像素，就不会被保留。对照课件中的阈值对比图可以看到：低阈值结果上布满碎点，高阈值结果上轮廓断裂，滞后阈值则在两者之间取得平衡。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch2/gradient-magnitude-portrait.png" alt="一幅人像照片的梯度幅值图，轮廓位置呈亮色脊线，平坦区域较暗" loading="lazy">
              <p class="fig-cap">图 2-6 梯度幅值图：边缘位置形成亮脊，平坦区域响应低（原课件 L2 第 43 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/butterfly-original.png" alt="黑白蝴蝶停在花上的灰度原图" loading="lazy">
              <p class="fig-cap">图 2-16 阈值对比所用原图：蝴蝶翅膀纹理与背景花朵（原课件 L2 第 37 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/butterfly-low-threshold.png" alt="低阈值下的蝴蝶边缘图，分布大量零散碎点与短边缘" loading="lazy">
              <p class="fig-cap">图 2-17 低阈值结果：弱响应被大量保留，噪声碎点成片（原课件 L2 第 39 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/butterfly-high-threshold.png" alt="高阈值下的蝴蝶边缘图，蝴蝶轮廓出现多处断裂" loading="lazy">
              <p class="fig-cap">图 2-18 高阈值结果：弱对比度边缘被砍掉，连续轮廓断裂（原课件 L2 第 40 页）</p>
            </figure>
            <h3>再进一步：什么样的轮廓更像人眼判断的边缘</h3>
            <p>Canny 只用亮度梯度。Martin 等人在 PAMI 2004 的工作中考察了人工标注的片段边界，发现沿斑块水平直径提取的<strong>定向能量、亮度、颜色和纹理梯度</strong>等特征组合，比单独的梯度幅值更接近人的感知；把多种特征交给学习器组合，可以明显缩小自动结果与人工标注之间的差距。这说明「边缘」不仅是亮度突变，还包含纹理、颜色等多种信息。</p>
            <p>在人工标注轮廓的基准对比中，各方法大致处于这样的位置：Roberts、Prewitt、Sobel 等简单阈值化算子排在前面的区间之外，Canny 明显靠前；结合亮度、颜色、纹理等多种特征并经过学习器组合的方法，最接近人工标注的轮廓。</p>
            <p class="src-ai">按工程代价看也是逐级递进：简单算子实现快、参数少，但碎边多、轮廓断续；Canny 用非最大抑制和滞后阈值两步额外加工，换来更连续、单像素宽的轮廓；多特征方法效果最好，但需要更多特征计算与学习成本。选择时先看任务对轮廓干净度的要求，再决定用哪一级。</p>
            <p class="src-ai">与简单 Sobel、Prewitt 直接阈值化的结果相比，Canny 的输出通常轮廓更连续、碎点更少：非最大抑制把宽脊削细，滞后阈值把弱段挂到强边上。但代价是多了两个阈值参数，且在强纹理区域仍会出现大量短边缘。工程实践中一般先看梯度幅值图，再决定阈值高低，而不是直接套用默认参数。</p>
            <p class="src-ai">Canny 第一步的高斯导数隐含一个平滑尺度 σ：σ 偏大时边缘更完整但线条偏粗，细小缝隙被合并；σ 偏小时细节多但边缘更碎。因此调 Canny 效果时，先调平滑尺度控制边缘粗细，再调两个阈值控制强弱边缘保留，顺序上不宜只动阈值。</p>
            <p>评价边缘检测器的好坏，通常用 precision（检出的边缘中有多少对应真实边界）与 recall（真实边界中有多少被检出）两个指标：阈值调低时 recall 上升、precision 下降；调高时相反。两者难以同时拉满，F 分数作为它们的调和平均，用于在同一标注集上横向比较不同检测器或不同参数组合。</p>
            <div class="src-block src-ai">
              <pre class="code"><code>import cv2
blur = cv2.GaussianBlur(img, (5, 5), 1.0)
edges = cv2.Canny(blur, 50, 150)   # 低阈值 50，高阈值 150</code></pre>
            </div>
            <p class="src-ai">参数选择与失败情形：高阈值一般取低阈值的 2 到 3 倍；纹理密集、噪声大的场景容易出现成片短边，可先加大平滑尺度或抬高阈值。需要注意，光照缓慢渐变形成的宽条带梯度小，不会被当作边缘；而弱对比度的真实轮廓若阈值设得过高，会在滞后环节被整条断掉。调整时先输出梯度幅值图观察响应分布，再决定阈值落点，比直接套用默认值稳妥。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>非最大抑制不是阈值化，它不看幅值高低，只看是不是局部最大；滞后阈值也不是「弱边缘一律丢掉」，保留条件是与强边缘连通。阈值比例失调时，要么碎点成片，要么轮廓断裂，需要按图像对比度调整。</p>
            </div>
            <p class="src-ai">本讲得到的二值边缘图，是下一讲二值图像分析、形态学清理与连通分量的输入；轮廓拟合、角点检测等后续环节也都建立在边缘响应之上。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv2-seam',
      heading: '2.4 梯度作为能量：缝裁剪',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>问题：改长宽比又不想压坏主体</h3>
            <p>普通缩放把整张图均匀拉伸或压缩，主体跟着变形；如果画面两侧有空荡背景，理想做法是少动主体、多删背景。缝裁剪（Seam Carving for Content-Aware Image Resizing，Shai Avidan 与 Ariel Shamir，SIGGRAPH 2007）解决的就是「改变图像长宽比但不破坏主体」的问题：它删除或插入不显眼的接缝，而不是整体拉伸。传统缩放相当于把每一行、每一列等比压窄，人物脸宽、建筑高度都会跟着变；缝裁剪则允许不同位置删除不同数量的像素，把形变集中在背景区域。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch2/seam-original-canal.jpg" alt="一幅秋日运河照片，两岸树木与倒影占据画面两侧，中间水面平坦" loading="lazy">
              <p class="fig-cap">图 2-7 原始图像：两岸树木边缘丰富，中间水面平坦（原课件 L2 第 32 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/seam-red-path-example.jpg" alt="金阁寺湖面照片上用红色折线标出一条从上到下的垂直缝，缝沿水面平坦区域穿行" loading="lazy">
              <p class="fig-cap">图 2-19 一条规划好的垂直接缝：红线沿低能量的湖面区域下行，避开建筑与树木轮廓（原课件 L2 第 22 页）</p>
            </figure>
            <h3>用梯度幅值定义能量</h3>
            <p>缝裁剪的直觉是：保留最「有趣」的内容，优先移除梯度能量较低的像素。能量图直接取梯度幅值：边缘处能量高、平坦处能量低。图中树木、建筑轮廓能量高，天空与水面能量低，压缩时接缝自然倾向走平坦区域。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch2/seam-energy-map.jpg" alt="对应的能量图：蓝色为低能量平坦区，红黄色为高能量边缘区，两条斜向高能量带对应河岸轮廓" loading="lazy">
              <p class="fig-cap">图 2-8 能量图：蓝（低能量）→ 红（高能量），边缘与平坦区域一目了然（原课件 L2 第 32 页）</p>
            </figure>
            <p class="src-ai">读这张能量图可以这样对应：原图中水面倒影平缓，梯度幅值小，能量图上呈深蓝；树冠、河岸、建筑轮廓梯度大，呈红黄色。接缝规划时自然避开红黄带，从蓝色区域穿过去。如果某块区域纹理杂乱（如成片树叶），即使不是物体边界，能量也会偏高，缝裁剪同样会绕开它。</p>
            <h3>接缝与接缝成本</h3>
            <p>一条<strong>垂直缝</strong>由 h 个位置组成，每行取一个像素，相邻两行的像素水平偏移不超过一格，形成 8 连通路径；水平缝则每列取一个像素。接缝成本定义为路径上各像素能量之和：</p>
            
              <div class="formula">cost(s) = Σ e(p<sub>i</sub>)，p<sub>i</sub> ∈ s</div>

            <p>最佳接缝就是使该成本最小的连通路径。要减小或增加某一维度的尺寸，就不断移除或插入这样的接缝。</p>
            <h3>动态规划求最小成本路径</h3>
            <p>逐格贪心（每步只选当前能量最小的邻居）不保证全局最优。正确做法是构造累积能量矩阵 M：每个位置的最优值只依赖上一行相邻三个位置。</p>
            
              <div class="formula">M(i, j) = e(i, j) + min(M(i-1, j-1), M(i-1, j), M(i-1, j+1))</div>

            <p>第一行直接取能量值；自上而下逐行填满 M 后，最后一行的最小值对应最优接缝的终点，从该点向上回溯，每步在上一行三个候选中取最小值，即可得到整条接缝。一遍扫描即可得到全局最优路径。对一幅 h 行 w 列的图，累积矩阵填写一遍的复杂度是 O(h·w)，回溯是 O(h)；每删一条缝重算一次 M，缩放到目标宽度的总代价与删除缝数成正比。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="缝裁剪动态规划网格：当前格依赖上一行左、中、右三个邻居，高亮路径为一条垂直接缝">
                <g style="font-family:var(--font)" font-size="12">
                  <g stroke="var(--ink-2)" stroke-width="1">
                    <line x1="120" y1="40" x2="120" y2="240"/>
                    <line x1="180" y1="40" x2="180" y2="240"/>
                    <line x1="240" y1="40" x2="240" y2="240"/>
                    <line x1="300" y1="40" x2="300" y2="240"/>
                    <line x1="360" y1="40" x2="360" y2="240"/>
                    <line x1="420" y1="40" x2="420" y2="240"/>
                    <line x1="120" y1="40" x2="420" y2="40"/>
                    <line x1="120" y1="90" x2="420" y2="90"/>
                    <line x1="120" y1="140" x2="420" y2="140"/>
                    <line x1="120" y1="190" x2="420" y2="190"/>
                    <line x1="120" y1="240" x2="420" y2="240"/>
                  </g>
                  <rect x="240" y="140" width="60" height="50" fill="var(--deck-accent)" opacity="0.22"/>
                  <text x="270" y="170" text-anchor="middle" fill="var(--ink)">M(i,j)</text>
                  <line x1="210" y1="140" x2="258" y2="190" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <line x1="270" y1="140" x2="270" y2="190" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <line x1="330" y1="140" x2="282" y2="190" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="150" y="132" fill="var(--ink-2)">M(i-1,j-1)</text>
                  <text x="248" y="132" fill="var(--ink-2)">M(i-1,j)</text>
                  <text x="320" y="132" fill="var(--ink-2)">M(i-1,j+1)</text>
                  <path d="M150 240 L210 190 L270 140 L240 90 L300 40" fill="none" stroke="var(--deck-accent)" stroke-width="2"/>
                  <text x="470" y="90" fill="var(--ink)">累积能量 M：</text>
                  <text x="470" y="120" fill="var(--ink-2)">取上一行三邻居最小值</text>
                  <text x="470" y="150" fill="var(--ink-2)">末行最小处回溯整条缝</text>
                  <text x="470" y="180" fill="var(--ink-2)">贪心不保证全局最优</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-9 缝裁剪的动态规划递推与回溯路径（依课件原理重绘）</p>
            </figure>
            <h3>数值算例</h3>
            <p class="src-ai">设 4×4 能量矩阵 e（数字越小越平坦）：</p>
            <div class="src-block src-ai">
              <pre class="code"><code>2 1 4 3
3 2 1 4
1 4 2 3
2 1 3 2</code></pre>
            </div>
            <p class="src-ai">第一行 M = <code>[2, 1, 4, 3]</code>。第二行逐格加三邻居最小值，得 <code>[4, 3, 2, 7]</code>；第三行得 <code>[4, 6, 4, 5]</code>；第四行得 <code>[6, 5, 7, 6]</code>。末行最小值 5 在第 2 列，向上回溯即可得到一条每行一格、左右偏移不超过一格的接缝，其总成本为 5。回溯时每格记下它来自上一行的左、中、右哪一个邻居，路径就唯一确定；如果三邻居并列最小，任选其一即可，多条最优缝之间能量差异通常很小。</p>
            <p class="src-ai">把递推写成可对照实现的伪代码，逻辑就是：首行直接拷贝能量值；逐行填累积矩阵；末行找最小列再向上回溯。</p>
            <div class="src-block src-ai">
              <pre class="code"><code># e: h×w 能量图，M: 累积成本矩阵
for j in range(w): M[0][j] = e[0][j]
for i in range(1, h):
    for j in range(w):
        M[i][j] = e[i][j] + min(
            M[i-1][j-1] if j &gt; 0 else inf,
            M[i-1][j],
            M[i-1][j+1] if j &lt; w-1 else inf)
col = argmin(M[h-1])          # 末行最小列
for i in range(h-1, 0, -1):   # 向上回溯整条缝
    col = 回溯到上一行最优邻居</code></pre>
            </div>
            <h3>插入、水平缝与其他能量</h3>
            <p>类似程序也适用于水平接缝。要放大某一维度时，复制最优接缝，并与相邻像素取平均插入；也可以结合垂直与水平接缝共同使用。除梯度幅值外，还可以使用基于颜色的能量函数、由用户指定保护或删除区域的交互式能量函数等：用户框选必须保留的人物后，把该区域能量设为极高，接缝就无法穿过。</p>
            <p>方向选择与目标宽高比对应：需要减少列数（画面偏宽）时规划垂直缝，每行取一个像素，缝沿上下方向延伸；需要减少行数（画面偏高）时规划水平缝，每列取一个像素。两种缝的动态规划递推完全对称，只是行列互换，实现时复用同一套累积矩阵逻辑即可。</p>
            <p class="src-ai">递推到图像最左、最右列时，上一行对应侧的邻居不存在，按不可达处理（候选成本记为无穷大），不让接缝从画面侧面绕出去。回溯得到的缝保证每行落在一列、相邻两行水平偏移不超过一格，也就是一条 8 连通的连续路径；缝上的像素集合确定后，删除或插入都只是对这一集合做相应改动。</p>
            <p class="src-ai">典型失效情形包括：画面中存在重复的直线或规则图案时，接缝可能把线条剪断；主体占满画面、没有低能量背景可走时，删除接缝会直接压到主体；多次插入同一区域还会产生模糊的条纹。实际应用中常配合显著性检测、人脸检测等先验信息修改能量函数，而不是只靠梯度幅值。</p>
            <p class="src-ai">还要注意缝裁剪是一个迭代过程：每删除一条接缝后，图像宽度变窄，剩余像素的邻域关系发生改变，能量图必须在新图像上重新计算，再规划下一条缝；不能用第一张能量图规划出一条贯穿到底的固定路径。本节的能量就是 2.2 得到的梯度幅值——同一个边缘响应，在 Canny 里用来判断要不要保留为边缘，在缝裁剪里用来判断该不该被删除，这是本讲概念复用的典型例子。</p>
            <p class="src-ai">放大时插入接缝，并不直接复制整条缝贴回去：复制会使相邻两列几乎相同，留下一条明显的重复条纹；通常把缝上的像素与相邻像素取平均后再插入，过渡更自然。删除与插入都按「规划一条缝 → 执行一次改动 → 重算能量图」的循环进行，直到宽高比达到目标。</p>
            <div class="src-block src-ai">
              <table class="tbl">
                <thead><tr><th>能量函数</th><th>取值依据</th><th>适用场景</th></tr></thead>
                <tbody>
                  <tr><td>梯度幅值</td><td>灰度突变大小</td><td>通用自然图像，避开明显轮廓</td></tr>
                  <tr><td>颜色差异</td><td>相邻像素颜色距离</td><td>梯度弱、颜色分界明显的画面</td></tr>
                  <tr><td>保护区域能量</td><td>用户框选区域设为极高值</td><td>人物、文字等必须保留的主体</td></tr>
                  <tr><td>显著性先验</td><td>显著性检测或人脸检测结果</td><td>自动避开主体、优先删背景</td></tr>
                </tbody>
              </table>
            </div>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点与边界</p>
              <p>接缝必须是 8 连通的连续路径，不能跨行跳格；反复删除同一区域可能把小主体压没，能量函数也会被高纹理区域「吸引」。缝裁剪适合删背景，当主体占满画面时仍会产生可见形变。</p>
            </div>
            <p class="quiz-note src-ai"><strong>勘误与资料（原课件 L2）：</strong>原课件把作者写成“Shai &amp; Avidan”，把名字 Shai 误作姓并漏掉了 Ariel Shamir；正确作者为 <strong>Shai Avidan 与 Ariel Shamir</strong>。论文见 <a href="https://doi.org/10.1145/1276377.1276390">ACM Transactions on Graphics, 2007</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv2-template',
      heading: '2.5 模板匹配',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>滤波器作为模板</h3>
            <p>前面的滤波器用来平滑或求导；滤波器还可以直接当作<strong>模板</strong>：匹配滤波器看起来就像它想要找到的模式，图像中「最像滤波器」的区域响应最高。这是从「提取变化」到「检测模式」的过渡，也是后续角点、特征描述子与目标检测的基础。</p>
            <p class="src-ai">相似度计算在数学上就是邻域内的点积：模板与窗口逐像素相乘再求和，两者排列越一致，乘积和越大。点积同时受幅度影响——整体更亮的窗口乘积和天然偏大，这也是后面必须引入归一化的原因。</p>
            <p>滤波器也可以看作把原始像素映射为中间表示的特征提取器：目标是减少数据量、丢弃冗余、保留对后续处理有用的信息。平滑、梯度、边缘等结果都是这样的中间表示，模板匹配则是把邻域内的原始像素直接与给定模式做比较，属于最朴素的「特征即模板」。</p>
            <p class="src-ai">课件中的「Waldo 在哪里」是典型场景：模板只有很小一块人物图案，背景杂乱、相似图案多。直接滑动匹配时相关图上可能出现多个响应峰，只有与模板外观、尺度一致的位置响应才真正突出；这也说明模板匹配的有效性高度依赖模板与目标在成像条件上的一致性。</p>
            <h3>滑动窗口与相关图</h3>
            <p>模板匹配的流程是：把模板在图像上滑动，逐位置计算模板与当前窗口的相似度，得到一张相关图；相关图上的峰值位置就是候选匹配位置。归一化互相关用于在图像中查找给定模板，归一化是为了控制相对亮度的影响。相关图的坐标通常对应模板左上角（或中心点）在场景中的位置；如果图上出现多个高度相近的峰，说明场景里有多块相似区域，需要结合其他约束判断哪一个是目标。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="模板在场景图上滑动，逐位置计算相似度，右侧相关图峰值对应匹配位置">
                <g style="font-family:var(--font)" font-size="12.5">
                  <rect x="80" y="50" width="300" height="150" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <rect x="200" y="90" width="60" height="50" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="86" y="220" fill="var(--ink-2)">场景图像（模板窗口逐格滑动）</text>
                  <line x1="390" y1="125" x2="450" y2="125" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <path d="M450 125 l-10 -4 v8 z" fill="var(--ink-2)" stroke="none"/>
                  <rect x="470" y="50" width="200" height="150" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <circle cx="580" cy="95" r="7" fill="var(--deck-accent)"/>
                  <text x="476" y="220" fill="var(--ink-2)">相关图：峰值即候选位置</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 2-10 模板滑动与相关图峰值（依课件原理重绘）</p>
            </figure>
            <h3>相似度度量：SSD 与 NCC</h3>
            <p class="src-ai">最朴素的度量是误差平方和（SSD）：窗口与模板逐像素相减后平方求和，值越小越像。</p>
            <div class="src-block src-ai">
              <div class="formula">SSD = Σ<sub>(u,v)∈T</sub> (W(u,v) − T(u,v))²</div>
            </div>
            <p>SSD 对整体亮度差敏感：整体调亮的区域 SSD 会变大。归一化互相关（NCC）先减去各自均值再比较方向，并用方差做归一化，取值范围约为 −1 到 1：</p>
            
              <div class="formula">NCC = Σ(W−W̄)(T−T̄) / sqrt(Σ(W−W̄)² · Σ(T−T̄)²)</div>

            <p class="src-ai">算例：一维模板 T = [1, 2]，窗口 W₁ = [2, 3]，W₂ = [1, 2]。SSD(W₁) = (2−1)² + (3−2)² = 2；SSD(W₂) = 0，因此 W₂ 更匹配。若场景整体比模板亮一档，SSD 会被亮度差抬高，而 NCC 通过减均值与归一化减轻这一影响。实际选择时：成像条件稳定、窗口与模板亮度接近，SSD 计算简单、结果够用；存在整体亮度偏移或曝光差异时，优先用 NCC。两种度量都只在模板尺寸与场景子图一致的前提下才有意义。</p>
            <p class="src-ai">SSD 还有两个常见变体：SAD（绝对误差和）把平方换成绝对值，计算量更小、对大异常值更不敏感；归一化 SSD 则在相减前先做亮度与尺度归一化，缓解整体明暗差异。OpenCV 的模板匹配把这些度量封装成不同方法参数，调用时只需要传入场景图、模板图与度量类型。</p>
            <div class="src-block src-ai">
              <pre class="code"><code>import cv2
res = cv2.matchTemplate(img, tpl, cv2.TM_CCOEFF_NORMED)
_, max_val, _, loc = cv2.minMaxLoc(res)
# loc 即最佳匹配位置，max_val 为该处 NCC 响应</code></pre>
            </div>
            <figure class="fig">
              <img src="${MV_FIG}ch2/template-correlation-map.jpg" alt="模板匹配得到的相关图，画面中一处明亮峰值对应模板出现的位置" loading="lazy">
              <p class="fig-cap">图 2-11 相关图：亮峰对应模板在场景中的最佳匹配位置（原课件 L2 第 63 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch2/template-arrow-detected.jpg" alt="场景中多个黑色箭头块，绿色框标出与模板匹配成功的箭头位置" loading="lazy">
              <p class="fig-cap">图 2-20 箭头模板匹配结果：绿色框标出响应最高的候选位置（原课件 L2 第 62 页）</p>
            </figure>
            <h3>尺度、旋转与外观失效</h3>
            <p>模板匹配对尺度、方向和整体外观敏感：只有当模板与场景中的子图像在比例、旋转和外观上基本一致时，匹配才有意义。如果目标被旋转、缩放或遮挡，滑动窗口里的像素排列与模板不一致，相似度就会明显下降。要处理任意尺度，需要在多个尺度上分别提取候选模板再匹配，计算量随之上升；旋转问题同理。常用做法是先把场景与模板都建成多尺度金字塔，逐层匹配，再跨层比较峰值。这些局限正是后续引入角点检测、局部特征描述子与几何对齐的原因。</p>
            <p class="src-ai">典型应用包括：在截图或文档图中定位某个固定图标、按钮或印章；在工业流水线画面中寻找零件的标准位置；在地图或遥感图里寻找给定形状的目标。这类任务里模板来自同一成像环境、尺度方向基本固定，滑动窗口加 NCC 就足够实用。</p>
            <p class="src-ai">多峰处理：相关图上若出现多个高度相近的峰，说明场景里有多块相似区域。一般做法是先取局部极大值，按峰值大小排序，再结合模板尺寸、目标先验位置或相邻峰的间距筛选；也可以在多个尺度上重复匹配，保留在各尺度下峰值都稳定的位置。当多个峰差异不大、无法自动判断时，应交给人工确认，而不是强行取全局最大点。</p>
            <div class="callout key src-block src-ai">
              <p class="callout-h">本讲联系</p>
              <ul>
                <li>差分与梯度是边缘、能量、相似度三类计算的共同底座；</li>
                <li>梯度幅值既可做 Canny 边缘，也可做缝裁剪能量，还可进 NCC 归一化；</li>
                <li>模板匹配是从像素邻域走向局部特征与目标检测的过渡环节。</li>
              </ul>
            </div>
            <p>本讲作业：自己构建一个边缘检测器（MATLAB、Octave 或 C++ 均可），注释每一步的含义，并比较与 Canny 等算子的效果差异；阅读《Seam Carving for Content-Aware Image Resizing》。</p>
            <h3>本讲自测与小结</h3>
            <h4>自测题</h4>
            <div class="src-block src-ai">
              <ol>
                <li>为什么直接对含噪图像求导往往找不到真正的边缘？正确的处理顺序是什么，依据卷积的什么性质可以把平滑与求导合并成一次滤波？</li>
                <li>Canny 流程中的非最大抑制解决什么问题？滞后阈值里，弱边缘被保留的条件是什么？低于低阈值的像素如何处理？</li>
                <li>缝裁剪中为什么用动态规划而不是逐格贪心？垂直接缝的成本如何定义，累积能量矩阵 M 的递推式是什么？</li>
                <li>模板匹配对尺度、旋转为什么敏感？NCC 相比 SSD 在抗整体亮度变化方面做了哪些归一化处理？</li>
                <li>写出 Sobel x 方向的 3×3 掩码；中间行为何权重取 2？相比纯中心差分，它在抗噪上多做了什么？</li>
                <li>LoG 依据什么位置判断边缘？DoG 与 LoG 是什么关系？DoG 为什么在工程上更省？</li>
                <li>插入接缝时为什么要与相邻像素取平均？为什么每删一条缝都要重新计算能量图？</li>
                <li>NCC 的取值范围大约是多少？相关图上出现多个高度相近的峰时，一般如何处理？</li>
              </ol>
            </div>
            <h4>参考答案</h4>
            <div class="src-block src-ai">
              <ol>
                <li>噪声在相邻像素间剧烈跳动，差分把小起伏放大，使梯度图处处高响应、真边缘被淹没。应先平滑再求导；由卷积微分性质，(f*g)' = f*g'，可以先对高斯核求导，用高斯导数核一次完成平滑与求导。</li>
                <li>非最大抑制把梯度宽脊细化到单像素宽：沿梯度方向比较两侧邻居，只保留局部最大。弱边缘（幅值在低、高阈值之间）只有在 8 邻域内与强边缘（幅值 ≥ 高阈值）连通时才保留；低于低阈值的像素直接舍弃。</li>
                <li>贪心每步只看当前最小邻居，可能错过全局更优的路径；动态规划在累积矩阵 M 中保存到达每格的最小累计成本。垂直接缝成本为路径上各像素能量之和；递推式 M(i,j) = e(i,j) + min(M(i-1,j-1), M(i-1,j), M(i-1,j+1))，末行最小值处向上回溯。</li>
                <li>尺度或旋转改变了窗口内像素的排列与邻域关系，逐像素比较得到的相似度下降。SSD 直接比较像素值，对整体亮度差敏感；NCC 先减各自均值、再用标准差归一化，比较的是灰度变化的方向与形状，因而对整体亮度偏移更稳健。</li>
                <li>Sobel x 掩码为 [−1, 0, 1; −2, 0, 2; −1, 0, 1]。中间行权重 2 强调中心行的水平差异，等价于在差分之前先做一次加权局部平均；相比纯中心差分，多了邻域平均，因而对噪声更稳健，但边缘定位会略偏钝。</li>
                <li>LoG 依据二阶导的零交叉位置判断边缘。DoG 是两个不同 σ 高斯平滑结果之差，当尺度之比取固定常数时，形状上近似 LoG 核。DoG 省去了直接构造二阶导核，可在高斯金字塔上逐层相减得到，后续尺度空间特征可直接复用。</li>
                <li>直接复制整条缝会留下重复条纹，与相邻像素取平均后过渡更自然；删缝后剩余像素的邻域关系已经改变，必须在新图像上重算能量图，再规划下一条缝，不能沿用第一张能量图。</li>
                <li>NCC 取值范围约为 −1 到 1，1 表示完全一致，−1 表示反相关。多峰时先取局部极大值并按响应排序，结合模板尺寸、先验位置或间距筛选，也可在多尺度上比较峰值稳定性；无法自动判断时交人工确认。</li>
              </ol>
            </div>
            <h4>延伸阅读与动手练习</h4>
            <div class="src-block src-ai">
              <ul>
                <li>OpenCV 4.x 官方文档：Canny 边缘、模板匹配与图像滤波函数可对照 <a href="https://docs.opencv.org/4.x/">docs.opencv.org/4.x</a> 阅读。</li>
                <li>J. Canny, “A Computational Approach to Edge Detection”, IEEE TPAMI, 1986：<a href="https://doi.org/10.1109/TPAMI.1986.4767866">DOI: 10.1109/TPAMI.1986.4767866</a>。</li>
                <li>R. Szeliski, <em>Computer Vision: Algorithms and Applications</em> 官方书站：<a href="https://szeliski.org/Book/">szeliski.org/Book</a>，可参阅图像滤波与边缘检测章节。</li>
              </ul>
            </div>`,
        },
      ],
    },
  ],
};

export default ch2;
