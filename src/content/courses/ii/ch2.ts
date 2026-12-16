/* 第 2 讲 极大似然估计与回归 —— 依据课件「01回归」第 21～65 页整理 */
import type { GenChapter } from '../types';

const ch2: GenChapter = {
  id: 'deck2',
  no: '第2讲',
  title: '极大似然估计与线性回归',
  subtitle: '频率学派与贝叶斯学派 · 似然函数与对数似然 · 线性回归 · 梯度下降三形式 · 正则化 · 评价指标',
  lede:
    '<p>本讲是整门课的数学地基。先回答「怎么从数据反推模型参数」——频率学派与贝叶斯学派给出两种答案，工程上用得多的是极大似然估计；由此写出似然函数、取对数、解方程三步走。再把这套工具用到线性回归上：模型是一个线性函数，损失是均方误差，优化用梯度下降（批量 / 随机 / 小批量三种形式），并配合数据标准化、L1/L2 正则化对抗过拟合，最后用 MSE、RMSE、MAE、R² 四个指标衡量好坏。</p>',
  toc: [
    { id: 'sec-ii2-param', text: '2.1 参数估计的两种思路', level: 2 },
    { id: 'sec-ii2-mle', text: '2.2 极大似然估计', level: 2 },
    { id: 'sec-ii2-linear', text: '2.3 线性回归与梯度下降', level: 2 },
    { id: 'sec-ii2-norm', text: '2.4 数据归一化与标准化', level: 2 },
    { id: 'sec-ii2-reg', text: '2.5 过拟合、欠拟合与正则化', level: 2 },
    { id: 'sec-ii2-metric', text: '2.6 回归的评价指标', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ii2-param',
      heading: '2.1 参数估计的两种思路',
      blocks: [
        {
          type: 'html',
          html: `
            <p>概率模型的训练过程本质上就是<strong>参数估计</strong>过程。以「猫（0）/ 狗（1）」的二分类为例，给定一批带标签的图片，我们希望求出模型参数，使它最匹配这批数据。思路有两种：</p>
            <ul>
              <li><strong>频率主义学派</strong>（Frequentist）：参数虽然未知，但却是<strong>客观存在的固定值</strong>。核心思想是通过样本信息推断总体信息，随着样本量增加，推断的准确性提高，代表方法是极大似然估计。</li>
              <li><strong>贝叶斯学派</strong>（Bayesian）：参数是<strong>未观察到的随机变量</strong>，其本身也有分布。核心思想是通过先验信息和样本数据结合，用贝叶斯公式更新对未知参数的信念。</li>
            </ul>
            <p>两者的区别集中在三点上：<strong>概率解释</strong>（频率是长期重复下的极限 vs. 主观信念）、<strong>先验信息</strong>（不使用 vs. 强调引入）、<strong>推断方法</strong>（依赖样本数据与大数定律 vs. 贝叶斯公式结合先验与样本）。</p>
            <p>各自的适用场景：频率学派适用于大量重复实验的情况，推断过程客观且可重复；贝叶斯学派适用于小样本或需要引入主观先验信息的情况，推断过程更加灵活和个性化。频率学派的主要工具包括点估计（极大似然估计 MLE）、置信区间与假设检验；贝叶斯学派的代表性教材是 Bishop 的《Pattern Recognition and Machine Learning》，该书强调现代贝叶斯视角。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii2-mle',
      heading: '2.2 极大似然估计',
      blocks: [
        {
          type: 'html',
          html: `
            <p>极大似然估计的思想一句话讲清：<strong>已知一堆数据，反推最具有可能（最大概率）导致这些样本结果出现的模型参数值</strong>。它与「求某事件发生的概率」方向相反——这里数据已经发生了，我们要找的是让这堆事情「符合实际」概率最大的参数，即刻画参数与数据的匹配程度。</p>
            <p><strong>例：抛硬币估计正面概率 θ。</strong>假设已知事件是扔了五次硬币，结果为 1, 0, 0, 1, 1（三正两反）。</p>
            <p>第一步，确定概率模型。令 <code>x_i = 1</code> 表示正面向上、<code>x_i = 0</code> 表示反面向上，则 <code>x_i ~ B(1, θ)</code>，概率函数为</p>
            <p><code>P(X = x) = θ^x (1 − θ)^(1 − x)</code></p>
            <p>第二步，写出似然函数。它是各样本概率的连乘：</p>
            <p><code>L(θ) = P(X₁ = x₁ | θ) … P(Xₙ = xₙ | θ) = ∏ᵢ θ^xᵢ (1 − θ)^(1 − xᵢ)</code></p>
            <p>第三步，取对数并求极值。对似然函数取对数把连乘变成求和：</p>
            <p><code>max ln L(θ) = Σᵢ [xᵢ ln θ + (1 − xᵢ) ln(1 − θ)] = (Σᵢ xᵢ) ln θ + (n − Σᵢ xᵢ) ln(1 − θ)</code></p>
            <p>对 θ 求导并令其为零：</p>
            <p><code>∂ln L(θ)/∂θ = (Σᵢ xᵢ)/θ − (n − Σᵢ xᵢ)/(1 − θ) = 0</code></p>
            <p>解得 <code>θ̂ = Σᵢ xᵢ / n</code>——就是样本中正面的频率，符合直觉。</p>
            <p><strong>求解极大似然估计的一般步骤</strong>：① 写出似然函数（离散型为概率连乘 <code>L(θ) = ∏ P(Xᵢ = xᵢ | θ)</code>，连续型为密度函数连乘 <code>L(θ) = ∏ f(xᵢ; θ)</code>）；② 写出极大似然估计的对数形式；③ 解对数似然方程 <code>∂ln L(θ)/∂θ = 0</code> 得到 <code>θ̂</code>。</p>
            <p>关键理解：<strong>似然函数的含义是，当一系列事实给定后，我们通过已经得知的事情发生情况去反推隐含的参数，使得在这些参数下，事情按事实发生的概率最大</strong>。似然与概率是同一把尺子的两个朝向：概率是「参数已知，问数据出现的可能性」，似然是「数据已知，问哪个参数最像」。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii2-linear',
      heading: '2.3 线性回归与梯度下降',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>线性回归</strong>的输出是一个连续值，因此适用于回归问题，如预测房屋价格、气温、销售额等。与回归问题不同，分类问题中模型的最终输出是离散值（图像分类、垃圾邮件识别、疾病检测），而 softmax 回归适用于分类问题。由于线性回归和 softmax 回归都是<strong>单层神经网络</strong>，它们涉及的概念和技术同样适用于大多数深度学习模型。</p>
            <p>模型写作 <code>h(x) = wᵀx = w₀x₀ + w₁x₁ + … + wₙxₙ</code>（其中 <code>x₀ = 1</code> 吸收偏置），损失函数取均方误差的一半以便求导：<code>J(w) = ½ (h(x_i) − y_i)²</code>。</p>
            <p><strong>梯度下降</strong>沿着负梯度方向更新参数，<code>α</code> 是学习率（步长）。按每一步用多少样本，分为三种形式：</p>
            <table>
              <thead><tr><th>形式</th><th>每一步使用的样本</th><th>参数更新</th><th>特点</th></tr></thead>
              <tbody>
                <tr><td>批量梯度下降 BGD</td><td>全部 m 个训练样本</td><td><code>wⱼ := wⱼ − α · (1/m) Σᵢ (h(xᵢ) − yᵢ) · xⱼ⁽ⁱ⁾</code></td><td>方向稳定但每步开销大</td></tr>
                <tr><td>随机梯度下降 SGD</td><td>1 个样本</td><td><code>wⱼ := wⱼ − α (h(xᵢ) − yᵢ) xⱼ⁽ⁱ⁾</code></td><td>计算快、噪声大</td></tr>
                <tr><td>小批量梯度下降 MBGD</td><td>batch_size = b 个样本</td><td><code>wⱼ := wⱼ − α · (1/b) Σ_{k=i}^{i+b−1} (h(x_k) − y_k) xⱼ⁽ᵏ⁾</code></td><td>常见 b 取 2 的指数倍：32、64、128</td></tr>
              </tbody>
            </table>
            <p>三者是同一公式的取舍：<code>b = 1</code> 即 SGD，<code>b = m</code> 即 BGD，中间取值即 MBGD。所有 wⱼ 需<strong>同步更新</strong>。</p>
            <p>单个样本的梯度推导：由 <code>J(w) = ½ (h(xᵢ) − yᵢ)²</code> 与 <code>h(xᵢ) = Σⱼ wⱼ xⱼ⁽ⁱ⁾</code> 得</p>
            <p><code>∂J/∂wⱼ = (h(xᵢ) − yᵢ) · ∂/∂wⱼ (Σⱼ (wⱼ xⱼ⁽ⁱ⁾ − y⁽ⁱ⁾)) = (h(xᵢ) − yᵢ) xⱼ⁽ⁱ⁾</code></p>
            <p><strong>梯度下降与最小二乘法的对比</strong>：梯度下降需要选择学习率 α、需要多次迭代，但当特征数量 n 很大时也能较好适用，且适用于各种类型的模型；最小二乘法不需要选择学习率、一次计算得出，但需要计算 <code>(XᵀX)⁻¹</code>，矩阵求逆的时间复杂度为 O(n³)，n 较大时运算代价大（通常 n 小于 10000 尚可接受），且只适用于线性模型，不适合逻辑回归等其他模型。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii2-norm',
      heading: '2.4 数据归一化与标准化',
      blocks: [
        {
          type: 'html',
          html: `
            <p>为什么要归一化 / 标准化？以两个特征 w₁、w₂ 为例，若两者取值范围相差悬殊，损失函数的等高线会被拉成狭长的椭圆，梯度方向几乎垂直于最优解方向，寻优过程来回震荡。归一化带来两个好处：<strong>提升模型精度</strong>（不同维度之间的特征在数值上有一定比较性，可以大大提高分类器的准确性）；<strong>加速模型收敛</strong>（最优解的寻优过程明显变得平缓，更容易正确收敛到最优解）。</p>
            <p><strong>归一化（最大—最小规范化）</strong>把数据映射到 [0, 1] 区间：</p>
            <p><code>x* = (x − x_min) / (x_max − x_min)</code></p>
            <p><strong>Z-Score 标准化</strong>处理后数据均值为 0、方差为 1：</p>
            <p><code>x* = (x − μ) / σ</code>，其中 <code>μ = (1/m) Σᵢ xᵢ</code>，<code>σ² = (1/m) Σᵢ (xᵢ − μ)²</code></p>
            <p>两者目标的差别：归一化的目的是使得各特征对目标变量的影响一致，会对特征数据进行伸缩变化，因此<strong>会改变特征数据的分布</strong>；标准化是为了让不同特征之间具备可比性，<strong>变换之后特征数据分布没有发生改变</strong>。当数据特征取值范围或单位差异较大时，最好做一下标准化处理。</p>
            <p><strong>需要做归一化 / 标准化的模型</strong>：线性模型，以及基于距离度量的模型，包括 KNN（K 近邻）、K-means 聚类、感知机和 SVM；线性回归类的几个模型一般情况下也需要做归一化/标准化。<strong>不需要做的模型</strong>：决策树、基于决策树的 Boosting 与 Bagging 等集成学习模型对特征取值大小并不敏感，如随机森林、XGBoost、LightGBM 等树模型，以及朴素贝叶斯。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii2-reg',
      heading: '2.5 过拟合、欠拟合与正则化',
      blocks: [
        {
          type: 'html',
          html: `
            <p>模型在训练集上误差小、在测试集上误差大，称为<strong>过拟合</strong>；两者都大称为<strong>欠拟合</strong>。处理过拟合有四条路：① <strong>获得更多的训练数据</strong>——最有效的手段，更多样本能让模型学到更多有效特征、减小噪声影响；② <strong>降维</strong>——丢弃不能帮助正确预测的特征，可手工选择或用 PCA 等算法；③ <strong>正则化</strong>——保留所有特征，但减少参数的大小（magnitude）；④ <strong>集成学习方法</strong>——把多个模型集成在一起，降低单一模型的过拟合风险。值得一提的是，各种不同算法在输入数据量达到一定级数后都有相近的高准确度，于是有了机器学习界的名言：「成功的机器学习应用不是拥有最好的算法，而是拥有最多的数据」。</p>
            <p>处理欠拟合则相反：① <strong>添加新特征</strong>（挖掘组合特征）；② <strong>增加模型复杂度</strong>（线性模型加高次项，神经网络加层数或神经元个数）；③ <strong>减小正则化系数</strong>。</p>
            <p>三种常见正则化项的损失函数写法：</p>
            <table>
              <thead><tr><th>名称</th><th>损失函数</th><th>效果</th></tr></thead>
              <tbody>
                <tr><td>L1 正则化（Lasso 回归）</td><td><code>J(w) = ½ Σᵢ (h(xᵢ) − yᵢ)² + λ Σⱼ |wⱼ|</code></td><td>使权重<strong>稀疏</strong>，可做特征选择</td></tr>
                <tr><td>L2 正则化（岭回归 Ridge）</td><td><code>J(w) = ½ Σᵢ (h(xᵢ) − yᵢ)² + λ Σⱼ wⱼ²</code></td><td>使权重<strong>平滑</strong>，降低参数范数总和</td></tr>
                <tr><td>弹性网络 Elastic Net</td><td><code>J(w) = ½ Σᵢ (h(xᵢ) − yᵢ)² + λ(ρ Σⱼ |wⱼ| + (1 − ρ) Σⱼ wⱼ²)</code></td><td>按比例 ρ 混合 L1 与 L2</td></tr>
              </tbody>
            </table>
            <p>其中 λ 为正则化系数（λ &gt; 0），调整正则化项与训练误差的比例；<code>1 ≥ ρ ≥ 0</code> 为比例系数，调整 L1 与 L2 的比例。</p>
            <p>几何直觉：蓝色轮廓线是没有正则化时损失函数的等高线，中心蓝点为无约束最优解。加上 L1 限制后，最优点被推向坐标轴方向，因而<strong>其它轴上的分量为 0，得到稀疏解</strong>；加上 L2 限制后，最优点向原点收缩，因而<strong>参数整体变小但很少恰好为零</strong>。这就是「L1 使权重稀疏、L2 使权重平滑」的来源。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii2-metric',
      heading: '2.6 回归的评价指标',
      blocks: [
        {
          type: 'html',
          html: `
            <p>设第 i 个样本的真实值为 <code>y⁽ⁱ⁾</code>、预测值为 <code>ŷ⁽ⁱ⁾</code>，样本个数为 m。</p>
            <table>
              <thead><tr><th>指标</th><th>公式</th><th>说明</th></tr></thead>
              <tbody>
                <tr><td>均方误差 MSE</td><td><code>(1/m) Σᵢ (y⁽ⁱ⁾ − ŷ⁽ⁱ⁾)²</code></td><td>量纲为原量纲的平方</td></tr>
                <tr><td>均方根误差 RMSE</td><td><code>√[ (1/m) Σᵢ (y⁽ⁱ⁾ − ŷ⁽ⁱ⁾)² ]</code></td><td>与 y 同量纲，更易解释</td></tr>
                <tr><td>平均绝对误差 MAE</td><td><code>(1/m) Σᵢ |y⁽ⁱ⁾ − ŷ⁽ⁱ⁾|</code></td><td>对离群点不如 MSE 敏感</td></tr>
                <tr><td>决定系数 R²</td><td><code>1 − SSE/SST = 1 − Σᵢ(yᵢ − ŷᵢ)² / Σᵢ(yᵢ − ȳ)²</code></td><td>越接近 1，模型拟合得越好</td></tr>
              </tbody>
            </table>
            <p>R² 的三种平方和要分清：<strong>SSR</strong>（回归平方和）<code>Σᵢ (ŷ⁽ⁱ⁾ − ȳ)²</code> 度量预测值围绕均值的波动，<strong>SSE</strong>（残差平方和）<code>Σᵢ (y⁽ⁱ⁾ − ŷ⁽ⁱ⁾)²</code> 度量未被模型解释的误差，<strong>SST</strong>（总平方和）<code>Σᵢ (y⁽ⁱ⁾ − ȳ)²</code> 度量真实值围绕均值的波动。三者满足 <code>SST = SSR + SSE</code>，因此 <code>R² = 1 − SSE/SST</code>：R² 表示模型解释了总波动的比例。</p>
            <p>用 MSE 与方差表示的等价形式为 <code>R² = 1 − MSE / Var</code>——当 MSE 等于因变量的方差时，R² 恰为 0，说明模型等价于「永远预测均值」。</p>`,
        },
      ],
    },
  ],
};

export default ch2;
