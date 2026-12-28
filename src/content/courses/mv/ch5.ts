/* 第 5 讲 拟合、投票与霍夫变换 —— 依据「lecture 5 hough tranform」整理并扩充 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch5: GenChapter = {
  id: 'deck5',
  no: '第5讲',
  title: '拟合、投票与霍夫变换',
  subtitle: '参数模型拟合 · 投票思想 · 直线/圆霍夫变换 · 广义霍夫变换',
  lede:
    '<p>前面的滤波、梯度、纹理都是在「描述局部」，本讲开始把观察到的特征与一个<strong>显式模型</strong>关联起来：给定一堆边缘点，怎样判断它们属于哪条直线、哪个圆或哪个任意形状？穷举所有特征组合不可行，于是引入投票——让每个特征为所有与它兼容的模型参数投票，票数最高的参数就是模型。霍夫变换是这一思想最经典的实现。</p>',
  toc: [
    { id: 'sec-mv5-fit', text: '5.1 拟合问题与投票思想', level: 2 },
    { id: 'sec-mv5-line', text: '5.2 直线霍夫变换', level: 2 },
    { id: 'sec-mv5-circle', text: '5.3 圆霍夫变换与广义霍夫', level: 2 },
    { id: 'sec-mv5-props', text: '5.4 优缺点与实用技巧', level: 2 },
    { id: 'sec-mv5-selfcheck', text: '5.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv5-fit',
      heading: '5.1 拟合问题与投票思想',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>5.1.1 从局部描述到整体模型</h3>
            <p class="src-ai">前几讲处理的都是<strong>局部</strong>问题：滤波器在一个小邻域内求响应，梯度算子在像素邻域内估计方向，纹理统计在窗口内汇总重复图案。它们回答的是「这个像素附近长什么样」。但人眼看一张校园照片时，得到的不是一堆孤立的边缘像素，而是「塔楼、楼体、台阶、线条」这样的整体结构。<strong>拟合</strong>（fitting）这一讲要解决的，就是怎样从局部特征（边缘点、角点、纹理块）出发，判断它们背后属于哪个整体模型。</p>
            <p>拟合的任务是选择一个<strong>参数模型</strong>来表示一组特征。模型可以是一条直线（两个参数）、一个圆（圆心两个坐标加一个半径），也可以是任意形状（由一组边界点定义）。这里最关键的一点是：<strong>成员标准不是局部的</strong>。判断一个点是否属于某条直线，不能只看这个点本身——孤立地看，任何一个像素都可以属于无数条直线；必须把整组特征放在一起比较，才能判断哪些点共同支持同一个模型。这与边缘检测正好相反：边缘点是逐点判断的，而模型归属必须整体判断。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/campus-tower-lines.jpg" alt="带有大量直线结构的校园塔楼照片" loading="lazy">
              <p class="fig-cap">图 5-1 建筑照片中大量边线、檐口、立柱都可以用直线模型描述（原课件 L5 第 30 页）。</p>
            </figure>
            <h3>5.1.2 拟合要回答的三个问题</h3>
            <p>把一组边缘点交给拟合算法，实际上要回答三个层层递进的问题：</p>
            <ul>
              <li><strong>哪个模型最能代表这组特征？</strong>即在候选模型族（直线、圆、预设形状……）中找到与观测证据最吻合的参数实例；</li>
              <li><strong>模型实例对应哪些特征？</strong>即每个边缘点归属到哪一个模型，哪些点只是杂波；</li>
              <li><strong>一共有多少个模型实例？</strong>即画面里同时出现了几条直线、几个圆，而不是事先指定数量。</li>
            </ul>
            
            <p>第三个问题尤其容易被忽略：拟合不是「给定一条直线，看它拟合得好不好」，而是要在不知道数量、不知道归属的情况下，自己把模型实例找出来。课件以直线拟合作为案例研究，是因为现实物体的大量边界都表现为直线：塔楼的立柱、檐口、窗沿，操场的标线，道路的边线，电路板的走线等等。课件也反问：为什么不直接做边缘检测就够了？答案是边缘检测只能给出一条条断断续续的白边，还需要把这些边组织成「哪一条线、在哪、由哪些点构成」的整体结构。</p>
            <p class="src-ai">这里的<strong>模型族</strong>是指事先选定的一类模型：直线族、圆族、某个预设形状族；每一组具体参数对应族中的一个模型实例。拟合的输入是边缘点集合（通常来自前面讲过的梯度算子或 Canny 边缘提取），输出则是若干组参数实例，以及每个实例背后支持它的点。换句话说，边缘检测回答「哪里有变化」，拟合回答「这些变化共同构成了什么结构」。</p>
            <p class="src-ai">还需要区分拟合与聚类：聚类是把点按相似度分成若干组，组内不一定有明确的几何模型；拟合则要求每组点服从一个带参数的几何模型（直线、圆等），除了分组还要给出模型参数。霍夫变换同时完成了这两件事：票数峰给出模型实例，峰对应的投票点给出归属分组。</p>
            <h3>5.1.3 直线拟合为什么难：四类困难</h3>
            <p>即便模型族只选最简单的直线，实际边缘图上的拟合仍然很困难，课件归纳了四个方面的困难：</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/tower-edge-clutter.jpg" alt="塔楼边缘检测结果，杂波与多条边界混杂" loading="lazy">
              <p class="fig-cap">图 5-2 同一建筑的边缘图：多条边界、断裂与杂波同时出现，归属关系并不显然（原课件 L5 第 31 页）。</p>
            </figure>
            <ul>
              <li><strong>杂波与多模型并存：</strong>画面里有额外的边缘点（杂波），也有多条直线。不知道哪个点属于哪条线，把不同线上的点混在一起拟合就会得到错误的参数；</li>
              <li><strong>证据缺失：</strong>每条直线往往只被检测到一部分，存在遮挡、间隙和弱边缘。如何在不完整证据的情况下，找到一条能把缺失段连接起来的直线，是拟合的难点；</li>
              <li><strong>位置与方向噪声：</strong>被测边缘点的坐标、边缘方向都带有噪声，不能假设点精确落在理想模型上；</li>
              <li><strong>底层参数不可见：</strong>真正要估计的是模型参数（斜率、截距、圆心、半径），它们不是图像上直接可见的量，需要从带噪声的点集反推。</li>
            </ul>
            
            <p>如果用最直接的办法解决，就要枚举「点集的每一个子集 → 拟合一个模型 → 比较好坏」。设边缘点有 N 个，可能的子集数量随 N 指数增长，再叠加模型参数的取值范围，计算复杂度完全不可接受。这就是为什么需要另一种搜索思路。</p>
            <h3>5.1.4 投票：把组合搜索变成参数空间找峰</h3>
            <p><strong>投票</strong>（voting）是一种通用技术，思路与枚举子集正好反过来：遍历特征，让每个特征为所有<strong>与它兼容</strong>的模型参数投票；然后寻找获得大量投票的模型参数。噪声和杂乱特征也会投票，但它们的票通常分散、彼此不一致，不会集中到同一个格子；而真正属于同一模型的点，会一致地把票投给同一组参数。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">直观理解</p><p>可以把投票想象成「海选」：每个边缘点只负责说出「我可能落在哪几条直线上」，并在这些候选直线上各记一票；最后得票最高的直线，就是最可能真实存在的直线。单个点的判断不可靠，但一群一致投票的点会形成明显的多数。</p></div>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="投票思想示意：边缘点各自投票，在累加器中形成峰">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="20" y="30" width="210" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="125" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">图像空间：边缘点集</text>
                  <g fill="var(--ink-2)">
                    <circle cx="60" cy="170" r="3.5"/><circle cx="90" cy="150" r="3.5"/><circle cx="120" cy="132" r="3.5"/>
                    <circle cx="150" cy="114" r="3.5"/><circle cx="180" cy="96" r="3.5"/>
                    <circle cx="70" cy="90" r="3.5"/><circle cx="170" cy="170" r="3.5"/><circle cx="195" cy="60" r="3.5"/>
                  </g>
                  <g stroke="var(--deck-accent)" stroke-width="1.4" fill="none">
                    <line x1="52" y1="175" x2="188" y2="90"/>
                  </g>
                  <g fill="var(--deck-accent)">
                    <circle cx="90" cy="150" r="4"/><circle cx="120" cy="132" r="4"/><circle cx="150" cy="114" r="4"/>
                  </g>
                  <path d="M 245 125 h 34" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M 272 119 l 7 6 l -7 6" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="260" y="112" fill="var(--ink-2)" text-anchor="middle">逐个投票</text>
                  <rect x="290" y="30" width="200" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="390" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">候选模型参数</text>
                  <text x="390" y="80" fill="var(--ink-2)" text-anchor="middle">每个点为兼容的模型</text>
                  <text x="390" y="98" fill="var(--ink-2)" text-anchor="middle">参数各记一票</text>
                  <g fill="var(--ink-2)">
                    <circle cx="340" cy="150" r="3"/><circle cx="370" cy="150" r="3"/><circle cx="400" cy="150" r="3"/>
                    <circle cx="430" cy="150" r="3"/><circle cx="460" cy="150" r="3"/>
                    <circle cx="355" cy="175" r="3"/><circle cx="425" cy="175" r="3"/>
                  </g>
                  <path d="M 495 125 h 34" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M 522 119 l 7 6 l -7 6" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="540" y="30" width="200" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="640" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">累加器：票数找峰</text>
                  <g stroke="var(--ink-2)" stroke-width="1">
                    <line x1="560" y1="80" x2="720" y2="80"/><line x1="560" y1="110" x2="720" y2="110"/>
                    <line x1="560" y1="140" x2="720" y2="140"/><line x1="560" y1="170" x2="720" y2="170"/>
                    <line x1="560" y1="200" x2="720" y2="200"/>
                    <line x1="580" y1="70" x2="580" y2="205"/><line x1="610" y1="70" x2="610" y2="205"/>
                    <line x1="640" y1="70" x2="640" y2="205"/><line x1="670" y1="70" x2="670" y2="205"/>
                    <line x1="700" y1="70" x2="700" y2="205"/>
                  </g>
                  <rect x="610" y="110" width="30" height="30" fill="var(--deck-accent)" fill-opacity=".35" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <rect x="670" y="170" width="30" height="30" fill="var(--deck-accent)" fill-opacity=".18" stroke="var(--deck-accent)" stroke-width="1.2"/>
                  <text x="640" y="220" fill="var(--ink-2)" text-anchor="middle">票数最高的格子即检测到的模型</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-3 投票机制：图像空间的边缘点各自向参数空间投票，一致的票在累加器中聚成峰（依课件原理重绘）。</p>
            </figure>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>拟合把局部特征关联到显式参数模型，成员归属必须整体判断，不能逐点决定；</li>
              <li>拟合要回答：哪个模型代表特征、点归属哪个模型、共有几个模型实例；</li>
              <li>杂波、缺失证据、噪声、参数不可见是直线拟合的四类困难；</li>
              <li>投票把「枚举特征子集」的组合搜索，转化为「在参数空间里找票数峰」。</li>
            </ul></div>
            <p class="src-ai"><strong>与前后讲的联系：</strong>本讲承接前面的边缘检测（先有可靠的边缘点，才有可投票的特征），后面的分割与分组、局部不变特征、以及 RANSAC 一类鲁棒拟合方法，都建立在「证据如何支持模型」这一问题之上。霍夫变换是中级视觉中第一个把局部证据组织成整体结构的经典方法。</p>
            <h3>5.1.5 解析模型与参数维度</h3>
            <p>课件案例按是否存在解析方程可以分成两类：直线、圆有明确的解析方程，参数少、可直接在参数空间投票；不规则形状没有简单方程，需要借助边界点与参考点之间的相对位置来定义模型。</p>
            <div class="src-block src-ai"><ul>
              <li>直线：斜率、截距（或 ρ、θ）两个参数，累加器二维；</li>
              <li>固定半径圆：圆心坐标两个参数，累加器二维；半径未知时再加一个半径参数，累加器三维；</li>
              <li>椭圆：中心两个坐标、长短半轴两个长度、朝向一个角度，共五个参数，参数空间维数明显升高；</li>
              <li>任意形状：不直接枚举几何参数，而是用边界点到参考点的位移向量集合来表达。</li>
            </ul></div>
            <p class="src-ai">记住这条「参数个数 → 累加器维度」的对应关系，后面直线霍夫、圆霍夫、广义霍夫的计算量与内存差异都可以从这里推出来：模型每多一个自由参数，累加器就多一维，投票更新量也随之相乘增长。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv5-line',
      heading: '5.2 直线霍夫变换',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>5.2.1 霍夫变换要解决的直线问题</h3>
            <p>霍夫变换（Hough Transform）是上一节投票思想最经典的实现。给定一组边缘点，它可以同时回答：这堆点所在的直线是什么？一共有几条直线？哪些点属于哪一条直线？课件给出的主要想法分两步：第一，记录每个边缘点所在的每一条可能直线的投票；第二，寻找得到很多选票的直线。</p>
            <p class="src-ai">下面先看最简单的直线方程写法 y = mx + b，再说明这种写法的缺陷，以及工程上为什么改用极坐标参数化。理解两种参数空间之间的对应关系，是掌握霍夫变换的关键。</p>
            <h3>5.2.2 图像空间与 (m, b) 参数空间的对偶</h3>
            <p>在图像空间里，点的坐标记作 (x, y)，直线写成 y = mx + b。把同样的关系换一个视角：固定一组参数 (m, b)，满足方程的所有点连成一条直线；反过来，固定一个图像点 (x₀, y₀)，所有能经过它的直线对应满足 b = −x₀·m + y₀ 的参数对，这在 (m, b) 平面上是一条直线。于是两个空间之间存在如下对偶关系：</p>
            <div class="formula">图像空间一条直线 ↔ 参数空间一个点 (m, b)；图像空间一个点 ↔ 参数空间一条直线 b = −x₀·m + y₀</div>
            
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="图像空间与参数空间的对偶：共线点对应交于一点的直线">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="30" width="310" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="185" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">图像空间 (x, y)</text>
                  <line x1="70" y1="190" x2="300" y2="190" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="70" y1="190" x2="70" y2="70" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="300" y="205" fill="var(--ink-2)">x</text><text x="58" y="76" fill="var(--ink-2)">y</text>
                  <line x1="90" y1="170" x2="280" y2="95" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <g fill="var(--deck-accent)">
                    <circle cx="110" cy="162" r="4"/><circle cx="175" cy="135" r="4"/><circle cx="240" cy="108" r="4"/>
                  </g>
                  <text x="110" y="180" fill="var(--ink-2)">P1</text><text x="175" y="153" fill="var(--ink-2)">P2</text><text x="240" y="126" fill="var(--ink-2)">P3</text>
                  <rect x="420" y="30" width="310" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">参数空间 (m, b)</text>
                  <line x1="460" y1="190" x2="690" y2="190" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="460" y1="190" x2="460" y2="70" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="690" y="205" fill="var(--ink-2)">m</text><text x="448" y="76" fill="var(--ink-2)">b</text>
                  <path d="M 480 90 L 660 170" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <path d="M 500 70 L 670 150" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <path d="M 470 130 L 640 190" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <g stroke="var(--deck-accent)" stroke-width="1.6" fill="none">
                    <circle cx="560" cy="122" r="5"/>
                  </g>
                  <text x="575" y="112" fill="var(--deck-accent)">交点 (m, b)</text>
                  <text x="575" y="220" fill="var(--ink-2)" text-anchor="middle">共线点的参数直线交于同一参数点</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-4 对偶关系：图像空间中共线的三个点，在参数空间对应三条交于同一点的直线（依课件原理重绘）。</p>
            </figure>
            <p>若两个点 (x₀, y₀)、(x₁, y₁) 共线，它们在参数空间中的两条直线 b = −x₀·m + y₀ 与 b = −x₁·m + y₁ 会交于同一点，这个交点就是那条直线的 (m, b)。推广到多个点：共线的点越多，参数空间中交出该点的直线越多，这个交点附近的票数就越高。霍夫算法因此是：让图像空间中的每个边缘点在霍夫空间中为所有可能的参数投票，在离散的累加器数组中累积票数；票数最多的参数就代表图像空间中最突出的直线。累加器的两个维度是参数，每个格子的值就是累计票数。</p>
            <h3>5.2.3 极坐标参数化：避开斜率无穷大</h3>
            <p>(m, b) 参数化有两个实际问题：斜率 m 可以取无限大；更严重的是<strong>垂直线没有定义</strong>（斜率无穷大），而竖直边线在建筑、道路场景中非常常见。实际使用<strong>极坐标参数化</strong>：用 ρ 表示直线到原点的垂直距离，用 θ 表示垂线（法线方向）与 x 轴的夹角，直线方程写成：</p>
            <div class="formula">ρ = x·cosθ + y·sinθ</div>
            
            <p>其中 ρ 可正可负（法线朝向相反时取号），θ 通常在 0°～180° 范围内取值。在这种参数化下，图像空间中的一个点 (x₀, y₀) 对应霍夫空间 (ρ, θ) 中的一条正弦曲线 ρ = x₀·cosθ + y₀·sinθ；共线的点对应的正弦曲线交于同一点，该点的 (ρ, θ) 就是直线的参数。</p>
            <p class="src-ai">极坐标法线式可以从点到直线的距离公式推出来。设直线的单位法线向量为 n = (cosθ, sinθ)，直线上任意一点 (x, y) 与原点连线在法线方向上的投影就是常数 ρ，即 x·cosθ + y·sinθ = ρ；这与平面几何中点到直线的距离公式一致。改变 θ 相当于转动法线方向，改变 ρ 相当于沿法线平移直线，两个参数合起来足以定位任意一条直线。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="极坐标直线参数化与正弦曲线投票">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="30" width="310" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="185" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">图像空间：ρ 与 θ</text>
                  <line x1="70" y1="180" x2="300" y2="180" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="70" y1="180" x2="70" y2="70" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="300" y="195" fill="var(--ink-2)">x</text><text x="58" y="76" fill="var(--ink-2)">y</text>
                  <line x1="120" y1="80" x2="270" y2="160" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <line x1="70" y1="180" x2="195" y2="120" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 3"/>
                  <path d="M 70 180 A 60 60 0 0 1 122 152" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="128" y="168" fill="var(--ink-2)">θ</text>
                  <text x="150" y="140" fill="var(--ink-2)">ρ</text>
                  <circle cx="195" cy="120" r="3.5" fill="var(--ink-2)"/>
                  <rect x="420" y="30" width="310" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">霍夫空间 (ρ, θ)</text>
                  <line x1="460" y1="185" x2="690" y2="185" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="460" y1="185" x2="460" y2="70" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="690" y="200" fill="var(--ink-2)">θ</text><text x="448" y="76" fill="var(--ink-2)">ρ</text>
                  <path d="M 470 150 Q 530 70 575 120 T 680 140" fill="none" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <path d="M 470 120 Q 530 180 575 120 T 680 100" fill="none" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <path d="M 470 165 Q 530 100 575 120 T 680 160" fill="none" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <circle cx="575" cy="120" r="5" fill="var(--deck-accent)"/>
                  <text x="575" y="220" fill="var(--ink-2)" text-anchor="middle">各点的正弦曲线交于同一参数点</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-5 极坐标参数化：法线距离 ρ 与夹角 θ，点对应霍夫空间中的正弦曲线（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">把参数空间离散化后，累加器的规模可以估算：θ 通常取 0°～180°，若按 1° 一档就是 180 档；ρ 的取值范围是 0 到图像对角线长度 D（对角线 D = √(w² + h²)），按像素量化后得到 ρ 档数。累加器格子数约为 180 ×（ρ 档数），每个格子存一个计数值；投票更新量等于边缘点数 N 乘以 θ 档数。网格越细，格子越多、票数越分散；网格越粗，不同模型越容易被挤进同一格。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="极坐标累加器量化网格：图像对角线决定 ρ 范围，θ 与 ρ 两轴成网格">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="25" width="300" height="165" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="180" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">图像尺寸与 ρ 范围</text>
                  <rect x="80" y="70" width="180" height="90" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="80" y1="160" x2="260" y2="70" stroke="var(--deck-accent)" stroke-width="1.3" stroke-dasharray="5 3"/>
                  <text x="180" y="120" fill="var(--deck-accent)" text-anchor="middle">D = √(w² + h²)</text>
                  <text x="80" y="178" fill="var(--ink-2)">w</text><text x="270" y="120" fill="var(--ink-2)">h</text>
                  <rect x="400" y="25" width="330" height="165" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="565" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">累加器网格 (ρ, θ)</text>
                  <g stroke="var(--ink-2)" stroke-width="0.8">
                    <line x1="430" y1="70" x2="700" y2="70"/><line x1="430" y1="100" x2="700" y2="100"/>
                    <line x1="430" y1="130" x2="700" y2="130"/><line x1="430" y1="160" x2="700" y2="160"/>
                    <line x1="470" y1="60" x2="470" y2="165"/><line x1="520" y1="60" x2="520" y2="165"/>
                    <line x1="570" y1="60" x2="570" y2="165"/><line x1="620" y1="60" x2="620" y2="165"/>
                    <line x1="670" y1="60" x2="670" y2="165"/>
                  </g>
                  <rect x="520" y="100" width="50" height="30" fill="var(--deck-accent)" fill-opacity=".3" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="565" y="195" fill="var(--ink-2)" text-anchor="middle">横轴 θ 分档，纵轴 ρ 分档，峰落在格子上</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-14 极坐标累加器的量化网格：ρ 范围由图像对角线确定，θ、ρ 两轴离散成格子，投票聚在格子上成峰（依课件原理重绘）。</p>
            </figure>
            <h3>5.2.4 算法步骤与手算算例</h3>
            <p class="src-ai">基本的霍夫变换算法可以写成如下伪代码（θ、ρ 都按一定间隔离散化）：</p>
            <div class="src-block src-ai"><pre class="code"><code>初始化累加器 H[ρ, θ] = 0
对图像中每个边缘点 I[x, y]：
    对每个量化后的 θ（θ_min 到 θ_max）：
        ρ = x·cosθ + y·sinθ
        H[ρ, θ] += 1
找出 H 中票数最大的格子，其 (ρ, θ) 即检测到的直线</code></pre></div>
            <p class="src-ai"><strong>手算算例（水平线）：</strong>点 A=(0, 2)、B=(2, 2)、C=(4, 2) 都在直线 y = 2 上。取法线竖直向上，即 θ = 90°，cos90° = 0、sin90° = 1：</p>
            <div class="src-block src-ai"><ul>
              <li>ρ_A = 0·0 + 2·1 = 2；ρ_B = 2·0 + 2·1 = 2；ρ_C = 4·0 + 2·1 = 2；</li>
              <li>三点都落到格子 (ρ = 2, θ = 90°)，该格累计 3 票，成为累加器中的峰。</li>
            </ul></div>
            <p class="src-ai">用 (m, b) 验证：三点对应直线 b = −0·m + 2、b = −2m + 2、b = −4m + 2，交点为 m = 0、b = 2，即 y = 2，与极坐标结果一致。</p>
            <p class="src-ai">峰值读出之后还要完成解码：把获胜的 (ρ, θ) 代回直线方程，在图像上画出对应线段；同时回看累加器记录的投票标签，哪些边缘点投给了这个峰，就归为该直线的支持点，其余点留给其他峰或判为杂波。峰位相邻、参数接近的两个实例应先合并，避免同一条直线被重复输出。</p>
            <div class="table src-block src-ai">
              <table class="tbl">
                <thead><tr><th>图像空间 (x, y)</th><th>参数空间</th></tr></thead>
                <tbody>
                  <tr><td>一条直线</td><td>一个点 (m, b) 或 (ρ, θ)</td></tr>
                  <tr><td>一个边缘点</td><td>一条直线 / 一条正弦曲线</td></tr>
                  <tr><td>共线的多个点</td><td>多条直线（曲线）交于同一点</td></tr>
                  <tr><td>被遮挡、断裂的线段</td><td>同一个峰被相邻格子分担</td></tr>
                </tbody>
              </table>
            </div>
            <h3>5.2.5 多个实例、噪声表现与真实例子</h3>
            <p>霍夫变换可以检测多个实例：累加器中每个明显的峰都对应一条直线，不必事先指定直线数量。读数时通常取票数高于阈值的局部极大值，再按票数排序。课件给出的操场例子中，原始图像先经 Canny 边缘提取，再在投票空间中选出顶部的峰，最后把赢出的峰解码回图像上的线段。</p>
            <p class="src-ai">从实现角度看，累加器是一张二维离散网格：两个维度分别对应量化后的 θ 与 ρ，每个格子存放累计票数（或加权后的票数）。投票结束后做局部极大值检测：票数高于阈值、且大于邻域格子的位置记为峰；再把参数相近的峰合并，回到图像空间只画出有足够支持点的线段。工程上常见的概率直线霍夫不再让每个点遍历全部 θ，而是采样点对形成候选直线、再统计候选直线上的支持点，在保证检出效果的前提下减少计算量。</p>
            <p class="src-ai">边缘点坐标带有小噪声时，对应曲线在参数空间的交点会散开成一片小区域，而不是精确落在单个格子上；这也是前面提到「为邻居格子投票」「累加器平滑」的原因——让散开的票重新聚拢成可识别的峰。反过来，若噪声大到不同方向的点都能在同一格凑票，伪峰就会出现，需要靠阈值和支持点验证过滤。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/football-field-original.jpg" alt="操场标线原始照片" loading="lazy">
              <p class="fig-cap">图 5-6 操场原始照片：白色标线构成多组水平与竖直直线（原课件 L5 第 43 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch5/football-detected-lines.jpg" alt="霍夫变换检测出的操场标线" loading="lazy">
              <p class="fig-cap">图 5-7 同一画面经霍夫变换检出的直线段，绿色标注为获胜参数对应的线段（原课件 L5 第 43 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch5/collinear-points-hough-space.png" alt="共线点在霍夫空间中收敛到同一峰" loading="lazy">
              <p class="fig-cap">图 5-8 左：近似落在一条直线上的边缘点；右：霍夫空间中各点曲线收敛出的峰（原课件 L5 第 45 页）。</p>
            </figure>
            <p>课件还专门讨论了噪声对霍夫的影响：当图像空间里看似都是随机边缘点时，投票空间仍可能出现峰；反过来，实现上的困难也正来自这里——量化网格、边缘质量都会影响峰的形状。噪声点也会投票，但它们的票方向分散，难以一致地堆到同一个格子上。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/gavel-edges-vote-space.jpg" alt="木槌边缘图与霍夫投票空间、峰值标记的四幅对照" loading="lazy">
              <p class="fig-cap">图 5-15 木槌例子：边缘提取结果、霍夫空间原始投票、增强对比度后的投票空间与前若干峰值标记（原课件 L5 第 42 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch5/metal-part-original.png" alt="带圆孔与倒角的金属零件原图" loading="lazy">
              <p class="fig-cap">图 5-16 零件原图：其中的直线边与圆弧轮廓在各自霍夫空间中形成对应峰值（原课件 L5 第 41 页）。</p>
            </figure>
            <p class="src-ai">课件的木槌例子把完整链路分成四步展示：原始边缘图、霍夫空间原始投票、增强对比度后的投票空间、标记出的前若干个峰值。峰值检出后需要做非极大抑制：在峰的邻域内只保留最高的一格，避免同一条直线被重复报出多个邻近峰；再按支持点数、线段长度与连续性做最终筛选。</p>
            <div class="src-block src-ai"><table class="tbl">
              <thead><tr><th>对比项</th><th>标准直线霍夫</th><th>概率直线霍夫（HoughLinesP）</th></tr></thead>
              <tbody>
                <tr><td>投票方式</td><td>每个边缘点遍历全部 θ 投票，累加器找峰</td><td>随机采样点对形成候选直线，再统计候选线上的支持点</td></tr>
                <tr><td>累加器</td><td>二维累加器网格</td><td>不建完整累加器，直接评估候选直线</td></tr>
                <tr><td>多实例</td><td>一轮投票得到多个峰</td><td>按候选直线逐个评估输出</td></tr>
                <tr><td>适用场景</td><td>边缘点较多、模型明确</td><td>边缘点稀疏、追求检测速度</td></tr>
                <tr><td>主要风险</td><td>杂波形成伪峰、网格内存开销</td><td>采样不足时漏掉短线段</td></tr>
              </tbody>
            </table></div>
            <h3>5.2.6 四个扩展技巧</h3>
            <ul>
              <li><strong>利用图像梯度方向：</strong>边缘点的梯度方向给出了直线朝向，每个边缘点不必遍历所有 θ，只在与梯度方向兼容的少量 θ 上投票，降低一个自由度；</li>
              <li><strong>给更强的边缘更多票：</strong>投票权重可取梯度幅值，强边缘贡献更多票数，弱边缘与杂波权重低；</li>
              <li><strong>调整采样分辨率：</strong>改变 (ρ, θ) 的网格疏密，在分辨率与票数集中度之间权衡；</li>
              <li><strong>推广到其他形状：</strong>同样的投票流程可用于圆、正方形或任意其他形状，下一节展开。</li>
            </ul>
            
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>垂直线在 y = mx + b 下斜率无穷大、无法表示，这是必须改用极坐标 ρ = x·cosθ + y·sinθ 的直接原因；不要在答题或实现中再用 (m, b) 去描述竖直边线。另外，累加器的「峰」是参数空间的局部极大值，不是图像空间里的点；读图时要先把峰解码回图像空间的直线。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv5-circle',
      heading: '5.3 圆霍夫变换与广义霍夫',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>5.3.1 圆的模型参数</h3>
            <p>把投票思想从直线搬到圆，模型参数变成圆心 (a, b) 与半径 r，圆周方程为：</p>
            <div class="formula">(x − a)² + (y − b)² = r²</div>
            <p class="src-ai">把圆换成椭圆，模型参数会明显增多：椭圆需要中心坐标 (x₀, y₀)、长半轴 a、短半轴 b、朝向角 θ，共五个自由参数。参数一多，五维累加器的存储与投票更新量都很难承受，因此实际椭圆检测通常结合梯度方向、边缘配对等约束，而不是在完整五维空间里盲目投票。这也印证了 5.1.5 节的规律：参数维度越高，纯霍夫投票的代价越大。</p>
            <p class="src-ai">圆投票中梯度方向的作用比直线更直接：圆周上某点的法线沿半径方向，梯度方向（或其反方向）指向圆心。已知梯度方向时，候选圆心不必落在以该点为圆心、r 为半径的整圆上，而只需在梯度方向延长线的前后两个位置上候选，投票自由度从二维降到一条射线，这也是固定半径圆检测能保持二维累加器的原因之一。</p>
            <p class="src-ai">与直线一样，图像空间中的边缘点与参数空间中的候选圆心之间存在对应关系。下面分两种情况讨论：半径固定、半径未知。梯度方向是否已知，决定了投票要在几维空间里进行。</p>
            <h3>5.3.2 固定半径：二维 (a, b) 投票</h3>
            <p>若半径 r 固定、梯度方向未知，每个边缘点会在霍夫空间中投票出<strong>一个圆</strong>：所有到该点距离为 r 的候选圆心 (a, b) 都被记一票。多个边缘点投出的候选圆心圆相交之处，真正的圆心会累积最多票数。这与直线情形中「一个点对应一条参数曲线」是同一套逻辑，只是曲线从直线/正弦曲线换成了圆。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="固定半径下边缘点在圆心空间投票出候选圆">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="25" width="330" height="180" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="195" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">图像空间：边缘点 P、Q</text>
                  <circle cx="130" cy="115" r="6" fill="var(--deck-accent)"/>
                  <circle cx="260" cy="115" r="6" fill="var(--deck-accent)"/>
                  <text x="120" y="140" fill="var(--ink-2)">P</text><text x="255" y="140" fill="var(--ink-2)">Q</text>
                  <circle cx="195" cy="115" r="65" fill="none" stroke="var(--deck-accent)" stroke-width="1.4" stroke-dasharray="5 3"/>
                  <text x="195" y="90" fill="var(--ink-2)" text-anchor="middle">半径 r 的候选圆周</text>
                  <rect x="410" y="25" width="330" height="180" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">圆心空间 (a, b)：两圆相交处成峰</text>
                  <circle cx="510" cy="115" r="55" fill="none" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <circle cx="640" cy="115" r="55" fill="none" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <circle cx="575" cy="115" r="6" fill="var(--deck-accent)"/>
                  <text x="575" y="145" fill="var(--deck-accent)" text-anchor="middle">真实圆心 C</text>
                  <text x="575" y="180" fill="var(--ink-2)" text-anchor="middle">各点候选圆的交点票数最高</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-9 固定半径圆检测：每个边缘点投出半径为 r 的候选圆心圆，交点即真实圆心（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai"><strong>手算算例：</strong>设 r = 3，边缘点 P = (0, 0)、Q = (6, 0)，真实圆心 C = (3, 0)。P 投出候选圆心圆 a² + b² = 9；Q 投出 (a − 6)² + b² = 9；两圆相切于 (3, 0)，该格累积两票。再加入边缘点 R = (3, 3)，其候选圆心圆 (a − 3)² + (b − 3)² = 9 也经过 (3, 0)，票数升到 3，圆心 (3, 0) 成为明显的峰。</p>
            <h3>5.3.3 半径未知：三维累加器 H[a, b, r]</h3>
            <p>若半径也未知，累加器变成三维 (a, b, r)：对每个边缘像素、每个可能的半径 r、每个方向 θ，按候选圆心公式计算并投票。课件给出的循环结构为：</p>
            <div class="src-block src-ai"><pre class="code"><code>对每个边缘像素 (x, y)：
    对每个可能的半径值 r：
        对每个可能的梯度方向 θ（或使用该点估计的梯度）：
            a = x + r·cosθ   // 列方向
            b = y + r·sinθ   // 行方向
            H[a, b, r] += 1</code></pre></div>
            <p class="src-ai">每个边缘像素的计算量随半径档位与方向采样数相乘：设 N 个边缘点、R 个半径档位、K 个方向采样，更新次数约为 N·R·K；存储上需要三维累加器。这也是圆霍夫比直线霍夫昂贵的原因——模型每多一个参数，累加器就多一维。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/coin-circle-accumulator.jpg" alt="硬币圆检测在累加器中的投票分布" loading="lazy">
              <p class="fig-cap">图 5-10 硬币例子：固定半径档位下累加器中的投票亮斑，亮斑中心对应检测到的圆心（原课件 L5 第 55 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch5/coins-original.jpg" alt="布面上不同面值硬币的原始照片" loading="lazy">
              <p class="fig-cap">图 5-17 硬币原始画面：不同面值硬币半径各不相同，分别落在不同半径档位的累加器切片中（原课件 L5 第 55 页）。</p>
            </figure>
            <p>实际检测圆时通常结合梯度方向：边缘点的梯度方向指向圆心（或背离圆心），可以把投票限制在梯度方向上的一条射线上，而不必遍历整周方向，从而降低自由度。需要注意公式口径：若把 θ 仅当作圆周参数遍历 0～2π，上式可以覆盖所有候选圆心；若直接把 θ 称为梯度方向，两个坐标分量必须同号，否则圆心方向会被镜像。固定半径的二维检测可对每个候选半径 r 各做一次 (a, b) 累加；半径未知时，则使用同一个三维累加器 H[a, b, r]，各 r 是它的不同切片。</p>
            <p class="src-ai">三维累加器可以直观理解为一叠二维 (a, b) 平面，每一层对应一个半径档位；边缘点只在与其相容的切片上投票，真实圆的圆心在对应半径切片上形成峰。课件硬币例子中，便士与 25 美分半径不同，分别落在不同半径切片上，再按切片各自读出圆心；虹膜检测也是类似流程：先做梯度方向与阈值预处理，在固定半径的霍夫空间找峰，最后输出被检测到的圆。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch5/face-feature-hough-space.jpg" alt="人脸特征在固定半径霍夫空间中形成的投票亮斑" loading="lazy">
              <p class="fig-cap">图 5-18 人脸特征的固定半径霍夫空间：双眼、鼻孔、嘴角等圆形特征在对应切片上分离成亮斑（原课件 L5 第 57 页）。</p>
            </figure>
            <p class="src-ai">人脸特征检测的固定半径霍夫空间中，不同圆形特征各自在对应半径切片上形成亮斑；亮斑位置彼此分离，即可被分别读出。这一类应用的关键是先把边缘梯度与阈值预处理做好，使投票亮斑足够集中，再在累加器中找峰。</p>
            <h3>5.3.4 广义霍夫变换：推广到任意形状</h3>
            <p>直线和圆的边界都有解析方程，但现实中更多形状没有简单方程。<strong>广义霍夫变换</strong>（Generalized Hough Transform，Ballard 1981）把方法推广到任意形状：用一组边界点和一个参考点定义模型形状，离线阶段记录「边界点相对参考点的位移」，检测阶段再用这些位移为参考点投票。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="广义霍夫：离线建表与在线投票参考点">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="30" width="330" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="195" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">离线：模型形状与位移表</text>
                  <path d="M 130 90 Q 195 60 260 90 Q 280 130 240 160 Q 180 180 130 155 Q 105 120 130 90 Z" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <circle cx="195" cy="125" r="4" fill="var(--deck-accent)"/>
                  <text x="205" y="122" fill="var(--deck-accent)">参考点 a</text>
                  <g fill="var(--ink-2)">
                    <circle cx="130" cy="95" r="3.5"/><circle cx="255" cy="100" r="3.5"/><circle cx="150" cy="160" r="3.5"/>
                  </g>
                  <line x1="130" y1="95" x2="195" y2="125" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="255" y1="100" x2="195" y2="125" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <line x1="150" y1="160" x2="195" y2="125" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="120" y="88" fill="var(--ink-2)">p₁</text><text x="262" y="95" fill="var(--ink-2)">p₂</text>
                  <text x="90" y="185" fill="var(--ink-2)">按梯度方向 θ 索引位移 r = a − pᵢ</text>
                  <rect x="410" y="30" width="330" height="190" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="52" fill="var(--ink)" text-anchor="middle" font-weight="700">在线：为参考点投票</text>
                  <g fill="var(--ink-2)">
                    <circle cx="500" cy="90" r="3.5"/><circle cx="650" cy="100" r="3.5"/><circle cx="520" cy="160" r="3.5"/>
                    <circle cx="600" cy="150" r="3.5"/>
                  </g>
                  <line x1="500" y1="90" x2="575" y2="125" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <line x1="650" y1="100" x2="575" y2="125" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <line x1="520" y1="160" x2="575" y2="125" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <line x1="600" y1="150" x2="575" y2="125" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <circle cx="575" cy="125" r="6" fill="var(--deck-accent)"/>
                  <text x="575" y="155" fill="var(--deck-accent)" text-anchor="middle">参考点峰</text>
                  <text x="575" y="185" fill="var(--ink-2)" text-anchor="middle">查表得到位移，投到候选参考点</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-11 广义霍夫：离线按梯度方向建立边界点到参考点的位移表，在线查表投票定位模型（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">广义霍夫的位移表（R-table）可以理解成一张按梯度方向分桶的查表：离线时把模板每个边界点的位移向量按该点方向 θ 放进对应桶；在线时边缘点方向命中哪个桶，就取出该桶记录的全部位移，投到候选参考点。同一方向桶内可能记录多个位移向量，一个边缘点因此可以为多个候选参考点投票。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="广义霍夫 R-table：按方向分桶存储位移向量，在线查表投票参考点">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="25" width="330" height="175" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="195" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">离线：R-table 按方向分桶</text>
                  <g stroke="var(--ink-2)" stroke-width="1">
                    <line x1="60" y1="70" x2="330" y2="70"/><line x1="60" y1="105" x2="330" y2="105"/>
                    <line x1="60" y1="140" x2="330" y2="140"/><line x1="60" y1="175" x2="330" y2="175"/>
                    <line x1="130" y1="60" x2="130" y2="178"/><line x1="230" y1="60" x2="230" y2="178"/>
                  </g>
                  <text x="95" y="92" fill="var(--ink-2)" text-anchor="middle">θ 桶</text>
                  <text x="180" y="92" fill="var(--ink-2)" text-anchor="middle">位移 r₁, r₂…</text>
                  <text x="280" y="92" fill="var(--ink-2)" text-anchor="middle">边界点</text>
                  <text x="95" y="127" fill="var(--ink)" text-anchor="middle">0°～45°</text>
                  <text x="180" y="127" fill="var(--deck-accent)" text-anchor="middle">(Δx, Δy)</text>
                  <text x="95" y="162" fill="var(--ink)" text-anchor="middle">45°～90°</text>
                  <text x="180" y="162" fill="var(--deck-accent)" text-anchor="middle">(Δx′, Δy′)</text>
                  <rect x="410" y="25" width="330" height="175" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">在线：查表后投参考点</text>
                  <circle cx="500" cy="110" r="3.5" fill="var(--ink-2)"/>
                  <text x="485" y="100" fill="var(--ink-2)">边缘点</text>
                  <path d="M 500 110 L 575 130" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <path d="M 500 110 L 620 150" stroke="var(--ink-2)" stroke-width="1.1" stroke-dasharray="4 3"/>
                  <circle cx="575" cy="130" r="5" fill="var(--deck-accent)"/>
                  <circle cx="620" cy="150" r="4" fill="var(--deck-accent)" fill-opacity=".5"/>
                  <text x="575" y="175" fill="var(--ink-2)" text-anchor="middle">命中桶 → 位移 → 候选参考点峰</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-19 R-table 结构：方向分桶记录位移向量，在线边缘点查表后向候选参考点投票（依课件原理重绘）。</p>
            </figure>
            <p><strong>离线阶段：</strong>给定模型形状与一个参考点，对每个边界点 pᵢ 计算位移向量 r = a − pᵢ（参考点减边界点），并按该点的梯度方向 θ 建表，表中记录不同 θ 下对应的 r。<strong>检测阶段：</strong>对每个边缘点，用它的梯度方向 θ 查表，得到候选参考点的位移，并向这些参考点投票；票数集中的位置就是模型出现的位置。这里假设只有平移，方向与尺度固定；若要处理旋转与缩放，需要把旋转角、缩放比也加入参数空间，累加器维度随之增加。</p>
            <h3>5.3.5 视觉码字索引：隐式形状模型</h3>
            <p>把「按梯度方向索引」换成「按局部视觉码字索引」，就得到用于目标检测的广义霍夫变体。训练时记录每个视觉码字（局部模式）到物体中心的位移向量；测试时每个匹配的码字为物体中心投票，票数集中处即目标位置。课件引用的 Leibe、Leonardis、Schiele 的隐式形状模型（Implicit Shape Model）正是这一思路：不依赖解析形状，而是从局部外观碎片与相对位置关系中投票出物体整体位置。</p>
            <p class="src-ai">广义霍夫的代价也很明显：离线阶段需要模板形状，在线参数空间仍随平移、旋转、缩放等变换种类膨胀；当目标姿态与尺度变化很大时，纯位移表投票容易漏检。这也是后来结合局部外观碎片投票、以及学习式检测器逐步发展起来的原因之一。理解这条脉络时，可以把霍夫投票看作「用局部证据在参数空间累计支持度」的通用框架，直线、圆、任意形状只是参数化不同的实例。</p>
            <p class="quiz-note src-ai"><strong>勘误与资料（霍夫方法）：</strong>广义霍夫变换的经典论文是 <strong>Ballard (1981)</strong>，发表于 Pattern Recognition 13(2)，旧稿写作 1980 应更正。圆霍夫的累加器口径也统一为：半径未知用三维 H[a,b,r]；只有固定半径逐次检测二维 (a,b) 时，才对每个半径分别使用（或清空）一个二维累加器。另，旧稿写 a = x + r cosθ、b = y − r sinθ 却把 θ 称为梯度方向，两式异号会把圆心方向镜像；只有把 θ 仅当圆周参数遍历时才能覆盖所有圆心。参见 <a href="https://doi.org/10.1016/0031-3203(81)90009-1">Ballard, Pattern Recognition 1981</a>。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv5-props',
      heading: '5.4 优缺点与实用技巧',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>5.4.1 优点：独立投票、抗遮挡、可多实例</h3>
            <p>霍夫变换的优点来自投票机制的独立性：</p>
            <ul>
              <li><strong>应对遮挡与间隙：</strong>所有点独立处理，不需要一条完整连续的轮廓；被遮挡、断裂的线段或圆弧仍能由剩余边缘点投出同一个峰；</li>
              <li><strong>对噪声有一定鲁棒性：</strong>噪声点不太可能一致地贡献给同一个参数格子；杂波的票分散在参数空间，难以形成明显的峰；</li>
              <li><strong>一次遍历检测多个实例：</strong>累加器中每个明显的峰对应一个模型实例，不必事先指定直线或圆的数量，一轮投票即可同时找出多条直线、多个圆。</li>
            </ul>
            
            <h3>5.4.2 缺点与失效场景</h3>
            <ul>
              <li><strong>复杂度随参数数量增长：</strong>搜索时间的复杂度随模型参数数量增加而增长；直线是二维累加器，固定半径圆是二维，半径未知的圆是三维，任意形状再叠加平移、旋转、缩放参数后，存储与计算都会快速膨胀；</li>
              <li><strong>伪峰：</strong>非目标形状可能在参数空间中产生伪峰，例如多条短线段偶然支持同一组参数，或杂波在某个格子凑出较高票数；</li>
              <li><strong>量化难以选择：</strong>网格大小（ρ、θ、半径档位的采样间隔）很难选——太粗会把不同模型合并到同一格，太细则让票数分散、峰变弱。</li>
            </ul>
            
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="累加器量化过粗与过细的对比">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="25" width="330" height="165" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="195" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">量化过粗：相邻模型被合并</text>
                  <g stroke="var(--ink-2)" stroke-width="1">
                    <line x1="60" y1="70" x2="330" y2="70"/><line x1="60" y1="110" x2="330" y2="110"/><line x1="60" y1="150" x2="330" y2="150"/>
                    <line x1="120" y1="60" x2="120" y2="170"/><line x1="210" y1="60" x2="210" y2="170"/><line x1="290" y1="60" x2="290" y2="170"/>
                  </g>
                  <rect x="120" y="70" width="90" height="40" fill="var(--deck-accent)" fill-opacity=".3" stroke="var(--deck-accent)" stroke-width="1.3"/>
                  <text x="195" y="195" fill="var(--ink-2)" text-anchor="middle">两个邻近峰被并进同一大格</text>
                  <rect x="410" y="25" width="330" height="165" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="575" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">量化过细：票数分散、峰变弱</text>
                  <g stroke="var(--ink-2)" stroke-width="0.8">
                    <line x1="430" y1="70" x2="720" y2="70"/><line x1="430" y1="100" x2="720" y2="100"/><line x1="430" y1="130" x2="720" y2="130"/><line x1="430" y1="160" x2="720" y2="160"/>
                    <line x1="470" y1="60" x2="470" y2="170"/><line x1="510" y1="60" x2="510" y2="170"/><line x1="550" y1="60" x2="550" y2="170"/>
                    <line x1="590" y1="60" x2="590" y2="170"/><line x1="630" y1="60" x2="630" y2="170"/><line x1="670" y1="60" x2="670" y2="170"/>
                  </g>
                  <g fill="var(--deck-accent)" fill-opacity=".35">
                    <rect x="505" y="95" width="18" height="18"/><rect x="545" y="125" width="18" height="18"/><rect x="585" y="95" width="18" height="18"/>
                  </g>
                  <text x="575" y="195" fill="var(--ink-2)" text-anchor="middle">同一模型的票散落到多个小格</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-12 量化两难：网格过粗会合并不同模型，过细则票数分散、峰不突出（依课件原理重绘）。</p>
            </figure>
            <h3>5.4.3 实用技巧与参数选择</h3>
            <p>课件给出的实用技巧可以按投票流程的顺序理解：</p>
            <ul>
              <li><strong>先减少无关标记：</strong>投票前尽量只保留强边缘、可靠边缘，降低杂波进入累加器的机会（例如先做梯度幅值阈值化、Canny 边缘筛选）；</li>
              <li><strong>选择合适的网格离散化：</strong>根据预期模型的尺寸和角度范围设定 ρ、θ、半径档位；分辨率并非越细越好，要兼顾票数集中度；</li>
              <li><strong>为邻居格子也投票：</strong>对累加器做平滑（邻域共享票数），缓解量化造成的峰割裂；</li>
              <li><strong>利用边缘方向减少参数：</strong>用梯度方向约束投票范围，降低累加器维度与计算量；</li>
              <li><strong>投票时保留标签：</strong>记录每个格子收到了哪些点的票，便于回溯「哪些点投给了获胜的峰」，也便于做归属判断与后处理。</li>
            </ul>
            
            <p class="src-ai">与另一类鲁棒拟合方法对照：RANSAC 反复随机抽样最小子集拟合模型、用内点数量评分；霍夫则让所有点各自为兼容模型投票，在参数空间找峰。两者都能容忍外点，但霍夫天然支持一轮投票并行检出多个实例，代价是参数维度升高时的累加器存储与计算开销。后续讲次会接触 RANSAC，可对照理解两者在「如何利用一致证据」上的异同。</p>
            <p class="src-ai">参数选择上的经验是：先根据场景预期确定模型参数的取值范围（如直线角度范围、圆半径区间），再在范围内设置网格；网格间隔应使一个真实模型的支持点能落到相邻一两格内。若检出结果把不同模型挤在一起，就把网格放粗或合并邻近峰；若峰零散虚弱，则适当加密网格并配合邻域平滑，而不是一味调大投票阈值。</p>
            <p class="src-ai">投票阈值一般按支持点数量设定：真实模型的支持点数明显高于杂波背景，阈值可取背景票数与目标峰之间的中间位置；同时保留票数第二、第三的邻近峰做对比，防止把单个强杂波点形成的小峰误判为目标。阈值过高会漏掉被遮挡的短边，过低则输出大量伪直线，实际调试应结合检出线段的长度与连续性一起判断。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">边界与失效场景</p><p>当模型参数很多、边缘点很稀疏，或画面中存在大量偶然共线的杂波时，霍夫变换容易漏检或误检；此时通常需要与梯度方向约束、邻域平滑、峰后处理（阈值、非极大抑制、线段/圆弧长度验证）配合。霍夫投票给出的是候选模型，最终是否成立仍要回到图像空间验证支持点的数量与分布。</p></div>
            <p class="src-ai">把复杂度按参数维度汇总：直线与固定半径圆是二维累加器，更新量约为 N × 档位；半径未知的圆是三维累加器，更新量约为 N × 半径档位 × 方向采样；参数再多时，纯投票方案在内存和时间上都不再划算，这也是实际系统常引入方向约束、抽样或学习式方法的原因。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="霍夫变换与 RANSAC 流程对比：投票累计与抽样拟合内点评分">
                <g style="font-family:var(--font)" font-size="12">
                  <rect x="30" y="25" width="330" height="195" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="195" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">霍夫变换：投票累计</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.1">
                    <rect x="90" y="65" width="210" height="30" rx="6"/>
                    <rect x="90" y="105" width="210" height="30" rx="6"/>
                    <rect x="90" y="145" width="210" height="30" rx="6"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="195" y="84">全部边缘点各自投票</text>
                    <text x="195" y="124">累加器一致聚成峰</text>
                    <text x="195" y="164">峰解码为模型实例</text>
                  </g>
                  <path d="M 195 95 v 8" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <path d="M 195 135 v 8" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <text x="195" y="198" fill="var(--ink-2)" text-anchor="middle">一轮投票可并行检出多个实例</text>
                  <rect x="400" y="25" width="330" height="195" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="565" y="48" fill="var(--ink)" text-anchor="middle" font-weight="700">RANSAC：抽样拟合内点</text>
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.1">
                    <rect x="460" y="65" width="210" height="30" rx="6"/>
                    <rect x="460" y="105" width="210" height="30" rx="6"/>
                    <rect x="460" y="145" width="210" height="30" rx="6"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="565" y="84">随机抽最小子集拟合</text>
                    <text x="565" y="124">统计内点数量与误差</text>
                    <text x="565" y="164">达标保留，反复迭代</text>
                  </g>
                  <path d="M 565 95 v 8" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <path d="M 565 135 v 8" stroke="var(--ink-2)" stroke-width="1.3" fill="none"/>
                  <text x="565" y="198" fill="var(--ink-2)" text-anchor="middle">靠反复抽样估计单模型，多实例需多次运行</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-20 霍夫与 RANSAC 流程对比：前者让所有点投票累计，后者抽样拟合并用内点评分（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">实际排查检出失败时，可按顺序检查：边缘是否可靠（强边缘被阈值滤掉、杂波过多）→ 网格量化是否合理（峰被合并或打散）→ 阈值与非极大抑制是否过严 → 候选模型回到图像空间是否有足够支持点。多数漏检或误检都能在这几个环节定位，而不是简单调大投票阈值。</p>
            <h3>5.4.4 与前后讲联系及典型应用</h3>
            <p class="src-ai">霍夫变换处在「低级视觉 → 中级视觉」的衔接位置：前面的滤波、梯度、边缘检测提供可投票的特征；本讲把特征组织成直线、圆等整体模型；后续的分割与分组会继续讨论如何把边缘和区域聚合成物体，局部不变特征与立体视觉则在更复杂的观测条件下做匹配与拟合。课件中出现的应用例子包括车道线与操场标线检测、硬币（便士、25 美分硬币）按半径分组检测、虹膜检测等；工业中常见的量具定位、零件圆孔检测、文档边线矫正，也都沿用直线或圆霍夫的思路。</p>
            <div class="src-block src-ai"><ul>
              <li><strong>直线类应用：</strong>车道线与道路边线检测、操场标线、文档纸张边线矫正、建筑与量具的直线轮廓定位；</li>
              <li><strong>圆类应用：</strong>硬币与零件圆孔计数定位、瞳孔/虹膜等面部圆形特征检测、量具与容器的圆形边界识别；</li>
              <li><strong>任意形状：</strong>广义霍夫用于模板已知的零件、字符与固定目标定位；局部碎片投票则用于姿态、尺度变化较大的目标检测。</li>
            </ul></div>
            <p class="src-ai">选型时可以按证据分布判断：边缘点多、需要一次找出多个同类模型，霍夫投票更直接；模型结构简单、外点比例高，RANSAC 抽样拟合往往更省内存；参数维度很高时，两者都需要结合方向约束或学习式方法，纯几何投票只作为其中一步。</p>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>优点：独立投票抗遮挡、对噪声有鲁棒性、一轮可检测多个实例；</li>
              <li>缺点：复杂度随参数维度增长、可能产生伪峰、量化网格难以选择；</li>
              <li>技巧：先筛强边缘、选好网格、累加器平滑、方向约束、保留投票标签；</li>
              <li>霍夫给出候选模型，成立与否要回到图像空间验证支持证据。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv5-selfcheck',
      heading: '5.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <p class="src-ai">本讲围绕「证据如何支持模型」展开：拟合把局部边缘点关联到显式参数模型；投票把枚举特征子集的组合搜索转化为参数空间找峰；霍夫变换在直线、圆、任意形状上分别用二维、三维或位移表完成投票。下面通过自测题检验理解。</p>
            <p class="src-ai">复习时可以抓住三条主线：一是图像空间与参数空间的对偶——点对应参数曲线，共线点对应曲线交点；二是参数维度决定累加器规模——直线二维、圆三维、椭圆五维，参数越多纯投票代价越高；三是投票结果必须回图像空间验证——高票峰只是候选，遮挡、杂波与量化都可能产生伪峰，需要支持点数、连续性与后处理筛选。容易混淆的地方是把参数空间的峰当成图像上的点，以及在半径未知时误用二维累加器；答题时先确认模型参数个数，再确定累加器维度。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 150" role="img" aria-label="本讲流程小结：边缘点投票到累加器峰再解码为模型实例">
                <g style="font-family:var(--font)" font-size="12">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="30" y="50" width="150" height="56" rx="10"/>
                    <rect x="305" y="50" width="150" height="56" rx="10"/>
                    <rect x="580" y="50" width="150" height="56" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="105" y="74">边缘点集</text>
                    <text x="380" y="74">累加器投票</text>
                    <text x="655" y="74">模型实例</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle">
                    <text x="105" y="92">梯度 / Canny 得到</text>
                    <text x="380" y="92">参数空间找峰</text>
                    <text x="655" y="92">直线 · 圆 · 任意形状</text>
                  </g>
                  <path d="M 188 78 h 104" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M 285 72 l 8 6 l -8 6" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M 463 78 h 104" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M 560 72 l 8 6 l -8 6" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-13 本讲主线：边缘证据经投票在参数空间聚峰，再解码为图像中的模型实例（依课件原理重绘）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="直线、圆、广义霍夫三类模型的参数维度对照">
                <g style="font-family:var(--font)" font-size="12">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="30" y="30" width="210" height="120" rx="10"/>
                    <rect x="275" y="30" width="210" height="120" rx="10"/>
                    <rect x="520" y="30" width="210" height="120" rx="10"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-weight="700">
                    <text x="135" y="58">直线霍夫</text>
                    <text x="380" y="58">圆霍夫</text>
                    <text x="625" y="58">广义霍夫</text>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle">
                    <text x="135" y="88">ρ、θ 两个参数</text>
                    <text x="135" y="112">累加器二维</text>
                    <text x="380" y="88">a、b、r 三个参数</text>
                    <text x="380" y="112">累加器三维</text>
                    <text x="625" y="88">边界点位移向量表</text>
                    <text x="625" y="112">按方向分桶投票</text>
                  </g>
                  <text x="380" y="175" fill="var(--ink-2)" text-anchor="middle">参数越多，累加器维度与投票更新量越高</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 5-21 三类模型参数维度对照：直线二维、圆三维、广义霍夫用位移表表达任意形状（依课件原理重绘）。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>为什么直线的 (m, b) 参数化无法表示垂直线？极坐标参数化 ρ = x·cosθ + y·sinθ 是怎样解决这一问题的？</li>
              <li>边缘点 A=(0, 2)、B=(2, 2)、C=(4, 2) 共线。请在 (m, b) 参数空间写出三点对应的直线方程，并求出交点；再用 θ = 90° 的极坐标参数化计算三点的 ρ 值，验证它们落到同一格。</li>
              <li>半径未知的圆霍夫使用几维累加器？设边缘点 N 个、半径档位 R 个、方向采样 K 个，投票更新的大致量级是多少？利用梯度方向为什么能降低计算量？</li>
              <li>广义霍夫变换与直线/圆霍夫在建模方式上有何不同？离线建表与在线投票分别做什么？为什么说它默认假设只有平移？</li>
              <li>图像宽 640、高 480，θ 按 1° 一档、ρ 按像素一档，估算直线霍夫累加器的格子数量级（对角线按整数估算）。</li>
              <li>椭圆有哪几个自由参数？为什么直接在完整五维空间做椭圆霍夫的计算量远大于直线霍夫？</li>
              <li>累加器出现一个票数很高的峰，是否就一定对应真实物体？检出后还需要哪些后处理验证？</li>
              <li>广义霍夫在目标发生旋转或尺度变化时为什么容易漏检？要弥补需要在参数空间中增加什么？</li>
            </ol></div>
            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>垂直线的斜率为无穷大，在 y = mx + b 中没有有限的 m 可表示。极坐标参数化用法线距离 ρ 与法线夹角 θ 描述直线，方程 ρ = x·cosθ + y·sinθ 对任意朝向的直线都有有限参数，竖直边线也能被正常表示。</li>
              <li>(m, b) 空间：三点对应 b = −0·m + 2、b = −2m + 2、b = −4m + 2，联立得 m = 0、b = 2，即直线 y = 2。极坐标 θ = 90° 时 cos90° = 0、sin90° = 1，ρ_A = 2、ρ_B = 2、ρ_C = 2，三点落到 (ρ = 2, θ = 90°) 同一格，票数 3。</li>
              <li>半径未知时使用三维累加器 H[a, b, r]，更新量级约为 N·R·K。边缘点的梯度方向指向圆心（或背离圆心），把投票限制在梯度方向所在的射线上，不必遍历整周方向，可减少方向采样带来的计算量；固定半径时则降为二维 (a, b) 累加器。</li>
              <li>直线/圆霍夫依赖解析方程（两点定线、圆心半径定圆）；广义霍夫不依赖解析方程，而是用边界点相对参考点的位移向量定义任意形状。离线阶段按梯度方向 θ 建立位移表 r = a − pᵢ；在线阶段用边缘点的梯度方向查表，把位移投到候选参考点上，票数集中处即模型位置。若目标可能旋转或缩放，需要把旋转角、缩放比也加入参数空间；不加这些参数时，算法默认模型只发生平移、方向与尺度固定。</li>
              <li>对角线 D = √(640² + 480²) = √640000 = 800；θ 共 180 档，ρ 取 0～800 共 801 档，累加器格子约为 180 × 801 ≈ 14.4 万。实际网格还可按角度或半径范围进一步收窄。</li>
              <li>椭圆参数为中心 (x₀, y₀)、长半轴 a、短半轴 b、朝向角 θ，共五个；五维累加器的格子数随五个方向档位相乘，存储与投票更新量远大于二维直线累加器，因此实际椭圆检测多结合梯度方向与边缘配对约束。</li>
              <li>不一定。偶然共线的短线段或杂波也可能凑出高票伪峰；需要做邻域非极大抑制，核对支持点数、线段或圆弧的长度与连续性，并回到图像空间检查支持点的分布是否合理，再决定是否保留该模型。</li>
              <li>位移表按模板方向与尺度记录，目标旋转或缩放后，新边缘方向与位移向量不再匹配，查表投不出正确参考点；需要把旋转角、缩放比也加入参数空间（或按方向、尺度分别建表），代价是累加器维度继续升高。</li>
            </ol></div>
            <h3>拓展阅读与动手练习</h3>
            <div class="src-block src-ai"><ul>
              <li>OpenCV 官方文档：<a href="https://docs.opencv.org/4.x/">docs.opencv.org/4.x</a>，可查阅 imgproc 模块中的 HoughLinesP（概率直线霍夫）与 HoughCircles（圆霍夫）函数说明与参数含义。</li>
              <li>教科书：Rick Szeliski《Computer Vision: Algorithms and Applications》配套站点 <a href="https://szeliski.org/Book/">szeliski.org/Book</a>，拟合与霍夫变换相关章节可作为本讲的延伸阅读。</li>
              <li>维基百科条目：<a href="https://en.wikipedia.org/wiki/Hough_transform">Hough transform</a>，介绍直线/圆霍夫的历史、参数化变体与实现细节。</li>
              <li>动手练习：按课件作业要求，编写霍夫变换检测图像中直线的伪代码并注释重要步骤；简述霍夫变换检测圆的原理。可在 OpenCV 示例图像上观察 HoughLinesP 的阈值、最小线段长度、间隙参数对检出线段的影响。</li>
            </ul></div>
            <p><strong>课程作业（课件 L5 第 67 页）：</strong>编写霍夫变换实现图像中直线检测的伪代码，重要步骤加注；简述霍夫变换实现图像中圆检测的原理。</p>`,
        },
      ],
    },
  ],
};

export default ch5;
