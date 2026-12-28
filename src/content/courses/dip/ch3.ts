/* 第 3 讲 二维傅里叶变换 —— 依据「数字图像处理及应用-第七八九章」第七章整理 */
import type { GenChapter } from '../types';

const ch3: GenChapter = {
  id: 'deck3',
  no: '第3讲',
  title: '二维傅里叶变换',
  subtitle: '从一维 DFT 到二维 DFT · 频谱与相位 · 平移/旋转/卷积性质 · FFT',
  lede:
    '<p>傅里叶变换把图像从空间域换到频率域：空间域的灰度变化被分解成不同频率的正弦/余弦分量。低频对应缓慢变化的整体亮度，高频对应边缘、噪声和细节。掌握二维 DFT 的定义、性质和计算方法，是理解第 4 讲频域增强、第 6 讲 DCT 压缩以及第 5 讲频域复原的共同前提。</p>',
  toc: [
    { id: 'sec-dip3-1d', text: '3.1 一维傅里叶变换', level: 2 },
    { id: 'sec-dip3-2d', text: '3.2 二维离散傅里叶变换', level: 2 },
    { id: 'sec-dip3-spectrum', text: '3.3 频谱、相位与中心化', level: 2 },
    { id: 'sec-dip3-props', text: '3.4 二维 DFT 的性质', level: 2 },
    { id: 'sec-dip3-fft', text: '3.5 快速傅里叶变换', level: 2 },
    { id: 'sec-dip3-summary', text: '3.6 本讲小结与检查点', level: 2 },
  ],
  sections: [
    {
      id: 'sec-dip3-1d',
      heading: '3.1 一维傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <p>对长度为 N 的一维离散信号 f(x)，其离散傅里叶变换（DFT）定义为：</p>
            <p><code>F(u) = (1/N) Σ<sub>x=0</sub><sup>N-1</sup> f(x) e<sup>−j2πux/N</sup></code>，u = 0, 1, …, N−1。</p>
            <p>反变换为：</p>
            <p><code>f(x) = Σ<sub>u=0</sub><sup>N-1</sup> F(u) e<sup>j2πux/N</sup></code>。</p>
            <p>其中 j 是虚数单位，e<sup>−j2πux/N</sup> 是频率为 u 的复指数基函数。F(u) 是复数，可以写成幅度与相位：<code>F(u) = |F(u)| e<sup>jφ(u)</sup></code>。幅度谱告诉我们每个频率分量的强弱，相位谱告诉我们这些分量在空间上的相对位置。</p>
            <p>u 的物理含义是「在 N 个采样长度内重复的次数」：u=0 对应直流分量（信号平均值），u 越大对应越快的振荡。DFT 把有限长序列看成周期延拓，因此频率也是周期的；这一点在二维图像中会导致卷积的环绕问题，需要用补零避免。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-2d',
      heading: '3.2 二维离散傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <p>对 M×N 的图像 f(x, y)，二维 DFT 定义为：</p>
            <p><code>F(u, v) = (1/MN) Σ<sub>x=0</sub><sup>M-1</sup> Σ<sub>y=0</sub><sup>N-1</sup> f(x, y) e<sup>−j2π(ux/M + vy/N)</sup></code>。</p>
            <p>反变换为：</p>
            <p><code>f(x, y) = Σ<sub>u=0</sub><sup>M-1</sup> Σ<sub>v=0</sub><sup>N-1</sup> F(u, v) e<sup>j2π(ux/M + vy/N)</sup></code>。</p>
            <p>u 和 v 分别是沿 x、y 方向的频率。F(0,0) 是图像的平均灰度乘以 MN（在 1/MN 归一化下等于平均灰度）；低频集中在原点附近，高频分布在远离原点的地方。二维基函数是可分离的：<code>e<sup>−j2π(ux/M + vy/N)</sup> = e<sup>−j2πux/M</sup> · e<sup>−j2πvy/N</sup></code>，因此二维变换可以先对每一行做一维 DFT，再对每一列做一维 DFT。</p>
            <p>矩阵形式下，二维 DFT 可以写成 <code>F = W<sub>M</sub> f W<sub>N</sub><sup>T</sup></code>，其中 W 是复指数矩阵。这个形式直接说明了可分性与后续 FFT 的实现方式。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-spectrum',
      heading: '3.3 频谱、相位与中心化',
      blocks: [
        {
          type: 'html',
          html: `
            <p>直接计算出的二维频谱，低频在四个角上，高频在中心。为了符合「中心低频、四周高频」的直觉，通常把频谱中心化：对 f(x, y) 乘以 <code>(−1)<sup>x+y</sup></code> 再变换，等价于把 F(u, v) 平移到 <code>F(u−M/2, v−N/2)</code>。显示时再取对数：<code>log(1 + |F(u, v)|)</code>，否则很强的直流分量会把其他频率压得看不见。</p>
            <p>幅度谱和相位谱的作用不同：</p>
            <ul>
              <li><strong>幅度谱</strong>反映各频率分量的能量分布。低频强说明图像整体平滑；高频强说明边缘、纹理或噪声多。</li>
              <li><strong>相位谱</strong>反映各频率分量在空间上的位置关系。只用幅度谱重建通常会丢失结构；保留相位、修改幅度，往往能保留图像的主要轮廓。</li>
            </ul>
            <p>对实图像，频谱具有共轭对称性：<code>F(−u, −v) = F*(u, v)</code>，因此幅度谱关于原点偶对称，相位谱奇对称。中心化后，频谱关于中心对称。理解这一点可以帮助判断频谱图是否正常，也可以减少存储和计算。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-props',
      heading: '3.4 二维 DFT 的性质',
      blocks: [
        {
          type: 'html',
          html: `
            <p>二维 DFT 的性质是频域算法的依据。下表列出最常用的几条（省略常数因子与归一化差异）：</p>
            <table>
              <thead><tr><th>性质</th><th>表达式</th><th>含义/用途</th></tr></thead>
              <tbody>
                <tr><td>线性</td><td>af + bg ↔ aF + bG</td><td>多个分量可以分别变换后相加</td></tr>
                <tr><td>周期性</td><td>F(u+M, v+N) = F(u, v)</td><td>频谱周期延拓，注意边界环绕</td></tr>
                <tr><td>共轭对称</td><td>F(−u, −v) = F*(u, v)</td><td>实图像频谱对称，减少计算/存储</td></tr>
                <tr><td>可分性</td><td>二维变换 = 行变换 + 列变换</td><td>二维 FFT 的实现基础</td></tr>
                <tr><td>平移</td><td>f(x−x<sub>0</sub>, y−y<sub>0</sub>) ↔ F(u,v)e<sup>−j2π(ux<sub>0</sub>/M+vy<sub>0</sub>/N)</sup></td><td>平移只改变相位，不改变幅度</td></tr>
                <tr><td>旋转</td><td>空间旋转 θ ↔ 频谱旋转 θ</td><td>频域方向与图像方向一致</td></tr>
                <tr><td>卷积定理</td><td>f * h ↔ F · H</td><td>空域卷积 = 频域相乘，频域滤波的核心</td></tr>
                <tr><td>相关定理</td><td>f ⋆ h ↔ F* · H</td><td>模板匹配、相关性分析</td></tr>
                <tr><td>Parseval</td><td>Σ|f|² = MN Σ|F|²</td><td>能量守恒，可用于误差分析</td></tr>
              </tbody>
            </table>
            <p>卷积定理是第 4 讲频域滤波的直接依据：如果想把图像与某个空域核卷积，可以先分别做 DFT，在频域逐点相乘，再反变换。这样做的前提是两者尺寸匹配，并且要补零到足够大，避免周期卷积把图像边缘「卷」到另一侧。相关定理则解释了为什么频域相位相关可以做配准和模板匹配。</p>
            <p>平移性质还有一个实用推论：图像整体平移不改变幅度谱，只改变相位。因此，基于幅度谱的特征对平移不敏感；反过来，如果要恢复位置，就必须保留相位。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-fft',
      heading: '3.5 快速傅里叶变换',
      blocks: [
        {
          type: 'html',
          html: `
            <p>直接计算长度为 N 的一维 DFT 需要 O(N²) 次复数乘加；二维 DFT 若逐点计算，复杂度是 O(M²N²)。快速傅里叶变换（FFT）利用复指数的周期性和对称性，把长度为 N 的变换拆成两个长度为 N/2 的子变换，递归下去，把复杂度降到 O(N log N)。二维 FFT 利用可分性，先对每行做一维 FFT，再对每列做一维 FFT，总复杂度为 O(MN(log M + log N))。</p>
            <p>工程实现中有几个常见细节：</p>
            <ul>
              <li><strong>补零</strong>：把尺寸补到 2 的幂或合适的高效长度，既提速，也避免周期卷积的环绕；</li>
              <li><strong>中心化</strong>：可在变换前乘 (−1)<sup>x+y</sup>，也可在变换后把四个象限对调；</li>
              <li><strong>实数优化</strong>：实图像的频谱共轭对称，可用实数 FFT 或只计算一半；</li>
              <li><strong>显示</strong>：幅度谱取对数并归一化，否则动态范围太大会看不清细节。</li>
            </ul>
            <p>本讲的重点不是手算 FFT，而是理解「为什么要换到频域」：在频域可以更直观地分离低频与高频，设计低通、高通、带阻滤波器；可以借助卷积定理把大核卷积变成逐点乘法；也可以用频谱分析噪声和周期性干扰。下一讲将把这些性质直接用于图像增强。</p>`,
        },
      ],
    },
    {
      id: 'sec-dip3-summary',
      heading: '3.6 本讲小结与检查点',
      blocks: [
        {
          type: 'html',
          html: `
            <p>二维 DFT 把图像分解为不同空间频率的复指数分量。低频集中能量与整体亮度，高频对应边缘、纹理和噪声；幅度谱描述能量分布，相位谱描述位置关系。可分性、卷积定理、平移与旋转性质是后续频域滤波和压缩的基础；FFT 只是把这些计算做得更快。</p>
            <ul>
              <li>能否写出二维 DFT 的正变换与反变换，并说明 1/MN 归一化放在哪一侧？</li>
              <li>为什么频谱需要中心化？乘以 (−1)<sup>x+y</sup> 与 fftshift 的关系是什么？</li>
              <li>图像整体平移后，幅度谱和相位谱分别如何变化？</li>
              <li>卷积定理为什么要求补零？不补零会出现什么现象？</li>
              <li>二维 FFT 的复杂度是多少？为什么要先做行变换再做列变换？</li>
            </ul>
            <p>下一讲将用这些性质设计低通、高通滤波器，并观察截止频率、阶数与振铃之间的关系。</p>`,
        },
      ],
    },
  ],
};

export default ch3;
