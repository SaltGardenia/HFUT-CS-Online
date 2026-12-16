/* 第 4 讲 人工神经网络 —— 依据课件「03 人工神经网络」整理 */
import type { GenChapter } from '../types';

const ch4: GenChapter = {
  id: 'deck4',
  no: '第4讲',
  title: '人工神经网络',
  subtitle: 'MP 模型与发展史 · 感知机算法 · 激活函数 · BP 算法的七步推导 · 优缺点',
  lede:
    '<p>本讲从神经元数学模型（MP 模型）讲起，沿 Hopfield、BP、ELM 梳理网络结构的演进；然后进入感知机——最基础的二分类线性模型，给出它的学习规则，并指出单层感知机无法处理非线性问题这一历史性结论；最后完整推导 BP 算法：明确损失函数、明确参数调整策略，再依次算出输出层阈值、隐层到输出层权值、隐层阈值、输入层到隐层权值这四个梯度，最后归纳出「当前层的梯度取决于下一层的梯度」这一精髓。</p>',
  toc: [
    { id: 'sec-ii4-history', text: '4.1 人工神经网络的发展史', level: 2 },
    { id: 'sec-ii4-perceptron', text: '4.2 感知机算法', level: 2 },
    { id: 'sec-ii4-activation', text: '4.3 常见激活函数', level: 2 },
    { id: 'sec-ii4-bp', text: '4.4 BP 算法的推导', level: 2 },
    { id: 'sec-ii4-proscons', text: '4.5 BP 算法的优缺点与实现', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ii4-history',
      heading: '4.1 人工神经网络的发展史',
      blocks: [
        {
          type: 'html',
          html: `
            <p>人工神经网络的三起三落与计算机硬件和数据可用性密切相关，关键节点如下：</p>
            <table>
              <thead><tr><th>时间</th><th>贡献者</th><th>模型 / 事件</th></tr></thead>
              <tbody>
                <tr><td>1943</td><td>McCulloch（心理学家）与 Pitts（逻辑学家）</td><td>建立神经网络的数学模型，即 <strong>MP 模型</strong>，给出神经元的数学抽象（输入层、隐藏层、输出层）</td></tr>
                <tr><td>1960 年代</td><td>Rosenblatt 等</td><td>提出<strong>感知机</strong>与自适应线性元件；Minsky 仔细分析感知机的局限性，指出感知机不能解决非线性问题，极大影响了神经网络研究</td></tr>
                <tr><td>1982</td><td>加州理工 J.J. Hopfield</td><td>提出 <strong>Hopfield 神经网络</strong>，引入计算能量概念，给出网络稳定性判断</td></tr>
                <tr><td>1986</td><td>Rumelhart 与 McClelland 等</td><td>提出 <strong>BP 神经网络</strong>：一种按误差逆向传播算法训练的多层前馈网络，目前是应用最广泛的神经网络</td></tr>
                <tr><td>2004 起</td><td>黄广斌</td><td><strong>极限学习机 ELM</strong>：单隐层神经网络算法，随机初始化输入权重与偏置，只求解输出权重</td></tr>
              </tbody>
            </table>
            <p><strong>极限学习机</strong>值得单独一提：它针对单隐层神经网络，优点有二——学习精度有保证、学习速度快。做法是：输入层 n 个神经元、隐藏层 L 个神经元、输出层 1 个（或若干）神经元；<strong>随机初始化输入权重 αᵢ 与偏置</strong>，不再迭代调整它们，<strong>只求解输出权重 βᵢ</strong>。因为隐层输出确定后，从隐层到输出层就是一个线性方程组，可用最小二乘一次解出。这是「牺牲最优性换速度」的典型样本。</p>
            <p>BP 网络之所以成为主流，是因为它同时解决了两个问题：多层结构提供了非线性映射能力（单层感知机做不到的），反向传播提供了可计算的梯度（链式法则）。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii4-perceptron',
      heading: '4.2 感知机算法',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>感知机</strong>（Perceptron）是二分类问题的<strong>线性分类模型</strong>。用 <code>X ∈ R^{n×d}</code> 表示数据集、用 <code>Y</code> 表示标签，需要学习的目标函数是</p>
            <p><code>f(x) = sign(wᵀx + b)</code></p>
            <p>其中 w 是权重（weight）、b 是偏置（bias），运算过程为：输入 → 加权求和 → 偏置 → 激活（符号函数）→ 输出。所谓「学习」就是从一堆输入输出中学习模型参数 w 和 b。</p>
            <p><strong>感知机学习算法</strong>（误分类驱动的迭代）：</p>
            <ol>
              <li>随机选择模型参数的初始值 <code>(w₀, b₀)</code>；</li>
              <li>选择一个训练样本 <code>(xₙ, yₙ)</code>；</li>
              <li>若判别函数 <code>wᵀxₙ + b &gt; 0</code> 且 <code>yₙ = −1</code>，则 <code>w = w − xₙ</code>，<code>b = b − 1</code>；</li>
              <li>若判别函数 <code>wᵀxₙ + b &lt; 0</code> 且 <code>yₙ = +1</code>，则 <code>w = w + xₙ</code>，<code>b = b + 1</code>；</li>
              <li>再选取另一个训练样本 <code>(xₘ, yₘ)</code>，回到第 2 步；</li>
              <li>终止条件：直到所有数据的输入输出对都不满足上述两条误分类条件，则退出循环。</li>
            </ol>
            <p>这两条更新规则的含义是直白的：<strong>把一个被分到反面的正样本，沿着 xₙ 的方向把分界面往正确一侧推一点</strong>。可以证明，只要两类样本线性可分，该算法在有限步内收敛。</p>
            <p><strong>关键结论：单层感知机只能处理线性问题，无法处理非线性问题。</strong> 这是 Minsky 指出的、也是神经网络第一次低谷的直接原因。弥补办法是堆叠多层——但单层感知机的学习规则无法直接推广到多层，直到 BP 算法用链式法则给出了多层网络的梯度，才有了 4.4 节的内容。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii4-activation',
      heading: '4.3 常见激活函数',
      blocks: [
        {
          type: 'html',
          html: `
            <p>激活函数给网络引入非线性，是「多层」真正有用的前提。常见的有 sigmoid、tanh、ReLU 与 Leaky ReLU。</p>
            <p><strong>sigmoid 函数</strong> <code>σ(z) = 1 / (1 + e^(−z))</code> 的优缺点：</p>
            <ul>
              <li>优点：① 函数处处连续，便于求导；② 可将函数值范围压缩至 [0, 1]，可用于压缩数据且幅度不变；③ 便于前向传输。</li>
              <li>缺点：① 在趋向无穷的地方函数值变化很小，容易出现<strong>梯度消失</strong>，不利于深层网络的反馈传输；② 幂函数的梯度计算复杂；③ 收敛速度比较慢。</li>
            </ul>
            <p>导数形式有简洁的闭式表达 <code>σ'(z) = σ(z)(1 − σ(z))</code>，这正是 BP 推导中 <code>yⱼ(1 − yⱼ)</code> 项的来源。它带来的问题是：当 z 很大或很小时 σ 接近 0 或 1，导数趋近 0，梯度连乘后迅速衰减。</p>
            <p><strong>ReLU</strong> <code>f(z) = max(0, z)</code> 在正区间导数为常数 1，梯度不会衰减，计算也极快，因此成为深层网络的默认选择；代价是负区间导数为 0（「死神经元」问题），于是有了负区间给一个小的斜率的 <strong>Leaky ReLU</strong>。<strong>tanh</strong> 输出范围 [-1, 1]、关于原点对称，中心化更好，但同样存在饱和问题。</p>
            <p>课件思考题把线索引向损失函数：交叉熵损失、信息熵、KL 散度之间的关系是什么？对分类问题，极大似然估计是否等价于交叉熵损失？——当模型输出经 softmax 解释为概率时，最大似然的负对数恰好是交叉熵，这也是分类任务普遍用交叉熵而非均方误差的原因。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii4-bp',
      heading: '4.4 BP 算法的推导',
      blocks: [
        {
          type: 'html',
          html: `
            <p>设网络为「输入—隐层—输出」三层：输入 x 经连接权值 <code>v_ih</code> 到达第 h 个隐层神经元（输入为 <code>α_h = Σᵢ v_ih xᵢ</code>），隐层阈值 γ_h 与激活函数 f 得到隐层输出 <code>b_h = f(α_h − γ_h)</code>；隐层输出再经 <code>w_hj</code> 到达第 j 个输出层神经元（输入为 <code>β_j = Σ_h w_hj b_h</code>），输出层阈值 θ_j 得到输出 <code>ŷ_j = f(β_j − θ_j)</code>。</p>
            <p>BP 的推导按七个步骤展开：</p>
            <p><strong>第一步，明确损失函数。</strong>对样本 <code>(x_k, y_k)</code>，预测输出为 <code>ŷ_k</code>，全网络在样本上的均方误差为</p>
            <p><code>E_k = ½ Σⱼ (ŷ_j^k − y_j^k)²</code></p>
            <p><strong>第二步，明确参数调整策略。</strong>基于梯度下降，以目标的负梯度方向调整参数：<code>Δv = −ρ ∂E_k/∂v</code>，即 <code>v = v + Δv</code>，其中 ρ 为学习率。</p>
            <p><strong>第三步，输出层阈值 θⱼ 的梯度。</strong>用链式法则拆成三段：</p>
            <p><code>∂E_k/∂θⱼ = ∂E_k/∂ŷ_j^k · ∂ŷ_j^k/∂θⱼ</code></p>
            <p>其中 <code>∂E_k/∂ŷ_j^k = ŷ_j^k − y_j^k</code>；又因 <code>ŷ_j = f(β_j − θ_j)</code>，由 sigmoid 求导得 <code>∂ŷ_j^k/∂θⱼ = −ŷ_j^k(1 − ŷ_j^k)</code>。合并得</p>
            <p><code>∂E_k/∂θⱼ = (ŷ_j^k − y_j^k)(−ŷ_j^k(1 − ŷ_j^k)) ≜ g_j</code></p>
            <p>更新公式为 <code>θⱼ ← θⱼ − η g_j</code>。把 <code>g_j = ŷ_j(1 − ŷ_j)(ŷ_j − y_j)</code> 命名为<strong>输出层神经元的梯度项</strong>。</p>
            <p><strong>第四步，隐层到输出层权值 w_hj 的梯度。</strong></p>
            <p><code>∂E_k/∂w_hj = ∂E_k/∂ŷ_j^k · ∂ŷ_j^k/∂β_j · ∂β_j/∂w_hj</code></p>
            <p>其中 <code>∂ŷ_j/∂β_j = ŷ_j(1 − ŷ_j)</code>、<code>∂β_j/∂w_hj = b_h</code>，因此</p>
            <p><code>∂E_k/∂w_hj = (ŷ_j − y_j) ŷ_j(1 − ŷ_j) b_h = g_j b_h</code></p>
            <p>更新公式为 <code>w_hj ← w_hj − η g_j b_h</code>。</p>
            <p><strong>第五步，隐层阈值 γ_h 的梯度。</strong>这一步是「反传」的核心——输出层的误差要经由所有输出神经元的梯度项按权值加权回传到隐层：</p>
            <p><code>∂E_k/∂γ_h = Σⱼ (∂E_k/∂β_j · ∂β_j/∂b_h) · ∂b_h/∂γ_h</code></p>
            <p>其中 <code>∂E_k/∂β_j = g_j</code>、<code>∂β_j/∂b_h = w_hj</code>、<code>∂b_h/∂γ_h = −b_h(1 − b_h)</code>，所以</p>
            <p><code>∂E_k/∂γ_h = −b_h(1 − b_h) Σⱼ w_hj g_j ≜ −e_h</code></p>
            <p>其中 <code>e_h = b_h(1 − b_h) Σⱼ w_hj g_j</code> 称为<strong>隐层神经元的梯度项</strong>。更新公式为 <code>γ_h ← γ_h − η (γ 方向)</code>，即沿 <code>γ_h ← γ_h + η e_h</code> 的反梯度方向。</p>
            <p><strong>第六步，输入层到隐层权值 v_ih 的梯度。</strong>与第四步同构：</p>
            <p><code>∂E_k/∂v_ih = ∂E_k/∂α_h · ∂α_h/∂v_ih = (−e_h) · x_i</code></p>
            <p>因为 <code>α_h = Σᵢ v_ih xᵢ</code>，<code>∂α_h/∂v_ih = xᵢ</code>。更新公式为 <code>v_ih ← v_ih + η e_h x_i</code>。</p>
            <p><strong>第七步，归纳结论。</strong>观察 <code>∂E_k/∂γ_h = b_h(1 − b_h) Σⱼ g_j w_hj</code>，可知：<strong>隐层阈值梯度取决于隐层神经元输出、输出层阈值梯度和隐层与输出层的连接权值</strong>。观察 <code>∂E_k/∂w_hj = −g_j b_h</code>，可知：<strong>当前层的连接权值梯度取决于当前神经元的阈值梯度和上层神经元的输出</strong>。合起来就是 BP 的精髓：</p>
            <p><strong>只要知道上一层神经元的阈值梯度，即可计算当前层神经元的阈值梯度和连接权值梯度。</strong> 因此可以先算出输出层神经元阈值梯度，再逐层向左推出全网络的阈值与权值梯度，最终达到训练网络的目的。</p>`,
        },
        {
          type: 'html',
          html: `
            <p><strong>算法流程回顾</strong>：① 将输入样本提供给输入层神经元；② 逐层将信号前传至隐层、输出层，产生输出层的结果；③ 计算输出层误差；④ 将误差反向传播至隐藏层神经元；⑤ 根据隐层神经元对连接权重和阈值进行调整；⑥ 上述过程循环进行，直至达到某些停止条件为止。一句话概括为「<strong>信号前传、误差后传</strong>」。</p>
            <p>把七步写成可复用的形式，就是四条更新规则（η 为学习率）：</p>
            <table>
              <thead><tr><th>参数</th><th>梯度项</th><th>更新量</th></tr></thead>
              <tbody>
                <tr><td>输出层阈值 θⱼ</td><td><code>g_j = ŷ_j(1 − ŷ_j)(ŷ_j − y_j)</code></td><td><code>Δθ_j = −η g_j</code></td></tr>
                <tr><td>隐→输出权值 w_hj</td><td>同上 g_j</td><td><code>Δw_hj = −η g_j b_h</code></td></tr>
                <tr><td>隐层阈值 γ_h</td><td><code>e_h = b_h(1 − b_h) Σⱼ w_hj g_j</code></td><td><code>Δγ_h = −η e_h</code></td></tr>
                <tr><td>输入→隐权值 v_ih</td><td>同上 e_h</td><td><code>Δv_ih = −η e_h x_i</code></td></tr>
              </tbody>
            </table>
            <p>记忆的抓手：<strong>每个参数的梯度 = 该参数所连「目标神经元」的梯度项 × 该参数的「输入信号」</strong>。阈值相当于输入恒为 1 的权值，所以阈值梯度只含梯度项本身；而梯度项又等于「本层激活函数的导数 × 上层梯度按权值加权和」，这正是链式法则逐层传递的样子。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii4-proscons',
      heading: '4.5 BP 算法的优缺点与实现',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>优点</strong>：① 能够自适应、自主学习——BP 可以根据预设的参数更新规则，通过不断调整神经网络中的参数，达到最符合期望的输出；② 拥有很强的非线性映射能力；③ 误差的反向传播采用成熟的链式法则，推导过程严谨且科学；④ 算法泛化能力很强。</p>
            <p><strong>缺点</strong>：① 参数众多，每次迭代需要更新较多数量的阈值和权值，收敛速度比较慢；② 隐层节点数目没有明确的准则，需要不断设置节点数字试凑，根据网络误差结果最终确定隐层节点个数；③ 作为一种速度较快的梯度下降算法，容易陷入局部极小值问题。</p>
            <p><strong>PyTorch 实现</strong>：课件以多层感知机做图像分类为例，用 FashionMNIST 数据集演示完整流程——用 <code>torchvision.datasets.FashionMNIST(root=..., train=True, download=True, transform=transforms.ToTensor())</code> 加载训练集与测试集；用 <code>torch.utils.data.DataLoader</code> 按 <code>batch_size = 256</code> 打包，训练集 <code>shuffle=True</code>、测试集 <code>shuffle=False</code>；<code>num_workers</code> 在 Windows 上取 0（不用额外进程加速读取），其他平台取 4。之后依次定义网络、损失与优化器，按「前向 → 算损失 → 反向传播 → 更新参数」的循环训练，并在测试集上评估。</p>
            <p>把 BP 与框架对照起来理解会非常直观：PyTorch 的 <code>loss.backward()</code> 做的就是 4.4 节第四～六步的链式法则，<code>optimizer.step()</code> 做的就是 <code>w ← w − η·梯度</code>。</p>`,
        },
      ],
    },
  ],
};

export default ch4;
