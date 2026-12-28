/* 第 6 讲 分割与分组 —— 依据「lecture 6 segmentation 中文（2024.11.27）」扩充整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch6: GenChapter = {
  id: 'deck6',
  no: '第6讲',
  title: '分割与分组',
  subtitle: '格式塔原则 · K-means 与 EM · 均值漂移 · 图割与归一化割',
  lede:
    '<p>分割与分组要回答的是：哪些像素属于同一个整体？这既是视觉问题，也是聚类问题。本讲先从人类感知的格式塔原则出发，说明「相似、接近、连续」等线索如何让人把零散元素看成一个整体；然后介绍三种自下而上的聚类分割方法——K-means、EM 与均值漂移，以及把图像看成图、用归一化割做全局划分的方法。与上一讲霍夫变换拟合显式模型不同，本讲面对的是没有固定形状、边界靠「相似性」决定的区域问题。</p>',
  toc: [
    { id: 'sec-mv6-gestalt', text: '6.1 分组问题与格式塔原则', level: 2 },
    { id: 'sec-mv6-kmeans', text: '6.2 K-means 聚类分割', level: 2 },
    { id: 'sec-mv6-em', text: '6.3 EM 与均值漂移', level: 2 },
    { id: 'sec-mv6-graph', text: '6.4 图割与归一化割', level: 2 },
    { id: 'sec-mv6-self', text: '6.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv6-gestalt',
      heading: '6.1 分组问题与格式塔原则',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>6.1.1 什么是视觉分组</h3>
            <p>上一讲的拟合问题是：给定一堆边缘点，判断它们属于哪条直线、哪个圆或哪个已知形状，模型的参数形式是预先给定的。本讲的问题更一般：图像里并没有固定的模型方程，我们要做的是把零散的像素、边缘或局部描述<strong>收集成属于同一组的特征</strong>，得到一个紧凑描述图像关键部分的中间表示。这就是<strong>视觉分组（grouping）</strong>，在图像处理中常称为<strong>分割（segmentation）</strong>。</p>
            <p>分组在视觉系统的上层到处可见：在一张静态图像上确定若干连贯区域；在一段视频里把帧分组为一个个镜头；把前景物体与背景分开；或者在对象级别上把同属于一个物体的部件归并到一起。分组的产物是一种<strong>中间表示</strong>：它不再是逐像素的原始信号，而是用若干区域及其属性来紧凑地描述图像关键部分，供后续识别、检索或编辑使用。下图给出的是一组典型的图像分组结果，黄色轮廓把画面切成若干有意义的区域，人眼看过去会自然地沿着轮廓把人物、山体、建筑等各自看成整体。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/berkeley-segmentation-grid.jpg" alt="一组图像分割结果示例：黄色轮廓在每幅画面上标出被归为同一区域的像素" loading="lazy">
              <p class="fig-cap">图 6-1 视觉分组的典型结果：黄色轮廓标出各连贯区域（原课件 L6 第 13 页）</p>
            </figure>
            <p>分组有两条方向相反的技术路线。<strong>自上而下</strong>的路线认为：像素属于同一组，是因为它们来自同一个物体——先有物体类别或模型假设，再用假设去解释图像；<strong>自下而上</strong>的路线认为：像素属于同一组，是因为它们看起来相似——先比较局部外观，再把相似的部分聚到一起。本讲后面的 K-means、均值漂移、图割都属于自下而上的方法。</p>
            <p>分组还有一个实际困难：<strong>成功很难衡量</strong>。什么是「有趣」的区域，取决于具体应用——识别车牌只需要切出车辆轮廓，医学影像分割需要精确到器官边界，视频摘要只需要把镜头分开。同一张图可以有多种同样合理的分组，因此评价分割结果时往往要结合下游任务，而不是只看像素标签是否一致。</p>
            <p>分割的直观目标是把图像划分成若干连贯的「对象」区域：理想结果应把属于同一物体的像素圈在一起，背景与物体分开。把同一幅图交给不同的人标注，边界位置不会完全重合，但大体上能圈出相近的对象轮廓；算法分割通常以这种人类标注作为参照来衡量好坏。下图是一幅照片对应的人眼标注轮廓，线条沿人物、车体与背景的边界闭合。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/human-segmentation-contours.jpg" alt="人眼在照片上标注出的对象边界轮廓线" loading="lazy">
              <p class="fig-cap">图 6-11 人类标注的分割边界：轮廓沿人物与背景闭合（原课件 L6 第 26 页）</p>
            </figure>
            <div class="callout key">
              <p class="callout-h">本节要点</p>
              <ul>
                <li>分组目标：收集同组特征，形成紧凑的中间表示；</li>
                <li>两条路线：自上而下（来自同一物体）与自下而上（看起来相似）；</li>
                <li>分组质量依赖应用场景，没有脱离任务的绝对标准答案。</li>
              </ul>
            </div>
            <h3>6.1.2 格式塔：整体大于部分之和</h3>
            <p>人类视觉凭什么一眼就把元素分成组？心理学家从<strong>格式塔（Gestalt）</strong>理论给出了答案。Gestalt 一词意为「整体、构型」，代表人物包括 Max Wertheimer、Wolfgang Köhler、Kurt Koffka。格式塔的核心主张是：<strong>整体大于各部分之和</strong>，部件之间的关系会产生出单个部件所不具备的新属性。例如视错觉运动：两个光点在不同位置先后快速点亮，人会看到光点在两个位置之间来回移动——运动感并不存在于任何单个光点里，而是来自两个刺激之间的时间与位置关系。</p>
            <p>心理学家由此总结出一系列使人倾向于把一组元素看成整体的<strong>分组线索（格式塔原则）</strong>，课件中重点出现的有以下五条：</p>
            
              <ul>
                <li><strong>相似性（similarity）</strong>：外观、颜色、亮度或形状相似的元素倾向被归为一组。下图中三只外形、颜色、姿态相近的雁，会被知觉成同一个群体，而背景草地被看成另一组。</li>
                <li><strong>接近性（proximity）</strong>：空间上距离近的元素倾向被归为一组。同样的点集，靠得近的一簇会先被看成一组。</li>
                <li><strong>连续性（continuity）</strong>：沿平滑曲线或直线延续的元素被看成同一整体；遇到遮挡时，视觉系统会自动把被遮住的部分续上，形成对遮挡的合理解释。</li>
                <li><strong>共同命运（common fate）</strong>：一起运动、变化方向相同的元素被归为一组，例如同向移动的鸟群、在波浪中同时起伏的水面；静止时混在一起的元素，一旦运动方向一致就会被知觉分开。</li>
                <li><strong>对称性（symmetry）</strong>：对称的结构容易被看成一个完整整体，例如成对的五官、镜像排列的图案；不对称的零碎残片则不容易被当作同一物体。</li>
              </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch6/goose-similarity.jpg" alt="三只外观相似的加拿大雁低头啄食，被知觉归为同一组" loading="lazy">
              <p class="fig-cap">图 6-2 相似性线索：外观一致的雁形成群体知觉（原课件 L6 第 19 页）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="相似性、接近性、连续性三条格式塔线索示意" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <text x="28" y="30" fill="var(--ink)" font-weight="700" font-size="14">相似性</text>
                  <g fill="var(--deck-accent)">
                    <circle cx="60" cy="70" r="8"/><circle cx="95" cy="70" r="8"/><circle cx="130" cy="70" r="8"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <circle cx="60" cy="105" r="8"/><circle cx="95" cy="105" r="8"/><circle cx="130" cy="105" r="8"/>
                  </g>
                  <text x="28" y="150" fill="var(--ink-2)" font-size="11">同形同色的点各成一组</text>

                  <text x="290" y="30" fill="var(--ink)" font-weight="700" font-size="14">接近性</text>
                  <g fill="var(--ink-2)">
                    <circle cx="310" cy="70" r="7"/><circle cx="326" cy="70" r="7"/><circle cx="342" cy="70" r="7"/>
                    <circle cx="310" cy="100" r="7"/><circle cx="326" cy="100" r="7"/><circle cx="342" cy="100" r="7"/>
                    <circle cx="410" cy="85" r="7"/><circle cx="426" cy="85" r="7"/><circle cx="442" cy="85" r="7"/>
                  </g>
                  <text x="290" y="150" fill="var(--ink-2)" font-size="11">靠得近的点聚成两簇</text>

                  <text x="552" y="30" fill="var(--ink)" font-weight="700" font-size="14">连续性</text>
                  <path d="M 560 110 C 590 60, 630 60, 660 110 S 720 160, 748 110" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <path d="M 560 70 C 590 120, 630 120, 660 70 S 720 20, 748 70" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="5 4"/>
                  <text x="552" y="150" fill="var(--ink-2)" font-size="11">两条曲线各自被看成连续整体</text>

                  <text x="28" y="196" fill="var(--ink-2)" font-size="11.5">这些线索是人类感知的启发式规律；工程上要做的，是把「相似、接近、连续」翻译成可计算的特征与距离。</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-3 相似性、接近性与连续性三条格式塔线索示意（依课件原理重绘）</p>
            </figure>
            <h3>6.1.3 从感知线索到算法特征</h3>
            <p>格式塔原则很有启发性，但直接写成算法并不容易：「看起来相似」到底指什么？课件把这一问题落到<strong>特征空间</strong>上：先为每个像素（或局部窗口）提取一组特征，把它表示成特征空间中的一个点；再在特征空间里做聚类，距离近的点归为一组。这样，相似性就变成了特征空间中的欧氏距离，接近性变成了特征向量中位置分量的差，分组线索就有了可计算的形式。</p>
            <p>可供选择的特征包括：一维的强度（灰度）、三维的颜色（RGB 或 L*u*v*）、二维位置坐标 (x, y)，以及由滤波器组响应组成的纹理特征（可高达二十余维）。选择不同的特征空间，同样的图像会得到不同的分组结果——这一点在 6.2、6.3 节结合具体算法展开。对局部窗口的特征还可以进一步做<strong>纹理摘要量化</strong>：用一组统计量（如梯度方向、滤波响应的均值与直方图）把一片区域的模式压缩成较短的描述，再在这些摘要上分组，使同组特征的归并更紧凑。需要强调的是，格式塔线索只给了「分组的倾向」，并没有给出唯一的算法；后续章节介绍的 K-means、均值漂移、归一化割，本质上都是在特征空间或图结构上实现这些线索的不同方案。</p>
            <p class="src-ai">与前后讲的联系：上一讲的霍夫变换在参数空间投票，回答「点属于哪个已知模型」；本讲在特征空间或图结构上分组，回答「点属于哪片区域」。分割得到的区域，又是后续局部不变特征、立体匹配与目标识别的基本单元——先有区域，才能在区域上统计纹理、匹配视角、发现物体。</p>
            <p>分组在层次上可以逐层进行：先把相邻、相似的小区域聚成大块，再把大块按更高层的关系继续合并，形成一棵由细到粗的区域树；这一自底向上的层次合并与人类先辨部件、再识整体的顺序相吻合。连续性线索在遮挡场景中尤为关键：被前景遮住的物体轮廓不会因为看不见而中断，视觉系统会沿已有边缘平滑地把缺失部分补上，算法分组时也应允许跨过小段遮挡把相似区域连起来。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv6-kmeans',
      heading: '6.2 K-means 聚类分割',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>6.2.1 聚类：在没有标签时找模式</h3>
            <p><strong>聚类（clustering）</strong>属于无监督学习：在未标记的数据中检测模式，需要数据但不需要标签。它在不知道「要找什么」的时候很有用：把电子邮件或搜索结果分组、把客户分成若干类别，以及——本讲关心的——把像素分组为区域。分割可以看成以像素为样本的聚类问题。</p>
            <p>最简单的例子是按强度分组：一张灰度图的直方图上若出现黑、灰、白三个明显的峰，就可以按每个像素的强度离哪个峰最近，把它标成对应的组。直方图上的每个峰代表一个强度聚集的区域，峰之间的低谷就是候选分界。但真实图像往往没有这么简单：直方图上的峰不分明、强度互相交叠，一个像素的灰度可能同时接近两个峰，「哪三个强度是代表组、分界落在哪里」本身就要靠算法求出来。这也正是聚类方法相对于直接阈值化（见第 3 讲二值图像分析）的区别：阈值化是人为给定分界，聚类是从数据分布中自动找出代表中心。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/panda-intensity-cluster.jpg" alt="熊猫灰度图像按强度特征聚类后得到的分区结果" loading="lazy">
              <p class="fig-cap">图 6-4 按强度相似度对像素聚类：灰度相近的区域被归到同一组（原课件 L6 第 47 页）</p>
            </figure>
            <p>聚类面临一个「先有鸡还是先有蛋」的循环：如果已经知道各个簇的中心，就可以把每个点分配给离它最近的中心；反过来，如果已经知道每个点属于哪个簇，就可以用簇内点的平均值求出中心。K-means 用交替迭代来解开这个循环。</p>
            <h3>6.2.2 K-means 算法步骤与目标函数</h3>
            <p>给定 n 个 d 维样本，K-means 随机初始化 k 个聚类中心 c<sub>1</sub>, …, c<sub>k</sub>，然后在两步之间反复迭代：</p>
            
              <ol>
                <li><strong>分配步</strong>：对每个点 p，找离它最近的中心 c<sub>i</sub>，把 p 放入簇 i；</li>
                <li><strong>更新步</strong>：把每个中心 c<sub>i</sub> 移动到它名下所有点的均值（质心）位置；</li>
                <li>若中心已不再变化（或分配不再改变）则停止，否则回到分配步。</li>
              </ol>

            <p>算法优化的目标是<strong>簇内平方误差（SSD）</strong>：</p>
            
              <div class="formula">J = Σ<sub>i=1..k</sub> Σ<sub>p∈簇 i</sub> || p − c<sub>i</sub> ||²</div>

            <p>即每个点到其所属簇中心距离平方的总和。分配步在中心固定时把点分给最近中心，是在固定划分下降低 J；更新步在成员固定时把中心放到质心，是该簇使平方误差最小的位置。两步都不会增大 J，因此算法<strong>总是收敛到某个解</strong>；但 J 是非凸的，收敛解可能是局部极小值，不保证找到全局最小值。</p>
            <div class="src-block src-ai">
              <pre class="code"><code>输入：样本集合 X，簇数 k；初始化中心 c1…ck
重复：
  E 步（分配）：对每个点 p，i = argmin_j ||p − c_j||²，把 p 记入簇 i
  M 步（更新）：对每个簇 i，c_i = 簇 i 内所有点的均值
直到中心不再明显移动 / 分配不再改变
输出：各簇成员与中心</code></pre>
            </div>
            <figure class="fig">
              <svg viewBox="0 0 760 210" role="img" aria-label="K-means 分配步与更新步交替迭代直至收敛" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="70" y="60" width="240" height="80" rx="14" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="190" y="92" fill="var(--ink)" font-weight="700" text-anchor="middle">分配步</text>
                  <text x="190" y="116" fill="var(--ink-2)" text-anchor="middle">每个点归入最近中心</text>
                  <rect x="450" y="60" width="240" height="80" rx="14" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="570" y="92" fill="var(--ink)" font-weight="700" text-anchor="middle">更新步</text>
                  <text x="570" y="116" fill="var(--ink-2)" text-anchor="middle">中心移到簇内点的质心</text>
                  <path d="M 310 100 H 440" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M 440 100 l -9 -4 v8 z" fill="var(--deck-accent)"/>
                  <path d="M 570 140 V 170 H 190 V 146" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M 190 146 l -4 -9 h8 z" fill="var(--ink-2)"/>
                  <text x="380" y="188" fill="var(--ink-2)" text-anchor="middle">反复交替，直到分配不再变化；结果可能是局部极小值</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-5 K-means 的分配—更新交替迭代过程（依课件原理重绘）</p>
            </figure>
            <h3>6.2.3 一个手算算例</h3>
            <p class="src-ai">用一维强度数据验证一轮迭代。样本强度为 1、2、8、9、10、18，取 k = 2，初始中心 c<sub>1</sub> = 2，c<sub>2</sub> = 10。分配时比较 |x − c<sub>1</sub>| 与 |x − c<sub>2</sub>|：</p>
            <div class="src-block src-ai">
              <table class="tbl">
                <thead><tr><th>样本 x</th><th>距 c1=2</th><th>距 c2=10</th><th>分配簇</th></tr></thead>
                <tbody>
                  <tr><td>1</td><td>1</td><td>9</td><td>簇 1</td></tr>
                  <tr><td>2</td><td>0</td><td>8</td><td>簇 1</td></tr>
                  <tr><td>8</td><td>6</td><td>2</td><td>簇 2</td></tr>
                  <tr><td>9</td><td>7</td><td>1</td><td>簇 2</td></tr>
                  <tr><td>10</td><td>8</td><td>0</td><td>簇 2</td></tr>
                  <tr><td>18</td><td>16</td><td>8</td><td>簇 2</td></tr>
                </tbody>
              </table>
            </div>
            <p class="src-ai">更新步：簇 1 = {1, 2}，新中心 = (1+2)/2 = 1.5；簇 2 = {8, 9, 10, 18}，新中心 = (8+9+10+18)/4 = 11.25。用新中心再分配一次：点 8、9、10、18 到 11.25 的距离都小于到 1.5 的距离，1、2 仍归簇 1，分配不再改变，算法收敛。此时簇内平方误差约为：簇 1 为 0.5，簇 2 为 62.75（保留两位小数）。可以看到，那个离群的 18 把簇 2 的中心拉向了自己，这正是 K-means 对异常值敏感的表现。</p>
            <h3>6.2.4 初始化、局限与特征空间选择</h3>
            <p>K-means 是非确定性算法：初始均值由随机决定，而选择什么作为初始均值很重要。糟糕的初始中心可能让算法陷入明显错误的局部最优，例如把两个本来相连的簇劈开、或把两个簇合成一个。常见缓解办法有多次随机初始化取 J 最小者、K-means++ 式的分散初始化等。</p>
            <div class="callout warn">
              <p class="callout-h">易错点与局限</p>
              <ul>
                <li><strong>k 要预先指定</strong>：到底分几个簇，算法本身不会告诉我们；</li>
                <li><strong>对初始中心敏感</strong>：不同初值可能得到不同划分；</li>
                <li><strong>对异常值敏感</strong>：离群点会拉扯簇中心；</li>
                <li><strong>只擅长近似球形的簇</strong>：各簇按最近中心划分，边界是线性的，对非凸、拉长形状无能为力；</li>
                <li><strong>假设均值可以计算</strong>：类别型、无法求平均的特征不适用。</li>
              </ul>
            </div>
            <p>优点则是简单、计算速度快，能收敛到簇内平方误差的局部最小值，是工程上最常用的基准聚类方法。</p>
            <p>在分割应用中，<strong>特征空间的选择决定分组方式</strong>：只用强度是一维；用 RGB 颜色是三维；把位置 (x, y) 加进去，可以区分「颜色相同但空间分离」的两个区域——仅凭强度聚类时，画面上两处同样发黑的区域会被并到一起，加入位置分量后才能把它们分开；用滤波器组响应（如 24 维）则按纹理相似度分组。下图是斑马图像的两种对照：按纹理区域分组能条纹与背景分开，按颜色区域分组则得到另一套划分。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/zebra-texture-color-regions.jpg" alt="斑马图像按纹理区域与按颜色区域得到的两套分割对照" loading="lazy">
              <p class="fig-cap">图 6-5 纹理特征与颜色特征给出的不同分组结果（原课件 L6 第 55 页）</p>
            </figure>
            <p>值得注意的是，<strong>按强度聚类得到的结果不一定在空间上连成一片</strong>：画面上两处同样发黑的区域，若只看灰度会被并到同一个簇，即使它们在图像上相距很远。把位置 (x, y) 作为特征分量加入后，特征向量同时编码了相似度与接近度，颜色相同但空间分离的两块区域才能被分成不同部分。位置分量的权重需要权衡：权重过大，区域会被切成许多碎块；权重过小，空间分离的同色区域又被合并。</p>
            <p>但仅凭颜色、亮度、位置仍不足以区分所有区域：藏在落叶中的鹿、斑驳树皮上的昆虫，颜色与背景高度接近，仅凭外观像素无法分辨。这时需要纹理特征：用一组不同方向、不同尺度的滤波器（如 24 个滤波器组成的滤波器组）响应作为特征，统计局部窗口内的模式，再在纹理特征空间上聚类。这也是课件先讲强度/颜色聚类、再讲纹理摘要量化的原因：特征越强，可分性越好。</p>
            <p>纹理特征的提取通常借助一组滤波器组：在每个局部窗口内统计不同方向、不同尺度滤波响应的均值或平方响应，再把窗口响应汇总成一个特征向量。把相近的响应向量聚成若干代表码字，就得到纹理基元（texton）；每个像素或窗口被指派到最近的基元，形成纹理基元图（texton map），区域之间的纹理差异在基元编号上体现出来。这一思路来自 Malik、Belongie、Leung 与 Shi 的纹理分割工作（IJCV 2001）。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/texton-index-map.jpg" alt="纹理基元图：像素按最近纹理基元编号着色" loading="lazy">
              <p class="fig-cap">图 6-12 纹理基元图：相近滤波响应聚成基元并编号着色（原课件 L6 第 54 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch6/deer-camouflage.jpg" alt="卧在落叶中的鹿，毛色与枯叶背景高度接近" loading="lazy">
              <p class="fig-cap">图 6-13 落叶中的鹿与背景颜色接近，仅凭颜色亮度难以分开（原课件 L6 第 51 页）</p>
            </figure>
            <div class="src-block src-ai">
              <pre class="code"><code>import cv2, numpy as np
img = cv2.imread("scene.jpg")
Z = img.reshape((-1, 3)).astype(np.float32)
criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
K = 3
ret, labels, centers = cv2.kmeans(Z, K, None, criteria, 5, cv2.KMEANS_PP_CENTERS)
centers = centers.astype(np.uint8)
out = centers[labels.flatten()].reshape(img.shape)</code></pre>
            </div>
            <p class="src-ai">补充两类 K-means 容易失败的形状：一是非凸或环状簇，最近中心的线性边界无法把弯月形、环形点圈在一起；二是大小悬殊的簇，点数少的簇会被大簇的质心拉偏。缓解初始化的常见做法是 K-means++：先随机选第一个中心，之后每个新中心按与已有中心距离平方成正比的概率选取，使初始中心尽量分散，再配合多次运行取簇内平方误差最小的划分。</p>
            <p class="src-ai">特征分量的量纲也需要处理：强度、颜色分量与位置坐标取值范围差别很大，直接求欧氏距离会被取值范围大的分量主导。工程上常先对各分量做归一化（减均值、除标准差），或在颜色维度与空间维度上分别加权；选用 L*u*v* 颜色空间也是因为其距离与人眼感知的颜色差异更接近，比 RGB 更适合作为聚类特征。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv6-em',
      heading: '6.3 EM 与均值漂移',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>6.3.1 概率聚类与高斯混合模型</h3>
            <p>K-means 是一种<strong>硬分配</strong>：每个点要么属于这个簇，要么属于那个簇。它回答不了两个概率问题：点 x 属于簇 m 的概率是多少？每个簇本身是什么形状？<strong>概率聚类</strong>把每个簇看成一个高斯密度函数，用高斯混合模型（Gaussian Mixture Model，GMM）描述数据。</p>
            <p>一个含 k 个簇的 GMM 由三组参数决定：混合权重 π<sub>k</sub>（各簇占比，Σπ<sub>k</sub> = 1）、均值 μ<sub>k</sub>、协方差 Σ<sub>k</sub>（决定簇的椭球形状与朝向）。样本 x<sub>n</sub> 属于簇 k 的后验概率（责任度）由贝叶斯公式给出：</p>
            
              <div class="formula">r<sub>nk</sub> = π<sub>k</sub>·N(x<sub>n</sub> | μ<sub>k</sub>, Σ<sub>k</sub>) / Σ<sub>j</sub> π<sub>j</sub>·N(x<sub>n</sub> | μ<sub>j</sub>, Σ<sub>j</sub>)</div>

            <p>其中 N(x | μ, Σ) 是多元高斯密度。EM（期望最大化）算法交替两步求解：<strong>E 步</strong>在参数固定时计算每个点属于各簇的责任度（软分配）；<strong>M 步</strong>按责任度加权更新各簇的均值、协方差与混合权重，使给定簇归属下的期望对数似然最大化。</p>
            <p class="quiz-note src-ai"><strong>补全说明（GMM/EM）：</strong>原课件与旧稿只说 M 步“更新均值、协方差”，省略了混合权重 π<sub>k</sub> 与责任度加权，容易误读为 K-means 的简单概率化。完整写法为 <code>r_nk=π_k·N(x_n|μ_k,Σ_k) / Σ_j π_j·N(x_n|μ_j,Σ_j)</code>，M 步按 <code>Σ_n r_nk</code> 加权更新 π<sub>k</sub>、μ<sub>k</sub> 与 Σ<sub>k</sub>。参见 <a href="https://doi.org/10.1007/978-0-387-45528-0">Bishop《Pattern Recognition and Machine Learning》(2006)</a> 第 9 章。</p>
            <p class="src-ai">M 步的加权更新可以写成：簇 k 的新均值为 μ<sub>k</sub> = (Σ<sub>n</sub> r<sub>nk</sub> x<sub>n</sub>) / (Σ<sub>n</sub> r<sub>nk</sub>)，混合权重 π<sub>k</sub> = (Σ<sub>n</sub> r<sub>nk</sub>) / n，协方差则用同样的责任度作为权重估计各簇的散布。责任度高的点对该簇参数影响大，责任度低的点影响小；这与 K-means 把点硬性归入一簇、中心只由簇内点决定的做法形成对照。EM 的目标是最大化数据在 GMM 下的似然（可加上对数避免下溢），E 步固定参数估计归属，M 步固定归属估计参数，两步交替直至似然不再明显上升。</p>
            <p class="src-ai"><strong>手算算例</strong>：一维两簇，等权重 π<sub>1</sub> = π<sub>2</sub> = 0.5，μ<sub>1</sub> = 2，μ<sub>2</sub> = 9，同方差 σ² = 4，观察点 x = 5。高斯密度前面的归一化常数两簇相同，可以约去，只需比较指数部分：</p>
            <div class="src-block src-ai">
              <div class="formula">簇 1：exp(−(5−2)² / 8) = exp(−1.125) ≈ 0.325；簇 2：exp(−(5−9)² / 8) = exp(−2) ≈ 0.135</div>
            </div>
            <p class="src-ai">于是责任度 r<sub>1</sub> = 0.325 / (0.325 + 0.135) ≈ 0.707，r<sub>2</sub> ≈ 0.293：该点以约七成把握属于簇 1，而不是被硬性划给某一簇。M 步再把这种「归属把握」作为权重，参与中心与形状参数的更新。</p>
            <p class="src-ai">与 K-means 的关系：K-means 可以看成 GMM 的极限情形——分配是硬的（责任度取 0/1）、各簇等权重、协方差各向同性且各簇尺寸相同。EM 更灵活，能得到椭球形状的簇与软归属，但同样需要预先指定簇数 k，且对初始化与初值仍敏感。</p>
            <p class="src-ai">EM 的失效场景值得注意：若某簇分到的点过少，估计出的协方差矩阵可能接近奇异，高斯密度在该方向上失控；若两个高斯的协方差不受约束，还可能出现一个簇吞并另一个簇的退化。实践中常限制协方差形式（如对角阵或共享各向同性方差）、多次初始化取似然更高者，并借助 BIC 之类的准则辅助选择簇数 k。与 K-means 一样，EM 也不保证似然达到全局最大。</p>
            <p class="src-ai">再看一次 M 步的数值更新（简化为一维两簇、两点）。沿用前面 μ<sub>1</sub> = 2、μ<sub>2</sub> = 9、σ² = 4，除点 x = 5 外再取点 x = 7。按 E 步责任度公式：x = 7 到两簇的指数项分别为 exp(−25/8) ≈ 0.044 与 exp(−4/8) ≈ 0.607，故 r<sub>1</sub> ≈ 0.068、r<sub>2</sub> ≈ 0.932。M 步按责任度加权更新均值：</p>
            <div class="src-block src-ai">
              <div class="formula">μ<sub>1</sub>′ = (0.707·5 + 0.068·7) / (0.707 + 0.068) ≈ 5.17；μ<sub>2</sub>′ = (0.293·5 + 0.932·7) / (0.293 + 0.932) ≈ 6.52</div>
            </div>
            <p class="src-ai">两点都被两簇按把握程度共享，新中心是两侧责任度加权的折中；下一轮 E 步再用更新后的 μ、Σ 重新计算责任度，如此交替。对比 K-means：这里点 7 不会被硬性判给簇 2，而是带约 7% 的责任度留在簇 1 中。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="GMM 两个高斯簇在重叠区混合，点的责任度按两簇密度加权" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <text x="180" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">两个高斯簇的重叠区</text>
                  <path d="M 60 170 C 100 170, 110 80, 150 80 C 190 80, 200 170, 240 170" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <path d="M 180 170 C 220 170, 230 80, 270 80 C 310 80, 320 170, 360 170" fill="none" stroke="var(--ink-2)" stroke-width="1.8"/>
                  <line x1="60" y1="170" x2="360" y2="170" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="150" y="195" fill="var(--deck-accent)" text-anchor="middle">簇 1</text>
                  <text x="270" y="195" fill="var(--ink-2)" text-anchor="middle">簇 2</text>
                  <text x="210" y="115" fill="var(--ink-2)" text-anchor="middle">重叠区：责任度混合</text>

                  <text x="560" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">点 x = 5 的软分配</text>
                  <rect x="470" y="70" width="180" height="34" rx="6" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <rect x="470" y="70" width="127" height="34" rx="6" fill="var(--deck-accent)" fill-opacity="0.85"/>
                  <text x="533" y="92" fill="var(--ink)" text-anchor="middle" font-weight="700">r1 ≈ 0.71</text>
                  <text x="620" y="92" fill="var(--ink-2)" text-anchor="middle">r2 ≈ 0.29</text>
                  <text x="560" y="140" fill="var(--ink-2)" text-anchor="middle">责任度即归属概率，E 步计算、M 步加权更新</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-14 GMM 软分配：重叠区的点按两簇密度得到责任度（依课件原理重绘）</p>
            </figure>
            <h3>6.3.2 均值漂移：沿密度爬坡找模式</h3>
            <p>K-means 与 EM 都要求预先给定簇数 k。<strong>均值漂移（Mean Shift）</strong>则在特征空间中寻找密度的局部最大值（模式，mode），把趋向同一峰值的点归为一簇，不需要先指定有多少簇。它是一种通用的、基于密度的聚类分割技术（Comaniciu &amp; Meer, PAMI 2002）。</p>
            <p>算法直觉：在特征空间里放一个搜索窗（窗口大小即带宽），计算窗口内所有数据点的质心；把窗口中心移到这个质心；再在新位置算质心、再移动，重复直到窗口不再明显移动。每一步从当前中心指向质心的向量就是<strong>均值漂移向量</strong>。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/luv-color-feature-space.jpg" alt="彩色街景图像与其 L*u*v* 颜色特征空间中的点云分布" loading="lazy">
              <p class="fig-cap">图 6-6 图像像素映射到 L*u*v* 颜色特征空间，点云的密集区就是待找的模式（原课件 L6 第 60 页）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="均值漂移：窗口中心沿漂移向量逐步移向密度峰值" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <ellipse cx="380" cy="130" rx="150" ry="80" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <g fill="var(--ink-2)">
                    <circle cx="300" cy="120" r="4"/><circle cx="330" cy="150" r="4"/><circle cx="360" cy="110" r="4"/>
                    <circle cx="420" cy="140" r="4"/><circle cx="450" cy="120" r="4"/><circle cx="470" cy="150" r="4"/>
                    <circle cx="340" cy="170" r="4"/><circle cx="410" cy="170" r="4"/>
                  </g>
                  <circle cx="250" cy="170" r="26" fill="none" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="5 4"/>
                  <circle cx="250" cy="170" r="5" fill="var(--ink-2)"/>
                  <circle cx="300" cy="150" r="5" fill="var(--deck-accent)"/>
                  <path d="M 255 168 L 295 152" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M 295 152 l -9 -2 l 3 8 z" fill="var(--deck-accent)"/>
                  <circle cx="380" cy="120" r="26" fill="none" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="5 4"/>
                  <path d="M 305 148 L 375 124" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M 375 124 l -9 -2 l 3 8 z" fill="var(--deck-accent)"/>
                  <circle cx="380" cy="120" r="6" fill="var(--deck-accent)"/>
                  <text x="180" y="210" fill="var(--ink-2)" text-anchor="middle">起点窗口</text>
                  <text x="300" y="190" fill="var(--ink-2)" text-anchor="middle">质心</text>
                  <text x="430" y="90" fill="var(--ink)" text-anchor="middle">收敛到密度峰值（模式）</text>
                  <text x="380" y="245" fill="var(--ink-2)" text-anchor="middle">所有轨迹通向同一峰值的点构成一个簇，该峰值的影响范围称为吸引盆</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-7 均值漂移过程：窗口中心沿漂移向量逐步爬向局部密度峰（依课件原理重绘）</p>
            </figure>
            <p>窗口内各点对质心的贡献可以带核权重：靠近窗口中心的点权重高，远离的点权重低，带宽则决定窗口覆盖的范围。所有轨迹最终导向同一个模式的数据点构成一个簇；这个模式周围、所有轨迹都通向它的区域，称为该模式的<strong>吸引盆</strong>。用于图像分割时，特征可以同时包含颜色（如 L*u*v*）与空间位置；流程为：提取特征（颜色、梯度、纹理等）→ 在单个特征点上初始化搜索窗 → 对每个窗口做均值漂移直到收敛 → 把收敛到同一峰值或相近峰值的窗口合并，得到区域标签。由于每个点都走到自己附近的密度峰，颜色相近、位置相邻的像素会自然落到同一吸引盆中。</p>
            <p class="src-ai">从结果上看，均值漂移在自然风景、纹理照片上常给出较平滑的分区：水面、天空、树林各自成块，边界沿颜色过渡处分布；与 K-means 相比，它不需要事先数清照片里有几种颜色，也不要求簇呈球形。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/meanshift-landscape-panels.jpg" alt="均值漂移在一幅自然风景图上的多组分区结果面板对照" loading="lazy">
              <p class="fig-cap">图 6-15 同一风景图在不同参数下的均值漂移分区结果（原课件 L6 第 71 页）</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch6/sailboat-mean-shift.jpg" alt="均值漂移分割结果：左侧原图与右侧按区域合并后的结果对照" loading="lazy">
              <p class="fig-cap">图 6-8 均值漂移分割效果：原图与分区结果对照（原课件 L6 第 72 页）</p>
            </figure>
            <h3>6.3.3 三种方法的比较与各自边界</h3>
            <div class="src-block src-ai">
              <table class="tbl">
                <thead><tr><th>方法</th><th>分配方式</th><th>需要预设</th><th>簇形状</th><th>主要问题</th></tr></thead>
                <tbody>
                  <tr><td>K-means</td><td>硬分配，最近中心</td><td>簇数 k</td><td>近似球形</td><td>初值敏感、异常值敏感</td></tr>
                  <tr><td>EM / 高斯混合</td><td>软分配，概率责任度</td><td>簇数 k</td><td>椭球（协方差）</td><td>模型假设、初值敏感</td></tr>
                  <tr><td>均值漂移</td><td>密度峰值吸引</td><td>窗口带宽</td><td>任意形状</td><td>带宽难选、高维扩展性差</td></tr>
                </tbody>
              </table>
            </div>
            <p>均值漂移的优点是<strong>不假定簇的形状</strong>，只需要一个参数——窗口大小（带宽），是通用技术且能自动找到多个模式；缺点是窗口大小不易选：带宽过大，不同簇会被并到一起（欠分割），带宽过小，一个簇会被切成许多小片（过分割）；而且特征空间维度高时，窗口内点数不足、漂移估计不稳定，可扩展性不佳。</p>
            <p class="src-ai">窗口内各点对质心的贡献可以用核函数加权：均匀核把窗内点等权处理，高斯核则按到窗口中心的距离衰减权重。带宽 h 同时决定平滑程度：h 大，估计出的密度峰被抹平，不同峰连成一片；h 小，密度估计出现许多局部尖峰，导致过分割。理论上均值漂移在一定条件下收敛到密度的局部模；实践中以窗口中心移动距离小于阈值、或漂移向量长度接近零作为停止条件。图像分割时带宽通常在颜色维度与空间维度上分别取值，空间带宽小一些以保持区域边界，颜色带宽大一些以吸收轻微颜色波动。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="均值漂移带宽过大、适中、过小三种情形对照" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <text x="140" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">带宽过大</text>
                  <g fill="var(--ink-2)"><circle cx="110" cy="110" r="5"/><circle cx="124" cy="122" r="5"/><circle cx="160" cy="112" r="5"/><circle cx="174" cy="124" r="5"/></g>
                  <circle cx="142" cy="118" r="52" fill="none" stroke="var(--deck-accent)" stroke-width="1.5" stroke-dasharray="5 4"/>
                  <text x="140" y="180" fill="var(--ink-2)" text-anchor="middle">两个峰被一个窗罩住，连成一片</text>
                  <text x="140" y="200" fill="var(--ink-2)" text-anchor="middle">欠分割</text>

                  <text x="380" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">带宽适中</text>
                  <g fill="var(--ink-2)"><circle cx="350" cy="110" r="5"/><circle cx="364" cy="122" r="5"/><circle cx="400" cy="112" r="5"/><circle cx="414" cy="124" r="5"/></g>
                  <circle cx="357" cy="116" r="26" fill="none" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <circle cx="407" cy="118" r="26" fill="none" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="180" fill="var(--ink-2)" text-anchor="middle">每个峰各有一个窗，归属合理</text>
                  <text x="380" y="200" fill="var(--ink-2)" text-anchor="middle">分区连贯</text>

                  <text x="620" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">带宽过小</text>
                  <g fill="var(--ink-2)"><circle cx="590" cy="100" r="5"/><circle cx="610" cy="118" r="5"/><circle cx="630" cy="100" r="5"/><circle cx="650" cy="120" r="5"/><circle cx="600" cy="138" r="5"/><circle cx="640" cy="140" r="5"/></g>
                  <g fill="none" stroke="var(--deck-accent)" stroke-width="1.3">
                    <circle cx="590" cy="100" r="11"/><circle cx="610" cy="118" r="11"/><circle cx="630" cy="100" r="11"/>
                    <circle cx="650" cy="120" r="11"/><circle cx="600" cy="138" r="11"/><circle cx="640" cy="140" r="11"/>
                  </g>
                  <text x="620" y="180" fill="var(--ink-2)" text-anchor="middle">一个簇被切成许多小片</text>
                  <text x="620" y="200" fill="var(--ink-2)" text-anchor="middle">过分割</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-16 带宽对均值漂移分区的影响：过大欠分割、过小过分割（依课件原理重绘）</p>
            </figure>
            <div class="callout tip src-block src-ai">
              <p class="callout-h">直观理解</p>
              <p>K-means 像「先定若干代表点，再让点向代表点靠拢」；EM 像「每个点按把握程度同时属于多个簇」；均值漂移像「每个点自己沿密度上坡走到山顶，走到同一座山顶的算一伙」。前者把全局划分交给预设的中心，后者把簇数留给数据本身。</p>
            </div>
            <p class="src-ai">与前后讲的联系：本节的聚类思想承接 6.1 的格式塔线索——相似、接近被编码为特征距离；6.4 节则离开特征空间，直接把图像建模成图，用全局割的准则做划分。三种聚类方法与图割方法，在实践中常作为分割基准互相比较。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv6-graph',
      heading: '6.4 图割与归一化割',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>6.4.1 把图像看成一张图</h3>
            <p>前面的聚类在特征空间里划分点；图割方法则把图像本身建模成一张<strong>图（Graph）</strong>：每个像素是一个节点（顶点），每一对像素之间有一条边（link），每条边带有权值 w<sub>pq</sub>，表示节点 p、q 之间的<strong>亲和力（相似性）</strong>。相似度与两者的差异（颜色、位置等）成反比。常用的亲和力函数是高斯核：</p>
            
              <div class="formula">w<sub>pq</sub> = exp( − ||f<sub>p</sub> − f<sub>q</sub>||² / σ² )</div>

            <p>其中 f<sub>p</sub> 是像素 p 的特征向量（颜色与位置等）。σ 控制亲和力随距离下降的速度：σ 小，只有特征很接近的点之间才有较高权值，倾向在近邻之间分组；σ 大，较远的点也会连上较高权值，分组范围更宽。</p>
            <h3>6.4.2 最小割及其偏差</h3>
            <p class="src-ai">实际建图时，全连通图意味着任意两个像素之间都有边；节点数为 N 时边数约为 N²，亲和力计算量很大。因此实践中常只在空间近邻（如四邻域、八邻域）或特征近邻之间连边，远邻之间权值置零。边权同时编码颜色差异与位置接近度：颜色越像、位置越近，权值越高；反之越低。</p>
            <p class="src-ai">在交互式二值图割中，图像被建成一个连接源点（前景）与汇点（背景）的网络：每个像素与近邻像素之间连有权值较高的边，像素与源点、汇点之间连有权值较低的软约束边；指定一些已知前景或背景的种子后，用最大流算法求最小割，割边把网络分成源侧与汇侧，即前景与背景。这一思路与 Ncut 共用图语言，但二值图割侧重前景/背景分离并允许用户先验，Ncut 侧重无监督地按全局准则均衡分组。</p>
            <p>图割分割的目标是把图分成若干段，断开跨段之间的连接。最容易断开的是相似度低（权值低）的边：相似的像素应留在同一段，不同的像素应分到不同段。<strong>最小割（Min Cut）</strong>寻找一组边，删除后图被断开，且被删边的权值总和最小。</p>
            <p>设划分得到集合 A、B，割的权值为：</p>
            
              <div class="formula">cut(A, B) = Σ<sub>p∈A, q∈B</sub> w<sub>pq</sub></div>

            <p class="src-ai">用一个小例子看偏差：假设 A 区有五个节点彼此高权值相连，另有一个孤立节点 n1 只通过一条权值 1 的边与 A 相连。把 n1 单独切出的割代价是 1；若把 A 区按空间中线分成两半，需要断掉的内部高权值边总权值可能达到十余。最小割只看割边权值总和，自然选择把 n1 孤立出去，尽管这不符合知觉上的区域划分。</p>
            <p>最小割有一个众所周知的偏差：<strong>它倾向于切出小的、孤立的组件</strong>。因为割代价只统计跨组边的权值总和，把少数几个像素单独切出去往往只断掉很少几条边，代价很低；而把两个大的高密度区域分开，要断掉的内部连接边很多，代价反而高。于是最小割常常把离群的孤立小点单独划成一块，得到不符合知觉的划分。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="最小割倾向孤立小节点，归一化割偏好均衡划分" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <text x="190" y="30" fill="var(--ink)" font-weight="700" text-anchor="middle">最小割：孤立出小点</text>
                  <g fill="var(--ink-2)">
                    <circle cx="120" cy="120" r="10"/><circle cx="155" cy="100" r="10"/><circle cx="160" cy="145" r="10"/>
                    <circle cx="195" cy="120" r="10"/><circle cx="150" cy="170" r="10"/><circle cx="200" cy="160" r="10"/>
                  </g>
                  <circle cx="270" cy="130" r="10" fill="var(--deck-accent)"/>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <line x1="120" y1="120" x2="155" y2="100"/><line x1="155" y1="100" x2="195" y2="120"/>
                    <line x1="160" y1="145" x2="150" y2="170"/><line x1="195" y1="120" x2="200" y2="160"/>
                    <line x1="150" y1="170" x2="200" y2="160"/>
                  </g>
                  <path d="M 215 118 L 258 128" fill="none" stroke="var(--deck-accent)" stroke-width="1.6" stroke-dasharray="5 4"/>
                  <text x="270" y="170" fill="var(--ink-2)" text-anchor="middle">n1</text>
                  <text x="190" y="210" fill="var(--ink-2)" text-anchor="middle">断掉少数几条边即可把 n1 单独切出，割代价低</text>

                  <text x="570" y="30" fill="var(--ink)" font-weight="700" text-anchor="middle">更合理：均衡的两段</text>
                  <g fill="var(--ink-2)">
                    <circle cx="500" cy="120" r="10"/><circle cx="535" cy="100" r="10"/><circle cx="540" cy="145" r="10"/>
                    <circle cx="575" cy="120" r="10"/><circle cx="530" cy="170" r="10"/><circle cx="580" cy="160" r="10"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <circle cx="640" cy="120" r="10"/><circle cx="675" cy="100" r="10"/><circle cx="680" cy="145" r="10"/>
                    <circle cx="715" cy="120" r="10"/><circle cx="670" cy="170" r="10"/><circle cx="720" cy="160" r="10"/>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <line x1="500" y1="120" x2="535" y2="100"/><line x1="540" y1="145" x2="530" y2="170"/>
                    <line x1="640" y1="120" x2="675" y2="100"/><line x1="680" y1="145" x2="670" y2="170"/>
                  </g>
                  <path d="M 608 90 L 608 170" fill="none" stroke="var(--deck-accent)" stroke-width="1.8"/>
                  <text x="608" y="210" fill="var(--ink-2)" text-anchor="middle">按两段各自的规模归一化后，均衡划分才被偏好</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-9 最小割的偏差与归一化割的修正（依课件原理重绘）</p>
            </figure>
            <h3>6.4.3 归一化割</h3>
            <p><strong>归一化割（Normalized Cut，Ncut，Shi &amp; Malik）</strong>通过对段的大小归一化来修正最小割的偏差。对两个集合 A、B，定义 assoc(A, V) 为 A 中节点与全图 V 中所有节点相接边的权值之和：</p>
            
              <div class="formula">assoc(A, V) = Σ<sub>p∈A, q∈V</sub> w<sub>pq</sub></div>

            <p>归一化割代价同时包含 A、B 两侧的归一化项：</p>
            
              <div class="formula">Ncut(A, B) = cut(A, B) / assoc(A, V) + cut(A, B) / assoc(B, V)</div>

            <p>当两个簇内部连接多、彼此之间低权值边较少时，cut 小而两侧 assoc 大，Ncut 值就小；反过来，把孤立小点切出时，该点自己的 assoc 也很小，第一项的比值被放大，归一化割不会偏好这种划分。</p>
            <p class="src-ai">归一化割修正的直觉是：衡量一段区域不能只看它对外断开了多少，还要看它自身内部有多紧密。一个内部紧密的大区域，即使割边不少，占自身连接总量的比例也不大；一个孤立小点自身连接总量很小，哪怕只断一条边，比例也很醒目。Ncut 正是用两侧 assoc 把割边代价换算成相对规模，从而偏好内部连贯、规模合理的划分。</p>
            <p>最小化 Ncut 是一个组合优化问题，直接求解开销很大；其松弛近似可转化为一个广义特征值问题：</p>
            
              <div class="formula">(D − W)x = λ D x</div>

            <p>其中 W 是边权矩阵，D 是对角度矩阵（对角元为各节点连出边权之和）。取除常数向量外的第二小广义特征向量，按其分量符号离散化，即可得到一次二分划分；需要多段时再递归或继续使用后续特征向量。</p>
            <p class="src-ai">把割代价写成矩阵形式可以看清松弛的由来。定义度矩阵 D 对角元 d<sub>p</sub> = Σ<sub>q</sub> w<sub>pq</sub>，拉普拉斯矩阵 L = D − W。二次型 xᵀLx 展开后等于 Σ<sub>p,q</sub> w<sub>pq</sub>(x<sub>p</sub> − x<sub>q</sub>)² / 2：两节点权值越高、取值越接近，这一项越小。归一化割在约束 xᵀDx = 1 下最小化 xᵀLx，对其求导即得广义特征方程 (D − W)x = λDx。最小特征值 0 对应常数向量（全图一组），第二小特征向量给出最有区分度的一次二分方向。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="Ncut 第二小特征向量按分量符号把节点分为两组" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <text x="180" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">原图节点连接</text>
                  <g fill="var(--deck-accent)">
                    <circle cx="110" cy="100" r="9"/><circle cx="130" cy="130" r="9"/><circle cx="100" cy="150" r="9"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <circle cx="240" cy="100" r="9"/><circle cx="260" cy="130" r="9"/><circle cx="230" cy="150" r="9"/>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <line x1="110" y1="100" x2="130" y2="130"/><line x1="130" y1="130" x2="100" y2="150"/>
                    <line x1="240" y1="100" x2="260" y2="130"/><line x1="260" y1="130" x2="230" y2="150"/>
                    <line x1="130" y1="130" x2="240" y2="130" stroke-dasharray="4 4"/>
                  </g>
                  <text x="112" y="185" fill="var(--deck-accent)" text-anchor="middle">组 A</text>
                  <text x="245" y="185" fill="var(--ink-2)" text-anchor="middle">组 B</text>

                  <text x="560" y="28" fill="var(--ink)" font-weight="700" text-anchor="middle">第二小特征向量分量</text>
                  <line x1="430" y1="120" x2="700" y2="120" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <g fill="var(--deck-accent)">
                    <rect x="450" y="80" width="20" height="40"/><rect x="485" y="70" width="20" height="50"/><rect x="520" y="90" width="20" height="30"/>
                  </g>
                  <g fill="var(--ink-2)">
                    <rect x="590" y="120" width="20" height="34"/><rect x="625" y="120" width="20" height="44"/><rect x="660" y="120" width="20" height="26"/>
                  </g>
                  <text x="490" y="60" fill="var(--ink-2)" text-anchor="middle">分量为正 → 组 A</text>
                  <text x="625" y="190" fill="var(--ink-2)" text-anchor="middle">分量为负 → 组 B</text>
                  <text x="560" y="220" fill="var(--ink-2)" text-anchor="middle">按符号离散化得到一次二分；多段时再递归二分</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-17 Ncut 特征向量二分：分量正负对应两组节点（依课件原理重绘）</p>
            </figure>
            <p class="quiz-note src-ai"><strong>补全说明（Normalized Cut）：</strong>原课件与旧稿把归一化写成“除以该段与全图边的权值之和”的单侧描述，容易漏掉另一侧；Ncut 必须同时包含 A、B 两段的归一化项。图割的松弛解取除常数向量外的第二小广义特征向量，再离散化为分割。参见 <a href="https://doi.org/10.1109/34.868688">Shi &amp; Malik (IEEE TPAMI 2000)</a>。</p>
            <p><strong>优缺点</strong>：优点是框架通用，可灵活选择计算节点间权重（亲和力）的函数，不需要数据服从某种分布模型；缺点是时间复杂度可能很高——密集、高度连接的图需要计算大量亲和力，亲和矩阵规模为 N×N，还需求解特征值问题；此外归一化割倾向于产生<strong>均衡的划分</strong>，当真实物体在画面中占比很小时，这一先验也可能带来偏差。实践中通常先做一次二分，再在得到的子图上递归二分，或取多个特征向量同时给出多段划分。课件给出的早期系统是伯克利分割引擎（Berkeley Segmentation Engine），用于在自然图像上得到与人类标注接近的区域边界。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch6/ncut-starfish.jpg" alt="归一化割在海星图像上得到的分区轮廓结果" loading="lazy">
              <p class="fig-cap">图 6-18 归一化割在自然图像上的分区结果：边界沿海星与海草分布（原课件 L6 第 81 页）</p>
            </figure>
            <p class="src-ai">分割结果好不好，常用人工标注作为参照。伯克利分割基准（Berkeley Segmentation Dataset）提供多幅自然图像及其多位标注者的轮廓，评测时比较自动边界与标注边界的覆盖率和定位精度；常用指标包括 precision（标出的边界中有多少落在标注附近）、recall（标注边界被覆盖了多少），以及由二者汇总的 F 分数。不同标注者之间本身存在分歧，因此评测结论通常以数据集平均表现为准，而不是对单张图下绝对判断。</p>
            <p class="src-ai">层次合并是另一条自下而上的路线：从像素或小超像素出发，计算相邻区域的相似度，反复合并最相似的一对区域，直到相似度低于阈值或达到指定区域数，得到一棵由粗到细的区域树。它与 Ncut 的区别在于：层次合并是贪心的局部归并，Ncut 是在全图上求全局最优划分；前者实现简单但可能被局部最优困住，后者划分更均衡但计算量更大。实际系统常先用超像素把局部相似像素切成小片以降低节点数，再在超像素之间跑聚类或图割。</p>
            <h3>6.4.4 分割的位置与本讲作业</h3>
            <p>分割结果可以作为识别的基本单元：先用多种分割得到候选区域，再在区域上提取特征、在图像集合中发现物体及其范围（Russell 等，CVPR 2006）。分割也可扩展到视频中的<strong>运动分割</strong>：把帧按运动一致性分组，而不仅看外观相似。回到课件路线：分割寻找对象边界或中级区域并打上标签；一般选择包括特征、关联函数与聚类算法；分组还能用于量化，在局部区域上统计纹理直方图等新的特征摘要。</p>
            <p class="src-ai">放到全课程路线里看，分割方法不止本讲这几类：第 3 讲的阈值化、连通分量是最简单的区域提取；区域生长从种子点向外合并相似像素；分水岭在梯度地形上找集水盆地；本讲的聚类与图割则属于中级、更全局的分组路线。它们的特征选取、相似性度量可以互相借用，后续局部不变特征（第 7 讲）与立体匹配（第 8 讲）都以分割得到的区域或边界作为输入。</p>
            <p><strong>本讲作业</strong>：用伪代码编写 mean shift 实现图像分割的过程，重要步骤须加注；阅读论文 J. Shi and J. Malik, <em>Normalized Cuts and Image Segmentation</em>, CVPR 1997。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv6-self',
      heading: '6.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>6.5.1 本讲小结</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="本讲方法谱系：格式塔线索落到特征空间，再分为聚类路线与图割路线" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="300" y="20" width="160" height="54" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="380" y="43" fill="var(--ink)" font-weight="700" text-anchor="middle">格式塔分组线索</text>
                  <text x="380" y="62" fill="var(--ink-2)" text-anchor="middle">相似 / 接近 / 连续 …</text>
                  <path d="M 380 74 V 100" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="300" y="100" width="160" height="50" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="380" y="130" fill="var(--ink)" font-weight="700" text-anchor="middle">特征空间与距离</text>
                  <path d="M 340 150 V 172 H 200 V 186" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M 420 150 V 172 H 560 V 186" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="90" y="186" width="220" height="40" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="200" y="211" fill="var(--ink)" text-anchor="middle">聚类路线：K-means / EM / 均值漂移</text>
                  <rect x="450" y="186" width="220" height="40" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="560" y="211" fill="var(--ink)" text-anchor="middle">图割路线：最小割 / 归一化割</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-10 本讲方法谱系：感知线索 → 特征距离 → 聚类或图割（依课件路线重绘）</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="按簇数是否已知与是否需要全局边界选择分割方法" xmlns="http://www.w3.org/2000/svg">
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="300" y="16" width="160" height="44" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="380" y="43" fill="var(--ink)" font-weight="700" text-anchor="middle">图像分组任务</text>
                  <path d="M 380 60 V 84 H 150 V 98" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M 380 60 V 98" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <path d="M 380 60 V 84 H 610 V 98" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="60" y="98" width="180" height="44" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="150" y="125" fill="var(--ink)" text-anchor="middle">簇数已知：K-means / EM</text>
                  <rect x="290" y="98" width="180" height="44" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="380" y="125" fill="var(--ink)" text-anchor="middle">簇数未知：均值漂移</text>
                  <rect x="520" y="98" width="180" height="44" rx="12" fill="var(--panel-2)" stroke="var(--hairline-soft)"/>
                  <text x="610" y="125" fill="var(--ink)" text-anchor="middle">全局划分：图割 / Ncut</text>
                  <text x="150" y="172" fill="var(--ink-2)" text-anchor="middle">硬/软分配，簇近球形或椭球</text>
                  <text x="380" y="172" fill="var(--ink-2)" text-anchor="middle">沿密度爬坡，簇形任意</text>
                  <text x="610" y="172" fill="var(--ink-2)" text-anchor="middle">带权图上最小化归一化割</text>
                  <text x="380" y="208" fill="var(--ink-2)" text-anchor="middle">实际工程常多种方法并行，取与下游任务最吻合的分区结果</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 6-19 分割方法选型：按簇数先验与分组范围选择路线（依课件原理重绘）</p>
            </figure>
            <div class="src-block src-ai">
              <ul>
                <li>分组/分割把像素收集成连贯区域，分自上而下（来自同一物体）与自下而上（看起来相似）两条路线；</li>
                <li>格式塔原则（相似、接近、连续、共同命运、对称）是人类分组的感知线索，算法上要落到特征空间与距离；</li>
                <li>K-means 在最近中心分配与质心更新之间迭代，优化簇内平方误差，简单快速但受 k、初值与簇形状限制；</li>
                <li>EM 用高斯混合做软分配，给出归属概率与椭球形状；均值漂移沿密度爬坡找模式，无需预设簇数，但带宽难选；</li>
                <li>图割把图像建模为带权图；最小割偏好孤立小组件，归一化割按两段规模归一化，松弛解对应广义特征值问题。</li>
              </ul>
            </div>
            <h4>自测题</h4>
            <div class="src-block src-ai">
              <ol>
                <li>自上而下与自下而上的图像分割有什么区别？各举一个生活或视觉中的例子说明。</li>
                <li>K-means 优化的目标函数是什么？为什么说它只能保证收敛到局部极小值？簇数 k 和初始中心分别会带来什么影响？</li>
                <li>最小割为什么倾向于切出小的孤立区域？归一化割用什么表达式修正这一偏差？写出 Ncut 的公式并说明各项含义。</li>
                <li>均值漂移为什么不需要预先指定簇数？带宽过大或过小分别会造成什么问题？</li>
                <li>同样一张图像，分别只用强度、加入位置坐标、加入纹理特征做聚类，分组结果会有什么不同？请各举一种适用场景。</li>
                <li>为什么说 K-means 的决策边界是线性的？它难以处理哪两类常见形状的簇？</li>
                <li>写出图亲和力高斯核 w<sub>pq</sub> 的表达式，说明 σ 取大或取小分别对分组范围有什么影响。</li>
                <li>归一化割把割代价分别除以 assoc(A, V) 与 assoc(B, V)，这一归一化为什么能避免把孤立小点单独切成一段？</li>
              </ol>
            </div>
            <h4>参考答案</h4>
            <div class="src-block src-ai">
              <ol>
                <li>自上而下先有物体类别或模型假设，再用假设解释图像（如先认出是人脸，再确定五官区域）；自下而上先比较局部外观，把相似像素聚到一起（如按颜色和纹理聚类）。前者依赖先验与识别结果，后者只依赖局部相似度。</li>
                <li>目标函数 J = Σ<sub>i</sub> Σ<sub>p∈簇 i</sub> ||p − c<sub>i</sub>||²，即簇内平方误差。分配步与更新步都不会增大 J，故必收敛，但 J 非凸，迭代可能停在局部极小值。k 决定簇的数量，选小了会把多簇并成一簇，选大了会把一簇劈开；初始中心位置决定收敛到哪个局部最优，初值差会得到明显错误的划分。</li>
                <li>割代价只统计跨组边权总和，孤立少数像素只断掉很少边，代价低，因此最小割偏好小组件。归一化割除以各段与全图的连接强度：Ncut(A,B) = cut(A,B)/assoc(A,V) + cut(A,B)/assoc(B,V)，其中 assoc(A,V) 是 A 与全图相接边权之和；小点自身 assoc 小，第一项比值被放大，孤立划分不再被偏好。</li>
                <li>均值漂移为每个点沿密度梯度方向走到局部峰值，通向同一峰值的点成簇，簇数由数据中的模式个数决定，无需预先给定。带宽过大，不同密度峰被并到一起，造成欠分割；带宽过小，一个簇被切成许多小片，造成过分割。</li>
                <li>只用强度得到按灰度明暗的分组，适合黑白分明的简单场景；加入位置 (x, y) 能把颜色相同但空间分离的区域分开，适合前景背景分离；加入纹理特征可以区分颜色相近但表面结构不同的区域（如条纹、枝叶与伪装背景），适合复杂自然图像。</li>
                <li>最近中心划分的边界是两个中心连线的垂直平分面（线性超平面），因此 K-means 的决策边界是线性的。它难以处理非凸或环状、弯月形的簇，也难以处理大小悬殊、点数被大簇拉偏的簇。</li>
                <li>w<sub>pq</sub> = exp(−||f<sub>p</sub> − f<sub>q</sub>||² / σ²)。σ 小，亲和力随特征差异下降快，只有很接近的点之间权值较高，倾向在近邻之间分组；σ 大，差异较大的点也保有较高权值，连接范围更宽，区域更连片。</li>
                <li>孤立小点自身与全图的连接总量 assoc(A, V) 很小，若只看割边，容易被单独切出；归一化后割代价除以这个小分母，比值被放大。而内部紧密的大区域，割边占自身连接总量的比例小，Ncut 更低，因此归一化割偏好规模合理、内部连贯的划分。</li>
              </ol>
            </div>
            <h3>6.5.2 延伸阅读与动手练习</h3>
            <div class="src-block src-ai">
              <ul>
                <li>Szeliski, <em>Computer Vision: Algorithms and Applications</em> 在线书站：<a href="https://szeliski.org/Book/">https://szeliski.org/Book/</a>，其中聚类与分割章节可与本讲对照阅读。</li>
                <li>OpenCV 4.x 官方文档：<a href="https://docs.opencv.org/4.x/">https://docs.opencv.org/4.x/</a>，可在其中查找 kmeans、pyrMeanShiftFiltering 等分割相关接口的用法。</li>
                <li>Wikipedia: <a href="https://en.wikipedia.org/wiki/Image_segmentation">Image segmentation</a>，综述图像分割的主要路线与评价口径。</li>
                <li>Wikipedia: <a href="https://en.wikipedia.org/wiki/Mean_shift">Mean shift</a>，进一步了解均值漂移的密度估计形式与收敛性质。</li>
              </ul>
            </div>
            <p class="src-ai"><strong>动手练习</strong>：用 Python 与 OpenCV 对一张彩色照片分别跑 K=2、K=3、K=5 的 K-means 颜色聚类，观察簇数对区域数的影响；再调用均值漂移滤波，对比欠分割与过分割的视觉效果；最后尝试手写一维 K-means 的分配—更新伪代码，并说明若初始中心选在两个簇内部时的收敛结果。</p>
            <p class="src-ai">一句选型经验：数据里簇数清楚、簇形规整时优先 K-means；归属边界含糊、簇形偏椭球时用 EM；看不出有几种颜色、希望分区自适应时用均值漂移；需要强调全局连贯、避免零散小片时用图割或 Ncut。完成练习后，可对照伯克利基准上的参考边界，观察自动分割在哪类纹理上容易漏掉边界、在哪类区域上容易过分割。</p>`,
        },
      ],
    },
  ],
};

export default ch6;
