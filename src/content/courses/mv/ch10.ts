/* 第 10 讲 作为监督分类的目标检测 —— 依据「lecture 10 object detection as supervised classfication」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch10: GenChapter = {
  id: 'deck10',
  no: '第10讲',
  title: '作为监督分类的目标检测',
  subtitle: '滑动窗口框架 · 提升方法与 AdaBoost · Viola-Jones 人脸检测 · 积分图与级联',
  lede:
    '<p>目标检测可以看成「在图像的所有位置、所有尺度上做二元分类」：训练一个「有目标/无目标」的分类器，然后让窗口滑过整幅图，逐窗口打分。本讲先给出这一基本框架，再介绍提升方法（Boosting）如何把许多弱分类器组合成强分类器；重点剖析 Viola-Jones 人脸检测的三个关键思想——矩形特征、积分图、AdaBoost 特征选择与级联，并讨论窗口检测的局限、SVM+HOG 与 kNN+Gist 两个对照案例，最后给出自测题与拓展阅读。</p>',
  toc: [
    { id: 'sec-mv10-framework', text: '10.1 通用类别识别框架', level: 2 },
    { id: 'sec-mv10-boost', text: '10.2 分类器与提升方法', level: 2 },
    { id: 'sec-mv10-vj', text: '10.3 Viola-Jones 人脸检测', level: 2 },
    { id: 'sec-mv10-limits', text: '10.4 窗口检测的局限与其他案例', level: 2 },
    { id: 'sec-mv10-quiz', text: '10.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv10-framework',
      heading: '10.1 通用类别识别框架',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>从实例识别到类别识别：本讲要解决什么问题</h3>
            <p>第 9 讲讨论的是<strong>实例识别</strong>（instance recognition）：在库里找的是「这一本具体的书、这一栋具体的地标」，靠局部描述子匹配、倒排文件索引、词汇表量化与 RANSAC 空间验证完成检索。本讲转向另一类问题——<strong>通用类别识别</strong>（generic category recognition）：给定一张新图像，回答「图里有没有人脸、有没有汽车、有没有行人」，并把目标所在的位置框出来。这就是通常所说的<strong>目标检测</strong>（object detection）。两者的差别在于：实例识别关心「是不是那一个具体对象」，类别识别关心「是不是这一类对象中的任意一个」，同一类目标在外观、姿态、尺度、光照上差异很大。</p>
            <p>课件开头回顾了实例识别的几条结论：局部特征在特征空间中彼此接近意味着描述符相似；倒排文件把视觉词汇映射到图像编号以加速检索；词汇表大小需要在性能与稀疏性之间权衡；匹配后要用仿射变换做 RANSAC 空间一致性验证；检索质量用精确率与召回率评分。这些结论在本讲的检测评估中仍然适用：检测本质上也是一次「带位置的检索」，窗口越多，误报控制越重要。</p>

            <h3>通用类别识别的三步框架</h3>
            <p>课件把通用类别识别概括为三个先后衔接的步骤，任何检测方法都可以放进这个框架里对照理解：</p>
            <ul>
              <li><strong>构建/训练对象模型</strong>：先选择一种表示方法（用什么特征描述一个窗口里的外观），再学习或拟合模型/分类器的参数（从标注样本里学出判据）。</li>
              <li><strong>在新图像中生成候选项</strong>：在图像里找出可能包含目标的位置，滑动窗口是最直接的生成方式。</li>
              <li><strong>对候选项评分</strong>：用训练好的分类器给每个候选窗口打分，超过阈值的窗口作为检测结果输出。</li>
            </ul>
            
            <p class="src-ai">这个框架里，「表示」决定了信息是否够用，「分类器」决定了判据是否准，「候选生成与评分」决定了速度和漏检。后面的 Viola-Jones 检测器，正是沿着这三步展开：矩形特征是表示，AdaBoost 组合出的强分类器是模型，多尺度滑动窗口加级联是候选生成与评分机制。</p>

            <h3>基于滑动窗口的检测协议</h3>
            <p>最朴素、也最容易实现的候选生成方式是<strong>滑动窗口</strong>：取一个固定大小的窗口，在图像上按步长逐行逐列滑动；窗口可以放大缩小，覆盖不同尺度。训练阶段与测试阶段的分工如下。</p>
            <p><strong>训练阶段</strong>：准备训练样本（包含目标的正样本与不含目标的负样本），定义特征，选择分类器并在样本上拟合参数。课件用「汽车/非汽车」二元分类器作例子：喂入汽车窗口与背景窗口，训练出一个能区分两类的判别函数。<strong>测试阶段</strong>：在新图像上滑动窗口，对每个窗口提取同样的特征、送入分类器打分，高分窗口即判为含目标。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/sliding-window-street.jpg" alt="街道实景照片，滑动窗口需要在这幅图像的所有位置和尺度上搜索汽车与行人" loading="lazy">
              <p class="fig-cap">图 10-1 待检测的街道实景：汽车、行人和店铺招牌分布在不同位置与尺度上，检测器需要在全图范围内逐窗口评估（原课件 L10 第 18 页）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="滑动窗口与分类器评分流程示意：图像上多个位置、两种尺度的窗口送入分类器打分">
                <g style="font-family:var(--font)" font-size="13">
                  <rect x="40" y="50" width="280" height="200" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="180" y="272" fill="var(--ink-2)" text-anchor="middle">输入图像</text>
                  <g fill="none" stroke="var(--deck-accent)" stroke-width="1.6">
                    <rect x="70" y="80" width="70" height="70"/>
                    <rect x="150" y="100" width="70" height="70"/>
                    <rect x="220" y="150" width="70" height="70"/>
                    <rect x="90" y="170" width="110" height="70" stroke-dasharray="5 4"/>
                  </g>
                  <text x="105" y="74" fill="var(--ink-2)" font-size="11">小尺度窗口</text>
                  <text x="200" y="164" fill="var(--ink-2)" font-size="11">大尺度窗口</text>
                  <path d="M320 150 h 60" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M372 144 l 8 6 l -8 6" fill="var(--ink-2)"/>
                  <rect x="400" y="95" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="475" y="125" fill="var(--ink)" text-anchor="middle" font-weight="700">特征提取</text>
                  <path d="M475 145 v 30" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M469 170 l 6 8 l 6 -8" fill="var(--ink-2)"/>
                  <rect x="400" y="180" width="150" height="50" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="475" y="210" fill="var(--ink)" text-anchor="middle" font-weight="700">分类器打分</text>
                  <path d="M550 205 h 60" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M602 199 l 8 6 l -8 6" fill="var(--ink-2)"/>
                  <rect x="620" y="175" width="110" height="60" rx="10" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="675" y="200" fill="var(--ink)" text-anchor="middle">高分窗口</text>
                  <text x="675" y="219" fill="var(--ink-2)" text-anchor="middle" font-size="11">= 检测结果</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-2 滑动窗口检测协议：同一图像在多个位置、两种尺度上生成候选窗口，逐一提取特征并评分（依课件原理重绘）。</p>
            </figure>

            <h3>怎么评估检测好坏：精确率与召回率</h3>
            <p>检测结果是一排按分数排好序的候选窗口，评估沿用检索里的两个指标。<strong>精确率</strong>（precision）= 被返回结果中真正相关（真正含目标）的数量 / 被返回的总数量；<strong>召回率</strong>（recall）= 被找到的相关数量 / 图像中相关目标的总数。</p>
            <div class="src-block src-ai"><div class="formula">精确率 P = TP / (TP + FP)；召回率 R = TP / (TP + FN)</div></div>
            <p class="src-ai">手算小例子：库里共 10 张图，其中真正含目标的有 5 张；检测器按分数排序返回了 8 张，里面只有 3 张是真正含目标的。则精确率 P = 3/8 = 0.375，召回率 R = 3/5 = 0.6。可见返回得越多，精确率容易被稀释；召回率上去了，精确率往往下降，二者需要权衡。课件第 13 页的 P-R 曲线横轴是召回率、纵轴是精确率，描述的就是这种此消彼长的关系。</p>

            <h3>候选框重叠度：IoU 与正负样本划分（预备知识）</h3>
            <p class="src-ai">检测输出的是矩形框，判断一个候选框「算不算找到了目标」，需要量化它与人工标注框的重叠程度，最常用的是<strong>交并比</strong>（Intersection over Union，IoU）。设两个框的面积分别为 S<sub>A</sub>、S<sub>B</sub>，交集面积为 S<sub>∩</sub>，则：</p>
            <div class="src-block src-ai"><div class="formula">IoU = S<sub>∩</sub> / (S<sub>A</sub> + S<sub>B</sub> − S<sub>∩</sub>)</div></div>
            <p class="src-ai">手算小例子：框 A 为 (0,0) 到 (10,10)，面积 100；框 B 为 (5,5) 到 (15,15)，面积 100；交集是 (5,5) 到 (10,10) 的小正方形，面积 25；并集面积 = 100 + 100 − 25 = 175，所以 IoU = 25/175 ≈ 0.143，重叠很低。训练时通常按阈值划分样本：与标注框 IoU 高于阈值（如 0.5）的窗口记为正样本，低于阈值的记为负样本，落在中间地带的窗口一般忽略。</p>
            <p class="src-ai">同一个目标常常被相邻窗口反复框出，评分接近的多个框需要合并或保留最高分的一个，这一后处理叫<strong>非极大抑制</strong>（NMS）：按分数从高到低排序，保留最高分框，删掉与它 IoU 超过阈值的其余框，再对下一个保留框重复。IoU 阈值、NMS 流程与检测平均精度（mAP）的细节会在后续检测专题中展开，本讲先建立「框要重叠多少才算命中」的直观。</p>

            <h3>朴素滑窗的计算代价</h3>
            <p>滑动窗口协议简单，但候选数量爆炸。课件给出的估算：250,000 个位置 × 30 种方向 × 4 个尺度 = 30,000,000 次评估。也就是说，即使单次窗口评估很便宜，三千万次累加起来也无法实时完成。如果为每一类目标独立训练一个二元检测器，评估成本还会随类别数量线性增长；而候选窗口如此之多，<strong>误报率必须压得很低</strong>——大量背景窗口只要有万分之几的误报，累计起来就会淹没真正的目标。</p>

            <p class="src-ai">检测输出的并不是非黑即白的二值判决，分类器通常给出一个连续分数或置信度，再由阈值决定是否报出框：阈值调高，报出的框更可靠但会漏掉部分目标；阈值调低，召回更多但误报增多。训练与调参时所说的「低漏检」「低误报」，都是在这个阈值旋钮上做权衡。</p>

            <h3>窗口位置数与步长的手算</h3>
            <p class="src-ai">候选窗口的位置数由图像尺寸、窗口尺寸与滑动步长共同决定。设图像宽 W、高 H，窗口宽 w、高 h，横向步长与纵向步长均为 s，则单层尺度下的位置数约为 ((W−w)/s + 1) × ((H−h)/s + 1)。手算小例子：640×480 的图像，24×24 窗口，步长 8，横向可取位置 (640−24)/8 + 1 ≈ 78 个，纵向 (480−24)/8 + 1 = 58 个，单层约 78×58 ≈ 4524 个位置；再乘 4 个尺度，单幅图就有约 1.8 万个待评估窗口。步长越小，窗口重叠越多、检出越稳，但位置数随步长平方变化：步长翻倍，位置数大约降到四分之一；实际系统常在检出率与计算量之间折中选择步长。</p>
            <p class="src-ai">同一目标在相邻位置、相邻尺度上会产生大量高度重叠的候选框，若全部保留，输出会变成一堆包围同一目标的重复框。因此检测管线在评分之后通常还要做非极大抑制：按分数从高到低保留最高分框，删除与其 IoU 超过阈值的重叠框，再对剩余框重复。这一步不改变分类器本身的判断，只负责把重复候选收敛成最终框。</p>

            <h3>检测评价的延伸：ROC 曲线与 AUC</h3>
            <p class="src-ai">除精确率—召回率曲线外，二分类检测常用 ROC 曲线评价：横轴是假阳性率 FP/(FP+TN)，纵轴是真阳性率 TP/(TP+FN)，随分类阈值从松到紧画出一条曲线；曲线下面积 AUC 越接近 1，说明分类器在两类之间分得越开。P-R 曲线与 ROC 曲线的差别在于：正负样本极不平衡时，P-R 曲线对误报更敏感，更能反映检测器在海量背景窗口下的表现；本讲课件第 13 页给出的是 P-R 曲线，后续检测专题会继续讨论 mAP 等综合指标。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">易错点</p>
              <p>检测不等于整图分类：整图分类回答「图里有没有某类目标」，检测还要同时回答「目标在哪里、框多大」。另外，滑窗默认目标以固定视角、固定二维外观出现，对侧面、俯仰、形变和部分遮挡并不天然鲁棒，这些局限在 10.4 节展开。</p>
            </div>`,
        },
      ],
    },
    {
      id: 'sec-mv10-boost',
      heading: '10.2 分类器与提升方法',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>可选的判别式分类器</h3>
            <p>框架选定后，每个窗口要交给一个分类器给出「正/负」判断。课件列出了常见的判别式模型：最近邻、神经网络、支持向量机（SVM）、条件随机场（CRF），以及本讲重点的<strong>提升方法</strong>（Boosting）。它们的共同点是：把窗口特征作为输入，输出类别标签；差别在于决策边界的形态、训练样本量需求、测试速度与可解释性。本讲的 Viola-Jones 检测器选择 Boosting，原因正是它能在训练时顺便完成特征选择、测试时由一串简单弱分类器快速投票。</p>

            <h3>提升的直觉：弱学习器组合成强分类器</h3>
            <p>「弱分类器」（weak classifier）指只比随机猜测略好一点的判据：比如用单个特征加一个阈值，把样本分成两类，加权错误率略低于 1/2。单个弱分类器很粗糙，但如果把一串弱分类器按各自的可靠程度加权组合，就能得到明显更强的分类器。这就是提升方法的核心直觉：<strong>三个臭皮匠顶个诸葛亮</strong>。</p>
            <p>训练过程是一轮一轮进行的：第一轮训练出的弱分类器会在一部分样本上出错；把这些被错分样本的权重调高，让下一轮分类器重点关注它们；下一轮仍然会在另一些样本上出错，再调高那些样本权重；重复多轮后，把所有弱分类器线性组合成最终强分类器。每一轮都在纠正上一轮留下的难点样本，整体错误率逐步下降。</p>

            <h3>AdaBoost 的训练流程与公式</h3>
            <p>课件采用的是离散 AdaBoost（Freund &amp; Schapire，1995）。给定训练样本 (x<sub>1</sub>,y<sub>1</sub>),…,(x<sub>n</sub>,y<sub>n</sub>)，标签 y<sub>i</sub> ∈ {−1,+1}，流程如下：</p>
            <ul>
              <li><strong>初始化权重</strong>：所有样本权重相等，D<sub>1</sub>(i) = 1/n，权重和为 1。</li>
              <li><strong>第 t 轮</strong>：在当前权重分布 D<sub>t</sub> 下，训练一个弱学习器 h<sub>t</sub>，使其加权误差最小：</li>
            </ul>
            
            <div class="formula">ε<sub>t</sub> = Σ<sub>i</sub> D<sub>t</sub>(i) · 1[ h<sub>t</sub>(x<sub>i</sub>) ≠ y<sub>i</sub> ]，且要求 ε<sub>t</sub> &lt; 1/2</div>
            
            <ul>
              <li>该弱学习器在最终组合中的系数（权重）为：</li>
            </ul>
            
            <div class="formula">α<sub>t</sub> = ½ · ln( (1 − ε<sub>t</sub>) / ε<sub>t</sub> )</div>
            
            <ul>
              <li><strong>更新样本权重</strong>：被错分的样本权重上调，被正确分类的样本权重下调，再用归一化因子 Z<sub>t</sub> 把权重和重新归 1，得到下一轮的概率分布 D<sub>t+1</sub>。</li>
              <li><strong>最终强分类器</strong>：把各弱学习器按 α<sub>t</sub> 加权求和，取符号：</li>
            </ul>
            
            <div class="formula">H(x) = sign( Σ<sub>t=1</sub><sup>T</sup> α<sub>t</sub> h<sub>t</sub>(x) )</div>
            
            <p class="src-ai">手算小例子：某一轮弱学习器的加权错误率 ε<sub>t</sub> = 0.25，则 α<sub>t</sub> = ½ ln(0.75/0.25) = ½ ln 3 ≈ 0.549，系数为正；错误率越低，α 越大；当 ε<sub>t</sub> 接近 0.5 时 α 趋近 0，这个弱学习器几乎不参与投票；若 ε<sub>t</sub> ≥ 0.5，弱学习器不比随机好，应当停止或更换。注意 α 是 ε 的非线性函数，不是「准确率越高、权重越大」的线性比例关系。</p>
            <p class="src-ai">再看样本权重怎样逐轮变化：被错分的样本权重乘以 e<sup>α<sub>t</sub></sup>（大于 1），被正确分类的样本乘以 e<sup>−α<sub>t</sub></sup>（小于 1），最后由归一化因子 Z<sub>t</sub> 把全体权重统一缩放回和为 1。直观上，被反复错分的样本一轮比一轮显眼；多轮之后，分类器的注意力集中在最难分的一批边界样本上。如果某轮选出的弱学习器把某个噪声标签样本反复抬高权重，后续轮次会被带偏，这也是提升方法对噪声标签敏感的原因。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 320" role="img" aria-label="三轮提升示意：样本权重随错分上调，弱分类器逐轮纠正，最后加权组合成强分类器">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="40" y="30" width="200" height="56" rx="9"/>
                    <rect x="40" y="120" width="200" height="56" rx="9"/>
                    <rect x="40" y="210" width="200" height="56" rx="9"/>
                  </g>
                  <text x="55" y="52" fill="var(--ink)" font-weight="700">弱分类器 1</text>
                  <text x="55" y="72" fill="var(--ink-2)" font-size="11">出错样本权重上调</text>
                  <text x="55" y="142" fill="var(--ink)" font-weight="700">弱分类器 2</text>
                  <text x="55" y="162" fill="var(--ink-2)" font-size="11">重点纠正上轮难点</text>
                  <text x="55" y="232" fill="var(--ink)" font-weight="700">弱分类器 3</text>
                  <text x="55" y="252" fill="var(--ink-2)" font-size="11">继续纠正剩余错分</text>
                  <g>
                    <circle cx="280" cy="55" r="7" fill="var(--deck-accent)"/>
                    <circle cx="310" cy="55" r="7" fill="var(--ink-2)"/>
                    <circle cx="340" cy="55" r="10" fill="var(--deck-accent)"/>
                    <circle cx="280" cy="145" r="9" fill="var(--ink-2)"/>
                    <circle cx="312" cy="145" r="7" fill="var(--deck-accent)"/>
                    <circle cx="342" cy="145" r="7" fill="var(--ink-2)"/>
                    <circle cx="280" cy="235" r="7" fill="var(--deck-accent)"/>
                    <circle cx="312" cy="235" r="9" fill="var(--ink-2)"/>
                    <circle cx="342" cy="235" r="7" fill="var(--deck-accent)"/>
                  </g>
                  <text x="370" y="59" fill="var(--ink-2)" font-size="11">点越大权重越高</text>
                  <path d="M420 65 h 60" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M420 155 h 60" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M420 245 h 60" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <rect x="500" y="110" width="210" height="90" rx="10" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="605" y="145" fill="var(--ink)" text-anchor="middle" font-weight="700">强分类器</text>
                  <text x="605" y="168" fill="var(--ink-2)" text-anchor="middle" font-size="11">H(x) = sign( Σ α<tspan baseline-shift="sub">t</tspan> h<tspan baseline-shift="sub">t</tspan>(x) )</text>
                  <text x="605" y="187" fill="var(--ink-2)" text-anchor="middle" font-size="11">按 α<tspan baseline-shift="sub">t</tspan> 加权投票</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-3 提升方法的逐轮纠错与加权组合：错分样本权重逐轮上调，弱分类器串成强分类器（依课件原理重绘）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与辨析（AdaBoost 权重）：</strong>原课件 L10 第 27 页写“每个学习器的权重与其准确性成正比”，旧稿沿用并写成“按准确率加权”。标准离散 AdaBoost 的组合权重是 <code>α<sub>t</sub>=½ln((1−ε<sub>t</sub>)/ε<sub>t</sub>)</code>，随加权错误率非线性变化并需要 <code>ε<sub>t</sub>&lt;1/2</code>；它可在一定条件下解释为对弱学习器“增益”的度量，但绝不是准确率的线性比例。参见 <a href="https://doi.org/10.1006/jcss.1997.1504">Freund &amp; Schapire, A Decision-Theoretic Generalization of On-Line Learning and an Application to Boosting (JCSS 1997)</a>。</p>

            <h3>弱学习器可以是什么</h3>
            <p>提升框架对弱学习器的形式没有硬性限制，只要它能在加权样本上给出略优于随机的二分结果即可。在 Viola-Jones 里，每个弱学习器就是<strong>一个矩形特征加一个阈值</strong>：特征值超过阈值判为人脸，否则判为非人脸（再带一个极性方向）。训练时每一轮在全部候选特征里挑出加权错误率最低的那一个，组合权重随之确定。这样 Boosting 同时完成了两件事：选特征与训分类器。</p>

            <h3>弱学习器的具体形式：决策树桩</h3>
            <p class="src-ai">实践中最常用的弱学习器是<strong>决策树桩</strong>（decision stump）：深度只有一层的决策树，沿单个特征轴切一刀。对第 j 个特征 f<sub>j</sub>、阈值 θ<sub>t</sub> 和极性 s<sub>t</sub> ∈ {−1,+1}，弱学习器写成 h<sub>t</sub>(x) = s<sub>t</sub> · sign(f<sub>j</sub>(x) − θ<sub>t</sub>)。它只做一次特征比较，训练极快、测试极快；单棵树桩边界粗糙，但几十上百棵树桩加权组合后，决策边界可以逐步细化。Viola-Jones 中的每个矩形特征配一个阈值，本质上就是这样一棵树桩。</p>

            <h3>一轮权重更新的完整手算</h3>
            <p class="src-ai">用 3 个样本走一轮完整流程，体会权重怎样转移。设样本权重初始均为 1/3，标签均为 +1；某轮选出的树桩把前两个样本分对、第三个样本分错，则加权错误率 ε<sub>t</sub> = 1/3。本轮系数 α<sub>t</sub> = ½·ln((1−1/3)/(1/3)) = ½·ln 2 ≈ 0.347。权重更新按 w ← w·exp(−α<sub>t</sub>·y<sub>i</sub>·h<sub>t</sub>(x<sub>i</sub>))：分对样本乘 e<sup>−α</sup> ≈ 0.707，错分样本乘 e<sup>α</sup> ≈ 1.415。未归一化前两个分对样本各约 0.236，错分样本约 0.471；归一化因子 Z ≈ 0.943，归一化后分对样本权重各约 0.25，错分样本权重约 0.50。也就是说，下一轮第三个样本的权重是单个分对样本的两倍，分类器会被迫重点纠正它。</p>
            <div class="src-block src-ai"><pre class="code">输入: 样本 (x_i, y_i), y_i ∈ {−1,+1}, 训练轮数 T
1. 初始化样本权重 D_1(i) = 1/n
2. for t = 1 … T:
   选弱学习器 h_t，使加权误差 ε_t 最小
   计算系数 α_t = ½ · ln((1−ε_t)/ε_t)
   更新权重 D_{t+1}(i) ∝ D_t(i) · exp(−α_t · y_i · h_t(x_i))
   归一化，使全体权重之和为 1
3. 输出强分类器 H(x) = sign( Σ α_t · h_t(x) )</pre></div>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="AdaBoost 系数 α 随加权错误率 ε 变化曲线：ε 越接近 0.5，α 越趋近 0">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="90" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="90" y1="250" x2="90" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="700" y="272" fill="var(--ink-2)" text-anchor="end">ε（加权错误率）</text>
                  <text x="70" y="38" fill="var(--ink-2)" text-anchor="end">α_t</text>
                  <text x="90" y="268" fill="var(--ink-2)" text-anchor="middle">0</text>
                  <text x="395" y="268" fill="var(--ink-2)" text-anchor="middle">0.25</text>
                  <text x="700" y="268" fill="var(--ink-2)" text-anchor="middle">0.5</text>
                  <text x="80" y="200" fill="var(--ink-2)" text-anchor="end">0.5</text>
                  <text x="80" y="92" fill="var(--ink-2)" text-anchor="end">1.0</text>
                  <polyline fill="none" stroke="var(--deck-accent)" stroke-width="1.8" points="
                    151,66 212,49 273,95 334,123 395,150 456,172 517,193 578,213 639,231 700,250"/>
                  <circle cx="395" cy="205" r="5" fill="var(--deck-accent)"/>
                  <text x="410" y="200" fill="var(--ink)">ε=0.25 时 α≈0.549</text>
                  <text x="200" y="70" fill="var(--ink-2)" font-size="11">ε 越小，弱学习器越可靠，α 越大</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-12 组合权重 α<sub>t</sub> 与加权错误率 ε<sub>t</sub> 的关系：α = ½ln((1−ε)/ε)，ε 越接近 0.5 系数越趋近 0（依课件原理重绘）。</p>
            </figure>

            <h3>与其他判别模型的对照</h3>
            <p class="src-ai">把课件列出的几类模型放在同一张表上对照，可以理解为什么实时人脸检测器最终选择了 Boosting。最近邻测试时要在训练库里检索最近邻，样本一大存储和检索都昂贵；支持向量机在高维空间找最大间隔超平面，小样本下表现稳健，但训练规模增大后训练成本上升，且输出的是一个全局决策边界；神经网络表征能力强，但在 2001 年前后受数据规模与算力限制，训练和调参成本都高。Boosting 测试时只是一串阈值比较加加权求和，单轮训练围绕当前权重挑选最优弱学习器，特征选择内嵌在训练流程里，正好契合「特征极多、只求快速淘汰背景窗口」的级联场景。后续深度学习方法用端到端学习替代了手工选弱分类器，但「逐轮关注难分样本」的思路延续在困难样本挖掘等技术中。</p>

            <h3>提升方法的优缺点</h3>
            <div class="callout key">
              <p class="callout-h">优点</p>
              <ul>
                <li>把分类与特征选择结合在一起，训练过程自动挑出有信息量的特征；</li>
                <li>训练复杂度与训练样本数量近似线性；</li>
                <li>在弱学习器形式与提升方案的选择上比较灵活；</li>
                <li>测试时只是一串阈值比较加加权求和，速度快；实现简单，便于工程落地。</li>
              </ul>
            </div>
            <div class="callout warn">
              <p class="callout-h">局限</p>
              <ul>
                <li>需要大量训练样本，尤其是覆盖各种背景与形变的负样本；</li>
                <li>实践中其他判别模型（如支持向量机、卷积神经网络）可能表现更好，这一点在多类问题上尤其明显；</li>
                <li>对噪声标签和异常样本比较敏感，错标样本被反复上调权重后会干扰后续轮次。</li>
              </ul>
            </div>
            <p class="src-ai">与前后讲的联系：Boosting 是 2001 年前后手工特征时代的代表组合方法；第 11 讲会看到卷积神经网络用端到端学习替代手工特征与人工选弱分类器，但「容易错分的样本被重点关注」这一思想，在后续的困难样本挖掘、难例挖掘中仍然延续。理解 Boosting 的另一条线索是偏差—方差权衡：弱分类器偏差略高、方差低，加权组合在压低偏差的同时不至于把方差放大太多。</p>
            <p class="src-ai">常和 Boosting 对照的是 Bagging（装袋）：Bagging 对训练集有放回抽样出多个子集，分别训练同型分类器再投票或平均，各模型并行训练、互相独立，主要用来压低方差；Boosting 则串行训练，每一轮聚焦上一轮分错的样本，主要用来压低偏差。两者都是把多个弱模型组合起来，但样本权重的更新方向不同：Bagging 不改变样本权重，Boosting 显式地把权重向难分样本倾斜。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv10-vj',
      heading: '10.3 Viola-Jones 人脸检测',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>问题背景与三个关键思想</h3>
            <p>Viola 与 Jones 在 CVPR 2001 发表的《Rapid Object Detection using a Boosted Cascade of Simple Features》是实时目标检测的开创性工作：在当时普通的 700 MHz 奔腾 III 机器上即可达到接近实时的人脸检测速度。它面向的任务是正面、直立、光照相对正常的人脸检测，检测器把整幅图像上所有位置、所有尺度的 24×24 子窗口逐一判为「人脸/非人脸」。</p>
            <p>整套方法由三个互相配合的关键思想构成：<strong>矩形（类 Haar）特征</strong>用相邻区域的强度差表示局部纹理；<strong>积分图</strong>把任意矩形区域的求和降到常数时间；<strong>AdaBoost 特征选择 + 分类器级联</strong>从十几万候选特征里挑出有用的子集，并串联多级分类器快速排除明显为负的窗口。下面依次展开。</p>

            <h3>矩形（类 Haar）特征</h3>
            <p>人脸局部有稳定的明暗对比规律：眼睛区域通常比两颊暗，鼻梁两侧比中间区域暗，嘴唇与下巴之间也有明暗分界。矩形特征把这些规律量化为相邻矩形区域之间的强度差：黑块区域求和减去白块区域求和，输出一个特征值。常见类型包括上下两块的横向对比、左右两块的纵向对比，以及三块横向或纵向的对比。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="三种矩形类 Haar 特征：横向两块、纵向两块、三块对比">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g>
                    <rect x="80" y="60" width="130" height="110" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                    <rect x="80" y="60" width="130" height="55" fill="var(--ink-2)" fill-opacity="0.55"/>
                    <text x="145" y="195" fill="var(--ink-2)" text-anchor="middle" font-size="11.5">上下两块：眼区 vs 脸颊</text>
                  </g>
                  <g>
                    <rect x="315" y="60" width="130" height="110" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                    <rect x="315" y="60" width="65" height="110" fill="var(--ink-2)" fill-opacity="0.55"/>
                    <text x="380" y="195" fill="var(--ink-2)" text-anchor="middle" font-size="11.5">左右两块：鼻梁两侧对比</text>
                  </g>
                  <g>
                    <rect x="550" y="60" width="130" height="110" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                    <rect x="550" y="60" width="43" height="110" fill="var(--ink-2)" fill-opacity="0.55"/>
                    <rect x="637" y="60" width="43" height="110" fill="var(--ink-2)" fill-opacity="0.55"/>
                    <text x="615" y="195" fill="var(--ink-2)" text-anchor="middle" font-size="11.5">三块：两侧 vs 中间</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-4 三类矩形类 Haar 特征：深灰区域求和减浅色区域求和，得到一个标量特征值（依课件原理重绘）。</p>
            </figure>
            <p>在一个 24×24 窗口里，特征可以取不同位置、不同尺度、不同类型，课件估算可能的特征超过 180,000 个。特征本身计算很简单，但数量太大，直接全部评估仍然太慢。接下来要解决两个问题：每个矩形区域的求和怎样最快算完，以及怎样从十几万特征里挑出有信息量的一小部分。</p>

            <h3>积分图：常数时间求任意矩形和</h3>
            <p><strong>积分图</strong>（integral image，求和面积表）的定义是：坐标 (x, y) 处的值等于原图中位于其左上方所有像素值之和：</p>
            <div class="formula">ii(x, y) = Σ<sub>x'≤x, y'≤y</sub> I(x', y')</div>
            
            <p>积分图可以两遍扫描递推得到：先算累积行和 s(x, y) = s(x−1, y) + i(x, y)，再按列累积 ii(x, y) = ii(x, y−1) + s(x, y)。建表只需要对原图扫描一遍。</p>
            <p>有了积分图，任意矩形内的像素和只需要查四个角的积分图值、做三次加减。设 A、B、C、D 分别为矩形左上、右上、左下、右下四个角对应的积分图值，则矩形内原图求和为：</p>
            <div class="formula">sum = A − B − C + D</div>
            
            <figure class="fig">
              <svg viewBox="0 0 760 280" role="img" aria-label="积分图四角求和示意：阴影矩形由 A 减 B 减 C 加 D 得到">
                <g style="font-family:var(--font)" font-size="13">
                  <rect x="180" y="50" width="300" height="180" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <rect x="270" y="100" width="140" height="90" fill="var(--deck-accent)" fill-opacity="0.18" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <g fill="var(--ink)">
                    <circle cx="270" cy="100" r="4"/>
                    <circle cx="410" cy="100" r="4"/>
                    <circle cx="270" cy="190" r="4"/>
                    <circle cx="410" cy="190" r="4"/>
                  </g>
                  <text x="252" y="92" fill="var(--ink)">A</text>
                  <text x="418" y="92" fill="var(--ink)">B</text>
                  <text x="252" y="210" fill="var(--ink)">C</text>
                  <text x="418" y="210" fill="var(--ink)">D</text>
                  <text x="490" y="110" fill="var(--ink-2)" font-size="12">阴影矩形求和</text>
                  <text x="490" y="135" fill="var(--ink)" font-weight="700">= A − B − C + D</text>
                  <text x="490" y="160" fill="var(--ink-2)" font-size="11">四次查表，三次加减</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-5 积分图四角求和：无论矩形多大，区域和都由四个角的积分图值相加减得到（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">手算小例子：2×2 原图像素为 <code>[[1, 2], [3, 4]]</code>，积分图四个角为 ii(1,1)=1、ii(1,2)=3、ii(2,1)=4、ii(2,2)=10。只求右下角那个像素 4 所在的 1×1 矩形：sum = 10 − 3 − 4 + 1 = 4，与原像素一致。整幅图求和则直接取 ii(2,2)=10。</p>
            <p class="src-ai">再算一个矩形特征值：以上下两块特征为例，上排白块求和 1+2=3，下排黑块求和 3+4=7，特征值 = 白块和 − 黑块和 = 3 − 7 = −4；左右两块特征则为左列和 1+3=4 减右列和 2+4=6，得 −2。每个矩形和都由积分图四角公式得到，所以不管特征取多大、放在哪个位置，算特征值都只是几次查表与加减。</p>
            <p>积分图带来另一个好处：检测时不必反复缩放原图，直接按尺度缩放矩形特征即可，不同尺度的特征计算成本基本相同。矩形特征是两个（或三个）矩形和之差，因此每个特征都能在常数时间内算出。</p>

            <h3>AdaBoost 特征选择与弱分类器</h3>
            <p>18 万多个候选特征不可能全部用上，Viola-Jones 把特征选择交给 AdaBoost 完成。每一轮在所有「特征 + 阈值 + 极性」组合里，挑出在当前样本权重下加权错误率最低的一个，作为本轮弱分类器；被它错分的样本权重上调，下一轮再挑下一个特征。最终强分类器就是这些单特征弱分类器的加权组合。这样留下来的特征，都是对人脸/非人脸区分最有贡献的。课件第 39 页展示了首先被选中的两个特征：第一个比较眼区与上脸颊区域的强度差（眼区通常更暗），第二个比较双眼区域与鼻梁中部的强度差——与人脸先验直觉一致。</p>
            <p class="src-ai">训练样本的构造同样影响最终效果：正样本是对齐裁切、归一化大小的人脸窗口；负样本则从大量不含人脸的照片里随机裁剪，覆盖杂乱背景、室内墙面、纹理图案等各种非人脸外观。下图这一整面密集排列的相册封面与照片网格，就是一批典型的负样本窗口：它们没有统一的人脸结构，用来教会分类器「什么样的东西不算人脸」。负样本池越大、越多样，检测器误把背景纹理当成人脸的概率就越低。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/nonface-training-montage.jpg" alt="密集排列的相册封面与非人脸照片网格，作为检测器的负样本训练窗口" loading="lazy">
              <p class="fig-cap">图 10-13 一批用于训练的非人脸负样本窗口：各类杂乱背景与封面图案密集排列，覆盖多样非人脸外观（原课件 L10 第 42 页）。</p>
            </figure>

            <h3>注意力级联：先粗后细排除背景</h3>
            <p>即使单个特征很快，一幅图里待评估的子窗口仍以百万计，大部分背景窗口在第一级就可以排除。级联（cascade）把多个分类器串成阶梯：前几级使用很少的特征、计算很快，<strong>漏检率压得很低</strong>（尽量不把人脸放走），先把明显不是人脸的窗口直接淘汰；越往后特征越多、判据越细，只对通过前几级的少量候选继续判断。任何一级判为非人脸，窗口立刻被丢弃，不再进入后续级。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/vj-cascade-diagram.png" alt="三级分类器级联示意图：窗口逐级通过，任一级判为非人脸即被拒绝" loading="lazy">
              <p class="fig-cap">图 10-6 注意力级联：所有多尺度子窗口依次通过各级分类器，被任一级拒绝的窗口进入淘汰集合，全部通过才在该位置判为检测到人脸（原课件 L10 第 41 页）。</p>
            </figure>
            <p>级联能加速的原因是：背景窗口占绝大多数，它们在廉价的前几级就被丢掉，真正进入深层级联的窗口很少；平均下来每个窗口只消耗很少的特征评估。每一级训练时还会做<strong>困难负样本挖掘</strong>：用上一级的误检窗口补充到负样本集，让下一级专门对付上一级漏掉的难分背景。</p>
            <p class="src-ai">级联的整体性能可以用各级指标连乘估算。设第 i 级的检测率（真正人脸通过该级的概率）为 d<sub>i</sub>，误报率（背景窗口被该级放过的概率）为 f<sub>i</sub>，则一个人脸窗口通过全部 L 级的概率为 D = ∏ d<sub>i</sub>，一个背景窗口通过全部 L 级的概率为 F = ∏ f<sub>i</sub>。手算小例子：每级检测率 0.99、误报率 0.4，共 20 级，则整体检测率 D = 0.99<sup>20</sup> ≈ 0.818，整体误报率 F = 0.4<sup>20</sup> ≈ 1.1×10<sup>−8</sup>。可见级联在保住大部分人脸的同时，把背景误报率压到了极低水平；代价是级联越深，漏掉的人脸也会逐级累积。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="级联层级增加时整体误报率快速下降、整体检测率缓慢下降的对比曲线">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="90" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="90" y1="250" x2="90" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="700" y="272" fill="var(--ink-2)" text-anchor="end">级联层级 L</text>
                  <text x="70" y="38" fill="var(--ink-2)" text-anchor="end">概率</text>
                  <text x="90" y="268" fill="var(--ink-2)" text-anchor="middle">1</text>
                  <text x="395" y="268" fill="var(--ink-2)" text-anchor="middle">10</text>
                  <text x="700" y="268" fill="var(--ink-2)" text-anchor="middle">20</text>
                  <polyline fill="none" stroke="var(--ink-2)" stroke-width="1.8" points="90,66 151,71 212,77 273,82 334,88 395,94 456,100 517,106 578,112 639,118 700,123"/>
                  <polyline fill="none" stroke="var(--deck-accent)" stroke-width="1.8" points="90,66 151,150 212,196 273,222 334,237 395,244 456,247 517,249 578,249 639,250 700,250"/>
                  <text x="560" y="108" fill="var(--ink-2)" font-size="11">检测率 0.99^L（缓降）</text>
                  <text x="300" y="210" fill="var(--deck-accent)" font-size="11">误报率 0.4^L（骤降）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-14 级联连乘效果：随层级增加，背景窗口整体误报率快速趋近零，人脸整体检测率仅缓慢下降（依课件原理重绘）。</p>
            </figure>

            <h3>训练规模、检测结果与历史意义</h3>
            <p>按原论文口径，最终检测器由 38 层级联组成，所有层一共使用 6061 个特征；OpenCV 的目标检测模块中提供了该类级联分类器的实现（Haar 级联）。下图是检测器在若干测试图像上的输出：多个正面人脸被矩形框标出，群体照片中的人脸也能被逐个检出。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/vj-face-detection-results.png" alt="Viola-Jones 检测器在多人照片上输出的红色人脸框结果" loading="lazy">
              <p class="fig-cap">图 10-7 Viola-Jones 检测器在测试图像上的输出：红色框标出检出的正面人脸（原课件 L10 第 44 页）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与统一口径（Viola–Jones 训练数据）：</strong>原课件第 35、42 页同时出现“MIT 2706 张 20×20 人脸”和“5000 正样本、3.5 亿负样本”，旧稿把两套口径混在一起。CVPR 2001 原论文使用 4916 张 24×24 手工标注人脸（垂直镜像后 9832 张），约 3.5 亿是 9544 张无脸图中的候选负窗口总数，而不是每轮直接使用的负样本数；每个级联分类器约使用 10000 个负窗口。38 层、6061 个特征等结果数字本身正确。参见 <a href="https://doi.org/10.1109/CVPR.2001.990517">Viola &amp; Jones, Rapid Object Detection using a Boosted Cascade of Simple Features (CVPR 2001)</a>。</p>
            <p>Viola-Jones 的历史意义在于：它在手工特征时代第一次让「实时目标检测」成为可能，论文被持续引用两万余次。它留下的三条思想影响深远——积分图做快速区域求和、提升方法做特征选择、级联做由粗到细的注意力排除。需要注意它的适用边界：检测器主要面向正面直立人脸，对侧面人脸、大角度俯仰、表情夸张、墨镜口罩遮挡和低光照效果明显下降；课件也展示了把同一检测器直接用于侧面人脸时失效的情形。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/side-face-montage.jpeg" alt="侧面、俯仰与大角度偏转的人脸缩略图网格，超出正面直立训练范围" loading="lazy">
              <p class="fig-cap">图 10-15 侧面与大角度偏转的人脸样本：姿态超出训练时的正面直立假设，同一检测器容易漏检或误判（原课件 L10 第 45 页）。</p>
            </figure>`,
        },
      ],
    },
    {
      id: 'sec-mv10-limits',
      heading: '10.4 窗口检测的局限与其他案例',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>滑动窗口检测的优势</h3>
            <p>先小结窗口框架的优点：检测协议非常简单——固定分类器加滑动窗口即可落地；流程直观，便于调试和教学；只要特征选择得当，在正面人脸、行人等外观相对规整的类别上曾经取得过成功。课件第 47 页之后的应用示例也说明，这类检测器被用于影视视频中的人脸跟踪、相册人脸分组、街景人脸模糊保护等消费级场景。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/buffy-video-face-tracking.png" alt="电视剧截图中绿色框跟踪人脸并标注角色名 Buffy" loading="lazy">
              <p class="fig-cap">图 10-16 视频人脸跟踪应用：检测器逐帧框出正面人脸，再结合剧本与字幕对齐推断角色名称（原课件 L10 第 47 页）。</p>
            </figure>

            <h3>局限一：计算复杂度与类别扩展</h3>
            <p>10.1 节已经估算过候选窗口规模：位置 × 方向 × 尺度达到三千万次评估量级。若为每个类别独立训练二元检测器，成本随类别数线性增长；窗口基数如此之大，误报率必须很低，否则背景误检会淹没真实目标。级联只缓解了评估速度问题，并没有从根本上消除候选爆炸。</p>

            <h3>局限二：物体并非都是「盒状」，形变与纹理不规则</h3>
            <p>矩形窗口假设目标被一个轴对齐的矩形包住，但很多物体本身轮廓不规则、细长或分叉，盒状窗口会塞进大量背景。更困难的是<strong>非刚性、可变形物体</strong>：姿态、肢体、视角变化时外观差异很大，假设固定二维结构、固定观察点的表示很难统一刻画；纹理不规则、局部图案不重复的物体，也不容易用整体外观描述子捕捉。课件用 PASCAL VOC 类别的多类别示例说明：椅子、狗、马等目标在姿态、遮挡和尺度上变化很大，单一固定窗口模板难以覆盖。后来的可变形部件模型（DPM）用「整体模板 + 可形变部件」的思路缓解这一问题，仍然属于手工特征时代的窗口检测框架。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/train-detection-boxes.jpeg" alt="站台黄色列车与旁边小汽车上的检测框，细长车辆并非紧凑盒状目标" loading="lazy">
              <p class="fig-cap">图 10-17 细长车辆的检测框：列车沿车身方向拉长，轴对齐矩形中混入大量背景，体现「物体并非都是盒状」的局限（原课件 L10 第 56 页）。</p>
            </figure>

            <h3>局限三：孤立窗口丢失上下文</h3>
            <p>滑动窗口只看窗口内部的局部外观，不利用周围场景信息。同一块局部纹理，放在街道上和放在室内可能含义完全不同；脱离上下文的窗口容易把背景纹理误判为目标。课件对比了整幅街道场景与探测器看到的窗口网格：人能凭街道、建筑、行人关系判断全局，而每个窗口只看到一小块裁剪图像。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/context-street-scene.jpg" alt="包含街道、建筑与行人的完整街景，孤立窗口会丢失这些上下文信息" loading="lazy">
              <p class="fig-cap">图 10-8 完整街景提供了道路、建筑、行人之间的上下文关系；只看孤立裁剪窗口时，这些整体信息全部丢失（原课件 L10 第 58 页）。</p>
            </figure>

            <h3>局限四：训练数据昂贵，对遮挡敏感</h3>
            <p>实践中窗口检测通常需要一个规模很大的裁剪训练集，标注成本高；要求窗口外观与训练样本高度匹配，会导致对部分遮挡过于敏感——目标被其他物体挡住一部分时，窗口外观偏离模板，检测容易丢失。困难负样本虽然可以逐级挖掘，但训练集覆盖不到的姿态与背景，检测器仍然难以泛化。</p>
            <div class="callout warn src-block src-ai">
              <p class="callout-h">正负样本不平衡</p>
              <p>检测任务里正负样本天然极不平衡：一幅图中含目标的窗口只占极小比例，百万级候选窗口绝大多数是背景。若按自然比例训练，分类器很容易把所有窗口都判为负例，换取一个虚高的正确率。实践中靠几条思路缓解：精心采集覆盖多样背景的负样本、在级联训练中做困难负样本挖掘（把上一级误检窗口补进负样本集）、各级分类器分别压低误报率并串联成整体低误报。</p>
            </div>
            <p class="src-ai">即使负样本池很大，外观接近人脸局部结构的背景仍会造成误报。下图是消费级相册软件里的典型误检：几颗带巧克力豆的面团被框成「未知人脸」，说明圆润对称的局部纹理在缺乏上下文约束时容易被误判。这类误报正是必须把整体误报率压得很低、并用级联多级筛选的原因。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/cookie-misdetection.jpg" alt="烤盘上的曲奇面团被误框为人脸，标注未知人脸" loading="lazy">
              <p class="fig-cap">图 10-18 背景误报示例：圆润对称的面团纹理被误判为人脸，体现孤立窗口缺乏上下文时的误报来源（原课件 L10 第 51 页）。</p>
            </figure>

            <h3>案例一：SVM + HOG 行人检测</h3>
            <p>课件列出的三个对照案例中，第一个是 Dalal &amp; Triggs 的行人检测：用<strong>梯度方向直方图</strong>（HOG）描述局部边缘与形状分布，再用支持向量机（SVM）分类。HOG 在滑动窗口内统计梯度方向的局部直方图，对光照和小形变比原始像素更稳健；SVM 在高维特征空间里找最大间隔决策边界。它与 Viola-Jones 的区别在于：特征从像素差换成了梯度方向统计，分类器从提升级联换成了 SVM，但「滑窗 + 窗口分类器」的协议仍然相同。</p>
            <p class="src-ai">HOG 的具体做法是把窗口切成小格子（cell），每个格子统计边缘梯度的方向直方图，再在更大的块（block）内做归一化以抵消光照变化；把所有格子的直方图串联成特征向量，交给 SVM 判断。相比 Haar 特征只看相邻矩形的明暗差，HOG 用梯度方向分布刻画轮廓与姿态，对行人这种有固定站立姿态的目标更有区分力。</p>

            <h3>案例二：最近邻 + Gist 场景分类与 im2gps</h3>
            <p>后两个案例把问题从「框出目标」放宽到「整幅场景归类」。<strong>最近邻分类</strong>把测试点分配给特征空间中最近训练点的标签；特征空间被最近邻关系划分为 Voronoi 区域。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/nn-voronoi-partition.png" alt="二维与三维特征空间中的最近邻 Voronoi 分区示意" loading="lazy">
              <p class="fig-cap">图 10-9 最近邻的 Voronoi 分区：每个区域内的测试点都归属区域内最近的训练样本（原课件 L10 第 67 页）。</p>
            </figure>
            <p><strong>k 近邻</strong>（k-NN）则取最近的 k 个训练点投票：对新点找到最近的 k 个邻居，按多数类别判决。课件示例 k = 5：若 5 个邻居里有 3 个负例、2 个正例，则判为负例。</p>
            <p class="src-ai">距离用欧氏距离 d(p,q) = √((p<sub>x</sub>−q<sub>x</sub>)² + (p<sub>y</sub>−q<sub>y</sub>)²)。手算小例子：测试点在原点 (0,0)，正例为 (1,0)、(0,1)、(3,3)，负例为 (−1,0)、(0,−2)。各点距离分别为 1、1、√8≈2.83、1、2。取 k = 3，最近的三个邻居是 (1,0) 正、(0,1) 正、(−1,0) 负，两正一负，判为正例。k 的选择会改变结果：k 太小容易受噪声点影响，k 太大则会混入远处不相关样本；特征量纲不一致时，通常要先归一化或标准化再算距离。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch10/knn-majority-vote.png" alt="k 近邻投票示意：围绕测试点 x 取 5 个最近邻居按多数类别判决" loading="lazy">
              <p class="fig-cap">图 10-10 k 近邻多数投票：测试点 x 周围最近的 k 个邻居按标签多数表决（原课件 L10 第 68 页）。</p>
            </figure>
            <p>场景表示用 <strong>Gist 全局描述子</strong>：不刻画某个具体物体，而是捕捉整幅场景的「精髓」，在保留一定空间布局信息的前提下汇总全局属性。课件列出的成分包括：LAB 颜色空间的 4×14×14 颜色直方图、基于 512 个条目滤波器组的纹理基元直方图、直线统计的线条特征直方图；这些全局特征再经 PCA 降维形成 Gist 向量。</p>
            <p>im2gps（Hays &amp; Efros, CVPR 2008）是 kNN + Gist 路线的代表：用超过 600 万张带地理标签、由 109,788 名摄影师上传的照片建立场景库，对新照片提取全局描述子，在库里做最近邻匹配，估计拍摄地理位置。这个案例最能说明<strong>数据的重要性</strong>：算法本身只是简单的最近邻，但只要有足够多有代表性的样本，简单方法也能解决看起来很难的问题。</p>

            <h3>三个案例对照与最近邻优缺点</h3>
            <div class="src-block src-ai"><table class="tbl">
              <thead>
                <tr><th>案例</th><th>特征/表示</th><th>分类器</th><th>任务对象</th></tr>
              </thead>
              <tbody>
                <tr><td>行人检测（Dalal &amp; Triggs）</td><td>HOG 梯度方向直方图</td><td>支持向量机</td><td>行人</td></tr>
                <tr><td>人脸检测（Viola &amp; Jones）</td><td>矩形类 Haar 特征</td><td>AdaBoost 提升级联</td><td>正面人脸</td></tr>
                <tr><td>场景定位（im2gps）</td><td>Gist 全局场景描述子</td><td>k 近邻</td><td>场景类别/地理位置</td></tr>
              </tbody>
            </table></div>
            <div class="callout key">
              <p class="callout-h">最近邻的优缺点</p>
              <ul>
                <li><strong>优点</strong>：容易实现；特征与距离函数可以灵活选择；天然支持多类别；只要训练数据有代表性，实践中效果不错。</li>
                <li><strong>缺点</strong>：最近邻搜索在大规模库上是昂贵的检索问题；需要存储全部训练样本；必须事先定义一个有意义的距离函数，距离选得不好，最近邻也不可靠。</li>
              </ul>
            </div>
            <p>本讲作业（课件第 75 页）：编写伪代码描述 Viola-Jones 实现人脸检测的过程；阅读论文《Rapid Object Detection using a Boosted Cascade of Simple Features》（CVPR 2001）。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv10-quiz',
      heading: '10.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲小结</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 260" role="img" aria-label="Viola-Jones 训练与检测流水线总结：样本到特征到级联，再到滑窗检测">
                <g style="font-family:var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4">
                    <rect x="30" y="40" width="150" height="56" rx="9"/>
                    <rect x="220" y="40" width="150" height="56" rx="9"/>
                    <rect x="410" y="40" width="150" height="56" rx="9"/>
                    <rect x="600" y="40" width="130" height="56" rx="9"/>
                  </g>
                  <text x="105" y="64" fill="var(--ink)" text-anchor="middle" font-weight="700">正/负样本</text>
                  <text x="105" y="83" fill="var(--ink-2)" text-anchor="middle" font-size="11">24×24 标注窗口</text>
                  <text x="295" y="64" fill="var(--ink)" text-anchor="middle" font-weight="700">矩形特征 + 积分图</text>
                  <text x="295" y="83" fill="var(--ink-2)" text-anchor="middle" font-size="11">常数区域求和</text>
                  <text x="485" y="64" fill="var(--ink)" text-anchor="middle" font-weight="700">AdaBoost 选特征</text>
                  <text x="485" y="83" fill="var(--ink-2)" text-anchor="middle" font-size="11">弱分类器加权组合</text>
                  <text x="665" y="64" fill="var(--ink)" text-anchor="middle" font-weight="700">38 层级联</text>
                  <text x="665" y="83" fill="var(--ink-2)" text-anchor="middle" font-size="11">由粗到细淘汰</text>
                  <path d="M180 68 h 34" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M370 68 h 34" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <path d="M560 68 h 34" stroke="var(--ink-2)" stroke-width="1.5" fill="none"/>
                  <rect x="220" y="150" width="380" height="60" rx="10" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="410" y="176" fill="var(--ink)" text-anchor="middle" font-weight="700">检测阶段：多尺度滑动窗口 → 逐级通过级联 → 输出人脸框</text>
                  <text x="410" y="197" fill="var(--ink-2)" text-anchor="middle" font-size="11">背景窗口在前几级被快速淘汰，少量候选进入深层判断</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-11 Viola-Jones 训练与检测流水线总览（依课件原理重绘）。</p>
            </figure>
            <figure class="fig">
              <svg viewBox="0 0 760 300" role="img" aria-label="精确率召回率曲线示意：随召回率上升，精确率整体下降，标出一个工作点">
                <g style="font-family:var(--font)" font-size="12.5">
                  <line x1="90" y1="250" x2="700" y2="250" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <line x1="90" y1="250" x2="90" y2="30" stroke="var(--ink-2)" stroke-width="1.5"/>
                  <text x="700" y="272" fill="var(--ink-2)" text-anchor="end">召回率 Recall</text>
                  <text x="70" y="38" fill="var(--ink-2)" text-anchor="end">精确率 Precision</text>
                  <text x="90" y="268" fill="var(--ink-2)" text-anchor="middle">0</text>
                  <text x="395" y="268" fill="var(--ink-2)" text-anchor="middle">0.5</text>
                  <text x="700" y="268" fill="var(--ink-2)" text-anchor="middle">1</text>
                  <polyline fill="none" stroke="var(--deck-accent)" stroke-width="1.8" points="
                    120,55 180,66 240,82 300,102 360,124 420,146 480,166 540,184 600,200 660,214 700,224"/>
                  <circle cx="360" cy="124" r="5" fill="var(--deck-accent)"/>
                  <text x="375" y="118" fill="var(--ink)">选定阈值对应的工作点</text>
                  <text x="150" y="48" fill="var(--ink-2)" font-size="11">阈值放松：召回升、精确率降</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 10-19 精确率—召回率曲线示意：阈值由紧到松，召回率上升的同时精确率通常下降，工作点按任务偏好选取（依课件原理重绘）。</p>
            </figure>
            <div class="src-block src-ai"><ul>
              <li>目标检测可看成「全位置、全尺度的二元分类」：训练模型 → 生成候选 → 评分；评估用精确率、召回率与 IoU。</li>
              <li>Boosting 逐轮上调错分样本权重，弱学习器按 α<sub>t</sub> = ½ln((1−ε<sub>t</sub>)/ε<sub>t</sub>) 加权组合成强分类器。</li>
              <li>Viola-Jones 三支柱：矩形类 Haar 特征、积分图常数时间求和、AdaBoost 特征选择加注意力级联。</li>
              <li>窗口框架的局限：候选爆炸、非盒状与形变目标、上下文丢失、数据昂贵且对遮挡敏感；对照案例有 SVM+HOG 行人检测、kNN+Gist 场景定位。</li>
            </ul></div>

            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>滑动窗口检测在训练阶段和测试阶段分别做什么？为什么候选评估次数会随位置、方向、尺度相乘增长？</li>
              <li>写出 AdaBoost 中弱学习器权重 α<sub>t</sub> 与加权错误率 ε<sub>t</sub> 的关系，并解释它为什么不是「与准确率成正比」。</li>
              <li>积分图如何把任意矩形区域的求和降到常数时间？写出四角求和公式，并说明矩形 Haar 特征为什么能因此快速计算。</li>
              <li>级联为什么能大幅加速检测？为什么前几级分类器优先压低漏检率，而不是优先压低误报率？</li>
              <li>两个检测框 A、B 面积均为 100，交集面积为 25，求 IoU；若 IoU 阈值取 0.5，这两个框是否算命中同一目标？</li>
              <li>某轮 AdaBoost 的加权错误率 ε<sub>t</sub> = 1/3，求本轮弱学习器系数 α<sub>t</sub>，并说明错分样本权重相对正确样本的放大幅度。</li>
              <li>级联共 20 级，每级检测率 0.99、误报率 0.4，分别求整体检测率与整体误报率。</li>
              <li>kNN 中测试点在 (0,0)，正例为 (1,0)、(0,1)、(3,3)，负例为 (−1,0)、(0,−2)；取 k = 3，判决类别是什么？</li>
            </ol></div>

            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>训练阶段：准备正/负样本、定义特征、选择分类器并拟合参数；测试阶段：在新图像上按多位置、多尺度滑动窗口，逐窗口提特征、打分，高分窗口输出为检测结果。候选数量是位置数 × 方向数 × 尺度数的组合，每多一个位置或尺度都要独立评估一次窗口，因此评估次数按乘积增长。</li>
              <li>α<sub>t</sub> = ½·ln((1−ε<sub>t</sub>)/ε<sub>t</sub>)，且要求 ε<sub>t</sub> &lt; 1/2。α 随错误率非线性变化：错误率越低 α 越大，错误率接近 1/2 时 α 趋近 0；它不是准确率的线性正比，错误率与系数之间是对数关系。</li>
              <li>积分图在 (x,y) 处存左上方所有像素之和，两遍扫描递推建成；矩形和 sum = A − B − C + D，只需四次查表、三次加减。Haar 特征是两个或三个矩形和之差，每个矩形和都由积分图常数时间算出，因此特征值也能常数时间得到。</li>
              <li>背景窗口占绝大多数，前几级用很少特征快速淘汰明显为负的窗口，只有少量候选进入深层级联，平均每窗口消耗的评估很少。前几级放走人脸（漏检）代价很高，一旦放走就无法在后续级联找回，因此前几级要把漏检率压到很低；误报可以靠后续更细的层级联逐步纠正。</li>
              <li>IoU = 25 / (100 + 100 − 25) = 25/175 ≈ 0.143，低于 0.5 阈值，不算命中同一目标；NMS 中也会把与最高分框 IoU 超过阈值的重复框抑制掉。</li>
              <li>α<sub>t</sub> = ½·ln((1−1/3)/(1/3)) = ½·ln 2 ≈ 0.347。错分样本权重乘 e<sup>α</sup> ≈ 1.415，正确样本乘 e<sup>−α</sup> ≈ 0.707，两者权重之比为 e<sup>2α</sup> = 2，即错分样本下一轮权重是正确样本的约两倍。</li>
              <li>整体检测率 D = 0.99<sup>20</sup> ≈ 0.818；整体误报率 F = 0.4<sup>20</sup> ≈ 1.1×10<sup>−8</sup>。级联在保留大部分人脸的同时把背景误报压到极低，但漏检也会逐级累积。</li>
              <li>各点到原点的欧氏距离为 1、1、√8≈2.83、1、2；最近的三个邻居是 (1,0) 正、(0,1) 正、(−1,0) 负，两正一负，判为正例。</li>
            </ol></div>

            <h3>学习路径提示</h3>
            <p class="src-ai">复习本讲时建议按三条线索串起来：一是<strong>协议线</strong>——表示、分类器、候选生成与评分这三步，在人脸、行人、场景三个案例中分别由什么承担；二是<strong>加速线</strong>——积分图把区域求和降到常数时间、AdaBoost 只选少量有用特征、级联由粗到细淘汰背景，三者共同换来实时检测；三是<strong>局限线</strong>——候选爆炸、形变与非盒状目标、上下文丢失、样本不平衡与遮挡敏感，这些局限正是后续可变形部件模型、上下文建模乃至深度学习检测器要解决的问题。</p>

            <h3>拓展阅读与动手练习</h3>
            <div class="src-block src-ai"><ul>
              <li>原论文：<a href="https://doi.org/10.1109/CVPR.2001.990517">Viola &amp; Jones, Rapid Object Detection using a Boosted Cascade of Simple Features, CVPR 2001</a>；可结合 IJCV 2004 扩展版《Robust Real-Time Face Detection》对照阅读级联训练与困难负样本挖掘细节。</li>
              <li>维基百科条目：<a href="https://en.wikipedia.org/wiki/Viola%E2%80%93Jones_object_detection_framework">Viola–Jones object detection framework</a>，含级联错误率连乘、首级两特征淘汰约一半窗口等总结性说明。</li>
              <li>教材拓展：Szeliski《Computer Vision: Algorithms and Applications》中关于目标检测、窗口扫描与分类器评价的章节，书站 <a href="https://szeliski.org/Book/">https://szeliski.org/Book/</a>。</li>
              <li>动手练习：在 OpenCV 官方文档 <a href="https://docs.opencv.org/4.x/">https://docs.opencv.org/4.x/</a> 中查找级联分类器（CascadeClassifier）示例，用自带的 Haar 人脸级联模型跑一张多人合影，统计检出框数量；再尝试调整缩放比例 scaleFactor、最小邻域 minNeighbors 等参数，观察漏检与误报的变化。</li>
            </ul></div>`,
        },
      ],
    },
  ],
};

export default ch10;
