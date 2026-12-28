/* 第 11 讲 用于视觉识别的深度学习 —— 依据「lecture 11 (new) deep learning for visual recognition」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch11: GenChapter = {
  id: 'deck11',
  no: '第11讲',
  title: '用于视觉识别的深度学习',
  subtitle: '从手工特征到特征学习 · 感知机与反向传播 · CNN 结构 · AlexNet / GoogLeNet / ResNet',
  lede:
    '<p>传统图像分类依赖人工设计的特征（SIFT、HOG、SPM），深度学习则把特征提取器本身也变成可学习的层次结构。本讲从生物神经元与感知机出发，说明多层网络为什么能逼近任意连续函数，再拆解卷积神经网络的局部连接、权重共享、池化与归一化；最后按 LeNet → AlexNet → GoogLeNet → ResNet 的线索，看网络如何变深、如何解决深度退化。</p>',
  toc: [
    { id: 'sec-mv11-features', text: '11.1 从手工特征到特征学习', level: 2 },
    { id: 'sec-mv11-nn', text: '11.2 神经网络基础', level: 2 },
    { id: 'sec-mv11-cnn', text: '11.3 卷积神经网络的结构', level: 2 },
    { id: 'sec-mv11-arch', text: '11.4 经典架构与训练', level: 2 },
    { id: 'sec-mv11-summary', text: '11.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv11-features',
      heading: '11.1 从手工特征到特征学习',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>11.1.1 传统图像分类的两阶段流水线</h3>
            <p>在深度学习成为主流之前，图像分类走的是一条「特征 + 分类器」分开设计的流水线。<strong>训练阶段</strong>：准备训练图像与对应的标签，先由人设计一套图像特征（如 SIFT 关键点描述子、HOG 梯度直方图、颜色直方图等），把每张图像转成特征向量，再用这些特征训练分类器；<strong>测试阶段</strong>：对测试图像提取同一套特征，送入已经训练好的分类器，得到类别预测结果。课件第 3、4 页给出的就是这两个阶段：训练图像、训练标签经过「图像特征」与「训练」得到分类器，测试图像走同一条特征管线得到预测。</p>
            <p>在这条流水线里，<strong>特征几乎决定了分类器能达到的上限</strong>：分类器再强，也只能在特征已经表达出来的信息上做判断；如果特征丢掉了判别性信息，后面的分类器无从弥补。前几讲学过的 SIFT、HOG、空间金字塔匹配（SPM）都属于这一类人工设计特征，课件第 5 页列出的常见特征还包括 SURF、MSER、LBP、Color-SIFT、颜色直方图、GLOH 等，每一种都对应一套手工选定的滤波器、统计方式与归一化方案。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>手工特征</th><th>一句话作用</th><th>常见用途</th></tr></thead>
              <tbody>
                <tr><td>SIFT</td><td>关键点邻域梯度方向直方图，对尺度与旋转稳健</td><td>图像匹配、拼接、检索</td></tr>
                <tr><td>HOG</td><td>网格内统计梯度方向，刻画局部边缘分布</td><td>行人检测、目标检测</td></tr>
                <tr><td>SPM</td><td>多尺度空间划分后汇总词袋特征，保留空间信息</td><td>图像分类</td></tr>
                <tr><td>SURF / MSER / LBP</td><td>快速关键点、稳定区域、局部纹理描述</td><td>匹配、检测、纹理分类</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <img src="${MV_FIG}ch11/sift-descriptor.jpg" alt="SIFT 关键点邻域内的梯度方向被聚合成四象限描述子" loading="lazy">
              <p class="fig-cap">图 11-1 手工特征示例：邻域图像梯度（左）聚合成关键点描述子（右）（原课件 L11 第 5 页）</p>
            </figure>
            <h3>11.1.2 手工特征的局限</h3>
            <p class="src-ai">手工特征有两个明显局限。第一，<strong>设计成本高、任务依赖强</strong>：研究者要针对图像的局部结构、光照变化、视角变化反复试验滤波器和统计方式，换一个识别任务（比如从人脸换成农产品分级），往往要重新设计特征。第二，<strong>表达能力有天花板</strong>：人工设计的规则很难覆盖图像中复杂的组合模式——一个物体往往由若干部件按某种空间关系构成，而这些部件本身又由边缘、角点构成，单层手工描述子很难把这种层次关系表达出来。</p>
            <p class="src-ai">从信息论的角度看，手工流水线把「找什么特征」的判断交给设计者，分类器只能在给定特征上做决策；一旦任务的判别信息藏在设计者没有写出的组合关系里，分类器再强也提取不到。这也是为什么深度学习把目标定为<strong>学习特征本身</strong>：先用大量数据学出低层基元，再逐层往上组合成部件与物体，把「设计特征」的工作变成「学习参数」的工作。</p>
            <p>深度学习给出的思路是：<strong>不再人工设计特征，而是让网络从数据中学习特征的层次结构</strong>。每一层从前一层的输出中提取特征，各层具有（几乎）相同的结构，所有层放在一起联合训练。低层学到的是边缘、角点、条纹等局部基元；中层学到的是由这些基元组合成的「物体部件」；高层学到的是由部件组成的完整「物体」。课件第 6、7 页把这条线索画成从像素到标签的层叠结构，输入图像或视频沿层级向上，最终得到类别标签。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="层次化特征表示：像素、边缘、部件、物体逐层组合">
                <g style="font-family:var(--font)" font-size="13">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="40" y="95" width="140" height="70" rx="10"/>
                    <rect x="235" y="95" width="140" height="70" rx="10"/>
                    <rect x="430" y="95" width="140" height="70" rx="10"/>
                    <rect x="625" y="95" width="110" height="70" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="110" y="125">像素</text>
                    <text x="305" y="125">第一层：边缘</text>
                    <text x="500" y="125">第二层：部件</text>
                    <text x="680" y="125">第三层：物体</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="12">
                    <text x="110" y="148">原始亮度值</text>
                    <text x="305" y="148">方向 / 条纹 / 角点</text>
                    <text x="500" y="148">眼睛、轮子等局部结构</text>
                    <text x="680" y="148">完整类别响应</text>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.8" fill="none">
                    <line x1="180" y1="130" x2="232" y2="130"/>
                    <line x1="375" y1="130" x2="427" y2="130"/>
                    <line x1="570" y1="130" x2="622" y2="130"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <path d="M232 130 l-8 -4 v8 z"/>
                    <path d="M427 130 l-8 -4 v8 z"/>
                    <path d="M622 130 l-8 -4 v8 z"/>
                  </g>
                  <text x="380" y="210" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">越深的层，响应越抽象、覆盖的空间范围越大；特征由数据联合学习，而非人工指定</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-2 层次化特征表示（依课件第 6、7 页原理重绘）</p>
            </figure>
            <h3>11.1.3 生物视觉类比与兴起条件</h3>
            <p>这种层次结构在生物视觉中有对应物。Hubel 与 Wiesel 对猫视觉皮层的实验（课件第 9 页）发现了简单细胞、复杂细胞、超复杂细胞等不同层级的神经元：较高层次的细胞对较低层次细胞的激活模式做出反应，并把激活向上传播，形成层次化的特征检测器。人工网络里「低层响应局部基元、高层响应组合结构」的设计，正是受到这一生物机制的启发。简单细胞对特定方向的边缘响应敏感，复杂细胞对边缘的位置有一定容忍度，更上层的细胞再把这些响应组织成对整体形状的反应——人工 CNN 的卷积、池化与逐层组合，与这一分工可以一一对照。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/cat-vision-experiment.jpg" alt="猫视觉皮层实验：屏幕呈现刺激图案，电极记录脑区响应信号" loading="lazy">
              <p class="fig-cap">图 11-13 生物视觉实验装置：视觉刺激与皮层神经元响应记录（原课件 L11 第 9 页）</p>
            </figure>
            <p class="src-ai">补充一条判断脉络：手工特征体系的瓶颈并不在分类器本身，而在特征能否覆盖任务所需的组合模式。同一条边缘在不同任务里要与不同部件、不同尺度组合；手工规则只能编码设计者显式想到的少数组合，而层次网络可以从数据中自动长出更复杂的组合结构。因此评价一套手工特征时，除了看它在基准集上的分类率，还要看它在换任务、换视角、换光照时是否需要重新设计——这正是深度学习把「特征设计」转化为「参数学习」后被广泛采用的原因。</p>
            <p>深度学习在 21 世纪第二个十年真正爆发，依赖三个外部条件同时成熟（课件第 22 页）：<strong>GPU 等并行计算硬件</strong>提供了训练深层网络所需的算力；<strong>大型标注数据集</strong>（如 ImageNet，课件第 57 页给出约 1400 万张标注图像、约 2 万个类别，图像来自互联网收集并通过众包人工标注）提供了可供学习的样本；<strong>算法本身</strong>在多层训练、正则化和网络结构上取得突破。三者缺一不可：没有算力训不动，没有数据学不饱，没有算法容易训不起来。数据规模尤其关键——手工特征在小样本上尚可依赖先验经验，但层次化参数数量庞大，只有在大规模标注数据上才能学出有泛化能力的表示。</p>
            <p class="src-ai">反过来理解这条脉络：深度学习并不是推翻传统视觉，而是把前几讲里「人工设计滤波器、手工池化、归一化」的流水线，替换成「数据驱动学习滤波器、端到端联合优化」的流水线；本节先建立层次表示的直觉，11.2 节给出可训练的神经元模型，11.3 节再把它落到适合图像的卷积结构上。</p>
            <div class="callout key src-block src-ai"><p class="callout-h">本节要点</p><ul>
              <li>传统分类 = 人工特征 + 分类器，特征质量决定上限；SIFT、HOG、SPM 都是手工特征。</li>
              <li>深度学习把特征提取器变成层次化、可联合学习的结构：像素 → 边缘 → 部件 → 物体。</li>
              <li>算力、大规模标注数据与算法进步共同促成深度学习的兴起。</li>
            </ul></div>
            <p class="src-ai">与前后讲的联系：本讲前几讲的局部不变特征（SIFT、HOG）和滑动窗口检测（Viola-Jones）都属于手工特征流水线；本讲后面会看到 CNN 把每一级滤波器都换成可学习参数，而端到端训练的思想也会延续到后续的检测与识别任务中。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv11-nn',
      heading: '11.2 神经网络基础',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>11.2.1 从生物神经元到人工神经元</h3>
            <p>人工神经元（感知机）是神经网络的最小单元，它模仿生物神经元「多个输入经过突触加权、细胞体求和、达到阈值后发放」的工作方式（课件第 8 页）。对人工神经元来说：输入是若干特征值 f₁、f₂、f₃……，每个特征对应一个权重 wᵢ；先把加权结果求和（加上偏置）得到激活值，再经过一个输出函数产生结果。课件第 11 页的简化形式是：若激活为正输出 +1，为负输出 −1。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/biological-neuron.jpg" alt="生物神经元示意：树突、胞体、细胞核、轴突与突触" loading="lazy">
              <p class="fig-cap">图 11-14 生物神经元结构：树突接收输入，胞体求和，轴突经突触向其他神经元发放（原课件 L11 第 8 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch11/perceptron-layer.png" alt="多个感知机分别对输入特征加权求和并判断正负" loading="lazy">
              <p class="fig-cap">图 11-3 一组感知机：每个神经元对 f₁、f₂、f₃ 加权求和后做正负判断（原课件 L11 第 12 页）</p>
            </figure>
            <p>写成数学形式，单个神经元的计算是：</p>
            <div class="formula">z = w₁f₁ + w₂f₂ + … + wₙfₙ + b = Σᵢ wᵢfᵢ + b，输出 y = g(z)</div>
            
            <p>其中 b 是偏置，g 是输出/激活函数。单层感知机本质上是一个<strong>线性分类器</strong>：它在特征空间里划出一条直线（高维下是超平面），直线一侧为正类、另一侧为负类。因此它只能处理<strong>线性可分</strong>的问题；对经典的异或（XOR）这类线性不可分的问题，单层感知机无法划分，这也是早期神经网络遇到的著名瓶颈。</p>
            <p class="src-ai"><strong>数值算例</strong>：输入特征 f = (1, 0, 1)，权重 w = (2, −1, 1)，偏置 b = −0.5，则 z = 2·1 + (−1)·0 + 1·1 − 0.5 = 2.5；激活为正，输出 +1。改变任一权重或偏置，决策边界在特征空间中随之移动；训练要学的就是这组使边界分得最准的 w 与 b。</p>
            <h3>11.2.2 多层网络与非线性激活</h3>
            <p>把多个感知机分层堆叠，就得到多层神经网络：输入层接收原始特征，中间的隐藏层逐层变换，输出层给出类别结果。课件第 10、12、13、14 页把多层网络与 Hubel/Wiesel 的层级架构对应起来：多层神经网络是<strong>非线性分类器</strong>，而不是单层线性分类器的简单复制。这里的关键前提是：<strong>层与层之间必须使用非线性激活函数</strong>。如果每层都只做线性加权，那么无论堆多少层，整体仍然等价于一个单层线性模型，表达能力不会增加。</p>
            <p class="src-ai">常见的非线性激活有几类：最早的阶跃函数按阈值输出 ±1 或 0/1，形状不光滑、不可导；Sigmoid 把激活压缩到 (0,1)，曲线平滑；ReLU 取正部 f(x)=max(0,x)，计算简单且缓解梯度消失，是现代 CNN 的默认选择。激活函数给网络提供弯曲决策边界的能力：隐藏层越多、非线性越强，网络可以拟合的函数族越复杂，但同时也更难训练、更容易过拟合。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>激活函数</th><th>主要形式</th><th>优点</th><th>局限 / 适用</th></tr></thead>
              <tbody>
                <tr><td>阶跃（阈值）</td><td>x ≥ 0 取 +1，否则 −1</td><td>概念直观，最早的神经元模型</td><td>不光滑、不可导，无法用于梯度训练</td></tr>
                <tr><td>Sigmoid</td><td>σ(x) = 1 / (1 + e⁻ˣ)</td><td>平滑、输出 (0,1) 可解释为概率</td><td>两端梯度近零易梯度消失，现代网络少用</td></tr>
                <tr><td>tanh</td><td>(eˣ − e⁻ˣ)/(eˣ + e⁻ˣ)</td><td>输出零中心，比 Sigmoid 收敛快</td><td>两端仍存在梯度消失</td></tr>
                <tr><td>ReLU</td><td>max(0, x)</td><td>计算简单、正区间梯度恒为 1，缓解梯度消失</td><td>负区间输出恒为 0，可能出现神经元死亡</td></tr>
                <tr><td>Leaky ReLU</td><td>x &gt; 0 取 x，否则取 αx（α 为小常数）</td><td>保留负区间小梯度，缓解死亡 ReLU</td><td>α 需人工设定，实践中并非总优于 ReLU</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="阶跃、Sigmoid、tanh、ReLU 四种激活函数曲线对比">
                <g style="font-family:var(--font)" font-size="12">
                  <line x1="160" y1="150" x2="640" y2="150" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="400" y1="30" x2="400" y2="270" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="646" y="154" fill="var(--ink-2)">x</text>
                  <text x="406" y="26" fill="var(--ink-2)">y</text>
                  <path d="M160 148.2 L220 145.3 L280 138.1 L340 123.1 L400 100 L460 76.9 L520 61.9 L580 54.7 L640 51.8" fill="none" stroke="var(--ink-2)" stroke-width="1.6"/>
                  <path d="M160 249.9 L220 249.5 L280 246.4 L340 226.2 L400 150 L460 73.8 L520 53.6 L580 50.5 L640 50.1" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                  <path d="M160 150 L400 150 L460 50 L640 50" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <path d="M160 250 L400 250 L400 50 L640 50" fill="none" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="6 4"/>
                  <g fill="var(--ink-2)" text-anchor="start">
                    <text x="470" y="70" fill="var(--ink-2)">Sigmoid</text>
                    <text x="470" y="92" fill="var(--ink)">tanh</text>
                    <text x="470" y="114" fill="var(--deck-accent)">ReLU</text>
                    <text x="170" y="244" fill="var(--ink-2)">阶跃（虚线）</text>
                  </g>
                  <text x="400" y="288" fill="var(--ink-2)" text-anchor="middle">横轴为输入 x，纵轴为激活输出；正区间梯度是否恒为 1 是 ReLU 与其他激活的关键区别</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-15 常见激活函数曲线对比（依课件第 11、13、30 页重绘）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="输入层、隐藏层、输出层组成的两层全连接网络示意">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g stroke="var(--ink-2)" stroke-width="1.2" opacity="0.55">
                    <line x1="120" y1="60" x2="380" y2="50"/><line x1="120" y1="60" x2="380" y2="115"/><line x1="120" y1="60" x2="380" y2="180"/><line x1="120" y1="60" x2="380" y2="245"/>
                    <line x1="120" y1="130" x2="380" y2="50"/><line x1="120" y1="130" x2="380" y2="115"/><line x1="120" y1="130" x2="380" y2="180"/><line x1="120" y1="130" x2="380" y2="245"/>
                    <line x1="120" y1="200" x2="380" y2="50"/><line x1="120" y1="200" x2="380" y2="115"/><line x1="120" y1="200" x2="380" y2="180"/><line x1="120" y1="200" x2="380" y2="245"/>
                    <line x1="380" y1="50" x2="640" y2="100"/><line x1="380" y1="50" x2="640" y2="150"/><line x1="380" y1="50" x2="640" y2="200"/>
                    <line x1="380" y1="115" x2="640" y2="100"/><line x1="380" y1="115" x2="640" y2="150"/><line x1="380" y1="115" x2="640" y2="200"/>
                    <line x1="380" y1="180" x2="640" y2="100"/><line x1="380" y1="180" x2="640" y2="150"/><line x1="380" y1="180" x2="640" y2="200"/>
                    <line x1="380" y1="245" x2="640" y2="100"/><line x1="380" y1="245" x2="640" y2="150"/><line x1="380" y1="245" x2="640" y2="200"/>
                  </g>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <circle cx="120" cy="60" r="16"/><circle cx="120" cy="130" r="16"/><circle cx="120" cy="200" r="16"/>
                    <circle cx="380" cy="50" r="16"/><circle cx="380" cy="115" r="16"/><circle cx="380" cy="180" r="16"/><circle cx="380" cy="245" r="16"/>
                    <circle cx="640" cy="100" r="16"/><circle cx="640" cy="150" r="16"/><circle cx="640" cy="200" r="16"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="120" y="250">输入层</text><text x="380" y="275">隐藏层</text><text x="640" y="250">输出层</text>
                  </g>
                  <text x="380" y="20" fill="var(--ink-2)" text-anchor="middle" font-size="12">相邻层全连接；每层输出经非线性激活后送入下一层</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-4 两层全连接网络（依课件第 12、13 页重绘）</p>
            </figure>
            <h3>11.2.3 权重学习、梯度下降与爬山算法</h3>
            <p>训练网络的目标是学习权重 w，使训练样本上的损失（错误分类损失）尽可能小。对可微损失，通常使用<strong>梯度下降</strong>：先计算损失对各权重的梯度 ∇L(w)，再沿负梯度方向更新：</p>
            <div class="formula">w ← w − η∇L(w)</div>
            
            <p>其中 η 是学习率，控制每一步沿梯度方向走多远。梯度下降并不保证每次迭代损失都严格下降，也不保证收敛到全局最优；学习率过大可能越过最优点，过小则收敛太慢。课件第 16 页还介绍了<strong>爬山算法</strong>：一种不使用梯度的邻域搜索——从任意位置开始，反复移动到「更好的邻近状态」，邻近状态可理解为对参数 w 做小扰动；如果没有比当前状态更好的邻居就停止。课件用它类比参数寻优中的局部最优问题。</p>
            <p class="src-ai">需要区分「错误计数」与可微损失：直接数分错了多少个样本不可导，无法算梯度；实际训练用可微损失（如交叉熵），让错误概率随训练逐步下降。优化过程中还要权衡容量：神经元太少欠拟合，太多则容易把训练样本的噪声也记住，出现训练误差低、测试误差高的过拟合。</p>
            <p class="src-ai">在梯度下降的具体实现上，课件第 15、16 页只给出最基本的梯度下降与爬山类比；现代框架中常见的优化器可以按动量与自适应学习率两条线索补充理解。<strong>带动量的 SGD</strong> 累积历史梯度方向，在持续同向的方向上加速、在来回震荡的方向上抑制波动；<strong>Adam</strong> 同时维护梯度一阶矩与二阶矩的滑动平均，为每个参数给出自适应的更新幅度，对学习率的初始取值更不敏感。学习率 η 是最关键的超参数：过大使损失上下震荡甚至发散，过小则收敛缓慢；实践中常配合学习率调度（前期较大、后期衰减）与验证集观察，而不是一次性把 η 固定到最优。</p>
            <p class="src-ai">训练初期就要区分两类失败：若训练损失和验证损失都很高，通常是容量不足、欠拟合，或学习率过大导致震荡；若训练损失很低而验证损失明显更高，则是过拟合。优化器与学习率只能在容量设定合理的前提下改善收敛，不能替代正则化手段。</p>
            <div class="src-block src-ai">
            <pre class="code"><code># 单步梯度下降（NumPy 伪代码）
for each batch:
    loss = forward(images, labels)   # 前向传播得到预测与损失
    grad = backward(loss)           # 反向传播计算各参数梯度
    w = w - eta * grad              # 动量 / Adam 替换为对应更新式</code></pre>
            </div>
            <p class="quiz-note src-ai"><strong>勘误与辨析（梯度下降与爬山）：</strong>旧稿把梯度下降与爬山算法混为一谈。梯度下降使用反向传播得到的解析梯度，更新方向与步长由梯度和学习率决定；爬山算法是导数自由的邻域比较。两者都可能停在局部最优，但不是同一方法。参见 <a href="https://www.deeplearningbook.org/contents/optimization.html">Goodfellow 等《Deep Learning》第 8 章</a> 与 <a href="https://doi.org/10.1109/5.726791">LeCun 等 (Proc. IEEE 1998)</a>。</p>
            <h3>11.2.4 反向传播与通用逼近定理</h3>
            <p>多层网络真正可训练，依赖<strong>反向传播</strong>：从输出端的损失出发，利用微积分的<strong>链式法则</strong>把误差逐层往回传，先算输出层每个权重的梯度，再把误差按连接权重分摊回上一层，依次得到各隐藏层权重的梯度，最后用梯度下降统一更新。这也是本讲作业之一「简述深度网络反向传播算法实现过程」的核心：前向传播算预测，反向传播算梯度，梯度下降更新参数，三步循环直至收敛。</p>
            <p class="src-ai">链式法则的直觉是：损失对某个权重的偏导，等于该权重局部影响乘以「上游误差如何传导过来」的乘积。前向时每个神经元的输出由上一层输出经加权和激活得到；反向时把损失对该层输出的偏导，沿权重回乘到输入侧，再乘激活函数的导数。逐层重复这一过程，就能在一次反向遍历里得到所有权重的梯度，避免对每个权重单独做数值扰动。</p>
            <p class="src-ai"><strong>单步求导示例</strong>：设一个神经元 z = w₁f₁ + w₂f₂ + b，输出经激活得到 y，损失对输出的偏导已知为 δ。按链式法则，损失对权重 w₁ 的偏导 = δ · g′(z) · f₁，对 w₂ 的偏导 = δ · g′(z) · f₂，对偏置 b 的偏导 = δ · g′(z)；逐层把 δ 沿连接权重回乘，就得到前一层的上游误差。数值上，若 f₁=1、f₂=0.5、δ=0.2、g′(z)=0.8，则 ∂L/∂w₁ = 0.2·0.8·1 = 0.16，∂L/∂w₂ = 0.2·0.8·0.5 = 0.08。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="反向传播链式法则示意：前向激活沿层间连接向右，误差沿连接权重向左回传">
                <g style="font-family:var(--font)" font-size="12">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <circle cx="120" cy="70" r="16"/><circle cx="120" cy="130" r="16"/><circle cx="120" cy="190" r="16"/>
                    <circle cx="380" cy="100" r="16"/><circle cx="380" cy="160" r="16"/>
                    <circle cx="640" cy="130" r="16"/>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.2" fill="none" opacity="0.7">
                    <line x1="136" y1="70" x2="364" y2="100"/><line x1="136" y1="130" x2="364" y2="100"/><line x1="136" y1="190" x2="364" y2="100"/>
                    <line x1="136" y1="70" x2="364" y2="160"/><line x1="136" y1="130" x2="364" y2="160"/><line x1="136" y1="190" x2="364" y2="160"/>
                    <line x1="396" y1="100" x2="624" y2="130"/><line x1="396" y1="160" x2="624" y2="130"/>
                  </g>
                  <g fill="var(--deck-accent)" stroke="none" stroke-width="1.4" fill-opacity="0.85">
                    <path d="M364 100 l8 -4 v8 z"/><path d="M364 160 l8 -4 v8 z"/><path d="M624 130 l-8 -4 v8 z"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.2" stroke-dasharray="5 4" fill="none">
                    <line x1="364" y1="112" x2="136" y2="82"/>
                    <line x1="396" y1="148" x2="624" y2="142"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="120" y="222">输入层</text><text x="380" y="196">隐藏层</text><text x="640" y="166">输出层</text>
                  </g>
                  <text x="380" y="30" fill="var(--ink-2)" text-anchor="middle">实线：前向加权求和与激活；虚线：误差 δ 沿连接权重反向回传</text>
                  <text x="250" y="96" fill="var(--deck-accent)">δ 回传</text>
                  <text x="510" y="120" fill="var(--deck-accent)">δ 回传</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-16 反向传播链式法则：误差从输出端逐层分摊回各权重（依课件第 17–19 页原理重绘）</p>
            </figure>
            <p>理论上有一个重要保证：<strong>通用函数逼近定理</strong>——具有足够数量神经元的两层网络可以以任意期望的精度逼近任何连续函数（Approximation by Superpositions of Sigmoidal Function，1989）。但课件第 20 页同时列出了实际问题：神经元很多会带来过拟合风险；网络是非凸的，优化过程可能陷入糟糕的局部最优；网络变大后训练与泛化都更困难。也就是说，「理论上能逼近」不等于「实践中容易训好」。</p>
            <p class="src-ai">缓解这些问题的常见思路包括：用 Dropout、权重衰减等手段约束模型容量，用 early stopping 在验证误差回升前终止训练，用数据增强扩充样本多样性。这些正则化思想在 11.4 节 AlexNet 的 Dropout 中会再次出现；本节先记住一个判断顺序——先确认网络容量是否足够（欠拟合），再检查是否过拟合，最后才考虑优化器与学习率。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>① 单层感知机只能划线性边界，解决不了异或问题；② 去掉非线性激活后，多层线性网络等价于单层线性模型；③ 梯度下降用解析梯度，爬山是导数自由的邻域比较，二者不要混为一谈；④ 通用逼近定理只说明容量足够，不保证训练能找到最优参数。</p></div>
            <p class="src-ai">与前后讲的联系：本节的全连接网络直接用于后面 CNN 末尾的全连接层与分类输出；反向传播是 CNN 滤波器能够被监督学习的算法基础，11.3 节的卷积参数同样由误差回传更新。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv11-cnn',
      heading: '11.3 卷积神经网络的结构',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>11.3.1 为什么为图像设计专门的网络</h3>
            <p class="src-ai">如果直接把一幅彩色图像拉成向量送进全连接网络，参数会爆炸：例如一幅 224×224 的三通道图像共有 224×224×3 ≈ 15 万个输入单元，第一个隐藏层若有 1000 个单元，仅这一层就有约 1.5 亿个权重。而且全连接忽略了图像的两个固有结构：一是<strong>局部相关性</strong>，相邻像素通常属于同一区域、关系紧密，相距很远的像素关系较弱；二是<strong>位置相关性</strong>，同一个物体部件出现在图像不同位置时，判别方法应当可以复用。卷积神经网络（CNN，ConvNet）正是针对这两点设计的多层神经网络。</p>
            <h3>11.3.2 局部连接与权重共享</h3>
            <p>CNN 有两个与图像结构匹配的核心特性（课件第 23 页）：</p>
            
            <ul>
              <li><strong>局部连接</strong>：一层中的神经元只与前一层的一小部分区域连接，而不是连接全部像素；</li>
              <li><strong>权重共享</strong>：同一组卷积核在空间位置上滑动共享，而每个位置各用一套独立参数。</li>
            </ul>

            <p>局部连接对应局部相关性，权重共享让同一套滤波器（如边缘检测器）可以在图像各处复用。相比全连接网络，CNN 的参数数量大幅减少，也更符合图像的局部结构。</p>
            <p class="quiz-note src-ai"><strong>勘误与辨析（平移等变 ≠ 平移不变）：</strong>原课件 L11 第 23 页写“权重共享……学习平移不变的滤波器核”，旧稿照录。卷积加共享权重在无限平面/适当边界条件下对平移是等变的；步长、边界补零和裁剪会破坏严格等变。最大池化等聚合操作只给出局部或近似的平移不变性，全局平均池化才给出全局平移不变。参见 <a href="https://www.deeplearningbook.org/contents/convnets.html">Goodfellow、Bengio、Courville《Deep Learning》第 9 章</a>。</p>
            <h3>11.3.3 卷积操作与输出尺寸</h3>
            <p><strong>卷积</strong>在 CNN 里可以理解为<strong>加权移动求和</strong>：一个小尺寸的卷积核（滤波器）在输入特征图上按步长滑动，每个位置把核内权重与对应像素值相乘再求和，得到该位置的激活值；滑动完所有位置后得到一张新的特征激活图（课件第 25、26 页）。对单通道二维输入，位置 (i,j) 的输出为：</p>
            <div class="formula">Y(i,j) = Σₐ Σᵦ K(a,b) · X(i+a, j+b) + b</div>
            
            <p>输出特征图的尺寸由输入尺寸、核大小、步长（stride）和填充（padding）共同决定。设输入为 n×m、卷积核为 k×k、步长为 s、四周填充 p 个像素，则输出边长为：</p>
            <div class="formula">out = ⌊(n + 2p − k) / s⌋ + 1（宽方向同理，把 n 换成 m）</div>
            
            <p class="src-ai"><strong>手算算例 1</strong>：LeNet 的输入为 32×32，第一层用 5×5 卷积核、步长 1、不填充（p=0），则输出边长 = ⌊(32 − 5)/1⌋ + 1 = 28，即 28×28 特征图，与课件 LeNet 图中 C1 的 6@28×28 一致。<strong>算例 2</strong>：输入 5×5、3×3 核、步长 1、p=0，输出 = (5−3)/1 + 1 = 3×3；若四周各填充 1 个像素（p=1），输出 = (5+2−3)/1 + 1 = 5×5，尺寸保持不变。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="卷积核在输入特征图上滑动加权求和得到输出特征图">
                <g style="font-family:var(--font)" font-size="12">
                  <g stroke="var(--ink-2)" stroke-width="1.2" fill="none">
                    <rect x="60" y="60" width="150" height="150"/>
                    <line x1="90" y1="60" x2="90" y2="210"/><line x1="120" y1="60" x2="120" y2="210"/><line x1="150" y1="60" x2="150" y2="210"/><line x1="180" y1="60" x2="180" y2="210"/>
                    <line x1="60" y1="90" x2="210" y2="90"/><line x1="60" y1="120" x2="210" y2="120"/><line x1="60" y1="150" x2="210" y2="150"/><line x1="60" y1="180" x2="210" y2="180"/>
                  </g>
                  <rect x="60" y="60" width="90" height="90" fill="var(--deck-accent)" fill-opacity="0.18" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="135" y="45" fill="var(--ink-2)" text-anchor="middle">输入特征图 n×m</text>
                  <g stroke="var(--ink-2)" stroke-width="1.2" fill="none">
                    <rect x="400" y="90" width="90" height="90"/>
                    <line x1="430" y1="90" x2="430" y2="180"/><line x1="460" y1="90" x2="460" y2="180"/>
                    <line x1="400" y1="120" x2="490" y2="120"/><line x1="400" y1="150" x2="490" y2="150"/>
                  </g>
                  <text x="445" y="205" fill="var(--ink-2)" text-anchor="middle">输出特征图</text>
                  <g stroke="var(--deck-accent)" stroke-width="1.8" fill="none">
                    <line x1="230" y1="135" x2="380" y2="135"/>
                  </g>
                  <path d="M380 135 l-8 -4 v8 z" fill="var(--deck-accent)"/>
                  <text x="305" y="122" fill="var(--ink)" text-anchor="middle" font-size="12.5">k×k 核按步长 s 滑动</text>
                  <text x="380" y="240" fill="var(--ink-2)" text-anchor="middle">输出边长 = ⌊(n + 2p − k)/s⌋ + 1</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-5 二维卷积滑动与输出尺寸（依课件第 25、26 页重绘）</p>
            </figure>
            <p class="src-ai">对彩色图像或多通道特征图，卷积核的<strong>深度等于输入通道数</strong>：每个输出通道对应一组核，在所有输入通道上求和得到一张特征图。一个卷积层的参数量为 k·k·Cᵢₙ·Cₒᵤₜ + Cₒᵤₜ（偏置每个输出通道一个）。<strong>算例 3</strong>：输入 28×28×16，输出 32 个通道，使用 3×3 核，则卷积权重为 3·3·16·32 = 4608，加 32 个偏置，共 4640 个参数。</p>
            <p class="src-ai">与局部连接配套的概念是<strong>感受野</strong>：特征图上某个单元所依赖的输入图像区域称为它的感受野。第一层 3×3 卷积的单元感受野是 3×3；堆叠两层 3×3 卷积后，第二层单元看到的输入区域扩大到 5×5（中间层 3×3 的每个点又各覆盖输入的 3×3），网络越深感受野越大。池化在缩小空间尺寸的同时，也让后续卷积覆盖更大的原始区域；高层单元因此能对整图范围的结构作出响应。堆叠小卷积核等价于较大的感受野，但参数和非线性更多，这也是现代网络偏好 3×3 核的原因之一。</p>
            <p class="src-ai"><strong>感受野递推算例</strong>：设输入为图像像素，第一层 3×3 卷积后单元感受野为 3×3；第二层再叠一个 3×3 卷积，第二层每个单元对应中间层 3×3 的位置，每个位置又覆盖输入的 3×3，因此第二层感受野为 5×5。一般地，堆叠两层核大小 k₁、k₂ 且步长 1 时，感受野边长 = k₁ + k₂ − 1；继续加深，感受野按相同规则逐层扩大。池化把空间尺寸减半，等价于让后续卷积覆盖更大范围的原始像素。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="两层 3×3 卷积后感受野从 3×3 扩大到 5×5 的示意">
                <g style="font-family:var(--font)" font-size="12">
                  <g stroke="var(--ink-2)" stroke-width="1" fill="none">
                    <rect x="80" y="40" width="180" height="180"/>
                    <line x1="110" y1="40" x2="110" y2="220"/><line x1="140" y1="40" x2="140" y2="220"/><line x1="170" y1="40" x2="170" y2="220"/><line x1="200" y1="40" x2="200" y2="220"/><line x1="230" y1="40" x2="230" y2="220"/>
                    <line x1="80" y1="70" x2="260" y2="70"/><line x1="80" y1="100" x2="260" y2="100"/><line x1="80" y1="130" x2="260" y2="130"/><line x1="80" y1="160" x2="260" y2="160"/><line x1="80" y1="190" x2="260" y2="190"/>
                  </g>
                  <rect x="110" y="70" width="90" height="90" fill="var(--deck-accent)" fill-opacity="0.18" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="170" y="22" fill="var(--ink)" text-anchor="middle">第一层：3×3 感受野</text>
                  <g stroke="var(--ink-2)" stroke-width="1" fill="none">
                    <rect x="500" y="40" width="180" height="180"/>
                    <line x1="530" y1="40" x2="530" y2="220"/><line x1="560" y1="40" x2="560" y2="220"/><line x1="590" y1="40" x2="590" y2="220"/><line x1="620" y1="40" x2="620" y2="220"/><line x1="650" y1="40" x2="650" y2="220"/>
                    <line x1="500" y1="70" x2="680" y2="70"/><line x1="500" y1="100" x2="680" y2="100"/><line x1="500" y1="130" x2="680" y2="130"/><line x1="500" y1="160" x2="680" y2="160"/><line x1="500" y1="190" x2="680" y2="190"/>
                  </g>
                  <rect x="530" y="70" width="150" height="150" fill="var(--deck-accent)" fill-opacity="0.18" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="590" y="22" fill="var(--ink)" text-anchor="middle">第二层：5×5 感受野</text>
                  <line x1="300" y1="130" x2="460" y2="130" stroke="var(--ink-2)" stroke-width="1.6" fill="none"/>
                  <path d="M460 130 l-8 -4 v8 z" fill="var(--ink-2)"/>
                  <text x="380" y="118" fill="var(--ink-2)" text-anchor="middle">再叠一层 3×3</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-17 感受野逐层扩大：两层 3×3 卷积对应 5×5 输入区域（依课件第 27、29 页原理重绘）</p>
            </figure>
            <p class="src-ai"><strong>卷积与全连接参数对比</strong>：以 28×28×16 输入、输出 32 个通道、3×3 核为例，卷积层权重仅 3·3·16·32 = 4608（加 32 个偏置）；若改为全连接，把输入展平成 28·28·16 = 12544 个单元，连接到 32 个输出单元，权重就有 12544·32 ≈ 40.1 万个，约为卷积层的 86 倍。卷积靠局部连接与权重共享同时压缩了参数，这也是 CNN 能处理高分辨率图像的原因之一。</p>
            <p class="src-ai">补充两个容易忽略的细节：<strong>步长 s &gt; 1</strong> 时输出尺寸随步长按比例缩小，相当于在卷积同时做下采样；<strong>填充 p</strong> 用于控制边界特征是否被裁掉，零填充最常见；<strong>空洞卷积（dilation）</strong>在核元素之间插入间隔，用同样的参数量扩大感受野，常用于需要更大视野又不想增加层数的结构。输出尺寸公式 ⌊(n + 2p − k)/s⌋ + 1 在步长 1、零填充下最常见，课件第 64 页的作业要求能对不同 padding 方法推导该维度。</p>
            <p class="src-ai"><strong>三通道卷积的通道对应</strong>：彩色图像有 R、G、B 三个通道，一组卷积核要在三个通道上分别做加权求和再相加，因此一个输出通道的卷积核形状为 k×k×3；输出多少个通道，就有多少组这样的核。通道数只在深度方向叠加，空间尺寸由卷积核、步长与填充决定；同一层不同通道的输出各自响应不同方向、纹理或颜色组合。</p>
            <h3>11.3.4 典型 CNN 的模块流水线</h3>
            <p>一个典型 CNN 由若干模块堆叠而成（课件第 28、29 页）：输入图像 → 卷积（学习得到滤波器）→ 非线性激活 → 空间池化 → 归一化 → 得到特征图；重复若干次后接全连接层与 Softmax 输出。各模块职责如下。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="卷积、非线性、池化、归一化、全连接、Softmax 组成的 CNN 流水线">
                <g style="font-family:var(--font)" font-size="12">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="20" y="70" width="100" height="50" rx="8"/>
                    <rect x="150" y="70" width="100" height="50" rx="8"/>
                    <rect x="280" y="70" width="100" height="50" rx="8"/>
                    <rect x="410" y="70" width="100" height="50" rx="8"/>
                    <rect x="540" y="70" width="90" height="50" rx="8"/>
                    <rect x="650" y="70" width="90" height="50" rx="8"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="70" y="100">输入图像</text>
                    <text x="200" y="94">卷积</text><text x="200" y="110">+ 激活</text>
                    <text x="330" y="94">空间池化</text><text x="330" y="110">归一化</text>
                    <text x="460" y="100">特征图</text>
                    <text x="585" y="100">全连接</text>
                    <text x="695" y="100">Softmax</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.4" fill="none">
                    <line x1="120" y1="95" x2="148" y2="95"/><line x1="250" y1="95" x2="278" y2="95"/><line x1="380" y1="95" x2="408" y2="95"/><line x1="510" y1="95" x2="538" y2="95"/><line x1="630" y1="95" x2="648" y2="95"/>
                  </g>
                  <text x="380" y="160" fill="var(--ink-2)" text-anchor="middle">「卷积 + 激活 + 池化 + 归一化」可重复堆叠多次，逐步得到更高层、更小空间尺寸的特征图</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-6 CNN 模块流水线（依课件第 28、29 页重绘）</p>
            </figure>
            <p><strong>非线性（ReLU）</strong>：最常用的是线性整流单元 ReLU，f(x) = max(0, x)，负值置零、正值保持不变。它的用途是增加非线性、增强网络能力，同时计算简单、缓解梯度消失。<strong>空间池化</strong>：在局部窗口内做聚合，典型有最大池化（取窗口内最大值）和平均池化（取窗口平均值）。池化是一种非线性下采样，减小特征图尺寸、降低计算量，并对局部小的位移给出一定的平移不变性。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/max-pooling.jpg" alt="4×4 特征图按 2×2 窗口、步长 2 做最大池化得到 2×2 结果" loading="lazy">
              <p class="fig-cap">图 11-7 最大池化算例：4×4 输入、2×2 滤波器、步长 2，每个窗口取最大值（原课件 L11 第 32 页）</p>
            </figure>
            <p class="src-ai">上图中四个 2×2 窗口的最大值分别为 6、8、3、4，输出 2×2：左上角窗口 {1,1,5,6} 取 6，右上角 {2,4,7,8} 取 8，左下角 {3,2,1,2} 取 3，右下角 {1,2,3,4} 取 4。平均池化则在每个窗口取均值，保留背景信息但响应较平滑。</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>对比项</th><th>最大池化</th><th>平均池化</th></tr></thead>
              <tbody>
                <tr><td>聚合方式</td><td>窗口内取最大值</td><td>窗口内取平均值</td></tr>
                <tr><td>响应特点</td><td>突出最强激活、保留纹理/边缘响应</td><td>平滑背景、抑制尖峰</td></tr>
                <tr><td>常见位置</td><td>早期卷积特征图之后</td><td>全局平均池化用于输出前汇总</td></tr>
              </tbody>
            </table>
            </div>
            <p><strong>归一化</strong>：以批量归一化（Batch Normalization，Ioffe &amp; Szegedy，ICML 2015）为代表，对每个批次的激活做均值方差归一化再缩放平移，用途是加速网络收敛、稳定训练，并带有一定正则化效果。需要注意：Batch Norm 不能替代 Dropout、权重衰减等显式防过拟合手段。<strong>全连接层</strong>可看作卷积层的特例，接在展平后的特征图之后，用于改变特征尺寸并汇总全局信息。<strong>Softmax</strong> 把全连接输出转成各类别的概率：</p>
            <div class="formula">yᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)</div>
            
            <figure class="fig">
              <img src="${MV_FIG}ch11/softmax-numbers.jpg" alt="三个原始分数经指数运算和归一化得到 Softmax 概率" loading="lazy">
              <p class="fig-cap">图 11-8 Softmax 数值算例：z = [4, 1, −2]，指数值约 54.59、2.71、0.13（原课件 L11 第 36 页）</p>
            </figure>
            <p class="src-ai"><strong>手算算例 4</strong>：z = [4, 1, −2]，exp 值分别约为 54.60、2.72、0.14，总和约 57.46；归一化后 y ≈ [0.950, 0.047, 0.002]，三类概率之和为 1，最大者对应预测类别。</p>
            <h3>11.3.5 LeNet 与端到端识别</h3>
            <figure class="fig">
              <img src="${MV_FIG}ch11/lenet-architecture.jpg" alt="LeNet 结构：卷积、下采样交替后接全连接层与输出层" loading="lazy">
              <p class="fig-cap">图 11-9 LeNet-5 结构：32×32 输入经卷积与下采样交替，再由全连接层输出 10 类（原课件 L11 第 24 页）</p>
            </figure>
            <p>LeNet（LeCun 等，1998，《Gradient-based learning applied to document recognition》）是最早取得成功的 CNN，用于手写数字与文档识别，结构是「卷积—池化」交替再接全连接层。它与传统方法的关键区别是：<strong>卷积滤波器不是人工设计的，而是通过反向传播分类错误进行监督学习</strong>（课件第 37 页）。</p>
            <p>把 CNN 与 11.1 节的手工特征对照着看会更清楚：SIFT 的流水线是「定向滤波 → 空间池化（求和）→ 归一化到单位长度」（课件第 39 页），空间金字塔匹配再做多尺度空间池化（第 40 页）；CNN 相当于把流水线里每一级滤波器都换成可学习参数，用分类损失联合优化。<strong>端到端（end-to-end）</strong>意味着从输入像素直接到输出标签，中间不再手工设计特征（课件第 41 页）：传统流水线要分别设计特征提取器与分类器，端到端网络则把特征提取和分类放进同一个模型里一起训练。</p>
            <div class="callout key src-block src-ai"><p class="callout-h">本节要点</p><ul>
              <li>CNN 靠局部连接减少参数、靠权重共享复用同一套滤波器；卷积给的是平移等变，池化/聚合才提供有限平移不变性。</li>
              <li>输出尺寸 ⌊(n+2p−k)/s⌋+1；参数量按 k·k·Cᵢₙ·Cₒᵤₜ + Cₒᵤₜ 计算。</li>
              <li>标准模块：卷积 → ReLU → 池化 → 归一化，尾部接全连接与 Softmax。</li>
              <li>滤波器由反向传播监督学习；端到端 = 像素到标签联合训练。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv11-arch',
      heading: '11.4 经典架构与训练',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>11.4.1 架构演进总览</h3>
            <p>从 LeNet 到 ResNet，CNN 沿「层数更深、结构更巧」的方向演进。课件第 51 页给出的对照是：LeNet 约 5 层、AlexNet 约 8 层、GoogLeNet 22 层；下面的时间线标出了各阶段的关键结构与规模，11.4 节按这个顺序展开。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="LeNet、AlexNet、GoogLeNet、ResNet 层数与关键特征演进时间线">
                <g style="font-family:var(--font)" font-size="12">
                  <line x1="60" y1="140" x2="700" y2="140" stroke="var(--ink-2)" stroke-width="1.6"/>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="70" y="100" width="120" height="80" rx="8"/>
                    <rect x="240" y="100" width="120" height="80" rx="8"/>
                    <rect x="410" y="100" width="120" height="80" rx="8"/>
                    <rect x="580" y="100" width="120" height="80" rx="8"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="130" y="125">LeNet</text><text x="300" y="125">AlexNet</text><text x="470" y="125">GoogLeNet</text><text x="640" y="125">ResNet</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle" font-size="12">
                    <text x="130" y="146">约 5 层</text><text x="130" y="163">1998 文档识别</text>
                    <text x="300" y="146">约 8 层</text><text x="300" y="163">2012 + Dropout</text>
                    <text x="470" y="146">22 层</text><text x="470" y="163">Inception 多尺度</text>
                    <text x="640" y="146">上百层</text><text x="640" y="163">残差 shortcut</text>
                  </g>
                  <g fill="var(--deck-accent)">
                    <path d="M190 140 l-8 -4 v8 z"/><path d="M360 140 l-8 -4 v8 z"/><path d="M530 140 l-8 -4 v8 z"/>
                  </g>
                  <text x="380" y="215" fill="var(--ink-2)" text-anchor="middle">层数增加本身不是目的：结构设计要配合训练可行性，ResNet 用残差连接解决了深度退化</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-10 经典 CNN 架构演进（依课件第 24、45、48、54 页重绘）</p>
            </figure>
            <h3>11.4.2 AlexNet：深度学习浪潮的起点</h3>
            <p>AlexNet（Krizhevsky、Sutskever、Hinton，《ImageNet Classification with Deep Convolutional Neural Networks》，NIPS 2012）沿用了 LeNet 的框架，但模型更大、数据更多，并使用了新的正则化与并行训练手段。课件第 45 页给出的口径是：7 层隐藏层、65 万个单元、约 6000 万个参数；在 ImageNet 分类挑战中以巨大优势夺冠（第 47 页），被普遍视为深度学习在视觉领域爆发的标志。此前手工特征 + 传统分类器在大规模图像分类上已接近瓶颈，AlexNet 用深度卷积网络显著降低了分类错误率，也带动 GPU 训练、数据增强和深层正则化成为标准做法。</p>
            <p class="quiz-note src-ai"><strong>勘误与资料（AlexNet 训练数字）：</strong>原课件 L11 第 45 页写“106 万张图像”“GPU 比 CPU 快约 50 倍”“两个 GPU 上训练一周”，旧稿照录。原论文是约 120 万张训练图像、两卡训练约 5–6 天；论文并未报告“比 CPU 快约 50 倍”这一实验数字，不能把它当作论文结论。“约一周”可作为近似，但应与原论文数字区分。参见 <a href="https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html">Krizhevsky 等, ImageNet Classification with Deep Convolutional Neural Networks (NeurIPS 2012)</a>。</p>
            <p><strong>Dropout（丢弃法）</strong>是 AlexNet 使用的关键防过拟合手段：训练时按一定概率随机让一部分神经元失活（不参与本次前向与反向传播），相当于每次训练一个随机子网络；测试时使用完整网络、并按失活概率缩放。课件第 46 页对比了原始全连接网络与使用 Dropout 后的网络，被划掉的神经元即本次被丢弃的单元。Dropout 迫使网络不要过度依赖个别神经元，从而提升泛化能力。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/dropout-network.png" alt="标准全连接网络与施加 Dropout 后部分神经元被丢弃的网络对照" loading="lazy">
              <p class="fig-cap">图 11-18 原始网络（左）与施加 Dropout 后的网络（右）：叉号表示本次被随机丢弃的神经元（原课件 L11 第 46 页）</p>
            </figure>
            <p class="src-ai">除 Dropout 外，常见正则化手段可归为几类：<strong>权重衰减（L2 正则）</strong>在损失中加入权重平方项，约束参数幅度不要过大；<strong>早停（early stopping）</strong>在验证误差回升前终止训练；<strong>数据增强</strong>通过翻转、裁剪、颜色扰动等方式扩充样本多样性，降低网络对特定样本布局的依赖；<strong>批量归一化</strong>则通过逐批次归一化稳定层间分布。这些手段在 11.2 节已提到其作用，在 AlexNet 之后成为深层网络的标准配置。</p>
            <h3>11.4.3 GoogLeNet：宽度扩展与 Inception 结构</h3>
            <p>GoogLeNet（Szegedy 等，《Going deeper with convolutions》，CVPR 2015）有 22 层。它不只加深网络，还在<strong>宽度</strong>上扩展：Inception 结构在同一层并行使用不同尺寸的卷积核（1×1、3×3、5×5），再把不同尺度的特征拼在一起，综合感受野不同的局部与全局信息（课件第 48、49 页）。单一固定尺寸的卷积核只能捕捉单一尺度的模式：3×3 看小邻域，5×5 看得更广；Inception 让网络在同一层自己选择哪种尺度更有用，而不是由人工预先固定。</p>
            <p>GoogLeNet 大量使用 <strong>1×1 卷积</strong>，其用途包括：调整通道数量（升降维）、增加非线性、增强通道之间的交互、减少参数量。正因为 1×1 卷积先压缩通道再做 3×3/5×5 卷积，整个网络的参数量约 4M，远少于 AlexNet 的约 60M（课件第 50 页）。</p>
            <h3>11.4.4 深度退化与 ResNet 残差结构</h3>
            <p>一个直觉性的问题是：仅仅通过堆叠卷积层能不能构建更强大的网络？课件第 52 页给出反例：在 CIFAR-10 上只堆叠 3×3 卷积层，56 层网络的训练误差和测试误差都高于 20 层网络。这不是过拟合——过拟合表现为训练误差低、测试误差高；这里是<strong>深度网络的退化</strong>：网络越深，优化反而越困难，训练集上的表现也变差。课件第 53 页把问题概括为两点：深度网络的退化（不是过拟合）与训练深度网络的难度。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/deep-degradation-curves.png" alt="CIFAR-10 上 56 层与 20 层网络训练误差与测试误差曲线对照" loading="lazy">
              <p class="fig-cap">图 11-19 深度退化：56 层网络的训练误差与测试误差均高于 20 层网络（原课件 L11 第 52 页）</p>
            </figure>
            <p class="src-ai">退化与过拟合的判断要看训练集误差：如果训练误差也随深度上升，说明网络在优化阶段就没有把训练数据拟合好，属于优化困难；如果训练误差低而测试误差高，才是泛化层面的过拟合。56 层比 20 层训练误差更高，正是前者。深层网络还会遇到梯度在逐层回传中衰减、恒等映射难以直接拟合等问题，残差结构就是针对这些困难提出的。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/residual-block.jpg" alt="残差块：输入 x 经两层权重与 ReLU 得到 F(x)，再通过恒等捷径相加得到 H(x)=F(x)+x" loading="lazy">
              <p class="fig-cap">图 11-11 残差学习：H(x) = F(x) + x，shortcut 把输入直接加到输出（原课件 L11 第 54 页）</p>
            </figure>
            <p>ResNet（He 等，《Deep residual learning for image recognition》，CVPR 2016）用<strong>残差结构</strong>解决退化问题。它不让堆叠层直接学习目标映射 H(x)，而是学习残差 F(x) = H(x) − x，最终输出 H(x) = F(x) + x；shortcut（恒等捷径）连接把输入 x 直接加到两层网络的输出上。如图中右侧说明：若最优映射接近恒等映射，把权重置零得到 F(x) ≈ 0 比直接拟合恒等更易优化；shortcut 还让梯度可以顺畅地回传到前层，缓解深层网络的梯度衰减。课件第 55、56 页的整体结构与结果显示：ResNet 成功训练出上百层的网络，plain 18/34 层与 ResNet-18/34 对比中，ResNet 越深误差越低，退化问题得到解决。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/resnet-vs-plain-curves.png" alt="plain 18/34 层与 ResNet-18/34 误差曲线对照，ResNet 越深误差越低" loading="lazy">
              <p class="fig-cap">图 11-20 plain 网络与 ResNet 误差对照：残差连接使 34 层 ResNet 误差低于 18 层（原课件 L11 第 56 页）</p>
            </figure>
            <h3>11.4.5 损失函数、特征可视化与应用</h3>
            <p>深度视觉识别中常见两类损失（课件第 38 页）：<strong>识别损失</strong>的思路是最大化样本属于正确类别的概率，代表性方法是交叉熵损失；<strong>对比损失</strong>的思路是把相同类别的样本拉近、不同类别的样本推远，代表性方法是三元组损失（Triplet Loss）。前者用于分类训练，后者常用于度量学习、人脸识别与检索。</p>
            <p>训练好的网络可以做特征可视化：课件第 42、43、44 页显示，第一层学到的滤波器类似 Gabor 滤波器与边缘检测器，响应的是局部方向与条纹；越往后面的层，响应越抽象、组合的结构越完整。这种「低层基元 → 中层部件 → 高层物体」的可视化，与 11.1 节的层次表示正好对应。可以把第一层滤波器看成一组可学习的方向边缘探测器，它们取代了传统手工设计的 SIFT/HOG 梯度方向；后面各层再把这些响应组合成部件、再到整图类别。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch11/vgg-layer-features.png" alt="VGG-16 第一层、中间层、高层滤波器可视化，低层接近边缘条纹，高层响应更抽象" loading="lazy">
              <p class="fig-cap">图 11-21 多层特征可视化：Conv1_1 低层基元、Conv3_2 中层部件、Conv5_3 高层组合（原课件 L11 第 43 页）</p>
            </figure>
            <p>行业应用方面（课件第 58–62 页），深度学习已用于人脸识别（如 Taigman 等的 DeepFace，CVPR 2014），识别时推理速度快；还包括异常检测、农产品分级（如枣子的变形、烂枣、裂口判别）、字符与喷码识别、桃核检测分拣等工业与农业视觉场景。这些任务的共同模式是：用大量标注图像训练 CNN，部署后在测试图像上做快速分类或检测；与实验室基准相比，实际场景更关注推理速度、误检代价和对光照、角度、批次差异的鲁棒性。课件所列枣子分级、喷码字符识别、桃核挖掘检测，都是 CNN 把高层特征直接映射到类别或目标位置的典型例子。</p>
            <p class="src-ai">实践中常使用<strong>迁移学习</strong>：在大规模数据集（如 ImageNet）上预训练好的卷积网络，保留其低层到中层的通用滤波器，只替换并重新训练末尾的分类层，即可适配样本较少的目标任务。低层滤波器接近边缘、条纹检测器，在不同图像任务间通用性强；高层特征与具体类别相关，往往需要在目标数据上重新调整。这也解释了为什么小样本任务不必从零训练深度网络。</p>
            <div class="callout key src-block src-ai"><p class="callout-h">本节要点</p><ul>
              <li>AlexNet 以更大模型、Dropout 和 GPU 训练赢得 2012 ImageNet，开启深度学习浪潮。</li>
              <li>GoogLeNet 用 Inception 并行多尺度卷积、用 1×1 卷积降维，参数约 4M。</li>
              <li>单纯堆层会出现深度退化（非过拟合）；ResNet 用残差块 H(x)=F(x)+x 与 shortcut 缓解退化、支持上百层网络。</li>
              <li>分类用交叉熵等识别损失，度量学习用三元组等对比损失；低层滤波器接近边缘检测器，高层响应更抽象。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv11-summary',
      heading: '11.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>11.5.1 本讲自测与小结</h3>
            <p class="src-ai">本讲从手工特征流水线讲到层次化特征学习，从感知机讲到多层网络与反向传播，再到 CNN 的模块结构和 LeNet → AlexNet → GoogLeNet → ResNet 的架构演进。下面通过几道题检验计算与理解：卷积输出尺寸与参数量要能手算，平移等变与平移不变要能区分，残差结构缓解退化的原因要能讲清。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 180" role="img" aria-label="训练闭环：前向传播、计算损失、反向传播、参数更新循环迭代">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="30" y="60" width="120" height="56" rx="8"/>
                    <rect x="190" y="60" width="120" height="56" rx="8"/>
                    <rect x="350" y="60" width="120" height="56" rx="8"/>
                    <rect x="510" y="60" width="120" height="56" rx="8"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="90" y="84">输入图像</text><text x="90" y="102">与标签</text>
                    <text x="250" y="84">前向传播</text><text x="250" y="102">得到预测</text>
                    <text x="410" y="84">计算损失</text><text x="410" y="102">可微损失</text>
                    <text x="570" y="84">反向传播</text><text x="570" y="102">更新参数</text>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.6" fill="none">
                    <line x1="150" y1="88" x2="188" y2="88"/><line x1="310" y1="88" x2="348" y2="88"/><line x1="470" y1="88" x2="508" y2="88"/>
                    <path d="M630 108 C 630 150, 250 150, 250 118"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <path d="M188 88 l-8 -4 v8 z"/><path d="M348 88 l-8 -4 v8 z"/><path d="M508 88 l-8 -4 v8 z"/><path d="M250 118 l-4 -8 v8 z"/>
                  </g>
                  <text x="440" y="158" fill="var(--ink-2)" text-anchor="middle">重复该闭环直至收敛；训练损失与验证损失的走向用于判断欠拟合或过拟合</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-22 网络训练闭环：前向、损失、反向、更新四步循环（依课件第 15、17、64 页原理重绘）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="本讲知识地图：特征表示、神经网络、CNN 模块、架构演进四个板块围绕深度学习识别主线">
                <g style="font-family:var(--font)" font-size="12">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5">
                    <rect x="40" y="40" width="300" height="80" rx="10"/>
                    <rect x="420" y="40" width="300" height="80" rx="10"/>
                    <rect x="40" y="160" width="300" height="80" rx="10"/>
                    <rect x="420" y="160" width="300" height="80" rx="10"/>
                  </g>
                  <circle cx="380" cy="140" r="10" fill="var(--deck-accent)"/>
                  <g stroke="var(--ink-2)" stroke-width="1.4" fill="none">
                    <line x1="380" y1="140" x2="190" y2="120"/>
                    <line x1="380" y1="140" x2="570" y2="120"/>
                    <line x1="380" y1="140" x2="190" y2="160"/>
                    <line x1="380" y1="140" x2="570" y2="160"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="190" y="68">特征表示</text>
                    <text x="570" y="68">神经网络基础</text>
                    <text x="190" y="188">CNN 模块结构</text>
                    <text x="570" y="188">经典架构演进</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle">
                    <text x="190" y="92">手工 SIFT / HOG / SPM → 层次化特征学习</text>
                    <text x="190" y="110">像素 → 边缘 → 部件 → 物体</text>
                    <text x="570" y="92">感知机 · 多层网络 · 非线性激活</text>
                    <text x="570" y="110">梯度下降 · 反向传播 · 通用逼近</text>
                    <text x="190" y="212">卷积 · ReLU · 池化 · 归一化</text>
                    <text x="190" y="230">全连接 · Softmax · 端到端</text>
                    <text x="570" y="212">LeNet → AlexNet → GoogLeNet</text>
                    <text x="570" y="230">ResNet 残差结构解决深度退化</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 11-12 本讲知识地图（依课件整体脉络重绘）：四个板块共同服务于从像素到类别标签的深度学习识别。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai">
            <ol>
              <li>输入特征图为 32×32，使用 5×5 卷积核、步长 1、四周不填充（padding = 0）。求输出特征图尺寸；若改为四周各填充 2 个像素（padding = 2），输出尺寸又是多少？</li>
              <li>一个卷积层输入为 28×28×16，输出 32 个通道，卷积核 3×3，包含偏置。计算该卷积层的参数总数，并说明与全连接层相比参数为何大幅减少。</li>
              <li>为什么「卷积 + 权重共享」给出的是平移等变而不是平移不变？最大池化在其中起到什么作用？全局平均池化与局部最大池化的不变性有何不同？</li>
              <li>简述深度网络反向传播的基本过程；ResNet 的 shortcut 连接为什么能够缓解深度网络的退化问题？</li>
              <li>常见激活函数中，为什么现代 CNN 多默认使用 ReLU？它有哪些已知缺陷，可用哪种变体缓解？</li>
              <li>训练中训练误差高、验证误差也高，与训练误差低、验证误差高分别属于什么情形？分别应如何调整模型或训练过程？</li>
              <li>输入 224×224×3，一个卷积层输出 64 个通道、3×3 核、步长 2、四周填充 1。求输出空间尺寸，并写出该层参数总数（含偏置）。</li>
              <li>简述迁移学习为什么可以复用预训练网络的低层与中层滤波器；Dropout、权重衰减、数据增强分别属于哪一类正则化思路？</li>
            </ol>
            </div>
            <h4>参考答案</h4>
            <div class="src-block src-ai">
            <ol>
              <li>padding = 0 时：输出边长 = ⌊(32 − 5)/1⌋ + 1 = 28，即 28×28；padding = 2 时：输出边长 = ⌊(32 + 2×2 − 5)/1⌋ + 1 = 32，即 32×32。</li>
              <li>权重参数 = 3·3·16·32 = 4608，偏置 32 个，合计 4640 个参数。卷积层局部连接且卷积核在空间位置共享，不像全连接那样每个输入单元与每个输出单元各占一个权重，因此参数大幅减少。</li>
              <li>卷积在无限平面、边界条件适当时满足：输入平移 d 后，输出特征图也平移 d，这是等变（等号两侧做同一变换）；严格等变会被步长、padding、裁剪和有限边界破坏。最大池化对局部小位移只给出局部、近似的平移不变性；全局平均池化对整图聚合，才给出全局平移不变。</li>
              <li>反向传播：前向传播算出预测与损失，再从输出层开始，按链式法则逐层计算损失对各权重的偏导（误差沿连接权重分摊回前一层），得到各层梯度后用梯度下降更新参数，循环迭代。ResNet 的 shortcut 直接把输入 x 加到输出 H(x)=F(x)+x：一方面恒等映射容易学习（残差 F(x) 可趋近 0），另一方面梯度可以沿 shortcut 直接回传，避免堆叠层造成的梯度衰减，因而缓解深层网络的退化、支持训练上百层网络。</li>
              <li>ReLU 计算简单、正区间梯度恒为 1，缓解 Sigmoid/tanh 两端的梯度消失，训练深层网络更稳定；缺陷是负区间输出恒为 0，某些神经元可能长期不更新（神经元死亡）。可用 Leaky ReLU 等保留负区间小斜率的变体缓解，但实践中不一定总是优于 ReLU。</li>
              <li>两者都高：多为容量不足（欠拟合）或学习率过大造成震荡，应增加网络容量、检查学习率与初始化；训练低、验证高：属于过拟合，可加强正则化（Dropout、权重衰减、早停、数据增强）并扩充训练样本。</li>
              <li>输出边长 = ⌊(224 + 2·1 − 3)/2⌋ + 1 = ⌊223/2⌋ + 1 = 112，即 112×112；权重参数 = 3·3·3·64 = 1728，偏置 64 个，合计 1792 个参数。</li>
              <li>低层/中层滤波器响应边缘、条纹、颜色与简单纹理，在不同图像任务间通用性强，可直接复用；高层特征与具体类别相关，需要在目标数据上再训练。Dropout 随机失活神经元、权重衰减约束参数幅度、数据增强扩充样本多样性，三者分别从模型结构、参数幅度、样本覆盖三个方向缓解过拟合。</li>
            </ol>
            </div>
            <h3>11.5.2 拓展阅读与动手练习</h3>
            <div class="src-block src-ai">
            <ul>
              <li>Goodfellow、Bengio、Courville《Deep Learning》第 9 章（卷积网络）与第 8 章（优化）：<a href="https://www.deeplearningbook.org/contents/convnets.html">deeplearningbook.org/contents/convnets.html</a></li>
              <li>Szeliski《Computer Vision: Algorithms and Applications》教材书站，可对照传统特征与深度学习章节：<a href="https://szeliski.org/Book/">szeliski.org/Book</a></li>
              <li>OpenCV 4.x 官方文档，可查阅图像滤波、卷积与特征提取相关函数：<a href="https://docs.opencv.org/4.x/">docs.opencv.org/4.x</a></li>
              <li>Wikipedia 卷积神经网络条目（概念综述）：<a href="https://en.wikipedia.org/wiki/Convolutional_neural_network">en.wikipedia.org/wiki/Convolutional_neural_network</a></li>
              <li>动手练习：用 NumPy 或 OpenCV 对一个 5×5 小矩阵实现 3×3 卷积（步长 1、零填充与不填充各一次）和 2×2 最大池化，先按公式手算输出尺寸与结果，再与程序结果逐项核对。</li>
            </ul>
            </div>`,
        },
      ],
    },
  ],
};

export default ch11;
