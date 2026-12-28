/* 第 1 讲 课程导论与线性滤波 —— 依据「2025-lecture 1- course intro linear filter」整理 */
import { MV_FIG } from './figures';
import type { GenChapter } from '../types';

const ch1: GenChapter = {
  id: 'deck1',
  no: '第1讲',
  title: '课程导论与线性滤波',
  subtitle: '计算机视觉的定义与挑战 · 课程三部分路线 · 数字图像 · 噪声与平滑滤波 · 相关、卷积与中值滤波',
  lede:
    '<p>本讲先回答「计算机视觉是什么、为什么难」，再给出课程从低级视觉到高级视觉的路线图；随后进入第一项基本工具——<strong>线性滤波</strong>：把图像看成函数，用一个小核在邻域内做加权组合，完成去噪、平滑与特征提取。理解相关与卷积的区别、边界处理方式、高斯核的参数含义，是后面梯度、边缘与纹理各讲的共同基础。</p>',
  toc: [
    { id: 'sec-mv1-what', text: '1.1 什么是计算机视觉', level: 2 },
    { id: 'sec-mv1-hard', text: '1.2 为什么视觉很难', level: 2 },
    { id: 'sec-mv1-course', text: '1.3 课程路线与考核', level: 2 },
    { id: 'sec-mv1-image', text: '1.4 数字图像与滤波的用途', level: 2 },
    { id: 'sec-mv1-smooth', text: '1.5 噪声类型与平滑滤波器', level: 2 },
    { id: 'sec-mv1-conv', text: '1.6 相关、卷积与中值滤波', level: 2 },
    { id: 'sec-mv1-self', text: '1.7 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv1-what',
      heading: '1.1 什么是计算机视觉',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <p>人看一张照片时，几乎下意识就能说出画面里有什么物体、人在做什么、场景大概在哪里；但计算机拿到的并不是一幅"画"，而是一长串数字。<strong>计算机视觉（Computer Vision，CV）</strong>这门学科的目标，就是开发使机器能够"理解"或分析图像和视频的方法：从最底层的像素阵列出发，逐步恢复出描述场景、物体与动作的信息。本课程是一门入门视觉课程，内容覆盖从低级特征提取到高级视觉识别的基本主题。</p>
            <h3>一、从视觉数据里能做哪三类事</h3>
            <p class="src-ai">课件把"自动理解图像和视频"拆成由浅入深的三个层次，理解这三个层次可以帮你判断一个视觉任务到底属于哪一类。</p>
            
            <ul>
              <li><strong>测量（Measurement）</strong>：从视觉数据中计算三维世界的属性。典型任务包括实时立体视觉（Real-time Stereo，由两幅视图恢复深度）、运动中恢复结构（Structure from Motion，SfM，由视频序列重建场景与相机运动）、目标跟踪（Tracking，在序列帧中持续定位同一目标）。这类任务的输出是几何量：距离、深度、位姿、轨迹。</li>
              <li><strong>感知与解释（Perception &amp; Interpretation）</strong>：用算法和表示让机器识别物体、人物、场景和活动，回答"这是什么、在做什么、属于什么场景"。这类任务的输出是语义标签、区域划分或关系描述。</li>
              <li><strong>搜索与组织（Search &amp; Organization）</strong>：为挖掘、检索和与视觉数据交互提供算法，例如以图搜图、按主题归档视频、在海量图片库中找到相关内容。</li>
            </ul>

            <figure class="fig">
              <img src="${MV_FIG}ch1/measurement-applications.jpg" alt="实时立体视觉、运动中恢复结构与目标跟踪三类测量任务的结果示例" loading="lazy">
              <p class="fig-cap">图 1-1 面向测量的视觉应用：左为深度/视差结果，中为由多视图重建的场景点云，右为人体与手部的跟踪（原课件 L1 第 5 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch1/recognition-annotations.jpg" alt="一幅游乐园场景被标注出天空、树木、摩天轮、游乐设施、人群等物体与活动" loading="lazy">
              <p class="fig-cap">图 1-2 视觉感知与解释：同一场景可以被标注出物体、活动、场景、位置、人脸、手势、动作、情绪等多个语义层（原课件 L1 第 7 页）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch1/search-query-archives.png" alt="查询图像进入图像或视频存档库，按相似度返回编号 1、2、3 的相关内容" loading="lazy">
              <p class="fig-cap">图 1-15 视觉搜索与组织：查询在存档库中检索并返回排序后的相关内容（原课件 L1 第 9 页）。</p>
            </figure>
            <p class="src-ai">搜索与组织层在大规模视觉库上工作：以一幅缩略图、一段关键词或一段视频为查询，在存档库中按相似度或主题检索出相关内容，再按一定次序返回；课件示意图把这条链路概括为"查询 → 图像或视频存档库 → 相关内容"。与测量层、解释层相比，搜索层的输出仍是一组视觉条目，而不是单一几何量或语义标签。</p>
            <h3>二、视觉与相邻学科的分工</h3>
            <p>计算机视觉与人工智能、计算机图形学、图像处理、算法、认知科学、机器学习都有交叉，但关注点并不相同，最容易混淆的是下面两组：</p>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>相邻领域</th><th>处理方向</th><th>与计算机视觉的区别</th></tr></thead>
              <tbody>
                <tr><td>计算机图形学</td><td>三维模型 → 图像</td><td>正向绘制：已知场景几何与材质，生成画面；视觉则是反向过程：由画面反推场景</td></tr>
                <tr><td>图像处理</td><td>图像 → 图像</td><td>主要做增强、变换、压缩等像素级操作；视觉要求得到语义层的解释</td></tr>
                <tr><td>机器学习</td><td>从数据中学习模型</td><td>为视觉识别提供方法；视觉提供数据表示与任务约束</td></tr>
                <tr><td>认知科学</td><td>研究生物视觉机理</td><td>为人脑如何整合视觉信息提供参照；工程实现不直接复制生理结构</td></tr>
              </tbody>
            </table>
            </div>
            <h3>三、为什么值得做视觉</h3>
            <p>随着图像与视频来源爆炸式增长，视觉技术的价值主要体现在五个方向：把人从枯燥、简单的重复性检查任务中解放出来；增强人的感知能力（如医学影像辅助判读）；推进人机交互与可视化；为机器人和自主代理提供感知能力；组织视觉内容并开放检索与访问。课件列举的实际应用覆盖医学与神经影像（图像引导手术、磁共振成像分析）、影视特效、安全与保障（驾驶员安全、行人检测、视频监控）等场景。</p>
            <h3>四、两个层次的具体例子</h3>
            <p class="src-ai">把测量与解释两层落到常见任务上，可以看得更清楚。测量层的输出是几何量：立体视觉由左右两幅视图的视差推算每个位置的深度；运动中恢复结构从视频序列里估计相机位姿与稀疏场景点云；跟踪在相邻帧之间持续关联同一个目标的位置。这些任务回答"在哪里、有多远、怎么动"。</p>
            <p class="src-ai">解释层的输出是语义量：图像分类给出整张图的整体标签；目标检测用框圈出物体并给出类别；语义分割为每个像素指定类别；活动识别判断画面中人在做什么。这些任务回答"是什么、在做什么"。搜索组织层则在大规模库上按相似度检索，例如输入一幅缩略图找到风格相似的一组照片。</p>
            <p class="src-ai">需要注意：两层并不是割裂的。测量得到的深度、轮廓可以作为识别的线索；识别出的物体也能反过来约束几何估计。本课程在 Part 2、Part 3 依次展开分割、特征、立体视觉与识别，而 Part 1 的滤波、边缘、纹理，正是这些上层任务共用的底层描述。</p>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>计算机视觉让机器自动理解图像和视频，任务分为测量、感知解释、搜索组织三层。</li>
              <li>图形学是"模型 → 图像"的正向绘制，视觉是"图像 → 世界解释"的反问题。</li>
              <li>视觉应用横跨医疗、安防、导航、影视、机器人与内容检索。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv1-hard',
      heading: '1.2 为什么视觉很难',
      blocks: [
        {
          type: 'html',
          html: `
            <p>人眼觉得"看图说话"理所当然，但把同样的任务交给机器却异常困难。课件给出的核心判断是：视觉是一个<strong>病态问题（ill-posed problem）</strong>——现实世界比我们能从图像中测量到的要复杂得多。</p>
            <h3>一、三维投影成二维，过程无法真正逆转</h3>
            <p class="src-ai">成像把三维场景投影成二维图像：光源照亮物体，反射光经过成像系统会聚到像平面，传感器再把每个位置的亮度记录下来。这条链路是有损的——深度信息在投影中被压扁，纹理、颜色、材质混合在一起。因此，同一个二维图像可能对应无穷多种三维解释：画面里的一块深色区域，可能是黑色物体、也可能是阴影；远处的小物体和近处的大物体可以产生同样大小的成像。我们无法从一张图像"真正逆转"出唯一的世界模型，只能借助先验知识和假设做合理推断。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/image-number-matrix.jpg" alt="同一张游乐园照片被转换为右侧由亮度数字组成的矩阵" loading="lazy">
              <p class="fig-cap">图 1-3 计算机实际拿到的输入：一张照片对应一个亮度数字矩阵，语义信息并不直接出现在数字里（原课件 L1 第 15 页）。</p>
            </figure>
            <p class="src-ai">在数学上，不适定问题通常指解不唯一、或解对输入扰动不稳定的问题。视觉恰好两者都占：同一画面有多种合理解释，而噪声、压缩伪影、光照变化又会让输入轻微波动，输出的解释却可能完全不同。这也是为什么视觉算法必须显式引入特征、约束和先验，而不能只靠逐像素比对。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 210" role="img" aria-label="同一幅二维图像可以对应黑色物体或阴影区域两种三维解释">
                <defs>
                  <marker id="mv1-ill-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="40" y="45" width="160" height="120" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <circle cx="120" cy="105" r="34" fill="var(--ink-2)"/>
                  <text x="120" y="188" fill="var(--ink)" text-anchor="middle" font-weight="700">同一张二维图像</text>
                  <line x1="200" y1="80" x2="330" y2="60" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-ill-arr)"/>
                  <line x1="200" y1="130" x2="330" y2="150" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-ill-arr)"/>
                  <rect x="340" y="25" width="380" height="70" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="530" y="55" fill="var(--ink)" text-anchor="middle" font-weight="700">解释一：黑色物体表面</text>
                  <text x="530" y="78" fill="var(--ink-2)" text-anchor="middle">深色区域来自物体本身的颜色与材质</text>
                  <rect x="340" y="115" width="380" height="70" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="530" y="145" fill="var(--ink)" text-anchor="middle" font-weight="700">解释二：另一个物体投下的阴影</text>
                  <text x="530" y="168" fill="var(--ink-2)" text-anchor="middle">深色区域来自遮挡造成的光照减弱</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-16 病态问题的歧义：同一幅二维画面可对应多种三维解释，需要先验约束才能选出合理的一种（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">把歧义落到具体例子上：图像里一个直径约 20 像素的圆形光斑，既可能是近处一枚硬币，也可能是远处一块标牌；画面中一道横向暗带，既可能是物体本身的深色条纹，也可能是另一个物体投下的阴影。仅凭单幅图像无法区分这些情形，算法必须依赖光照模型、轮廓连续性、常见尺寸等先验做取舍。</p>
            <h3>二、干扰参数太多：同一物体可以差得很远</h3>
            <p>课件列出的干扰参数包括：光照条件、物体姿态、杂乱背景、遮挡、类内外观差异、观察视角，以及上下文对解释的影响。同一只猫，在正面与侧面、强光与弱光、被沙发挡住一半时，像素差异非常大，但人仍然知道它是猫；反过来，外表相似的不同物体也可能在特定视角下被混淆。机器要做的，正是在这些变化中抓住不变的身份与类别信息。</p>
            <div class="src-block src-ai">
            <ul>
              <li><strong>类内差异</strong>：同一类别内部，个体、表情、姿态、穿着、形变都不相同。</li>
              <li><strong>上下文依赖</strong>：同一形状在不同场景里含义不同，识别时常需要周围区域提供线索。</li>
              <li><strong>遮挡与杂乱</strong>：目标只露出一部分，背景中还有大量无关结构需要忽略。</li>
            </ul>
            </div>
            <h3>三、规模上的复杂性</h3>
            <p>除了成像机理上的困难，视觉面对的数据规模也很大：一张图像包含数百万个像素；人类可识别的物体类别数量庞大；像人体这样的关节物体，姿态自由度有三十多个；在线图片以十亿计，视频也在持续累积。课件引用的研究综述指出，灵长类动物大脑皮层中大约一半区域参与视觉信息处理，可见生物视觉系统为解决这个问题付出了多大代价。</p>
            <p class="src-ai">正因为不能逐像素比较，本课程的思路是分层处理：先用滤波、边缘、纹理等局部描述把原始像素压缩成结构化特征，再在特征之上做分组、拟合与识别。后续每一讲的工具，几乎都可以看作"从像素中提取某种稳定信息"的手段。</p>
            <h3>四、机器靠什么克服病态性：先验与约束</h3>
            <p class="src-ai">既然单张图像不能唯一确定三维世界，视觉算法就必须引入额外约束来"选出"合理的解释。常见的先验包括：相邻像素大概率属于同一物体、物体轮廓通常平滑、场景中物体的大小和位置符合常识、同类物体有相似的局部外观。算法把这些先验写成平滑性约束、形状约束或统计模型，在所有可能解释中挑出最合理的一个。理解这一点，就能明白为什么后面讲平滑滤波时要强调"邻域相似"，讲分割时要强调"区域一致性"——它们都是在给病态问题补充约束。</p>
            <p class="src-ai">光照变化是最典型的干扰之一：同一面墙在顺光、侧光和阴影下灰度可以相差很大，但机器不能因此把它当成不同物体；视角变化则让同一物体的轮廓在图像中发生明显伸缩。课程中后续介绍的特征描述、边缘检测和局部不变特征，都是在尝试提取对这些变化不敏感的表示。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>不要把"视觉难"理解成"算法算得慢"。困难首先来自问题本身：解不唯一、受干扰参数影响大；计算效率只是工程层面的第二位问题。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv1-course',
      heading: '1.3 课程路线与考核',
      blocks: [
        {
          type: 'html',
          html: `
            <p>这门课把计算机视觉的主要主题组织成由低到高的三部分：先处理像素级的低级视觉，再做区域与几何层面的中级视觉，最后进入类别与识别层面的高级视觉。理解这条路线，有助于在后续学习中判断每个工具服务于哪一层目标。</p>
            <h3>一、三部分内容路线</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="课程三部分路线：低级视觉、中级视觉、高级视觉依次推进">
                <defs>
                  <marker id="mv1-road-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="20" y="40" width="215" height="150" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="127" y="68" fill="var(--ink)" text-anchor="middle" font-weight="700" font-size="14">Part 1 低级视觉</text>
                  <text x="127" y="98" fill="var(--ink-2)" text-anchor="middle">课程简介 · 线性滤波器</text>
                  <text x="127" y="122" fill="var(--ink-2)" text-anchor="middle">梯度与边缘</text>
                  <text x="127" y="146" fill="var(--ink-2)" text-anchor="middle">二值图像分析</text>
                  <text x="127" y="170" fill="var(--ink-2)" text-anchor="middle">纹理</text>
                  <line x1="235" y1="115" x2="262" y2="115" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-road-arr)"/>
                  <rect x="272" y="40" width="215" height="150" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="379" y="68" fill="var(--ink)" text-anchor="middle" font-weight="700" font-size="14">Part 2 中级视觉</text>
                  <text x="379" y="98" fill="var(--ink-2)" text-anchor="middle">霍夫变换</text>
                  <text x="379" y="122" fill="var(--ink-2)" text-anchor="middle">图像分割</text>
                  <text x="379" y="146" fill="var(--ink-2)" text-anchor="middle">局部不变特征检测</text>
                  <text x="379" y="170" fill="var(--ink-2)" text-anchor="middle">立体视觉</text>
                  <line x1="487" y1="115" x2="514" y2="115" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-road-arr)"/>
                  <rect x="524" y="40" width="215" height="150" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="631" y="68" fill="var(--ink)" text-anchor="middle" font-weight="700" font-size="14">Part 3 高级视觉</text>
                  <text x="631" y="98" fill="var(--ink-2)" text-anchor="middle">实例识别</text>
                  <text x="631" y="122" fill="var(--ink-2)" text-anchor="middle">监督分类式目标检测</text>
                  <text x="631" y="146" fill="var(--ink-2)" text-anchor="middle">视觉识别的深度学习</text>
                  <text x="631" y="170" fill="var(--ink-2)" text-anchor="middle">卷积神经网络与视觉属性</text>
                  <text x="380" y="216" fill="var(--ink-2)" text-anchor="middle" font-size="12.5">像素级处理 → 区域与几何 → 类别与识别</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-4 课程三部分路线图（依课件目录重绘）：低级视觉处理像素，中级视觉组织区域与几何，高级视觉完成识别与检测。</p>
            </figure>
            <h3>二、三部分分别学什么</h3>
            <p><strong>Part 1 低级视觉</strong>面向像素本身：本讲的线性滤波是起点，随后学习梯度与边缘检测，把灰度突变的位置找出来；二值图像分析处理分割后的区域形状、连通分量与几何量；纹理分析描述局部灰度重复模式。这一部分的输出仍是图像或局部特征，不直接回答"这是什么物体"。</p>
            <p><strong>Part 2 中级视觉</strong>在局部特征之上组织结构：霍夫变换从边缘点中拟合直线、圆等规则形状；分割把图像划分为语义一致的区域；局部不变特征检测寻找在尺度、视角变化下仍可重复定位的关键点；立体视觉由多幅视图恢复深度。这一部分开始恢复场景的几何与组织。</p>
            <p><strong>Part 3 高级视觉</strong>面向类别与识别：实例识别把区域或整体归入已知类别；目标检测作为监督分类问题，定位并框出多个物体；最后进入用于视觉识别的深度学习，介绍卷积神经网络与视觉属性。课程最后三分之一以监督学习为主线。</p>
            <h3>三、课程定位、先修基础与考核</h3>
            <p>本课程是高年级本科课程：介绍计算机视觉的主要主题，覆盖图像处理、分组与多视图等基础；识别部分重点放在监督学习，对应课程最后三分之一的内容。课程要求动手实践算法，同时建立"视觉作为一个研究领域"的视角——不仅知道公式怎么用，也了解问题是怎么提出的、有哪些经典思路。学习时建议具备线性代数、概率统计与基础编程能力；作业和实验会要求把算法在图像上实际跑通并观察参数影响。</p>
            <p><strong>评分政策</strong>：12 次作业共 40 分，4 个实验共 30 分，期末考试 30 分。授课教师为吴晶晶，实验教师为秦伟。主要参考书是 Rick Szeliski 的《Computer Vision: Algorithms and Applications》，并参考 UT Austin 的 376 课程公开材料。作业与实验通常围绕课堂算法展开：先理解公式与手算过程，再用代码在示例图像上验证，最后分析参数变化带来的结果差异。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 200" role="img" aria-label="评分构成：作业 40 分、实验 30 分、期末考试 30 分">
                <g font-family="var(--font)" font-size="13">
                  <text x="60" y="62" fill="var(--ink)" font-weight="700">12 次作业</text>
                  <rect x="180" y="44" width="336" height="30" rx="6" fill="var(--deck-accent)"/>
                  <text x="530" y="65" fill="var(--ink)" font-weight="700">40 分</text>
                  <text x="60" y="117" fill="var(--ink)" font-weight="700">4 个实验</text>
                  <rect x="180" y="99" width="252" height="30" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="446" y="120" fill="var(--ink)" font-weight="700">30 分</text>
                  <text x="60" y="172" fill="var(--ink)" font-weight="700">期末考试</text>
                  <rect x="180" y="154" width="252" height="30" rx="6" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="446" y="175" fill="var(--ink)" font-weight="700">30 分</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-17 课程评分构成：作业占 40 分、实验占 30 分、期末考试占 30 分（依课件评分政策重绘）。</p>
            </figure>
            <p class="src-ai">按课件的评分结构，学习投入大致分三条线：作业围绕课堂算法完成推导、手算与代码验证，实验在示例图像上跑通完整流程并观察参数影响，期末考试考查对概念、核与性质的理解。三条线对应不同能力：作业重推导，实验重实现与现象观察，考试重辨析与表达。</p>
            <p class="src-ai">课件在课程介绍部分安排过一次头脑风暴：从前面列举的应用或任务中任选一个，先想清楚这个系统应该具备哪些功能，再直观回答它要解决的技术问题是什么。这个练习对应后续学习的主线：上层任务目标决定了需要提取什么底层特征，而滤波、边缘、纹理这些低级工具正是为上层目标准备线索。</p>
            <p class="src-ai">从学习节奏看，建议每讲结束后完成三件事：复述本讲的动机与直觉，独立走完一个手算算例，再在代码上换一组参数观察输出变化。只看课件结论而不动手算例，遇到核设计、边界处理等细节时很容易出错。</p>
            <p class="src-ai">课程内容与工程实践的对应关系也值得提前了解：低级视觉中的滤波、边缘、纹理，是几乎所有视觉系统的预处理步骤；中级视觉的分组与几何恢复，服务于三维重建、机器人导航等任务；高级视觉的识别与检测，则直接支撑人脸、行人、车辆等具体应用。理解每一部分在整条流水线中的位置，有助于在做作业时知道某个参数调整是在影响哪一层结果。</p>
            <p class="src-ai">从研究视角看，计算机视觉的发展始终围绕"如何表示视觉信息"展开：早期以手工设计的滤波器和特征为主，后期逐步转向从数据中学习特征表示。本课程先讲清经典手工方法，正是为了理解这些表示要解决什么问题，再过渡到深度学习方法时能看清其来龙去脉。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">学习建议</p><p>滤波、边缘、纹理这些低级工具看似简单，却是后续霍夫变换、特征检测、立体匹配和识别特征的共同语言；第一部分务必把每个核的含义和手算过程练熟，不要只记住结论。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv1-image',
      heading: '1.4 数字图像与滤波的用途',
      blocks: [
        {
          type: 'html',
          html: `
            <p class="src-ai">在进入滤波之前，先要弄清楚计算机眼里的"图像"到底是什么：它是怎么从光变成数字的，又是怎么在程序里存成矩阵的。本节先回顾成像流水线，再给出图像的函数表示与 RGB 表示，最后说明滤波在整个视觉流程中承担什么角色。</p>
            <h3>一、成像流水线：从光子到数字图像</h3>
            <p>数码相机用传感器阵列代替了传统胶片：阵列中的每个像素是一个对光敏感的<strong>光电二极管</strong>，把入射光子转换为电子，再经过放大、模数转换得到亮度数值。完整的成像链路可以概括为：照明光源发出能量 → 照射到场景元素 → 成像系统（镜头）会聚光线 → 在内部像平面上形成二维光强分布 → 传感器采样量化为数字阵列。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/imaging-pipeline.png" alt="光源、场景元素、成像系统与内部像平面组成的成像几何示意" loading="lazy">
              <p class="fig-cap">图 1-5 成像过程示意：场景元素反射光经成像系统投影到像平面，传感器再把光强分布记录为数字图像（原课件 L1 第 27 页）。</p>
            </figure>
            <p>得到光强分布之后，数字图像还需要两步离散化：对二维空间在规则网格上<strong>采样</strong>，对每个采样点的亮度做<strong>量化</strong>（取最近的整数）。最终图像就表示为一个整数值矩阵：行对应垂直方向、列对应水平方向，每个元素是该位置的亮度值。采样间隔决定了图像能分辨的最细结构，采样过疏会出现混叠，细密条纹或纹理被错误表示；量化级数决定了灰度层次，位数过少时平滑渐变区域会出现可见的条带。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="连续光强分布经规则网格采样再量化为整数矩阵">
                <defs>
                  <marker id="mv1-samp-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="12.5">
                  <line x1="30" y1="150" x2="230" y2="150" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <path d="M30 140 C70 60, 110 60, 150 120 S 210 160, 230 90" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                  <text x="130" y="190" fill="var(--ink)" text-anchor="middle" font-weight="700">连续光强分布 f(x, y)</text>
                  <line x1="235" y1="110" x2="285" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-samp-arr)"/>
                  <g fill="var(--deck-accent)">
                    <circle cx="315" cy="90" r="4"/><circle cx="355" cy="72" r="4"/><circle cx="395" cy="105" r="4"/><circle cx="435" cy="135" r="4"/>
                    <circle cx="315" cy="130" r="4"/><circle cx="355" cy="112" r="4"/><circle cx="395" cy="145" r="4"/><circle cx="435" cy="165" r="4"/>
                  </g>
                  <text x="375" y="190" fill="var(--ink)" text-anchor="middle" font-weight="700">规则网格采样</text>
                  <line x1="445" y1="110" x2="495" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-samp-arr)"/>
                  <g stroke="var(--ink-2)" stroke-width="1.1" fill="var(--panel-2)">
                    <rect x="515" y="70" width="34" height="34"/><rect x="549" y="70" width="34" height="34"/><rect x="583" y="70" width="34" height="34"/><rect x="617" y="70" width="34" height="34"/>
                    <rect x="515" y="104" width="34" height="34"/><rect x="549" y="104" width="34" height="34"/><rect x="583" y="104" width="34" height="34"/><rect x="617" y="104" width="34" height="34"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle" font-size="11.5">
                    <text x="532" y="92">92</text><text x="566" y="92">130</text><text x="600" y="92">118</text><text x="634" y="92">76</text>
                    <text x="532" y="126">105</text><text x="566" y="126">121</text><text x="600" y="126">140</text><text x="634" y="126">112</text>
                  </g>
                  <text x="583" y="190" fill="var(--ink)" text-anchor="middle" font-weight="700">量化为整数矩阵</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-18 采样与量化流程：连续光强先在规则网格上采样，再取整得到亮度矩阵（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">两步离散化各自有典型失败表现：采样过疏时，周期细密的条纹、纹理不能被网格分辨，会折叠成低频的虚假图案，即混叠；量化级数太少时，平滑过渡的灰度被切成少数几档，渐变区域出现可见的条带轮廓。这也是相机传感器在分辨率与低亮度噪声之间需要权衡的原因之一。</p>
            <h3>二、图像作为函数，以及彩色图像的 RGB 表示</h3>
            <p>数学上可以把灰度图像看成一个函数 f(x, y)，给出位置 (x, y) 处的亮度。实际图像只在有限矩形区域内定义，取值范围通常是 0～255：0 对应最暗（黑），255 对应最亮（白）。彩色图像则是三个函数组合在一起，可以写成向量值函数，最常见的存贮方式就是 <strong>RGB 色彩空间</strong>：红、绿、蓝三个通道各是一幅灰度图，三者按比例混合得到每个像素的颜色。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/rgb-channel-grayscale.jpg" alt="同一幅 chimp 图像的红、绿、蓝三个通道各自显示为灰度图" loading="lazy">
              <p class="fig-cap">图 1-6 RGB 彩色图像的三个通道：左、中、右分别是 R、G、B 通道的灰度表示，通道间灰度分布不同（原课件 L1 第 33 页）。</p>
            </figure>
            <p class="src-ai">在传感器层面，多数消费级相机每个像素只通过一种颜色滤色片感受红、绿或蓝光，滤色片按拜耳阵列（Bayer filter）排布，再由插值得到完整的三通道图像；作业题要求简述其原理，正是为了理解彩色图像在硬件端是怎么来的。灰度图像则只有一个亮度通道。常见 8 位图像每个通道取值 0～255，共 256 级；16 位图像动态范围更大，取值区间相应扩展。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/bayer-filter-array.jpg" alt="红、绿、蓝三色滤色片按拜耳棋盘阵列交错排布的示意" loading="lazy">
              <p class="fig-cap">图 1-19 拜耳滤色片阵列：每个传感器位置只感受一种颜色，相邻位置缺少的通道经邻域插值补全（原课件 L1 第 32 页）。</p>
            </figure>
            <p>在 MATLAB 中，一幅 N×M 的 RGB 图像存为三维数组：<code>im(1,1,1)</code> 是左上角像素的 R 通道值；<code>im(y,x,b)</code> 表示第 b 个通道中，向下 y 个像素、向右 x 个像素处的数值；<code>im(N,M,3)</code> 是右下角像素的 B 通道值。<code>imread</code> 对常见 8 位 PNG/JPEG 返回取值 0～255 的 uint8 图像（16 位 PNG/TIFF 等可能返回 uint16，实际类型可用 <code>class(im)</code> 查看）；<code>im2double</code> 按输入类型映射为 0～1 的 double 图像。需要注意：uint8 数值直接相加会在 255 处饱和截断，做滤波运算前通常先转成 double 或单精度浮点，运算结束再裁剪回合法区间。后续 OpenCV 等工具默认通道顺序为 BGR、数组维度顺序也与 MATLAB 不同，写代码时要按对应文档核对。</p>
            <p class="src-ai">下标与类型是写代码时最容易踩的坑：MATLAB 与 OpenCV 的通道顺序、行列下标顺序不能混用；uint8 数值相加在 255 处饱和截断，做滤波前先转 double 或单精度浮点，运算结束再裁剪回合法区间，才能避免亮部被一刀切平。</p>
            <h3>三、图像滤波在视觉流程中的位置</h3>
            <p><strong>图像滤波</strong>是指：对图像中每个像素的局部邻域计算一个函数，函数由"滤波器"或掩码指定，说明如何组合邻域中的数值。核（kernel）就是权重的规定。滤波的用途大致分三类：</p>
            
            <ul>
              <li><strong>增强图像</strong>：去噪、调整大小、改善对比度等，输出仍是图像；</li>
              <li><strong>提取信息</strong>：从局部邻域中得到边缘、纹理、方向等描述，供后续分析使用；</li>
              <li><strong>检测模式</strong>：用模板在邻域中匹配特定形状，例如模板匹配。</li>
            </ul>

            <p class="src-ai">把图像看成函数之后，滤波就是在这个函数上做局部加权求和：本讲讨论的盒式、高斯、中值等滤波器，都是在回答"中心像素的输出，应该怎样由邻域里的像素共同决定"。</p>
            <div class="callout key"><p class="callout-h">本节要点</p><ul>
              <li>数字图像由规则网格采样与量化得到，存为整数矩阵。</li>
              <li>灰度图是 f(x,y) 亮度函数；彩色图是 RGB 三个通道组成的向量值函数。</li>
              <li>滤波是在局部邻域上做加权组合，用于增强、提取信息和模式检测。</li>
            </ul></div>`,
        },
      ],
    },
    {
      id: 'sec-mv1-smooth',
      heading: '1.5 噪声类型与平滑滤波器',
      blocks: [
        {
          type: 'html',
          html: `
            <p class="src-ai">本节从"图像为什么会有噪声"出发，介绍最基础的一类线性平滑滤波器：盒式滤波器与高斯滤波器，同时说明边界处理、核大小与标准差 σ 对结果的影响。中值滤波虽然不是线性滤波器，但因为同样用于去噪，放在下一节与线性滤波器一起对比。</p>
            <h3>一、噪声从哪里来，常见有哪几类</h3>
            <p>即使对同一个静止场景拍多张照片，结果也不会完全相同：传感器、电路、量化以及成像过程中的随机扰动都会带来噪声。课件区分了三种常见噪声：</p>
            
            <ul>
              <li><strong>椒盐噪声</strong>：随机出现的黑色和白色像素，像撒上去的盐粒与胡椒粒；</li>
              <li><strong>脉冲噪声</strong>：随机出现的白色（亮）尖峰像素；</li>
              <li><strong>高斯噪声</strong>：强度变化服从高斯正态分布，即每个像素叠加一个取自 N(μ, σ²) 的随机量，相邻像素的噪声相互独立。</li>
            </ul>

            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>噪声类型</th><th>表现形式</th><th>更适合的抑制方法</th></tr></thead>
              <tbody>
                <tr><td>椒盐噪声</td><td>零散黑白尖峰像素</td><td>中值滤波效果好于线性平均</td></tr>
                <tr><td>脉冲噪声</td><td>零散亮尖峰</td><td>中值滤波为主</td></tr>
                <tr><td>高斯噪声</td><td>整幅图连续的随机起伏</td><td>高斯平滑或邻域平均</td></tr>
              </tbody>
            </table>
            </div>
            <figure class="fig">
              <img src="${MV_FIG}ch1/gaussian-noise-profile.jpg" alt="理想图像与叠加高斯噪声后的图像对比，下方是同一行的亮度剖面曲线" loading="lazy">
              <p class="fig-cap">图 1-7 加性高斯噪声：噪声过程叠加在理想图像上，下方曲线是红色标记行的亮度剖面，噪声使剖面出现密集尖峰（原课件 L1 第 38 页）。</p>
            </figure>
            <p class="src-ai">在 MATLAB 中生成含高斯噪声的图像，通常先造零均值噪声矩阵再叠加、裁剪到合法范围：</p>
            <div class="src-block src-ai">
            <pre class="code"><code>noise = sigma * randn(size(im));   % randn 为零均值、单位方差
out = im + noise;
out = min(255, max(0, out));       % 裁剪回 0～255</code></pre>
            </div>
            <p class="src-ai">这里 σ 是噪声的标准差：σ 越大，噪声起伏越剧烈。需要注意，<code>randn(size(im)).*sigma</code> 单独只是一个噪声矩阵，必须叠加到图像上并裁剪到合法区间，才是含噪图像；直接把噪声矩阵当图像看，数值含义是不同的。</p>
            <h3>二、邻域平均：盒式滤波器</h3>
            <p>去噪的朴素思路是：既然期望像素与其邻居相似、而噪声在像素之间独立，就用邻域内所有值的平均值替换中心像素。一维移动平均的权重是 [1, 1, 1, 1, 1]/5；也可以给邻居不同权重，例如非均匀权重 [1, 4, 6, 4, 1]/16（中间高、两边低，是二项式分布的近似）。</p>
            <p>推广到二维，邻域内每个位置权重相同，核就是一个全 1 矩阵除以元素个数，称为<strong>盒式滤波器（box filter）</strong>。下面用一个手算例子理解它的行为。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">手算算例（3×3 盒式平均）</p><p>设中心像素被椒盐噪声污染为 10，周围 8 个邻居均为 90：</p>
            <div class="formula">补丁 = [90, 90, 90; 90, 10, 90; 90, 90, 90]　　平均 = (8×90 + 10) / 9 = 730 / 9 ≈ 81.1</div>
            <p>平均之后，被污染的中心值被拉低到约 81.1，但并没有回到 90；同时邻域内原本真实的边缘和细节也被平均糊掉。这个例子也说明：线性平均对孤立尖峰有一定抑制作用，但代价是模糊。</p></div>
            <p class="src-ai">盒式核越大，参与平均的邻居越多，平滑越强，细节损失也越多；核大小是调节平滑强度的第一个旋钮。</p>
            <p class="src-ai">用一维非均匀权重 [1, 4, 6, 4, 1]/16 平滑信号 x = [10, 20, 20, 30, 30]，以第三个点 20 对齐：(10×1 + 20×4 + 20×6 + 30×4 + 30×1)/16 = (10 + 80 + 120 + 120 + 30)/16 = 360/16 = 22.5。中心权重 6/16 最大，两侧按距离递减，输出比均匀平均更贴近中心邻域的整体水平；这套权重正是二项式分布的近似，也是二维二项式核 [1,2,1; 2,4,2; 1,2,1]/16 的一维原型。</p>
            <h3>三、边界问题：窗口超出图像怎么办</h3>
            <p>当滤波窗口滑到图像边缘时，一部分邻域会落在图像之外，需要先规定图像之外的数值如何外推。课件给出四种常见处理：</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="四种边界外推方式：零填充、环绕、复制边缘、镜像反射">
                <g font-family="var(--font)" font-size="12.5">
                  <g fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="30" y="50" width="150" height="130"/>
                    <rect x="215" y="50" width="150" height="130"/>
                    <rect x="400" y="50" width="150" height="130"/>
                    <rect x="585" y="50" width="150" height="130"/>
                  </g>
                  <g fill="var(--ink-2)" stroke="var(--ink-2)" stroke-width="1">
                    <rect x="60" y="70" width="90" height="90" fill="var(--panel-solid)"/>
                    <rect x="245" y="70" width="90" height="90" fill="var(--panel-solid)"/>
                    <rect x="430" y="70" width="90" height="90" fill="var(--panel-solid)"/>
                    <rect x="615" y="70" width="90" height="90" fill="var(--panel-solid)"/>
                  </g>
                  <g fill="var(--ink-2)" text-anchor="middle">
                    <text x="105" y="18" fill="var(--ink)" font-weight="700">零填充（黑色填充）</text>
                    <text x="105" y="210">窗外按 0 计算</text>
                    <text x="290" y="18" fill="var(--ink)" font-weight="700">环绕处理 circular</text>
                    <text x="290" y="210">另一侧边缘绕回填充</text>
                    <text x="475" y="18" fill="var(--ink)" font-weight="700">复制边缘 replicate</text>
                    <text x="475" y="210">边缘像素向外复制</text>
                    <text x="660" y="18" fill="var(--ink)" font-weight="700">镜像反射 symmetric</text>
                    <text x="660" y="210">沿边缘镜像折回</text>
                  </g>
                  <text x="105" y="122" text-anchor="middle" fill="var(--ink)">图</text>
                  <text x="290" y="122" text-anchor="middle" fill="var(--ink)">图</text>
                  <text x="475" y="122" text-anchor="middle" fill="var(--ink)">图</text>
                  <text x="660" y="122" text-anchor="middle" fill="var(--ink)">图</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-8 四种边界外推方式示意：深色为原图区域，浅色为窗外补出的邻域（依课件原图重绘）。</p>
            </figure>
            <p>MATLAB 的 <code>imfilter</code> 分别对应：默认 0 填充；<code>'circular'</code> 环绕；<code>'replicate'</code> 复制边缘；<code>'symmetric'</code> 镜像反射。输出尺寸也有三种约定：<code>'full'</code> 输出尺寸是图像与核尺寸之和；<code>'same'</code> 输出与原图同尺寸（通常采用）；<code>'valid'</code> 输出尺寸是二者之差，只保留完整覆盖的位置。</p>
            <h3>四、高斯平滑：越近的邻居权重越大</h3>
            <p>盒式平均对邻域一视同仁，但更合理的做法是让距离中心近的像素贡献更大。<strong>高斯滤波器</strong>用二维高斯函数采样得到权重：中心权重最高，向四周平滑衰减。二维高斯函数为：</p>
            <div class="src-block src-ai">
            <div class="formula">G(x, y) = 1 / (2πσ²) · exp( −(x² + y²) / (2σ²) )</div>
            </div>
            <p>3×3 的二项式核就是一种近似：</p>
            
            <div class="formula">H = [1, 2, 1; 2, 4, 2; 1, 2, 1] / 16</div>

            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="盒式核与高斯近似核的权重对比：均匀权重对比中间高四周低的权重">
                <g font-family="var(--font)" font-size="13">
                  <text x="190" y="30" fill="var(--ink)" text-anchor="middle" font-weight="700">盒式核（3×3，均匀权重 1/9）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="120" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="166" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="212" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="120" y="96" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="166" y="96" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="212" y="96" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="120" y="142" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="166" y="142" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="212" y="142" width="46" height="46" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="143" y="78">1/9</text><text x="189" y="78">1/9</text><text x="235" y="78">1/9</text>
                    <text x="143" y="124">1/9</text><text x="189" y="124">1/9</text><text x="235" y="124">1/9</text>
                    <text x="143" y="170">1/9</text><text x="189" y="170">1/9</text><text x="235" y="170">1/9</text>
                  </g>
                  <text x="560" y="30" fill="var(--ink)" text-anchor="middle" font-weight="700">高斯近似核（3×3，二项式 /16）</text>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="490" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="536" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="582" y="50" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="490" y="96" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="536" y="96" width="46" height="46" fill="var(--panel-2)" stroke="var(--deck-accent)"/>
                    <rect x="582" y="96" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="490" y="142" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="536" y="142" width="46" height="46" fill="var(--panel-2)"/>
                    <rect x="582" y="142" width="46" height="46" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="513" y="78">1/16</text><text x="559" y="78">2/16</text><text x="605" y="78">1/16</text>
                    <text x="513" y="124">2/16</text><text x="559" y="124" fill="var(--deck-accent)" font-weight="700">4/16</text><text x="605" y="124">2/16</text>
                    <text x="513" y="170">1/16</text><text x="559" y="170">2/16</text><text x="605" y="170">1/16</text>
                  </g>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-9 两种平滑核的权重对比：盒式核处处相等；高斯近似核中心权重最高、向四周递减（依课件原理重绘）。</p>
            </figure>
            <p>高斯滤波器有两个重要参数：一是<strong>核大小</strong>，高斯函数理论上具有无限支撑域，但离散滤波器只能截取有限窗口，核太小就会把高斯尾部截掉；二是<strong>标准差 σ</strong>，它决定高斯分布的宽度，也就是平滑程度：σ 越大，权重铺得越宽，图像越模糊；σ 越小，越接近保留原图。实际选参时，核边长通常取与 σ 相匹配的奇数（如约 6σ 再加一），避免截断造成可见的截断边界。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/gaussian-sigma-widths.png" alt="两组高斯权重曲面与热力图对比：左为 σ 相同而窗口较小、尾部被截断，右为窗口较大、分布更完整" loading="lazy">
              <p class="fig-cap">图 1-20 核大小对高斯截断的影响：σ 相同而窗口过小时高斯尾部被硬切，窗口加宽后权重分布更完整（原课件 L1 第 63 页）。</p>
            </figure>
            <p class="src-ai">实际选参时，核边长与 σ 要互相匹配：经验上取奇数边长约 6σ 再加一，让高斯在窗口内基本衰减到接近零；σ 相同而核取太小，中心两侧权重被硬切，滤波后可能出现可见的截断边界。反过来，噪声越强、需要参与平均的邻域越大，平滑核也应相应加宽，但边缘模糊的代价随之增大，不能一味靠加大核来换取去噪。</p>
            <div class="src-block src-ai">
            <div class="formula">图像 N×M，核 k×k：full = (N+k−1)×(M+k−1)；same = N×M；valid = (N−k+1)×(M−k+1)</div>
            <p>三种形状约定只改变窗口落在图像之外时如何对待边缘，不改变核本身的权重；课件与多数工程实现默认取 same，即输出与原图同尺寸。</p>
            </div>
            <div class="src-block src-ai">
            <pre class="code">h = fspecial('gaussian', [hsize hsize], sigma);
outim = imfilter(im, h);   % imfilter 按互相关实现
imshow(outim);</pre>
            </div>
            <p>平滑滤波器的共同性质：系数为正、权重总和为 1，因此常数区域经过滤波后保持不变；平滑量与掩码大小成比例；本质上属于<strong>低通滤波器</strong>，删除图像的高频成分（快速变化的细节、噪声、锐边），保留大面积的低频结构。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>σ 控制的是权重分布的宽度，不是"核有多大"；核只是截断窗口。σ 相同而核取很小时，高斯尾部被截断，实际平滑效果会偏离理论高斯。另外，平滑核总和必须为 1，否则输出图像整体会变亮或变暗。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv1-conv',
      heading: '1.6 相关、卷积与中值滤波',
      blocks: [
        {
          type: 'html',
          html: `
            <p class="src-ai">前面两节已经反复用到"核在邻域内加权求和"，本节把这个操作写成严格公式，区分<strong>互相关</strong>与<strong>卷积</strong>，整理线性滤波的代数性质与可分离性，最后介绍锐化核与典型的非线性滤波器——中值滤波。</p>
            <h3>一、互相关：把核权重套到邻域上</h3>
            <p>用核 H 对图像 F 做<strong>互相关（correlation）</strong>，就是把核覆盖到每个位置，计算对应元素的乘积之和：</p>
            
            <div class="formula">F'(i, j) = Σ<sub>u,v</sub> F(i+u, j+v) · H(u, v)</div>

            <p>核 H(u, v) 就是线性组合中权重的规定；遍历图像所有像素位置，就得到滤波后的整幅图像。下面用一维信号做一个手算算例，理解"中心邻域加权"的含义。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">手算算例（一维相关，same 边界）</p><p>信号 x = [1, 2, 3, 4]，核 h = [1, 2, 1]/4，边界按零填充。以中心像素对齐：</p>
            <ul>
              <li>第 1 点：(0×1 + 1×2 + 2×1) / 4 = 4/4 = 1.00</li>
              <li>第 2 点：(1×1 + 2×2 + 3×1) / 4 = 8/4 = 2.00</li>
              <li>第 3 点：(2×1 + 3×2 + 4×1) / 4 = 12/4 = 3.00</li>
              <li>第 4 点：(3×1 + 4×2 + 0×1) / 4 = 11/4 = 2.75</li>
            </ul>
            <p>结果是一个被平滑过的序列，两端因零填充略偏低；这也说明边界约定会直接影响边缘输出。</p></div>
            <h3>二、卷积：先把核翻转，再做相关</h3>
            <p><strong>卷积（convolution）</strong>与互相关的唯一区别是：先把滤波器在两个维度上翻转（上下翻转、左右翻转），再按互相关的方式套到邻域上。二维核 H 翻转后的位置对应关系为：H'(u, v) = H(−u, −v)。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 200" role="img" aria-label="二维卷积核先上下左右翻转再与图像做相关">
                <g font-family="var(--font)" font-size="13">
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="120" y="55" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="175" y="55" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="120" y="110" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="175" y="110" width="55" height="55" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="147" y="88">1</text><text x="202" y="88">2</text>
                    <text x="147" y="143">3</text><text x="202" y="143">4</text>
                  </g>
                  <text x="175" y="35" fill="var(--ink)" text-anchor="middle" font-weight="700">原核 H</text>
                  <line x1="260" y1="110" x2="360" y2="110" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-conv-arr)"/>
                  <defs>
                    <marker id="mv1-conv-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                      <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                    </marker>
                  </defs>
                  <text x="310" y="95" fill="var(--ink-2)" text-anchor="middle">上下、左右翻转</text>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="445" y="55" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="500" y="55" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="445" y="110" width="55" height="55" fill="var(--panel-2)"/>
                    <rect x="500" y="110" width="55" height="55" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="472" y="88">4</text><text x="527" y="88">3</text>
                    <text x="472" y="143">2</text><text x="527" y="143">1</text>
                  </g>
                  <text x="500" y="35" fill="var(--ink)" text-anchor="middle" font-weight="700">翻转后的核 H'</text>
                  <text x="380" y="180" fill="var(--ink-2)" text-anchor="middle">翻转后再做互相关，即得到卷积结果</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-10 卷积的翻转操作：2×2 核先上下翻转、再左右翻转，翻转后与图像做相关（依课件原理重绘）。</p>
            </figure>
            <p>对对称核（如盒式核、高斯核），翻转前后核等于自身，互相关与卷积结果相同；对非对称核，二者结果不同。工程代码里多数图像库的"滤波"默认按互相关实现，卷积前需要确认是否已经翻转核。</p>
            <h3>三、线性滤波的代数性质与可分离性</h3>
            <p>线性滤波器满足一组代数性质：输出随输入平移而平移（平移等变，输出位置与目标位置对应移动）；叠加性，即 h 作用于 (f1 + f2) 等于分别作用后再相加；交换律 f * g = g * f；结合律 (f * g) * h = f * (g * h)；对加法分配 f * (g + h) = f * g + f * h；标量可提取 kf * g = f * kg = k(f * g)；以及单位脉冲恒等性：与只在中心为 1 的脉冲卷积，结果仍是原图。结合律让多个线性滤波步骤可以合并成一个核，减少实际计算量。</p>
            <p><strong>可分离性</strong>是核本身的结构条件：一个二维核可以写成一个列向量与一个行向量的外积时，二维卷积就能拆成两步——先对所有行做一维滤波，再对所有列做一维滤波。盒式核与高斯核都可分离，计算量从 O(k²) 降到 O(2k)。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 200" role="img" aria-label="可分离核分解为列向量与行向量的外积">
                <g font-family="var(--font)" font-size="13">
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="90" y="55" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="140" y="55" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="190" y="55" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="90" y="105" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="140" y="105" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="190" y="105" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="90" y="155" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="140" y="155" width="50" height="50" fill="var(--panel-2)"/>
                    <rect x="190" y="155" width="50" height="50" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="115" y="85">1/9</text><text x="165" y="85">1/9</text><text x="215" y="85">1/9</text>
                    <text x="115" y="135">1/9</text><text x="165" y="135">1/9</text><text x="215" y="135">1/9</text>
                    <text x="115" y="185">1/9</text><text x="165" y="185">1/9</text><text x="215" y="185">1/9</text>
                  </g>
                  <text x="165" y="35" fill="var(--ink)" text-anchor="middle" font-weight="700">3×3 盒式核</text>
                  <text x="290" y="115" fill="var(--ink)" text-anchor="middle" font-size="16">=</text>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="330" y="55" width="40" height="33" fill="var(--panel-2)"/>
                    <rect x="330" y="88" width="40" height="33" fill="var(--panel-2)"/>
                    <rect x="330" y="121" width="40" height="33" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="350" y="76">1/3</text><text x="350" y="109">1/3</text><text x="350" y="142">1/3</text>
                  </g>
                  <text x="400" y="115" fill="var(--ink)" text-anchor="middle" font-size="16">×</text>
                  <g stroke="var(--ink-2)" stroke-width="1.3">
                    <rect x="430" y="78" width="40" height="33" fill="var(--panel-2)"/>
                    <rect x="470" y="78" width="40" height="33" fill="var(--panel-2)"/>
                    <rect x="510" y="78" width="40" height="33" fill="var(--panel-2)"/>
                  </g>
                  <g fill="var(--ink)" text-anchor="middle">
                    <text x="450" y="99">1/3</text><text x="490" y="99">1/3</text><text x="530" y="99">1/3</text>
                  </g>
                  <text x="430" y="155" fill="var(--ink-2)" text-anchor="middle">列向量　　　　　　行向量</text>
                  <text x="620" y="115" fill="var(--ink-2)" text-anchor="middle">先分行滤波，再分列滤波</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-11 可分离核的外积分解：3×3 盒式核等于列向量与行向量的外积，可拆成两次一维滤波（依课件原图重绘）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与辨析（原课件 L1）：</strong>原课件把可分离性作为"某些情况下"的核性质，旧稿误把交换律、结合律等写成"让可分离性成立"。实际上这些性质只支持多个卷积合并；一个二维核可分离当且仅当它可分解为一个列向量与一个行向量的外积（高斯核等特殊核满足，并非所有核都满足）。参见 <a href="https://szeliski.org/Book/">Szeliski《Computer Vision: Algorithms and Applications》</a> 的线性滤波与可分离滤波部分。</p>
            <h3>四、典型核效果：恒等、平移、模糊与锐化</h3>
            <p>用不同的核可以得到完全不同的输出，课件用几组小例子给出直觉：中心为 1、其余为 0 的单位脉冲核是恒等滤波，图像无变化；把脉冲沿核内平移一格，相当于把整幅图像平移一个像素；全 1 核做邻域平均，输出模糊；单位脉冲减去一个平滑核，得到<strong>锐化滤波器</strong>，突出像素与局部平均值的差异，让轮廓和细节更突出。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/sharpening-before-after.jpg" alt="锐化处理前后两幅爱因斯坦肖像对比，右侧细节与轮廓更清晰" loading="lazy">
              <p class="fig-cap">图 1-12 锐化滤波前后对比：锐化核突出与局部均值的差异，使头发、轮廓等细节更醒目（原课件 L1 第 78 页）。</p>
            </figure>
            <p>课件还提到一个经典应用——<strong>混合图像（hybrid images）</strong>：把一幅图的高斯低通成分与另一幅图的高频成分（拉普拉斯滤波结果）叠加，近看时高频信息主导感知，远看时低频成分主导感知，于是同一幅图在不同距离下看起来像不同的内容。该例子出自 A. Oliva、A. Torralba、P. G. Schyns 的《Hybrid Images》（SIGGRAPH 2006），本质上是低通与高通滤波的组合。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/hybrid-images-composition.png" alt="大象经高斯低通得到模糊轮廓分量，豹子经拉普拉斯高通得到纹理分量，两者叠加得到混合图像" loading="lazy">
              <p class="fig-cap">图 1-21 混合图像的构造：上排为低通模糊分量，下排为高通纹理分量，两者叠加后近看由高频纹理主导、远看由低频轮廓主导（原课件 L1 第 88 页）。</p>
            </figure>
            <h3>五、中值滤波：典型的非线性保边滤波</h3>
            <p><strong>中值滤波</strong>取邻域像素的中位数作为输出，而不是加权平均。它有三个特点：不引入邻域之外的新像素值；能去除孤立尖峰，特别适合脉冲噪声与椒盐噪声；并且能够在一定程度上保留边缘——平均值会把边缘两侧的明暗跨边混合，中位数则只取邻域内占多数的那一档亮度。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/median-filter-results.png" alt="椒盐噪声图像经中值滤波前后对比，下方是同一行的亮度曲线" loading="lazy">
              <p class="fig-cap">图 1-13 中值滤波结果：左侧为带椒盐噪声的图像，右侧为中值滤波后；下方曲线显示孤立尖峰被削除，边缘趋势保留（原课件 L1 第 85 页）。</p>
            </figure>
            <p>回到上一节的手算补丁 [90, 90, 90; 90, 10, 90; 90, 90, 90]：排序后中间值是 90，中值滤波直接把中心尖峰纠正为 90，不会像平均那样把周边亮度一起拉低。MATLAB 中使用 <code>medfilt2(im, [h w])</code>。代价是计算比线性滤波慢（需要排序），而且对连续分布的高斯噪声，去噪效果不如高斯平滑。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch1/median-vs-mean-edge.png" alt="输入散点序列经中值滤波保持边缘台阶，经均值滤波后边缘被跨边抹平" loading="lazy">
              <p class="fig-cap">图 1-22 中值与均值保边对比：上为输入，中为中值滤波结果，下为均值滤波结果；均值把边缘两侧跨边混合，中值保留台阶趋势（原课件 L1 第 86 页）。</p>
            </figure>
            <div class="src-block src-ai">
            <table class="tbl">
              <thead><tr><th>滤波器</th><th>核/规则</th><th>适用噪声/场景</th><th>特点</th></tr></thead>
              <tbody>
                <tr><td>盒式滤波</td><td>全 1 矩阵 / 元素个数</td><td>一般平滑、粗粒度去噪</td><td>简单、快，边缘会被糊化</td></tr>
                <tr><td>高斯滤波</td><td>高斯函数采样，可分离</td><td>高斯噪声、预处理低通</td><td>σ 控制平滑尺度，权重近大远小</td></tr>
                <tr><td>中值滤波</td><td>邻域中位数</td><td>椒盐/脉冲噪声</td><td>非线性，保边，不产生新灰度值</td></tr>
                <tr><td>锐化滤波</td><td>脉冲核 − 平滑核</td><td>增强细节与轮廓</td><td>突出与局部均值的差异，属高通思路</td></tr>
              </tbody>
            </table>
            </div>
            <p class="src-ai">再看一个二维相关小例子：补丁为 [10, 20, 20; 20, 90, 20; 20, 20, 20]，盒式核全 1/9，输出 = (10+20+20+20+90+20+20+20+20)/9 = 240/9 ≈ 26.7。尖峰 90 被大面积低亮度邻居拉低，边缘两侧的亮度也被跨边混合，这正是线性平均的直接代价；若换成中值滤波，排序后中间值为 20，尖峰 90 被直接剔除而不影响两侧趋势。</p>
            <p>课件布置的本讲作业：简述拜耳滤色镜的工作原理；画出数码相机的图像成像流水线并说明每个模块的功能；阅读 A. Oliva 等人的《Hybrid Images》（SIGGRAPH 2006）。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv1-self',
      heading: '1.7 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲小结</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="噪声类型与推荐滤波器的决策示意">
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="55" width="180" height="80" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="120" y="88" fill="var(--ink)" text-anchor="middle" font-weight="700">连续随机起伏</text>
                  <text x="120" y="112" fill="var(--ink-2)" text-anchor="middle">高斯噪声</text>
                  <line x1="210" y1="95" x2="290" y2="95" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-self-arr)"/>
                  <rect x="300" y="55" width="180" height="80" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="390" y="88" fill="var(--ink)" text-anchor="middle" font-weight="700">高斯 / 盒式平滑</text>
                  <text x="390" y="112" fill="var(--ink-2)" text-anchor="middle">线性低通滤波</text>
                  <rect x="550" y="55" width="180" height="80" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="640" y="88" fill="var(--ink)" text-anchor="middle" font-weight="700">孤立尖峰点</text>
                  <text x="640" y="112" fill="var(--ink-2)" text-anchor="middle">椒盐 / 脉冲噪声</text>
                  <line x1="550" y1="95" x2="490" y2="95" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-self-arr)"/>
                  <defs>
                    <marker id="mv1-self-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                      <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                    </marker>
                  </defs>
                  <text x="380" y="165" fill="var(--ink-2)" text-anchor="middle">去噪方法选择：先判断噪声是连续起伏还是孤立尖峰，再决定用线性平滑还是中值滤波</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-14 噪声类型与滤波方法的选择关系（依本讲内容重绘）。</p>
            </figure>
            <div class="src-block src-ai">
            <ul>
              <li>计算机视觉自动理解图像和视频，任务分为测量、感知解释、搜索组织三层；视觉是病态问题，受光照、姿态、遮挡、视角等干扰参数影响。</li>
              <li>数字图像是规则网格采样与量化后的整数矩阵；灰度图是亮度函数 f(x,y)，彩色图由 RGB 三通道组成。</li>
              <li>滤波在局部邻域上做组合：盒式平均最简单；高斯平滑近大远小、σ 控制尺度；中值滤波是非线性保边方法。</li>
              <li>互相关直接套核权重；卷积先翻转核再做相关；对称核二者等价；可分离核可拆成两次一维滤波。</li>
              <li>平滑滤波是低通，锐化滤波是高通思路；核权重总和为 1 才能保证常数区域亮度不变。</li>
            </ul>
            </div>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="从像素阵列经本讲滤波工具得到局部特征，再进入后续边缘纹理与识别章节">
                <defs>
                  <marker id="mv1-road2-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="55" width="150" height="80" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="105" y="90" fill="var(--ink)" text-anchor="middle" font-weight="700">像素阵列</text>
                  <text x="105" y="114" fill="var(--ink-2)" text-anchor="middle">N×M 亮度矩阵</text>
                  <line x1="180" y1="95" x2="250" y2="95" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-road2-arr)"/>
                  <rect x="260" y="35" width="240" height="120" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="380" y="65" fill="var(--ink)" text-anchor="middle" font-weight="700">本讲滤波工具</text>
                  <text x="380" y="92" fill="var(--ink-2)" text-anchor="middle">盒式 · 高斯 · 相关 · 卷积</text>
                  <text x="380" y="116" fill="var(--ink-2)" text-anchor="middle">中值滤波 · 边界外推</text>
                  <line x1="500" y1="95" x2="570" y2="95" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#mv1-road2-arr)"/>
                  <rect x="580" y="55" width="150" height="80" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="655" y="90" fill="var(--ink)" text-anchor="middle" font-weight="700">局部特征</text>
                  <text x="655" y="114" fill="var(--ink-2)" text-anchor="middle">边缘 · 纹理 · 后续识别</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 1-23 本讲工具链：原始像素经平滑、相关、卷积与中值等局部操作整理为结构化特征，再支撑后续各讲（依本讲内容重绘）。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai">
            <ol>
              <li>为什么说计算机视觉是病态问题？请列举三个课件提到的干扰参数。</li>
              <li>对补丁 [90, 90, 90; 90, 10, 90; 90, 90, 90]，3×3 盒式平均的输出约是多少？中值滤波的输出是多少？</li>
              <li>互相关与卷积的区别是什么？为什么高斯核、盒式核在两种操作下结果相同？</li>
              <li>高斯滤波器的 σ 和核大小分别控制什么？σ 相同但核取很小时会出现什么问题？</li>
              <li>中值滤波为什么能保留边缘？它对连续分布的高斯噪声效果如何？</li>
              <li>一幅 N×M 的图像与 k×k 的核做滤波，在 full、same、valid 三种形状约定下，输出尺寸分别是多少？</li>
              <li>拜耳滤色片在传感器上起什么作用？为什么拍到的彩色图像还需要一步插值？</li>
              <li>混合图像是怎样由低通与高通滤波组合的？近看和远看分别由哪一层信息主导？</li>
            </ol>
            </div>
            <h4>参考答案</h4>
            <div class="src-block src-ai">
            <ol>
              <li>成像把三维场景投影成二维图像，解不唯一且对扰动敏感；干扰参数包括光照、物体姿态、杂乱背景、遮挡、类内外观差异、视角、上下文等，任举三个即可。</li>
              <li>盒式平均 = (8×90 + 10)/9 ≈ 81.1；中值取排序后中间值，结果为 90。</li>
              <li>卷积先把核在上下、左右两个维度翻转，再做互相关；高斯核与盒式核关于中心对称，翻转后等于自身，因此两种操作结果相同。</li>
              <li>σ 控制高斯分布宽度即平滑强度；核大小是截取高斯的有限窗口。核过小时高斯尾部被截断，实际平滑效果偏离理论高斯，可能出现截断边界。</li>
              <li>中值取邻域中位数，不会把边缘两侧的明暗跨边平均混合，因而保边；对连续分布的高斯噪声，中值滤波去噪能力弱于高斯平滑，更适合孤立尖峰。</li>
              <li>full 输出 (N+k−1)×(M+k−1)，same 输出 N×M，valid 输出 (N−k+1)×(M−k+1)；三种约定只影响边缘窗口不足时的处理方式，不改变核权重。</li>
              <li>拜耳阵列让每个传感器位置只感受红、绿或蓝中的一种颜色滤色片；相邻位置缺少的通道由邻域像素插值补全，因此才能得到完整三通道彩色图像。</li>
              <li>一幅图经高斯低通得到模糊轮廓分量，另一幅图经拉普拉斯（高通）得到纹理分量，两者叠加为混合图像；近看高频纹理主导感知，远看低频轮廓主导感知。</li>
            </ol>
            </div>
            <h3>拓展阅读与动手练习</h3>
            <div class="src-block src-ai">
            <ul>
              <li>教材：Rick Szeliski, <em>Computer Vision: Algorithms and Applications</em>，第 3 章图像滤波与线性变换，公开在线版见 <a href="https://szeliski.org/Book/">https://szeliski.org/Book/</a>。</li>
              <li>官方文档：OpenCV 4.x 图像滤波接口 <code>blur</code>、<code>GaussianBlur</code>、<code>medianBlur</code>，见 <a href="https://docs.opencv.org/4.x/">https://docs.opencv.org/4.x/</a>（Documentation → Image Processing → Filtering）。</li>
              <li>概念补充：高斯滤波器与中值滤波器的词条见 <a href="https://en.wikipedia.org/wiki/Gaussian_filter">Gaussian filter</a> 与 <a href="https://en.wikipedia.org/wiki/Median_filter">Median filter</a>。</li>
              <li>动手练习：取一幅带噪声的灰度图，分别用 3×3、5×5 盒式核，不同 σ 的高斯核，以及 3×3 中值滤波处理，对比模糊程度、边缘保留与孤立尖峰的消除情况，并观察零填充与复制边缘在图像四角造成的差异。</li>
            </ul>
            </div>
            <p class="src-ai">拓展阅读可以对照课件作业展开：阅读 Oliva 等人的 Hybrid Images 论文时，重点看低通与高通分量分别如何得到、两张原图的频率角色如何分配；动手练习时把同一幅含噪图依次过盒式、高斯与中值滤波，记录模糊程度、边缘保留和尖峰消除三方面的差异，比只记忆滤波器名称更能巩固本讲内容。</p>`,
        },
      ],
    },
  ],
};

export default ch1;
