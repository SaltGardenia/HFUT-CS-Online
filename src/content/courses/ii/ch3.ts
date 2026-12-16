/* 第 3 讲 深度学习框架与环境 —— 依据课件「02 深度学习框架」整理 */
import type { GenChapter } from '../types';

const ch3: GenChapter = {
  id: 'deck3',
  no: '第3讲',
  title: '深度学习框架与开发环境',
  subtitle: '框架存在的意义 · Anaconda 与 conda · NumPy 的 ndarray / ufunc / 函数库 · PyTorch、TensorFlow、PaddlePaddle 对比',
  lede:
    '<p>深度学习采用「端到端」的学习模式，在很大程度上减轻了负担，但随着神经网络的发展，模型的复杂度也在不断提升。<strong>框架存在的意义就是屏蔽底层的细节，使研究者可以专注于模型结构</strong>。本讲先搭环境（Anaconda 与 conda），再熟悉数值计算的事实标准 NumPy（ndarray、ufunc 与函数库），最后对比三大主流框架——动态图见长的 PyTorch、工业部署见长的 TensorFlow、本土化见长的 PaddlePaddle。</p>',
  toc: [
    { id: 'sec-ii3-why', text: '3.1 为什么需要深度学习框架', level: 2 },
    { id: 'sec-ii3-conda', text: '3.2 Anaconda 与 conda 环境', level: 2 },
    { id: 'sec-ii3-ndarray', text: '3.3 NumPy 的 ndarray 对象', level: 2 },
    { id: 'sec-ii3-ufunc', text: '3.4 ufunc 与函数库', level: 2 },
    { id: 'sec-ii3-pytorch', text: '3.5 PyTorch：动态图与自动求导', level: 2 },
    { id: 'sec-ii3-tf', text: '3.6 TensorFlow：数据流图与静态图', level: 2 },
    { id: 'sec-ii3-paddle', text: '3.7 PaddlePaddle 与框架选型', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ii3-why',
      heading: '3.1 为什么需要深度学习框架',
      blocks: [
        {
          type: 'html',
          html: `
            <p>只用 NumPy 写一个网络，意味着要手写前向传播、手写反向传播的每一个偏导、手写参数更新与设备搬运。模型一旦加深加宽，这些手工推导会迅速失控。框架把这几件事承包下来：<strong>自动求导</strong>（反向传播由计算图自动完成）、<strong>GPU 加速</strong>（同一份代码在 CPU 与 GPU 上运行）、<strong>模块化组网</strong>（层、损失、优化器都是可组合的积木）、<strong>生态</strong>（模型库、数据处理、部署工具）。</p>
            <p>课程涉及的主流框架有三类代表：<strong>TensorFlow</strong>、<strong>PyTorch</strong> 与 <strong>Caffe</strong>，外加国产的 <strong>PaddlePaddle</strong>。它们的分野主要在「图是静态构建还是动态构建」这一点上，后面 3.5～3.7 节会逐一对比。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-conda',
      heading: '3.2 Anaconda 与 conda 环境',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>Anaconda</strong> 是 Python 的一个开源发行版本，主要面向科学计算——可以简单理解为预装了很多第三方库的 Python。相比于大家熟悉的 <code>pip install</code>，Anaconda 中增加了 <code>conda install</code> 命令；熟悉之后会发现 <code>conda install</code> 比 <code>pip install</code> 更方便，因为它同时管理 Python 版本、二进制依赖与环境隔离。</p>
            <p>环境搭建要完成几步：① 根据操作系统下载并安装 Anaconda（或轻量版 Miniconda），学会常用的几个 conda 命令，例如如何管理 Python 环境、如何安装卸载包；② 安装成功后把包管理镜像修改为国内源，这样以后安装包时会快一些。</p>
            <p>环境隔离的意义在于：不同项目往往依赖不同版本的 PyTorch、CUDA 与 NumPy，把它们装进同一个全局环境必然冲突。为每个项目建一个独立 conda 环境，激活后再安装依赖，就能让同一台机器上并存多个互不干扰的深度学习栈。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-ndarray',
      heading: '3.3 NumPy 的 ndarray 对象',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>NumPy</strong>（Numerical Python）是 Python 的一个开源数值计算扩展库，提供高性能的多维数组对象及相关工具，广泛用于科学计算、数据分析、机器学习。功能包括创建 n 维数组（矩阵）、对数组进行函数运算、数值积分、线性代数运算、傅里叶变换、随机数产生等。它专为严格的数字处理而产生，大型金融公司以及 Lawrence Livermore、NASA 等机构用它处理本来需要 C++、Fortran 或 MATLAB 完成的任务。</p>
            <p>标准 Python 中用 list 保存值，因为列表元素可以是任何对象，因此浪费了 CPU 运算时间和内存。NumPy 为此提供了两种基本对象：<strong>ndarray</strong>（n-dimensional array object，储存单一数据类型的多维数组）与 <strong>ufunc</strong>（universal function object，能够对数组进行处理的函数）。安装方式为 <code>pip install numpy</code>（Anaconda 已自带），导入惯例是 <code>import numpy as np</code>。</p>
            <p><strong>认识 ndarray。</strong><code>np.arange(12).reshape(3, 4)</code> 创建 3 行 4 列数组。ndarray 对维数没有限制，<code>[]</code> 从内到外分别为第 0 轴、第 1 轴、第 2 轴……它的常用属性是：</p>
            <table>
              <thead><tr><th>属性</th><th>含义</th><th>示例（3 行 4 列数组）</th></tr></thead>
              <tbody>
                <tr><td><code>shape</code></td><td>数组的维度</td><td><code>(3, 4)</code>，表示 3 行 4 列</td></tr>
                <tr><td><code>ndim</code></td><td>数组维度的个数</td><td><code>2</code>，二维数组</td></tr>
                <tr><td><code>size</code></td><td>数组元素的个数</td><td><code>12</code></td></tr>
                <tr><td><code>dtype</code></td><td>数组元素的类型</td><td><code>dtype('int64')</code>，元素类型相同</td></tr>
              </tbody>
            </table>
            <p><strong>创建数组</strong>的常用函数：<code>np.array([1, 2, 3])</code> 从列表创建；<code>np.zeros((3, 4))</code> 全 0；<code>np.ones((3, 4))</code> 全 1；<code>np.empty((5, 2))</code> 只分配内存、不初始化（值是接近零的随机内存残留）；<code>np.full((4,), np.pi)</code> 全部填充同一个值；<code>np.arange(1, 20, 5)</code> 按步长生成；<code>np.linspace(0, 1, 10)</code> 按个数在区间内等距取点；<code>np.logspace(0, 2, 5)</code> 按对数刻度等距取点；<code>np.fromfunction(func, (10,))</code> 用自定义函数按索引生成。</p>
            <p><code>arange</code> 与 <code>linspace</code> 的区别值得注意：<code>np.arange(0, 1, 0.1)</code> 给出 10 个浮点数但末项不到 1，<code>np.linspace(0, 1, 10)</code> 给出 10 个包含 1 的等距点；<code>np.linspace(0, 1, 10, endpoint=False)</code> 才等价于前者。</p>
            <p><strong>切片与视图。</strong>ndarray 的切片与 list 一样：<code>a[5]</code> 取第 5 个、<code>a[3:5]</code> 取区间、<code>a[1:-1:2]</code> 带步长、<code>a[::-1]</code> 反转。切片还可以直接赋值修改元素（<code>a[2:4] = 100, 101</code>）。但有一处关键区别：<strong>切片产生的新数组与原数组共享同一块存储空间</strong>——<code>b = a[3:7]</code> 后修改 <code>b[2]</code>，<code>a</code> 中对应的值也会变。若想得到副本，可用整数列表/数组切片（<code>a[[3, 3, -3, 8]]</code>）、整数元组或布尔数组切片，这时是复制数据而非视图。多维数组同理，<code>a[2::2, ::2]</code> 这类按轴切片也共享存储。</p>
            <p><strong>变形与结构数组。</strong><code>reshape</code> 改变 shape（<code>a.reshape((2, 2))</code>、<code>.reshape(-1, 1)</code> 自动推断某一维）。NumPy 还支持类似 C 语言 struct 的<strong>结构数组</strong>：用 <code>np.dtype({'names': [...], 'formats': [...]})</code> 定义字段，就能创建带名字的复合类型数组，并通过索引取出整行。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-ufunc',
      heading: '3.4 ufunc 与函数库',
      blocks: [
        {
          type: 'html',
          html: `
            <p>ufunc 把「函数」变成可以直接作用于整个数组的矢量运算，避免 Python 层的循环。NumPy 还在此之上提供了大量数组运算函数，它们能够简化逻辑、提高运算速度。</p>
            <p><strong>随机数</strong>集中在 <code>numpy.random</code> 模块：<code>rand</code>（0～1 之间）、<code>randn</code>（标准正态）、<code>normal</code>（正态分布）、<code>uniform</code>（均匀分布）、<code>randint</code>（指定范围内随机整数）、<code>poisson</code>（泊松分布）、<code>choice</code>（随机抽取样本）、<code>shuffle</code>（随机打乱顺序）。<code>np.random.seed(42)</code> 固定随机种子以便复现。</p>
            <p><strong>统计汇总</strong>：<code>sum</code> 求和、<code>mean</code> 期望、<code>average</code> 加权平均、<code>var</code> 方差、<code>std</code> 标准差、<code>product</code> 连乘积。这些函数的关键参数是 <code>axis</code> 与 <code>keepdims</code>：对 4×5 数组，<code>np.sum(a, axis=1)</code> 对每行求和得到长度为 4 的向量，<code>axis=0</code> 对每列求和得到长度为 5 的向量；<code>keepdims=True</code> 保持原数组维数（得到 4×1 或 1×5），便于随后广播。</p>
            <p><strong>大小与排序</strong>：<code>min</code>/<code>max</code>、<code>ptp</code>（极差）、<code>argmin</code>/<code>argmax</code>（极值下标）、<code>minimum</code>/<code>maximum</code>（二元最小/最大）、<code>sort</code>/<code>argsort</code>、<code>median</code> 中位数、<code>percentile</code> 分位数。<code>sort</code> 的 <code>axis</code> 默认为 -1（按最后一个轴排序），<code>axis=0</code> 则对每列排序。二元函数配合 <code>a[None, :]</code> 与 <code>b[:, None]</code> 的扩维，可以实现广播意义下的两两比较，例如 <code>np.maximum(a[None, :], b[:, None])</code> 返回 3×4 的结果矩阵。</p>
            <p><strong>统计函数</strong>：<code>unique</code> 去重（<code>return_index=True</code> 同时返回原始数组中的下标，<code>return_inverse=True</code> 返回原始数据在新数组中的下标）；<code>bincount</code> 统计非负整数数组中各元素出现次数，返回数组的第 i 个元素是整数 i 出现的次数，传入权重数组则可得到加权和；<code>histogram</code> 对一维数组做直方图统计，返回每个区间的计数 <code>hist</code> 与区间边界 <code>bin_edges</code>。</p>
            <p><strong>操作多维数组</strong>：<code>vstack</code> 按第 1 轴连接（上下叠）、<code>hstack</code> 按第 0 轴连接（左右拼）、<code>column_stack</code> 按列连接多个一维数组；<code>split</code> 既能按元素位置分段，也能按份数等分。</p>
            <p><strong>多项式</strong>用一维数组表示系数（<code>a[0]</code> 为最高次、<code>a[-1]</code> 为常数项），<code>np.poly1d(a)</code> 把它变成可调用的多项式函数，支持四则运算、<code>deriv()</code> 求导、<code>integ()</code> 积分；<code>np.roots(p)</code> 求根，<code>np.polyfit(x, y, deg)</code> 对数据做多项式拟合。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-pytorch',
      heading: '3.5 PyTorch：动态图与自动求导',
      blocks: [
        {
          type: 'html',
          html: `
            <p>PyTorch 的历史可追溯到 2002 年诞生于纽约大学的 Torch。Torch 使用了一种不是很大众的语言 Lua 作为接口——Lua 简洁高效，但由于过于小众，很多人听说要掌握 Torch 必须新学一门语言就望而却步。考虑到 Python 在计算科学领域的领先地位以及其生态完整性和接口易用性，几乎任何框架都不可避免地要提供 Python 接口。终于在 2017 年，Torch 的幕后团队推出了 <strong>PyTorch</strong>：它不是简单地封装 Lua Torch 提供 Python 接口，而是对 Tensor 之上的所有模块进行了重构，并新增了最先进的自动求导系统，成为当下最流行的动态图框架。</p>
            <p><strong>PyTorch 的三个特点：</strong></p>
            <ul>
              <li>既可以看作加入了 GPU 支持的 NumPy；</li>
              <li>通过<strong>反向自动求导</strong>技术，可以让用户零延迟地任意改变神经网络的行为——这与 TensorFlow、Caffe 的命令式、静态图方式相对：后者必须首先构建一个神经网络，然后一次又一次使用同样的结构，想改变网络结构就必须从头开始；</li>
              <li>设计思路线性、直观且易于使用，执行一行代码就忠实执行一行，代码出 Bug 时能轻松快捷地找到出错位置，不会因为错误的指向或异步、不透明的引擎浪费调试时间。源码相比 TensorFlow 高度工业化的底层代码更友好、更容易看懂。</li>
            </ul>
            <p><strong>最大优势是动态图</strong>：PyTorch 建立的计算图随代码运行逐步建立，使用者不需要在一开始就定义好全部网络结构，而是可以随着编码的进行一点点调试，因此能非常容易地输出每一步的调试结果。这比 TensorFlow 和 Caffe 的静态图更贴近一般人的编码习惯。</p>
            <p>PyTorch 遵循 <code>tensor → variable(autograd) → nn.Module</code> 三个由低到高的抽象层次，分别代表高维数组（张量）、自动求导（变量）和神经网络（层/模块），而且这三个抽象之间联系紧密，可以同时进行修改和操作。它的灵活性不以速度为代价，在许多评测中速度表现胜过 TensorFlow 和 Keras；面向对象接口设计来源于 Torch，API 设计与模块接口都与 Torch 高度一致。不足之处是推出时间较短，GitHub 上不如 Caffe 或 TensorFlow 那样有大量现成代码实现，使用者常需自己完成较多代码。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-tf',
      heading: '3.6 TensorFlow：数据流图与静态图',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>TensorFlow</strong> 是一个采用<strong>数据流图</strong>（data flow graphs）用于数值计算的开源软件库。节点（Nodes）在图中表示数学操作，图中的线（edges）表示在节点间相互联系的多维数据数组，即<strong>张量</strong>（tensor）。它最初由 Google 大脑小组的研究员和工程师开发，用于机器学习和深度神经网络研究，但其通用性使其也可广泛用于其他计算领域。</p>
            <p>数据流图用「结点」和「线」的有向图描述数学计算。「节点」一般表示施加的数学操作，也可以表示数据输入（feed in）的起点 / 输出（push out）的终点，或者读取/写入持久变量（persistent variable）的终点。「线」表示节点之间的输入/输出关系，这些线可以输运「size 可动态调整」的多维数据数组，即张量——<strong>张量从图中流过的直观图像正是这个工具取名为 TensorFlow 的原因</strong>。一旦输入端的所有张量准备好，节点将被分配到各种计算设备完成异步并行地执行运算。</p>
            <p><strong>计算图的五条属性：</strong></p>
            <ul>
              <li>叶子顶点或起始顶点始终是张量——操作永远不会发生在图的开头，每个操作都接受一个张量并产生一个新的张量；张量也不能作为非叶子节点出现。</li>
              <li>计算图总是以层次顺序表达复杂的操作，例如把 <code>a + b</code> 表示为 c、<code>b + 1</code> 表示为 d，则 <code>e = c × d</code>。</li>
              <li>正向遍历时遇到的顶点总是成为下一个顶点的依赖：没有 a 和 b 就无法获得 c，不解决 c 和 d 就无法获得 e。</li>
              <li>同级节点的操作彼此独立（c 与 d 谁先算都行），因此可以并行执行——这是计算图最重要的属性之一，TensorFlow 充分利用了它。</li>
              <li>子图是主图的一部分，同样满足上述属性；同级的子图也相互独立，可以把整个子图调度到一台设备上执行（例如两个同级的矩阵乘法分别安排在 gpu_0 与 gpu_1）。</li>
            </ul>
            <p>TensorFlow 将操作自动调度到由 worker 管理的不同设备上并行计算。常见两种分布式执行方式：单个系统分布式执行（单个会话创建单个 worker，由该 worker 负责在各设备上调度任务），以及多 worker 方式（每个 worker 在自己的上下文中运行，可跨机器）。worker 之间交换张量形式的数据——例如算出 c 之后需要把它前向传递给 e。</p>
            <p><strong>TensorFlow 的特点</strong>可归为五点：它不是严格的「神经网络」库，只要计算能表示为数据流图就能用它；扩展便捷（可写 C++ 代码丰富底层操作）；数据透明（只需要定义预测模型的结构，把结构与目标函数结合并添加数据，自动求微分，计算导数只是通过扩展图完成，用户能一直清楚看到发生了什么）；设备迁移（CPU/GPU、台式机/服务器/手机，支持把训练模型自动在多个 CPU 上规模化并迁移到移动端后台）；界面交互（C++ 与 Python 两套界面，也可用交互式 IPython）。</p>
            <p><strong>对 TensorFlow 的批评</strong>集中在四点：系统设计过于复杂、代码量庞大使维护困难，底层运行机制对入门者难以掌握；接口频繁变动且向后兼容性较差，导致许多陈旧开源代码无法在新版运行；接口设计过于晦涩难懂，图、会话、命名空间、PlaceHolder 等诸多抽象概念对普通用户难以理解，同一功能有多种良莠不齐的实现；文档与教程虽多却缺乏条理和层次，缺少循序渐进的入门教程。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii3-paddle',
      heading: '3.7 PaddlePaddle 与框架选型',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>PaddlePaddle（飞桨）</strong>是百度自主研发的开源深度学习框架，以百度多年的深度学习技术研究和业务应用为基础，集深度学习核心框架、基础模型库、端到端开发套件、工具组件和服务平台于一体。它 2016 年正式开源，2017 年启动新一代深度学习框架研发，2018 年 7 月发布 v0.14。2.0 版本相对 1.8 有重大升级：完善动态图功能（动态图模式下数据表示概念为 Tensor）；调整 API 目录体系，命名和别名统一规范；数据处理、组网方式、模型训练、多卡启动、模型保存和推理等开发流程都有对应优化。</p>
            <p>特点是「灵活高效的产业级框架」：采用基于编程逻辑的组网范式，对普通开发者更容易上手；同时支持声明式和命令式编程，兼具开发的灵活性和高性能；支持超大规模模型训练（实现了支持千亿特征、万亿参数、数百节点的开源大规模训练平台）；提供多端多平台部署的高性能推理引擎，兼容其他框架训练的模型，尤其经过与华为麒麟 NPU 的软硬一体优化后推理速度进一步突破。产品全景覆盖开发训练（核心框架 + 高阶分布式训练）、模型（PaddleHub 预训练模型、PaddleSlim 压缩工具、PaddleOCR、文心大模型、PaddleCV、PaddleNLP）与部署（Paddle Inference 原生推理库、Paddle Serving 服务端、Paddle Lite 轻量级、Paddle.js Web 前端、FastDeploy 综合套件）。</p>
            <p><strong>三者对比与选型：</strong>TensorFlow 与 PyTorch 是目前最流行的两种开源框架。TensorFlow 最初提供静态图构建功能，运算性能较高但模型调试分析成本高，2.x 版本引入动态图（eager 模式）提高开发效率；PyTorch 主要提供动态图计算，API 接近 Python 原生语法，易用性好，但在图形优化方面不如 TensorFlow。这样的特点使 TensorFlow 被大量用于 AI 企业的模型部署，学术界则大量使用 PyTorch 进行研究。PaddlePaddle 在功能上不输前两者，且有更多本土特色（详细中文教程、开发工具、开发者培训与社区），很适合国内开发者；此外还有华为 MindSpore（倡导 AI 算法即代码）、旷视 MegEngine、清华 Jittor（完全基于动态编译，内部使用元算子与统一计算图）等国产框架。长期看，框架之间的差异正在缩小、API 越来越相似、迁移也更容易。</p>`,
        },
      ],
    },
  ],
};

export default ch3;
