/* 第 12 讲 AIGC 与多模态大模型 —— 依据「lecture 12 AIGC(1)」整理 */
import type { GenChapter } from '../types';
import { MV_FIG } from './figures';

const ch12: GenChapter = {
  id: 'deck12',
  no: '第12讲',
  title: 'AIGC 与多模态大模型',
  subtitle: 'Transformer 与自注意力 · 从符号智能到通用智能 · 多模态预训练 · 下游适配与具身智能',
  lede:
    '<p>本讲把课程从「识别」推向「生成」。前半部分讲 Transformer：用自注意力高效建立序列中的长距离依赖，并说明它如何从 NLP 迁移到视觉（ViT、DETR、TransT）；后半部分讲 AIGC 与多模态大模型：从符号智能、专门智能到通用智能的三阶段演进，「大数据 + 大模型 + 自监督」的新范式，多模态预训练的数据、架构与自监督任务，以及指令微调、零样本适配与具身智能。作为高级视觉部分的收束，本讲还会回顾课程三部分路线，并补充生成模型家族与常用评价指标的基本概念。</p>',
  toc: [
    { id: 'sec-mv12-transformer', text: '12.1 Transformer 与自注意力', level: 2 },
    { id: 'sec-mv12-paradigm', text: '12.2 从符号智能到通用智能', level: 2 },
    { id: 'sec-mv12-multimodal', text: '12.3 多模态预训练', level: 2 },
    { id: 'sec-mv12-adapt', text: '12.4 下游适配与前沿', level: 2 },
    { id: 'sec-mv12-selfcheck', text: '12.5 本讲自测与拓展阅读', level: 2 },
  ],
  sections: [
    {
      id: 'sec-mv12-transformer',
      heading: '12.1 Transformer 与自注意力',
      blocks: [
        {
          type: 'html',
          html: `
            <div class="callout tip src-legend"><p class="callout-h">内容来源标注</p>
            <p>本讲正文默认整理自原 PPT；带 <span class="src-tag src-ai">AI 辅助理解</span> 徽标的段落、块或插图（含自绘示意图），是本站补充的直觉解释、算例、推导、代码、对比表、自测题与延伸阅读，并非课件原文。课件原位图的图注保留「原课件 Lx 第 y 页」出处。</p></div>
            <h3>为什么需要 Transformer</h3>
            <p>前面几讲的卷积网络（CNN）把局部性作为先验：卷积核只在一个小窗口内聚合信息，堆叠很多层之后感受野才逐步扩大。这种设计对图像很合适，但有两个固有短板：一是单层卷积看不到远处的内容，<strong>忽视了输入的全局关系</strong>；二是卷积本质上为网格状的图像设计，<strong>难以直接处理句子、视频帧这类序列数据</strong>。</p>
            <p>循环神经网络（RNN、LSTM 一类）曾是序列建模的主流，但课件明确指出这类方法「现已不再使用」，原因有三：沿时间步串行计算，无法并行，训练慢；序列一长，早期信息容易被遗忘，<strong>难以处理长序列</strong>；为不同位置维护较多参数，结构笨重。普通 RNN 还存在梯度沿时间步反向传播时消失的问题。</p>
            <p>Transformer（《Attention is all you need》，NIPS 2017）要解决的核心问题正是：<strong>高效地建立序列（如句子和视频）中的长距离依赖</strong>。它最初是为机器翻译任务设计的，后来被证明是一种通用的序列建模框架。与 RNN 相比，自注意力让序列中<strong>任意两个位置直接交互</strong>，两个位置之间建立联系的路径长度为 O(1)，不随序列变长而变长；同时整段序列可以并行计算，不必等待上一步输出。</p>
            <div class="callout tip src-block src-ai"><p class="callout-h">直观理解</p><p>可以把自注意力理解为「在读完每个词之后，回头掂量一下这句话里其他词分别和它有多大关系」。关系大的词多取一些信息，关系小的词少取一些信息，加权之后得到当前词的新表示。这与 CNN 只看固定窗口、RNN 只沿时间方向传递信息都不同。</p></div>

            <h3>自注意力的四步计算</h3>
            <p>Transformer 的核心是<strong>自注意力</strong>（self-attention）：序列中的每个元素都关注序列中的其他每个元素。计算过程可以分成四步，课件逐页展开：</p>
            <ol>
              <li><strong>映射为向量</strong>：每个词（或图像 patch）先通过词嵌入（或块嵌入）映射成一个向量；</li>
              <li><strong>生成 Q、K、V</strong>：为每个向量分别经过线性层得到查询向量 Q（query）、键向量 K（key）、值向量 V（value）；</li>
              <li><strong>计算相关性并归一化</strong>：用当前位置的 Q 与所有位置的 K 做点积得到相关性打分，除以 √d<sub>k</sub> 缩放后做 softmax，得到注意力权重；</li>
              <li><strong>加权求和</strong>：用注意力权重对 V 加权求和，得到该位置的输出表示。</li>
            </ol>
            
            <p>矩阵形式下，整个序列可以并行计算：</p>
            <div class="formula">Attention(Q, K, V) = softmax(Q K<sup>T</sup> / √d<sub>k</sub>) V</div>
            
            <p class="src-ai">其中 d<sub>k</sub> 是键向量的维度。<strong>缩放因子 √d<sub>k</sub></strong> 不能省略：当 d<sub>k</sub> 较大时，Q 与 K 的点积方差会随之增大，部分打分会变得很大或很小；直接过 softmax 会让输出趋近 one-hot，梯度在饱和区几乎为零。除以 √d<sub>k</sub> 把打分方差拉回适中范围，保证 softmax 分布平稳、梯度可传。</p>
            <p class="src-ai">用一个简化的数值算例走一遍打分：设序列只有两个词 a、b，键维度 d<sub>k</sub>=2，先忽略缩放。假设 a 的查询与 b 的键点积为 1.0，与自身键点积为 0.5；b 的查询同理得到 0.8 与 0.4。softmax 把打分转成权重：a 位置对 b 的权重约为 e<sup>1.0</sup>/(e<sup>1.0</sup>+e<sup>0.5</sup>)≈0.62，对自身约 0.38；b 位置对 a 的权重约为 0.60，对自身约 0.40。打分差经 softmax 放大后，权重倾向集中在更相关的一侧；若不做缩放、点积普遍偏大，这种集中会更极端，梯度也更难回传。</p>
            <div class="src-block src-ai"><pre class="code"><code># 简化自注意力（伪代码）
scores = Q @ K.T / sqrt(dk)
weights = softmax(scores, dim=-1)
output = weights @ V</code></pre></div>
            <p class="src-ai">用一个句子体会注意力：「The animal didn't cross the street because it was tired.」代词 it 究竟指什么？自注意力在生成 it 的表示时，会给 animal 较高权重、给 street 较低权重；模型并不需要显式的语法规则，而是通过权重把相关语义汇集到一起。换成图像，同一个机制也可以让远处的物体与当前区域互相参考。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 250" role="img" aria-label="自注意力计算流程：token 向量投影为 Q、K、V，打分 softmax 后对 V 加权求和">
                <defs>
                  <marker id="mv12-att-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13" fill="var(--ink)">
                  <rect x="28" y="92" width="120" height="66" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="88" y="118" text-anchor="middle">输入 token 向量</text>
                  <text x="88" y="140" text-anchor="middle" fill="var(--ink-2)" font-size="12">词嵌入 / patch 嵌入</text>

                  <rect x="208" y="40" width="130" height="48" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="273" y="69" text-anchor="middle">查询 Q</text>
                  <rect x="208" y="101" width="130" height="48" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="273" y="130" text-anchor="middle">键 K</text>
                  <rect x="208" y="162" width="130" height="48" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.4"/>
                  <text x="273" y="191" text-anchor="middle">值 V</text>

                  <rect x="398" y="70" width="150" height="106" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="473" y="100" text-anchor="middle">QK<sup>T</sup> / √d<sub>k</sub></text>
                  <text x="473" y="126" text-anchor="middle">softmax 权重</text>
                  <text x="473" y="152" text-anchor="middle" fill="var(--ink-2)" font-size="12">相关 / 不相关</text>

                  <rect x="600" y="92" width="130" height="66" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="665" y="118" text-anchor="middle">加权求和输出</text>
                  <text x="665" y="140" text-anchor="middle" fill="var(--ink-2)" font-size="12">新的位置表示</text>

                  <line x1="148" y1="125" x2="202" y2="64" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="148" y1="125" x2="202" y2="125" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="148" y1="125" x2="202" y2="186" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="338" y1="64" x2="392" y2="100" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="338" y1="125" x2="392" y2="125" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="338" y1="186" x2="392" y2="150" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                  <line x1="548" y1="123" x2="594" y2="125" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-att-arr)"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-1 自注意力的计算流程：向量投影为 Q/K/V，打分归一化后对值加权求和（依课件原理重绘）。</p>
            </figure>

            <h3>多头注意力、位置编码与编解码器</h3>
            <p><strong>多头注意力</strong>（multi-head attention）把上面的注意力拆成多组并行执行：为键、查询、值分别堆叠线性层（无偏置的权重矩阵），每组称为一个头；各头的输出拼接起来，再经过一层线性层（可加入非线性）输出。这样做的动机有三点：允许模型同时关注不同位置；为注意力层提供多个「表示子空间」，有的头学语法、有的头学指代；不再让单一注意力机制过度饱和。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/multi-head-attention.png" alt="多头注意力分步示意：嵌入分 8 个头，各自投影查询、键、值，拼接输出矩阵后乘输出权重" loading="lazy">
              <p class="fig-cap">图 12-13 多头注意力分步示意：8 个头各自完成查询、键、值投影与注意力计算，输出矩阵拼接后再乘输出权重（原课件 L12 第 15 页）。</p>
            </figure>
            <p class="src-ai">图中把序列嵌入拆成 8 个头并行计算：每个头有自己的查询、键、值投影权重，得到各自的注意力输出；最后把这些输出沿维度拼接，再过输出权重矩阵得到整层结果。不同头训练后往往关注不同关系——有的头对齐相邻词，有的头对齐指代对象，这正是「多个表示子空间」的直观体现。</p>
            <p>自注意力本身<strong>不包含顺序信息</strong>：把句子打乱顺序，注意力看到的元素集合不变。因此编码器还需要<strong>位置编码</strong>（positional encoding）：它表示一个词在句子中的位置，加到输入嵌入上，让模型知道谁在前、谁在后。Transformer 由编码器与解码器两部分组成，每个编码器结构相同但<strong>参数不共享</strong>。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 220" role="img" aria-label="位置编码直觉：不同频率的正弦余弦信号按位置展开，作为位置向量加到词嵌入上">
                <defs>
                  <marker id="mv12-pe-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13" fill="var(--ink)">
                  <path d="M60 120 C 100 60, 140 60, 180 120 S 260 180, 300 120 S 380 60, 420 120" fill="none" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <path d="M60 120 C 100 150, 140 150, 180 120 S 260 90, 300 120 S 380 150, 420 120" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <line x1="60" y1="120" x2="440" y2="120" stroke="var(--ink-2)" stroke-width="1.2"/>
                  <text x="60" y="150" text-anchor="middle" fill="var(--ink-2)" font-size="12">位置 0</text>
                  <text x="240" y="150" text-anchor="middle" fill="var(--ink-2)" font-size="12">位置 1</text>
                  <text x="420" y="150" text-anchor="middle" fill="var(--ink-2)" font-size="12">位置 n</text>
                  <rect x="500" y="72" width="110" height="46" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="555" y="100" text-anchor="middle" font-size="12">词嵌入</text>
                  <line x1="610" y1="95" x2="640" y2="95" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-pe-arr)"/>
                  <rect x="646" y="72" width="110" height="46" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="701" y="100" text-anchor="middle" font-size="12">加位置向量</text>
                  <text x="240" y="190" text-anchor="middle" fill="var(--ink-2)" font-size="12">不同频率的正余弦分量刻画位置</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-14 位置编码直觉：用不同频率的正余弦信号表示位置，加入词嵌入后模型即可分辨前后顺序（依课件原理重绘）。</p>
            </figure>
            <p>原始 Transformer 使用正余弦位置编码：对每个位置按不同频率计算正弦、余弦分量，作为位置向量加到词嵌入上；两个位置向量的差可近似表达相对位置关系，模型在一定长度内也能泛化到没见过的序列长度。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/transformer-encoder-decoder.png" alt="Transformer 编码器与解码器完整架构：堆叠的自注意力、编码器-解码器注意力、前馈网络与残差归一化" loading="lazy">
              <p class="fig-cap">图 12-2 Transformer 完整架构：左侧编码器堆叠自注意力与前馈网络，右侧解码器含掩码自注意力与交叉注意力（原课件 L12 第 17 页）。</p>
            </figure>
            <p>解码器与编码器有两处关键区别：一是解码器内部的自注意力使用<strong>掩码</strong>（mask），防止生成当前词时看到未来的词，保证逐词生成的因果性；二是解码器通过<strong>交叉注意力</strong>（encoder-decoder attention）关注编码器的输出，把源端信息引入生成过程。每个子层外面都有残差连接与层归一化（Add &amp; Normalize），保证梯度顺畅回传。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/transformer-stack-overview.png" alt="Transformer 编解码器堆叠概览：输入句子经编码器栈编码，解码器栈逐词生成目标句子" loading="lazy">
              <p class="fig-cap">图 12-15 Transformer 编解码器堆叠概览：左侧编码器逐层编码源句，右侧解码器逐层生成目标句，编码器输出通过交叉注意力接入解码器（原课件 L12 第 6 页）。</p>
            </figure>
            <p>整组模型由多层编码器与多层解码器堆叠而成：编码器逐层提炼源端表示，解码器在掩码自注意力与交叉注意力之间交替，逐层生成目标端的词序列；图中编码器与解码器之间的连线，即解码器交叉注意力读取编码器输出的路径。</p>

            <h3>Transformer 在计算机视觉中的三个代表</h3>
            <p>Transformer 原本出自 NLP，迁移到视觉后形成三条典型路线：</p>
            <ul>
              <li><strong>ViT</strong>（Vision Transformer，《An image is worth 16x16 words》，2020）：把图像切成 16×16 的小块（patch），逐块展平投影后加上位置嵌入，当作「词」送入 Transformer 编码器做图像识别；</li>
              <li><strong>DETR</strong>（ECCV 2020）：单流网络，先用主干网络提取图像特征，再由 Transformer 编码器建模全局关系，解码器借助一组物体查询（object queries）预测物体类别与位置框，实现端到端目标检测；</li>
              <li><strong>TransT</strong>（Transformer Tracking，CVPR 2021）：用于视觉跟踪，匹配给定模板与搜索区域的外观特征，用基于注意力的融合模块完成交互。</li>
            </ul>
            
            <figure class="fig">
              <img src="${MV_FIG}ch12/vit-architecture.png" alt="ViT 架构：图像切块线性投影加位置嵌入，经 Transformer 编码器与 MLP 头输出类别" loading="lazy">
              <p class="fig-cap">图 12-3 ViT 把图像切成 patch 当作视觉词：类别嵌入与 patch 嵌入一同进入 Transformer 编码器（原课件 L12 第 19 页）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与资料（原课件 L12 第 21 页）：</strong>原课件把 TransT 的会议标为 CVPR 2020，旧稿照录并称其为“双流网络”。原论文 arXiv:2103.15436 注明 Accepted by CVPR 2021；TransT 以共享骨干提取模板与搜索区域特征，再经基于注意力的融合（ECA/CFA）交互，并非 ViLBERT 式的双流跨模态网络。参见 <a href="https://arxiv.org/abs/2103.15436">Transformer Tracking (CVPR 2021)</a>。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>自注意力不是卷积：它没有固定窗口，也不共享同一组权重模板；注意力权重由当前输入动态算出，属于内容自适应的全局混合。位置编码是补在嵌入上的额外信息，而不是注意力内部的组成部分。另外，编码器各层参数互不共享，不能把「结构相同」理解成「权重相同」。</p></div>
            <p class="src-ai">与前后讲的联系：第 11 讲的 CNN 仍然是视觉骨干的常见选择，而 ViT/DETR 证明 Transformer 同样能承担视觉建模；后面 12.3 节会看到，<strong>Transformer 已经成为多模态大模型的基础引擎</strong>，理解本节的 Q/K/V 与注意力机制，是读懂后续架构对比的前提。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-paradigm',
      heading: '12.2 从符号智能到通用智能',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>人工智能的核心与三阶段演进</h3>
            <p>人工智能的核心是<strong>使机器掌握知识以完成复杂任务，并具备类人智能</strong>。自 1956 年达特茅斯会议以来，人工智能大致经历了三个主要发展阶段，课件从知识来源、获取方式、知识形式三个维度做了对照：</p>
            <table class="tbl">
              <thead><tr><th>阶段</th><th>知识来源</th><th>获取方式</th><th>知识形式</th></tr></thead>
              <tbody>
                <tr><td>符号智能</td><td>领域专家</td><td>手动总结</td><td>符号系统（知识库）</td></tr>
                <tr><td>专门智能</td><td>特定任务的注释数据</td><td>机器学习（自动）</td><td>任务特定的小模型</td></tr>
                <tr><td>通用智能</td><td>通用领域的未标注数据</td><td>预训练学习（自动）</td><td>通用的大型模型</td></tr>
              </tbody>
            </table>
            
            <p class="src-ai">符号智能阶段，知识由专家手工整理成规则和知识库，机器按规则推理；规则之外的情况基本无能为力。早期专家系统把领域专家的经验写成「如果…那么…」的产生式规则，知识库与推理机分离，规则可以被人工查阅和修改；但一旦遇到规则没覆盖的情况，系统就无法应对，知识获取也高度依赖专家逐条梳理。专门智能阶段，机器学习从标注数据中自动学出任务知识，模型只为特定任务服务（如一个分类器、一个检测器）：参数在训练中被数据调整，规则不再由人显式书写，但模型的能力边界也被限定在标注数据所代表的任务内。通用智能阶段，则希望模型从通用领域的大规模未标注数据中预训练出通用知识，再迁移到各种下游任务。这条演进线展示了从<strong>手动总结到自动学习</strong>、从<strong>离散符号到连续参数</strong>、从<strong>专门智能到通用智能</strong>的总体趋势。</p>
            <p class="src-ai">三阶段之间并非简单替代：符号系统的可解释性、专门模型在封闭任务上的高效性，在今天的系统中仍然以不同形式保留；大模型的知识库也常常需要检索、规则约束与人审来弥补自身不可靠的地方。理解这条脉络，重点是看清「知识从哪里来、由谁获得、存成什么形式」这三个维度的变化。</p>
            <p class="src-ai">对照三阶段可以看到各自的边界：符号智能依赖专家逐条梳理规则，规则之外无法应对，早期专家系统难以覆盖开放世界；专门智能模型在标注数据代表的任务内表现高效，但换任务、换数据分布就需要重新采集标注、重新训练；通用智能模型虽具备迁移能力，但仍存在幻觉、偏见与不可靠输出，通常需要检索增强、规则约束与人审配合。理解这些边界，有助于判断大模型在具体场景中能做什么、不能做什么。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="人工智能三阶段演进：符号智能、专门智能、通用智能逐级递进">
                <defs>
                  <marker id="mv12-era-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="52" width="200" height="120" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="130" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">符号智能</text>
                  <text x="130" y="112" text-anchor="middle" fill="var(--ink-2)" font-size="12">专家知识 / 手动规则</text>
                  <text x="130" y="138" text-anchor="middle" fill="var(--ink-2)" font-size="12">知识库（符号系统）</text>

                  <rect x="280" y="52" width="200" height="120" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="380" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">专门智能</text>
                  <text x="380" y="112" text-anchor="middle" fill="var(--ink-2)" font-size="12">标注数据 / 机器学习</text>
                  <text x="380" y="138" text-anchor="middle" fill="var(--ink-2)" font-size="12">任务特定的小模型</text>

                  <rect x="530" y="52" width="200" height="120" rx="14" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="630" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">通用智能</text>
                  <text x="630" y="112" text-anchor="middle" fill="var(--ink-2)" font-size="12">未标注数据 / 预训练</text>
                  <text x="630" y="138" text-anchor="middle" fill="var(--ink-2)" font-size="12">通用的大型模型</text>

                  <line x1="232" y1="112" x2="274" y2="112" stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv12-era-arr)"/>
                  <line x1="482" y1="112" x2="524" y2="112" stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv12-era-arr)"/>
                  <text x="380" y="198" text-anchor="middle" fill="var(--ink-2)" font-size="12">手动 → 自动；离散符号 → 连续参数；专门 → 通用</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-4 人工智能三阶段演进：知识来源、获取方式与知识形式逐级变化（依课件原理重绘）。</p>
            </figure>
            <figure class="fig">
              <img src="${MV_FIG}ch12/ai-history-timeline.png" alt="人工智能发展时间线：1956 达特茅斯会议、两次低谷、1980 年代专家系统与多层网络、2010 至今深度学习" loading="lazy">
              <p class="fig-cap">图 12-5 人工智能发展历程中的里程碑与两次低谷：从感知器发明、BP 与 PDP 算法到深度学习崛起（原课件 L12 第 24 页）。</p>
            </figure>

            <h3>「大数据 + 大模型」的新范式</h3>
            <p>课件把大型模型技术称为人工智能领域的<strong>前沿高地</strong>。新范式是「<strong>大数据 + 大模型</strong>」：基于自监督学习，从大规模未标注数据中挖掘隐含的监督信息，进行通用知识学习，成为迈向通用人工智能的重要途径。ChatGPT 在此基础上进一步结合<strong>强化学习与人类反馈</strong>（RLHF），使基础模型与人类意图对齐，输出更符合人的偏好。</p>
            <p class="src-ai">强化学习与人类反馈的直觉是：预训练模型擅长预测下一个内容，但未必符合人的偏好——答案可能啰嗦、偏题甚至有害。RLHF 先用人对模型输出的排序训练一个奖励模型，给不同回答打出反映人类偏好的分数；再用强化学习让大模型在生成时倾向于得到更高奖励的回答。经过这一步对齐，模型输出从「像人话」进一步走向「符合人的意图」。</p>
            <p>这一转变包含三个「从…到…」：</p>
            <ul>
              <li><strong>从监督学习到自监督学习</strong>：从有限的人工标注样本，转向大规模未标注样本；</li>
              <li><strong>从专门的小模型到通用的大模型</strong>：从高度定制的单任务模型，转向既更专门、也更通用的模型；</li>
              <li><strong>从数据驱动到人机交互学习</strong>：自监督预训练之外，结合强化学习与人的反馈。</li>
            </ul>
            
            <div class="callout tip src-block src-ai"><p class="callout-h">直观理解自监督</p><p>监督学习需要人告诉模型「这张图是猫」；自监督则把监督信号藏在数据本身里，例如把一句话遮住几个词再让模型补全、把一张图裁掉一块再让模型重建。模型在完成这些「自己出题、自己作答」的任务时，顺带学到了语言与图像的一般规律。</p></div>

            <h3>为什么大模型必然走向多模态</h3>
            <p>大模型从单一模态转向多模态被认为是不可避免的，课件给出两点理由：一是<strong>多模态数据的普遍性</strong>——互联网中超过 90% 的数据是图像和音频/视频数据，文本数据不到 10%；二是<strong>多模态协作更符合人类感知和表达</strong>——人在理解、听、说、读时本来就同时调用多种感官，让机器具备类似的多模态感知是自然的目标。多模态预训练模型在图像、文本和音频数据上联合训练，是实现类人多模态感知的重要途径，也会促进语音、语言、视觉等多个领域的协同发展。</p>
            <p>多模态大模型可赋能各类智能应用：<strong>自动驾驶</strong>整合图像、声音、雷达等多模态信号实现智能驾驶，单一传感器被遮挡或受光照影响时，其他模态可以提供补充线索；<strong>智能家居</strong>利用视觉、音频融合技术构建家居系统，例如结合画面动作与语音指令判断用户意图；<strong>数字人</strong>构建可实时互动的虚拟形象，用于工业广播、电商直播等场景；<strong>具身智能</strong>指能够理解、推理并与物理世界互动的智能系统（12.4 节展开）。这些场景的共同点是：输入本身就不是纯文本，只靠语言模型无法完整感知环境。</p>
            <p>OpenAI 的代表性里程碑包括：2022-11-30 发布文本对话模型 ChatGPT；2023-03-14 发布 GPT-4（首发为文本输入，图像输入当时属于限量研究预览）；2023-09-25 发布 GPT-4V（GPT-4 的视觉能力，系统卡日期）；2023-11-06 在 DevDay 发布 GPT-4 Turbo。</p>
            <p class="quiz-note src-ai"><strong>勘误与资料（OpenAI 里程碑日期）：</strong>原课件 L12 第 28 页与旧稿写成 2023-03-15（GPT-4）、2023-10-05（GPT-4V）、2023-11-08（GPT-4 Turbo），并把 GPT-4 首发称为“图像对话模型”。按 OpenAI 官方页面：GPT-4 发布于 2023-03-14，发布时公开的是文本输入，图像输入为限量研究预览；GPT-4V 系统卡日期为 2023-09-25；GPT-4 Turbo 于 2023-11-06 DevDay 发布。参见 <a href="https://openai.com/index/gpt-4-research/">GPT-4</a>、<a href="https://openai.com/index/gpt-4v-system-card/">GPT-4V System Card</a>、<a href="https://openai.com/index/new-models-and-developer-products-announced-at-devday/">OpenAI DevDay 2023</a>。</p>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>「通用智能」在这里指通用大模型的预训练与迁移趋势，并不等于已经实现了强人工智能；模型仍然会犯错、存在幻觉与偏见。符号智能的规则、专门智能的标注数据在今天也并未被大模型完全取代，三者更多是叠加与互补关系。</p></div>`,
        },
      ],
    },
    {
      id: 'sec-mv12-multimodal',
      heading: '12.3 多模态预训练',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>要解决的两个问题与核心思想</h3>
            <p>多模态预训练要解决两个核心问题：其一，<strong>强自监督学习和通用知识迁移能力</strong>——使不同领域任务在统一框架内，基于较低的标注成本实现性能提升；其二，<strong>多模态融合表示和跨模态语义关联</strong>——促进多模态融合理解与跨模态生成性能。</p>
            <p>核心思想是：用 Transformer 作为基础模型，基于自监督学习设计预训练任务，从大量未标注数据中学习与特定任务无关的一般知识；再通过微调支持各种下游任务，覆盖跨模态检索、视觉问答、视觉常识推理、动作识别、视觉文本关联等。整个流程可以概括为「大规模未标注数据 → Transformer 框架上的自监督预训练 → 下游任务微调 → 理解与生成」。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/pretrain-finetune-paradigm.png" alt="预训练—微调范式：大规模廉价数据上预训练模型，再按下游任务微调出多个专用模型" loading="lazy">
              <p class="fig-cap">图 12-16 预训练—微调范式：大规模、噪声较多、成本较低的数据在通用预训练任务上学习模型，再分别微调到下游任务（原课件 L12 第 34 页）。</p>
            </figure>
            <p>范式的关键分工是：通用知识在大规模未标注数据的预训练阶段习得，下游任务只需用少量标注数据微调，即可得到面向检索、问答、描述等不同任务的专用模型；预训练模型因此成为多个下游任务共享的底座。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="多模态预训练到下游微调的范式：未标注数据经预训练模型再适配到多个下游任务">
                <defs>
                  <marker id="mv12-pt-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="80" width="150" height="80" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="105" y="112" text-anchor="middle" fill="var(--ink)">大规模未标注数据</text>
                  <text x="105" y="136" text-anchor="middle" fill="var(--ink-2)" font-size="12">图文 / 视频 / 音频</text>

                  <rect x="285" y="80" width="190" height="80" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="380" y="108" text-anchor="middle" fill="var(--ink)">Transformer 预训练模型</text>
                  <text x="380" y="132" text-anchor="middle" fill="var(--ink-2)" font-size="12">自监督任务 · 通用知识</text>

                  <rect x="580" y="28" width="150" height="46" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="655" y="56" text-anchor="middle" fill="var(--ink)" font-size="12">跨模态检索</text>
                  <rect x="580" y="86" width="150" height="46" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="655" y="114" text-anchor="middle" fill="var(--ink)" font-size="12">视觉问答 / VCR</text>
                  <rect x="580" y="144" width="150" height="46" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="655" y="172" text-anchor="middle" fill="var(--ink)" font-size="12">生成与理解任务</text>

                  <line x1="180" y1="120" x2="279" y2="120" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-pt-arr)"/>
                  <line x1="475" y1="104" x2="574" y2="52" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-pt-arr)"/>
                  <line x1="475" y1="120" x2="574" y2="109" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-pt-arr)"/>
                  <line x1="475" y1="136" x2="574" y2="167" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-pt-arr)"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-6 预训练—微调范式：通用知识在预训练阶段习得，再低成本适配到多个下游任务（依课件原理重绘）。</p>
            </figure>

            <h3>训练数据：从互联网挖掘的多模态配对</h3>
            <p>多模态预训练的数据来自互联网，配对形式包括图像-文本、视频-文本、音频-文本、视频-音频。文本一侧的来源很丰富：标题、描述、主题标签、字幕、语音转写、评论、搜索查询等；典型出处涵盖短视频、社交媒体、视频字幕、图像/视频搜索查询、官方账号、自媒体、维基、网页 HTML 中的图片替换文本（alt text）等。</p>
            <p>数据规模与标注强度分两类：既有<strong>百万级人工标注的强相关数据</strong>，也有<strong>百万或亿级无标注的弱相关数据</strong>。代表开源数据集是 LAION-5B（NIPS 2022），用于训练下一代图像-文本模型；课件图中还列出了 SBU、COCO Captions、VGD Captions、Conceptual Captions、ALIGN、COYO-700M，以及 WebVid、YT-Temporal、HD-VILA 等视频-文本配对集合。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/multimodal-datasets.png" alt="多模态预训练开源数据集一览：图像-文本配对与视频-文本配对及其规模、出处" loading="lazy">
              <p class="fig-cap">图 12-7 常用多模态预训练数据集：上排为图像-文本配对，下排为视频-文本配对（原课件 L12 第 38 页）。</p>
            </figure>
            <div class="callout warn src-block src-ai"><p class="callout-h">易错点</p><p>弱相关数据规模大，但图文配对未必准确——标题、标签可能只描述画面的一部分，甚至与图像无关。预训练模型学到的对齐质量受数据噪声影响；因此「数据多」不等于「数据好」，清洗、去重与质量过滤本身就是关键环节。</p></div>

            <h3>模型架构：编码器、解码器与编码-解码</h3>
            <p>Transformer 是预训练大模型的发展引擎，按模块角色可分为编码器、解码器、编码器-解码器三类；编码器内部又可按交互方式分为单流、双流、双塔。课件把 BERT 类编码器归为关注理解任务，GPT 类解码器归为关注生成任务。</p>
            <ul>
              <li><strong>编码器类</strong>：单流模型把视觉与文本嵌入拼接后送入同一个 Transformer；双流模型先由独立编码器分别编码，再做跨模态交互；双塔模型两侧各自独立编码，只在末端做对比对齐。代表模型见下节架构对比。</li>
              <li><strong>解码器类</strong>：如 DALL·E（dVAE 配合自回归 Transformer，以文生图）、CM3Leon（接受图文多模态输入，自回归生成文本或图片）；GPT 类解码器关注生成任务。</li>
              <li><strong>编码器-解码器类</strong>：如 M6（共享 Transformer 编码与解码，用不同 attention mask 切换模式）、SimVLM、VL-T5、CoCa；适合条件文本生成，可为不同任务提供统一接口形式。</li>
            </ul>
            
            <figure class="fig">
              <svg viewBox="0 0 760 310" role="img" aria-label="单流、双流、双塔三种编码器架构对比：同一 Transformer、先独立编码再交互、末端对比对齐">
                <g font-family="var(--font)" font-size="12.5" fill="var(--ink)">
                  <rect x="24" y="30" width="228" height="250" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="138" y="58" text-anchor="middle" font-weight="700">单流</text>
                  <rect x="52" y="84" width="80" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="92" y="105" text-anchor="middle" font-size="11.5">图像 patch</text>
                  <rect x="144" y="84" width="80" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="184" y="105" text-anchor="middle" font-size="11.5">文本嵌入</text>
                  <rect x="62" y="140" width="152" height="56" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="138" y="164" text-anchor="middle">同一个 Transformer</text>
                  <text x="138" y="184" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">联合交互</text>
                  <text x="138" y="232" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">VL-BERT、ViLT</text>

                  <rect x="266" y="30" width="228" height="250" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="380" y="58" text-anchor="middle" font-weight="700">双流</text>
                  <rect x="294" y="84" width="86" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="337" y="105" text-anchor="middle" font-size="11.5">图像编码器</text>
                  <rect x="380" y="84" width="86" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="423" y="105" text-anchor="middle" font-size="11.5">文本编码器</text>
                  <rect x="300" y="140" width="160" height="56" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="380" y="164" text-anchor="middle">跨模态交互模块</text>
                  <text x="380" y="184" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">Co-attention</text>
                  <line x1="337" y1="118" x2="350" y2="140" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <line x1="423" y1="118" x2="410" y2="140" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="380" y="232" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">ViLBERT、LXMERT</text>

                  <rect x="508" y="30" width="228" height="250" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
                  <text x="622" y="58" text-anchor="middle" font-weight="700">双塔</text>
                  <rect x="536" y="84" width="86" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="579" y="105" text-anchor="middle" font-size="11.5">图像编码器</text>
                  <rect x="622" y="84" width="86" height="34" rx="8" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="665" y="105" text-anchor="middle" font-size="11.5">文本编码器</text>
                  <rect x="542" y="140" width="160" height="56" rx="10" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.5"/>
                  <text x="622" y="164" text-anchor="middle">末端对比对齐</text>
                  <text x="622" y="184" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">余弦相似度</text>
                  <text x="622" y="232" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">CLIP</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-8 编码器三种架构对比：单流在同一 Transformer 内联合编码；双流先独立编码再交互；双塔仅在末端做对比对齐（依课件原理重绘）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与辨析（多模态架构归类与名称）：</strong>原课件 L12 第 41 页把 ViLT、CLIP 与 ViLBERT 同列在“双流：先分别独立编码，再跨模态交互”下，旧稿沿用。ViLT（ICML 2021）是单流模型：图像 patch 与文本嵌入拼接后送入同一个 Transformer；CLIP 是双塔双编码器，图像与文本独立编码后只在末端做余弦相似度对比对齐，没有跨模态交互编码器。原课件第 42 页的“DALL·E（VQ-VAE + GPT）”也不准确：DALL·E 用 dVAE（离散 VAE，Gumbel-Softmax 离散化）压缩图像 token，再由自回归 Transformer 生成；第 43 页的“VI-T5”是笔误，应为 VL-T5。参见 <a href="https://arxiv.org/abs/2102.03334">ViLT</a>、<a href="https://arxiv.org/abs/2103.00020">CLIP</a>、<a href="https://arxiv.org/abs/1908.02265">ViLBERT</a>、<a href="https://arxiv.org/abs/2102.12092">DALL·E</a>、<a href="https://arxiv.org/abs/2102.02779">VL-T5</a>。</p>
            <p class="src-ai">在双塔之外，ALBEF、BLIP 一类融合编码器同时使用 ITC 与 ITM：先做图文对比对齐，再让图文特征在融合层深交互并判断匹配，属于浅交互与深交互的结合；这类模型通常在检索与图文匹配任务上表现更稳，但计算开销也高于纯双塔。CLIP 则是纯双塔路线的代表：两侧编码独立，末端只算余弦相似度并以 InfoNCE 对齐，推理时图像与文本可分别建库检索。对比损失里还有一个温度系数：相似度先除以温度再算交叉熵，温度小则分布更尖锐，温度大则对比更平缓；具体取值以各模型实现为准。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 270" role="img" aria-label="CLIP 双塔对比学习相似度矩阵：匹配图文对相似度落在对角线上，不匹配对相似度较低">
                <g font-family="var(--font)" font-size="13" fill="var(--ink)">
                  <text x="380" y="34" text-anchor="middle" font-weight="700">图文相似度矩阵（行：图像，列：文本）</text>
                  <g font-size="12" fill="var(--ink-2)">
                    <text x="250" y="76" text-anchor="middle">文本 1</text>
                    <text x="380" y="76" text-anchor="middle">文本 2</text>
                    <text x="510" y="76" text-anchor="middle">文本 3</text>
                  </g>
                  <g font-size="12">
                    <text x="170" y="126" text-anchor="middle">图像 1</text>
                    <text x="170" y="186" text-anchor="middle">图像 2</text>
                    <text x="170" y="246" text-anchor="middle">图像 3</text>
                  </g>
                  <g stroke="var(--ink-2)" stroke-width="1.2">
                    <rect x="215" y="92" width="100" height="50" fill="var(--deck-accent)" opacity="0.7"/>
                    <rect x="345" y="92" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="475" y="92" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="215" y="152" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="345" y="152" width="100" height="50" fill="var(--deck-accent)" opacity="0.7"/>
                    <rect x="475" y="152" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="215" y="212" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="345" y="212" width="100" height="50" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                    <rect x="475" y="212" width="100" height="50" fill="var(--deck-accent)" opacity="0.7"/>
                  </g>
                  <text x="380" y="262" text-anchor="middle" fill="var(--ink-2)" font-size="12">对角位置为匹配图文对，对比学习拉近对角、推远非对角</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-19 CLIP 双塔对比矩阵：匹配图文对相似度落在对角线上，不匹配对相似度较低（依课件原理重绘）。</p>
            </figure>

            <h3>自监督预训练任务</h3>
            <p>自监督学习能够充分利用海量数据进行模型训练，其指导信号来自数据本身而非人工标注。课件列出四类典型任务：</p>
            <ul>
              <li><strong>跨模态掩码（MLM &amp; MVM）</strong>：MLM 是语言掩码建模，掩码文本后利用双向注意力重建被掩部分；MVM 是视觉掩码建模，掩码图像后利用未被掩的图像部分和文本内容重建被掩部分（像素、特征或 token 层面）。模型借此学习跨模态理解与语言内部建模。</li>
              <li><strong>图文对比学习（ITC）</strong>：图像和文本特征利用对比学习对齐，拉近匹配图文对、推远不匹配对；属于模态间浅交互，计算效率较高。</li>
              <li><strong>跨模态匹配（ITM）</strong>：图像文本特征融合编码，判断图文对是否匹配，是匹配与否的二分类问题；属于模态间深交互，通常效果更好。</li>
              <li><strong>条件文本生成（Prefix Captioning）</strong>：输入图像和文本前缀，模型自回归预测后续文本内容，提高模型生成能力。</li>
            </ul>
            
            <figure class="fig">
              <img src="${MV_FIG}ch12/self-supervised-tasks.png" alt="四类自监督任务示意：跨模态掩码、图文对比、图文匹配、条件文本生成" loading="lazy">
              <p class="fig-cap">图 12-9 多模态自监督任务概览：掩码重建、对比学习、图文匹配与前缀描述（原课件 L12 第 45 页）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与辨析（ITC 与 ITM）：</strong>原课件与旧稿把 ITC 写成“模态内/模态间对比学习”，并把它与 ITM 并列为同一套流程中的两个任务。ITC 即 image-text contrastive learning，属于模态间图文对比；CLIP 只使用对称 InfoNCE（同一批 N 个正对与 N²−N 个负对，对相似度矩阵的行、列各算一次交叉熵再平均），不训练 ITM；ITM 是 ALBEF、BLIP 等融合编码器常用的图文匹配二分类任务。参见 <a href="https://arxiv.org/abs/2103.00020">CLIP</a>。</p>
            <p>下游任务复杂而丰富：除上述检索与问答外，还包括指代表达、视觉描述、指代分割、视觉语言导航、视觉对话、视频定位，以及以文生图、以文生视频等生成任务。课件图把这些理解类与生成类任务并列在预训练模型之后，体现「一套预训练表示、多种下游适配」的思路。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/downstream-task-examples.png" alt="多模态下游任务示例：视觉问答、指代表达、指代分割、文本描述与以文检索" loading="lazy">
              <p class="fig-cap">图 12-17 多模态下游任务示例：问答、检索、指代定位、分割与文本描述等理解类任务（原课件 L12 第 49 页）。</p>
            </figure>

            <h3>补充：生成模型家族与常用评价指标</h3>
            <p class="src-ai">前面各讲处理的大多是<strong>判别模型</strong>：学习条件分布 P(y|x)，给定输入预测类别或框。<strong>生成模型</strong>则学习数据分布本身（或联合分布），能够从分布中采样出全新样本。课件本讲不展开具体生成模型，但学习时有必要先建立分类直觉：</p>
            <div class="src-block src-ai"><ul>
              <li><strong>GAN（生成对抗网络）</strong>：由生成器与判别器对抗博弈——生成器尽量造出以假乱真的样本，判别器尽量分辨真伪，两者交替优化；</li>
              <li><strong>自回归生成模型</strong>：把图像或文本序列化为 token，按顺序逐 token 预测下一个，DALL·E、CM3Leon 属于这一路线；</li>
              <li><strong>扩散模型</strong>：直觉上分两个过程。前向过程逐步向真实数据添加噪声，直到变成近似纯噪声；反向过程训练一个网络从纯噪声出发逐步去噪，最终得到生成样本。扩散模型是当前文生图的主流路线之一。</li>
            </ul></div>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="扩散模型前向加噪与反向去噪流程：真实图像经多步加噪到纯噪声，再由模型逐步去噪生成样本">
                <defs>
                  <marker id="mv12-df-fwd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                  <marker id="mv12-df-rev" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13" fill="var(--ink)">
                  <rect x="40" y="70" width="110" height="64" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="95" y="107" text-anchor="middle" font-size="12">真实图像</text>
                  <rect x="210" y="70" width="110" height="64" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4" opacity="0.7"/>
                  <text x="265" y="107" text-anchor="middle" font-size="12">加噪 1</text>
                  <rect x="380" y="70" width="110" height="64" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4" opacity="0.45"/>
                  <text x="435" y="107" text-anchor="middle" font-size="12">加噪 k</text>
                  <rect x="550" y="70" width="110" height="64" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="605" y="107" text-anchor="middle" font-size="12">纯噪声</text>
                  <line x1="150" y1="102" x2="204" y2="102" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-df-fwd)"/>
                  <line x1="320" y1="102" x2="374" y2="102" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-df-fwd)"/>
                  <line x1="490" y1="102" x2="544" y2="102" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-df-fwd)"/>
                  <text x="370" y="158" text-anchor="middle" fill="var(--ink-2)" font-size="12">前向过程：逐步加噪（固定，无需训练）</text>
                  <line x1="550" y1="182" x2="150" y2="182" stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv12-df-rev)"/>
                  <text x="370" y="206" text-anchor="middle" fill="var(--ink-2)" font-size="12">反向过程：网络逐步去噪，从噪声生成新样本（训练）</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-18 扩散模型两阶段：前向逐步加噪至纯噪声，反向逐步去噪生成样本（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">扩散过程的直觉可以用噪声水平理解：前向阶段一步步把图像细节抹掉，步数越多、最终越接近纯高斯噪声；反向阶段从纯噪声出发，每一步都预测并去除一部分噪声，经过与前向同数量级的步骤后恢复出清晰图像。训练时网络学习的是「给定噪声图和步数，预测被加入的噪声」，推断时再从噪声反复执行去噪。</p>
            <p class="src-ai">评价多模态模型时，不同任务用不同指标：图文检索常用 <strong>Recall@K</strong>（正确样本排在前 K 名的比例）；视觉问答等任务看准确率；图像描述常用 BLEU、CIDEr 等文本相似度指标；图文对齐可用 CLIPScore；生成图像常用 FID、IS 一类指标衡量与真实分布的距离与清晰度。各类指标各有偏向，例如 FID 不能完全替代人眼评价，实践中应结合多种指标与人工评估，不宜只看单一分数。具体指标定义与口径以原论文和评测基准为准。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-adapt',
      heading: '12.4 下游适配与前沿',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>预训练模型如何适配下游任务</h3>
            <p>预训练的最终目标是提高下游任务性能，因此如何把预训练模型强大的表示能力迁移到特定数据、特定任务上十分关键。常见适配方式包括：</p>
            <ul>
              <li><strong>面向任务做结构与输出适配</strong>：针对不同下游任务调整模型结构与输出形式；</li>
              <li><strong>高效参数微调</strong>：只选择模型参数中的关键部分进行微调，减少微调开销、提升微调表现；</li>
              <li><strong>In-context Learning（上下文学习）</strong>：不更新参数，在输入中给出示例，让模型「学会」当前任务；</li>
              <li><strong>指令微调</strong>：用目的明确的指令文本训练模型遵循指令，提升零样本泛化能力；</li>
              <li><strong>多模态指令微调</strong>：在大语言模型基础上，借助多模态指令模板实现对多模态任务的零样本能力。</li>
            </ul>
            
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="预训练模型到下游适配的四种方式：结构输出适配、高效参数微调、上下文学习、指令微调">
                <defs>
                  <marker id="mv12-ad-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="12.5">
                  <rect x="30" y="80" width="170" height="70" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="115" y="108" text-anchor="middle" fill="var(--ink)">预训练大模型</text>
                  <text x="115" y="130" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">通用表示</text>

                  <rect x="300" y="24" width="200" height="44" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="400" y="51" text-anchor="middle" fill="var(--ink)">结构 / 输出适配</text>
                  <rect x="300" y="82" width="200" height="44" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="400" y="109" text-anchor="middle" fill="var(--ink)">高效参数微调</text>
                  <rect x="300" y="140" width="200" height="44" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="400" y="167" text-anchor="middle" fill="var(--ink)">In-context 学习（不动参数）</text>
                  <rect x="560" y="82" width="170" height="44" rx="10" fill="var(--panel-2)" stroke="var(--ink-2)"/>
                  <text x="645" y="109" text-anchor="middle" fill="var(--ink)">指令微调</text>

                  <line x1="200" y1="100" x2="294" y2="46" stroke="var(--ink-2)" stroke-width="1.3" marker-end="url(#mv12-ad-arr)"/>
                  <line x1="200" y1="115" x2="294" y2="104" stroke="var(--ink-2)" stroke-width="1.3" marker-end="url(#mv12-ad-arr)"/>
                  <line x1="200" y1="130" x2="294" y2="162" stroke="var(--ink-2)" stroke-width="1.3" marker-end="url(#mv12-ad-arr)"/>
                  <line x1="500" y1="104" x2="554" y2="104" stroke="var(--ink-2)" stroke-width="1.3" marker-end="url(#mv12-ad-arr)"/>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-10 预训练模型的下游适配路线：参数更新与不更新两类方式并列（依课件原理重绘）。</p>
            </figure>
            <p><strong>In-context Learning</strong> 源自 GPT-3 的启发：模型通过预训练本身具备较为全面的能力；传统「预训练—微调」范式在放大专一任务能力的同时，会以泛化能力为代价；In-context 范式则在保持模型全面性的前提下，挖掘激发它在专一任务上的能力——任务示例直接写在输入里，参数不做更新。代表证据是 Flamingo：在其测评的 16 个任务中，有 6 个仅通过 32 个样例进行 In-context Learning，就足以超越微调范式的 SOTA 模型。</p>
            <figure class="fig">
              <img src="${MV_FIG}ch12/gpt3-in-context-curve.png" alt="上下文学习曲线：随上下文样例数增加准确率提升，参数规模越大提升越明显" loading="lazy">
              <p class="fig-cap">图 12-20 上下文学习曲线：横轴为上下文中的样例数量，纵轴为准确率；规模越大的模型在少样本情境下优势越明显（原课件 L12 第 51 页）。</p>
            </figure>
            <p class="src-ai">曲线读法：同一模型随上下文样例增多，准确率从 zero-shot、one-shot 到 few-shot 逐步上升；参数规模更大的模型上升更明显，说明上下文学习能力与模型规模相关。图中还对比了自然语言提示与不带提示的情形，提示本身也能激发模型已有能力。</p>
            <p><strong>指令微调</strong>中的「指令」指用户传入的目的明确的输入文本；指令微调用以让模型学会遵循用户指令。ChatGPT 正是在 GPT-3 之上进行指令微调，提升了零样本泛化能力。</p>
            <p><strong>多模态指令微调</strong>的代表是 InstructBLIP：在大语言模型基础上，借助多模态指令微调实现对多模态任务的 zero-shot 能力。结构上，它冻结图像编码器与 LLM，通过 Q-Former 将与指令有关的视觉信息压缩为 K 个可学习表征，再映射到 LLM 的语义空间作为 soft prompt；数据上使用常规图像文本数据以及多模态、多任务指令微调数据；任务上可兼容丰富的多模态任务，实现自由形式的图文对话。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 240" role="img" aria-label="InstructBLIP 流程：冻结图像编码器输出特征，经 Q-Former 的 K 个可学习查询压缩，投影为 LLM 的 soft prompt">
                <defs>
                  <marker id="mv12-qf-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13" fill="var(--ink)">
                  <rect x="30" y="84" width="150" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="105" y="114" text-anchor="middle" font-size="12">冻结图像编码器</text>
                  <text x="105" y="136" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">图像特征</text>
                  <rect x="250" y="70" width="190" height="100" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="345" y="100" text-anchor="middle" font-size="12">Q-Former</text>
                  <text x="345" y="124" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">K 个可学习 query</text>
                  <text x="345" y="146" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">与指令文本交互</text>
                  <rect x="510" y="84" width="120" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="570" y="114" text-anchor="middle" font-size="12">soft prompt</text>
                  <text x="570" y="136" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">投影到语义空间</text>
                  <rect x="660" y="84" width="80" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="700" y="122" text-anchor="middle" font-size="12">冻结 LLM</text>
                  <line x1="180" y1="120" x2="244" y2="120" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-qf-arr)"/>
                  <line x1="440" y1="120" x2="504" y2="120" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-qf-arr)"/>
                  <line x1="630" y1="120" x2="654" y2="120" stroke="var(--ink-2)" stroke-width="1.4" marker-end="url(#mv12-qf-arr)"/>
                  <text x="380" y="206" text-anchor="middle" fill="var(--ink-2)" font-size="12">训练时仅微调 Q-Former，图像编码器与语言模型保持冻结</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-21 InstructBLIP 流程：冻结图像编码器与 LLM，Q-Former 用 K 个可学习查询把视觉信息压成 soft prompt（依课件原理重绘）。</p>
            </figure>
            <p class="src-ai">这里需要区分「冻结」与「微调」的取舍：冻结大部分骨干参数，能保留预训练学到的通用知识、降低训练开销；只在少量新增模块（如 Q-Former、投影层）上微调，则把模型向目标任务与指令格式引导。高效参数微调的思路与此一致——不重训整个大模型，而是选择关键参数或加入轻量可学习模块完成适配，这在大模型参数动辄数十亿、上百亿的规模下有实际意义。</p>

            <h3>前沿方向：更大、更多模态、统一建模、具身智能</h3>
            <p>课件把前沿进展概括为四点：</p>
            <ul>
              <li><strong>更大更强</strong>——更大的语言模型（尽量冻结、保留原模型知识）、更大的视觉模型（利用大规模图文弱关联数据与图像数据）、更大规模预训练数据（图像-文本、视频-文本、网页数据）、更多模态（图像、视频、音频、文本、红外、雷达）、更多任务统一建模（理解与生成、多粒度理解任务）。代表工作有 Flamingo（80B 参数）、PaLI（10B 图文数据、17B 参数）、BEiT-3（1.9B 参数、统一掩码任务）。</li>
              <li><strong>模态更丰富</strong>——VAST（视觉、音频、字幕与文本的全模态视频模型）、ImageBind（以视觉为中心做对比学习，连接六模态）、Meta Transformer（同一套 backbone 处理 12 种模态信息）。</li>
              <li><strong>多任务统一建模</strong>——OFA 把各种任务统一到 Seq2Seq 生成式框架，使用任务指令微调，encoder-decoder 架构；Unified-IO 支持跨 CV/NLP/多模态的各种任务统一架构，在 90 多个数据集上联合训练；ChatBridge 以语言为中心桥接文本、音频、图片、视频等模态，实现任意模态关联理解与多模态对话；VisionLLM 在 LLM 中支持目标检测与分割等任务。</li>
              <li><strong>具身智能</strong>——大模型类比人脑、机器人类比躯体；AI 的大脑加上可以行为的躯体，可实现具身智能：自主感知物理世界，用拟人化思维路径思考，做出人类期待的行为反馈，并能理解人类语言、感知多模态物理世界。</li>
            </ul>
            
            <figure class="fig">
              <img src="${MV_FIG}ch12/robot-transformer-series.png" alt="机器人 Transformer 系列：RT-1、PaLM-E、RT-2 的演进与视觉-语言-动作模型结构" loading="lazy">
              <p class="fig-cap">图 12-11 谷歌 Robotics Transformer 系列：从端到端执行简单指令的 RT-1，到具身多模态语言模型 PaLM-E，再到视觉-语言-动作模型 RT-2（原课件 L12 第 65 页）。</p>
            </figure>
            <p class="quiz-note src-ai"><strong>勘误与资料（前沿模型数字与 InstructBLIP）：</strong>原课件第 59 页把 BEiT-3 写成 10B 参数，旧稿照录；原论文合计 1.9B 参数（约 692M 视觉专家 + 692M 语言专家 + 52M 视觉-语言专家 + 317M 共享注意力）。Unified-IO 原论文为 90 多个（over 90）数据集联合训练，不是 80 多个；VAST 是 Vision–Audio–Subtitle–Text 全模态视频模型，不只是视觉-文本-音频三模态。InstructBLIP 的 Q-Former 接收 K 个可学习 query，与冻结图像编码器输出和指令文本交互后输出 K 个查询特征，再线性投影为 LLM 的 soft prompt；训练时微调 Q-Former，图像编码器与 LLM 冻结。参见 <a href="https://arxiv.org/abs/2208.10442">BEiT-3</a>、<a href="https://arxiv.org/abs/2206.08916">Unified-IO</a>、<a href="https://arxiv.org/abs/2305.18500">VAST</a>、<a href="https://arxiv.org/abs/2305.06500">InstructBLIP</a>。</p>
            <p>具身智能可能成为人工智能的下一个浪潮：早在 1950 年，图灵就提出机器像人一样与环境交互感知、自主规划决策行动并具备执行能力，是 AI 的终极形态。课件以谷歌 Robotics Transformer 系列作为用多模态大模型赋能具身智能的代表：RT-1 能端到端执行简单指令；PaLM-E 是能进行复杂任务规划的具身多模态大模型；RT-2 是视觉-语言-动作模型，能够端到端执行复杂指令。</p>

            <h3>几点思考与课程路线回顾</h3>
            <p>课件最后给出几点面向未来的思考：「大数据 + 大模型」简洁粗暴但有效的路子还未走到尽头，但终将走到尽头；需要大规模、多模态、高质量的预训练数据，并挖掘更多模态之间的大规模对齐数据，构建可信、多样的多模态指令微调数据与人类反馈数据；需要通用统一、易扩展的大模型网络结构，兼容多种模态、不同任务、理解与生成一体；需要高效的自监督学习机制，实现多模态之间更细粒度的对齐建模，并结合强化学习做感知决策一体化；还需要丰富、自适应的下游应用与迁移能力，以及自动、全面、客观的多模态模型评测。</p>
            <p class="src-ai">需要客观看待前沿进展：模型规模与数据规模带来了能力提升，但也伴随训练成本高、数据质量参差、输出存在幻觉与偏见等问题；多模态评测至今缺少统一、全面、客观的基准，单一榜单分数不能代表真实场景表现。课件末页提出的「自动、全面、客观的评测」与「细粒度跨模态对齐」，正是当前仍待解决的方向。</p>
            <p class="src-ai">回顾整门课程的三部分路线：<strong>低级视觉</strong>（第 1～4 讲）建立滤波、梯度与边缘、二值图像分析、纹理的基本工具；<strong>中级视觉</strong>（第 5～8 讲）用霍夫变换、分割与分组、局部不变特征、立体视觉把局部信息组织成模型；<strong>高级视觉</strong>（第 9～12 讲）进入实例识别、目标检测、深度学习与 CNN，最后到 Transformer、AIGC 与多模态大模型。前面讲的判别式识别方法，与本讲的生成式、预训练式方法是视觉学习的两条主线：前者回答「这是什么」，后者回答「如何理解世界并生成新内容」。</p>`,
        },
      ],
    },
    {
      id: 'sec-mv12-selfcheck',
      heading: '12.5 本讲自测与拓展阅读',
      blocks: [
        {
          type: 'html',
          html: `
            <h3>本讲自测与小结</h3>
            <figure class="fig">
              <svg viewBox="0 0 760 190" role="img" aria-label="机器视觉课程三部分路线回顾：低级视觉、中级视觉、高级视觉逐级递进">
                <defs>
                  <marker id="mv12-road-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="13">
                  <rect x="30" y="50" width="200" height="90" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="130" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">低级视觉</text>
                  <text x="130" y="110" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">滤波 · 边缘 · 二值图像 · 纹理</text>

                  <rect x="280" y="50" width="200" height="90" rx="14" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="380" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">中级视觉</text>
                  <text x="380" y="110" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">霍夫 · 分割 · 局部特征 · 立体</text>

                  <rect x="530" y="50" width="200" height="90" rx="14" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="630" y="82" text-anchor="middle" fill="var(--ink)" font-weight="700">高级视觉</text>
                  <text x="630" y="110" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">识别 · 检测 · CNN · 大模型</text>

                  <line x1="232" y1="95" x2="274" y2="95" stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv12-road-arr)"/>
                  <line x1="482" y1="95" x2="524" y2="95" stroke="var(--deck-accent)" stroke-width="1.6" marker-end="url(#mv12-road-arr)"/>
                  <text x="380" y="166" text-anchor="middle" fill="var(--ink-2)" font-size="12">从像素工具到局部模型，再到识别与生成</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-12 课程三部分路线回顾：低级、中级、高级视觉逐级递进（依课件单元划分重绘）。</p>
            </figure>
            <p class="src-ai">小结本讲要点：Transformer 以自注意力建立长距离依赖，多头注意力提供多个表示子空间，位置编码补足顺序信息；ViT、DETR、TransT 是视觉迁移的三条路线；智能演进经历符号智能、专门智能、通用智能三阶段；多模态预训练围绕数据、架构（单流/双流/双塔、编码器/解码器/编解码）与自监督任务（掩码、ITC、ITM、描述生成）展开；下游适配包括结构输出适配、高效参数微调、In-context 学习与指令微调；前沿方向是更大模型、更多模态、统一建模与具身智能。</p>
            <figure class="fig">
              <svg viewBox="0 0 760 230" role="img" aria-label="本讲知识关联图：Transformer 原理、智能演进、多模态预训练、下游适配与自测要点相互衔接">
                <defs>
                  <marker id="mv12-map-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--deck-accent)"/>
                  </marker>
                </defs>
                <g font-family="var(--font)" font-size="12.5" fill="var(--ink)">
                  <rect x="30" y="70" width="170" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="115" y="100" text-anchor="middle">12.1 自注意力</text>
                  <text x="115" y="122" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">Q/K/V · 多头 · 位置编码</text>
                  <rect x="225" y="70" width="170" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="310" y="100" text-anchor="middle">12.2 智能演进</text>
                  <text x="310" y="122" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">符号 → 专门 → 通用</text>
                  <rect x="420" y="70" width="170" height="72" rx="12" fill="var(--panel-2)" stroke="var(--ink-2)" stroke-width="1.4"/>
                  <text x="505" y="100" text-anchor="middle">12.3 多模态预训练</text>
                  <text x="505" y="122" text-anchor="middle" fill="var(--ink-2)" font-size="11.5">数据 · 架构 · 自监督任务</text>
                  <rect x="560" y="160" width="170" height="52" rx="12" fill="var(--panel-2)" stroke="var(--deck-accent)" stroke-width="1.6"/>
                  <text x="645" y="192" text-anchor="middle">12.4 适配与前沿</text>
                  <line x1="200" y1="106" x2="219" y2="106" stroke="var(--deck-accent)" stroke-width="1.5" marker-end="url(#mv12-map-arr)"/>
                  <line x1="395" y1="106" x2="414" y2="106" stroke="var(--deck-accent)" stroke-width="1.5" marker-end="url(#mv12-map-arr)"/>
                  <line x1="505" y1="142" x2="600" y2="160" stroke="var(--deck-accent)" stroke-width="1.5" marker-end="url(#mv12-map-arr)"/>
                  <text x="380" y="30" text-anchor="middle" font-weight="700">本讲主线：基础引擎 → 范式演进 → 预训练对齐 → 落地适配</text>
                </g>
              </svg>
              <p class="fig-cap"><span class="src-tag src-ai">AI 辅助理解</span>图 12-22 本讲知识关联图：从自注意力引擎到智能演进、多模态预训练与下游适配，各节要点相互衔接（依课件章节脉络重绘）。</p>
            </figure>
            <h4>自测题</h4>
            <div class="src-block src-ai"><ol>
              <li>自注意力计算中为什么要除以 √d<sub>k</sub>？如果省略这个缩放直接做 softmax，可能出现什么问题？</li>
              <li>单流、双流、双塔三种编码器架构有何区别？各举一个代表模型。</li>
              <li>ITC 与 ITM 的区别是什么？CLIP 使用的是哪一个？它是否训练图文匹配二分类头？</li>
              <li>预训练模型适配下游任务的主要方式有哪几种？In-context Learning 与传统微调在「参数是否更新」上的根本区别是什么？</li>
              <li>扩散模型的前向过程与反向过程分别做什么？生成样本时从什么出发？</li>
              <li>ViT 把图像切成 patch 之后，为什么还要加入位置嵌入？</li>
              <li>双塔模型 CLIP 与双流模型 ViLBERT 在跨模态交互的时机上有何不同？</li>
              <li>掩码任务（MLM/MVM）与图文对比学习分别利用什么信号来监督模型？</li>
            </ol></div>
            <h4>参考答案</h4>
            <div class="src-block src-ai"><ol>
              <li>当 d<sub>k</sub> 较大时，Q 与 K 点积的方差随维度增大而增大，部分打分过大或过小；除以 √d<sub>k</sub> 把方差拉回适中范围。省略缩放后，softmax 容易趋近 one-hot 分布，在饱和区梯度很小甚至近乎消失，训练难以有效进行。</li>
              <li>单流：图像 patch 与文本嵌入拼接后送入同一个 Transformer，代表 VL-BERT、ViLT；双流：两侧先由独立编码器编码，再通过跨模态交互模块（Co-attention）交互，代表 ViLBERT、LXMERT；双塔：图像与文本各自独立编码，只在末端做余弦相似度对比对齐，代表 CLIP。</li>
              <li>ITC 是图文对比学习，拉近匹配对、推远不匹配对，属于模态间浅交互；ITM 是图文匹配二分类，在融合编码上判断是否匹配，属于深交互。CLIP 只使用对称 InfoNCE 对比损失，不训练 ITM 匹配头。</li>
              <li>主要方式包括：面向任务的结构与输出适配、高效参数微调、In-context Learning、指令微调（含多模态指令微调）。根本区别：微调会更新模型参数（即使只更新关键部分）；In-context Learning 不更新参数，任务示例作为输入的一部分出现，靠预训练能力当场响应。</li>
              <li>前向过程逐步向真实数据添加噪声，直到变成近似纯噪声；反向过程训练网络逐步去噪，恢复出样本。生成时从纯噪声出发，反复执行反向去噪得到新样本。</li>
              <li>自注意力本身不含顺序与空间位置信息；patch 之间的前后、上下关系必须靠位置嵌入补足，模型才能知道每个块在画面上的相对位置。</li>
              <li>双塔两侧编码独立，只在末端用相似度做对比对齐，中间不做跨模态交互；双流先各自编码，再通过 co-attention 模块在中层做跨模态交互。</li>
              <li>掩码任务利用「被掩部分可由上下文重建」作为监督信号；对比学习利用「匹配对相似度高、不匹配对相似度低」的配对关系作为监督信号，二者都不需要人工类别标注。</li>
            </ol></div>

            <h3>延伸阅读与动手练习</h3>
            <div class="src-block src-ai"><ul>
              <li>经典论文：<a href="https://arxiv.org/abs/1706.03762">Attention Is All You Need（Transformer，NeurIPS 2017）</a>——自注意力、多头注意力与编解码器的原始出处。</li>
              <li>视觉迁移：<a href="https://arxiv.org/abs/2010.11929">An Image is Worth 16×16 Words: ViT</a>；图文对齐：<a href="https://arxiv.org/abs/2103.00020">Learning Transferable Visual Models From Natural Language Supervision（CLIP）</a>。</li>
              <li>教材参考：Rick Szeliski《Computer Vision: Algorithms and Applications》公开站点 <a href="https://szeliski.org/Book/">szeliski.org/Book/</a>，可对照识别与生成部分的背景章节。</li>
              <li>动手练习：在公开框架中阅读一个小型 ViT 或 CLIP 实现，标出 patch 嵌入、位置编码、Q/K/V 投影与对比损失的位置；尝试用 Recall@K 思路，对几对图文样本手工计算「最相似图文对」的排序，体会检索指标的含义。</li>
            </ul></div>
            <div class="callout tip src-block src-ai"><p class="callout-h">学习提示</p><p>本讲涉及的模型名称、参数规模与数据集很多，复习时优先掌握「分类与对比关系」（架构三型、任务四类、适配方式五种），具体模型名作为例证记忆；遇到课件或资料中的数字时，回到对应论文或官方页面核对，避免记混。</p></div>`,
        },
      ],
    },
  ],
};

export default ch12;
