/* 第 7 讲 自然语言处理与 Transformer —— 依据课件「1-自然语言处理绪论」「2-Transformer」整理 */
import type { GenChapter } from '../types';

const ch7: GenChapter = {
  id: 'deck7',
  no: '第7讲',
  title: '自然语言处理与 Transformer',
  subtitle: 'NLP 的基本概念与难点 · 三种基本范式 · Seq2Seq 与信息瓶颈 · 自注意力与多头注意力 · 编码器与解码器',
  lede:
    '<p>自然语言处理被称为人工智能皇冠上的「明珠」。本讲先建立 NLP 的定义、历史与难点——语言的歧义性几乎无处不在，这是所有算法必须面对的根本困难；再介绍从规则、机器学习到深度学习的范式演进。然后进入 Transformer：从 Seq2Seq 的信息瓶颈出发，说明为什么要用注意力；再拆解编码器的输入嵌入、缩放点积注意力、多头注意力、前馈网络、残差与层归一化，以及解码器的掩码注意力、交叉注意力与生成算法。</p>',
  toc: [
    { id: 'sec-ii7-nlp', text: '7.1 从人工智能到自然语言处理', level: 2 },
    { id: 'sec-ii7-concept', text: '7.2 基本概念与研究历史', level: 2 },
    { id: 'sec-ii7-difficulty', text: '7.3 主要难点：语言歧义', level: 2 },
    { id: 'sec-ii7-paradigm', text: '7.4 三种基本范式', level: 2 },
    { id: 'sec-ii7-seq2seq', text: '7.5 Seq2Seq 与信息瓶颈', level: 2 },
    { id: 'sec-ii7-encoder', text: '7.6 Transformer 编码器', level: 2 },
    { id: 'sec-ii7-decoder', text: '7.7 Transformer 解码器与生成', level: 2 },
  ],
  sections: [
    {
      id: 'sec-ii7-nlp',
      heading: '7.1 从人工智能到自然语言处理',
      blocks: [
        {
          type: 'html',
          html: `
            <p>人工智能的一个根本目标是「让机器掌握完成复杂任务的知识」。在方法论上，人工智能有两条路线的对峙：<strong>理性主义</strong>（知识由人总结，用符号逻辑表达）与<strong>经验主义</strong>（知识由数据统计得到）。NLP 的历史正是这两条路线此消彼长的历史。</p>
            <p>今天的 AI 已「走出屏幕」：Ameca 这样的机器人让交互具身化，形态也多种多样。更高一层的目标是<strong>通用人工智能</strong>（AGI，Artificial General Intelligence）——指展现出广泛的智能能力（包括推理、规划、从经验中学习），且这些能力达到或超过人类水平的系统。清华大学的刘嘉教授指出：<strong>当计算机能够理解自然语言，就意味着 AGI 即将突破</strong>。这解释了为什么 NLP 被称作人工智能皇冠上的「明珠」——语言是人类智能最集中的外在表现。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii7-concept',
      heading: '7.2 基本概念与研究历史',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>定义</strong>：自然语言处理（Natural Language Processing，NLP）旨在探索实现人与计算机之间用自然语言进行有效交流的理论与方法（吴立德《大规模文本处理》）。它包含两个方向：能够理解自然语言的意义——<strong>自然语言理解</strong>（Natural Language Understanding，NLU）；以自然语言文本来表达给定的意图、思想等——<strong>自然语言生成</strong>（Natural Language Generation，NLG）。</p>
            <p><strong>为什么语言如此重要</strong>：语言是人类与其他动物最重要的区别；逻辑思维以语言的形式表达；知识以文字的形式记录和传播。如果人工智能想要获取知识，就必须懂得理解人类使用的不太精确、可能有歧义、混乱的语言。</p>
            <p><strong>研究历史</strong>可以追溯到 1947 年。1947 年 Warren Weaver 提出了利用计算机翻译人类语言的可能；1949 年发布《Translation》（翻译）备忘录；1950 年 Alan Turing 发表《Computing Machinery and Intelligence》；1954 年 Georgetown University 与 IBM 合作的机器翻译演示系统将 60 多个俄语句子翻译成了英文。总体经历四个阶段：20 世纪 50 年代末到 60 年代的初创期、70 年代到 80 年代的理性主义时代、90 年代到 21 世纪初的经验主义时代、2006 年至今的深度学习时代（2018 年后进入大模型时代）。</p>
            <table>
              <thead><tr><th>阶段</th><th>主流方法</th><th>代表工作</th></tr></thead>
              <tbody>
                <tr><td>初创期（50 末—60 年代）</td><td>符号学派与随机学派</td><td>Chomsky 基于 1957 年《Syntactic Structures》提出形式语言理论与转换语法，开启用数学方法研究语言的先河；1959 年 Bledsoe 与 Browning 把贝叶斯方法用于字符识别；1962 年 ACL 成立；1965 年第一届 COLING</td></tr>
                <tr><td>理性主义时代（70—80 年代）</td><td>基于逻辑、基于规则与随机范式</td><td>1970 年 Colmerauer 等研制 Q 系统语言；1972 年 SHRDLU 系统用规则范式模拟玩具积木世界；80 年代初隐马尔可夫模型用于词性标注、姓名检索</td></tr>
                <tr><td>经验主义时代（90 年代—21 世纪初）</td><td>基于机器学习与数据驱动</td><td>1989 年机器翻译引入语料库方法；朴素贝叶斯、K 近邻、SVM、最大熵、神经网络、CRF、感知机</td></tr>
                <tr><td>深度学习时代（2006 至今）</td><td>深度神经网络 + 向量表示</td><td>2006 年深度信念网络（DBN）；2011 年《Natural language processing (almost) from scratch》；2014 年 Seq2Seq 在机器翻译上取得很好效果且完全不依赖人工特征；RNN、LSTM、递归神经网络、CNN、图神经网络</td></tr>
                <tr><td>大模型时代（2018 至今）</td><td>大规模预训练语言模型</td><td>2018 年 ELMo；BERT、GPT、XLNet、ERNIE 的预训练微调范式；GPT-3、PaLM 等大规模语言模型</td></tr>
              </tbody>
            </table>
            <p><strong>研究内容</strong>十分庞杂，可从三个角度切分：<strong>整体上</strong>分为基础算法研究与应用技术研究；<strong>从语言单位</strong>看有字、词、短语、句子、段落、篇章等不同粒度；<strong>从语言学历面</strong>看有形态学、语法学、语义学、语用学等；<strong>从机器学习方法</strong>看有监督、无监督、半监督、强化学习等。NLP 研究与机器学习和语言学研究交织在一起，因此涉及范围广、学科交叉度大。NLP 的顶会包括 ACL、EMNLP、COLING、NAACL。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii7-difficulty',
      heading: '7.3 主要难点：语言歧义',
      blocks: [
        {
          type: 'html',
          html: `
            <p>自然语言处理难的根本原因是：<strong>自然语言在各个层面都广泛存在各种各样的歧义性</strong>。自然语言文本从形式上看是由字符（汉字、英文字母、符号）组成的字符串；由字母或汉字组成词，由词组成词组，由词组组成句子，进而组成段落、篇章。无论哪种粒度的语言单元，还是从一个层级向上一个层级转变中，都存在歧义与多义现象——形式上一样的字符串，可以理解为不同的词串、词组串，并有不同的意义。Joseph F. Kess 与 Ronald A. Hoppe 甚至提出了「语言无处不歧义」理论。</p>
            <table>
              <thead><tr><th>歧义类型</th><th>成因</th><th>例子</th></tr></thead>
              <tbody>
                <tr><td>语音歧义（Phonetic Ambiguity）</td><td>口语中的同音异义词、爆破音不完全、重音位置不明确</td><td>汉语只有 413 个不同的音节，结合声调也仅有 1277 个，而汉字多达数万个：chéng shì → 城市、程式、成事、城事；英语 Please hand me the flower / the flour</td></tr>
                <tr><td>词语切分歧义（Word Segmentation Ambiguity）</td><td>由字符组成词语时的歧义；汉语、日语等语言单词间通常没有分隔符</td><td>「语言学是一门基础学科」vs「这门语言学起来很困难」；「南京市长江大桥」</td></tr>
                <tr><td>词义歧义（Word Sense Ambiguity）</td><td>词语形式相同但意义不同</td><td>「打」在《现代汉语词典（第七版）》中有 dá、dǎ 两个读音，作动词时有 24 个义项（打门、碗打了、打架、打官司、打米……）</td></tr>
                <tr><td>结构歧义（Structural Ambiguity）</td><td>由词组成词组或句子时，其间可能存在不同的语法或语义关系</td><td>「VP + 的 + 是 + NP」：反对的是少数人；「VP + N1 + 的 + N2」：咬死了猎人的狗；「N1 + 和 + N2 + 的 + N3」：桌子和椅子的腿</td></tr>
                <tr><td>指代与省略歧义</td><td>代词所指不清；句子成分被省略</td><td>「猴子吃了香蕉，因为它饿了」vs「因为它熟透了」；「县政府同意乡政府报告」</td></tr>
                <tr><td>语用歧义（Pragmatic Ambiguity）</td><td>上下文、说话人属性、场景等语用原因</td><td>「地铁站见。如果你到了我还没到，你就等着吧。如果我到了你还没到，你就等着吧！！」</td></tr>
              </tbody>
            </table>
            <p>除此之外，自然语言并不是一成不变的，而是在动态发展中存在大量<strong>未知语言现象</strong>：新词汇（双碳、双减、绝绝子、社恐、元宇宙）、新含义（躺平、打工人、凡尔赛、青蛙、潜水、盖楼）、新用法（走召弓虽、YYDS、回忆杀、求扩列、orz）。这意味着任何静态的词表与规则都必然过时——这恰恰是「大规模预训练 + 上下文建模」路线更有生命力的根本原因。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii7-paradigm',
      heading: '7.4 三种基本范式',
      blocks: [
        {
          type: 'html',
          html: `
            <p>NLP 的发展经历了从理性主义到经验主义、再到深度学习的三大历史阶段，对应三种范式：<strong>基于规则的方法、基于机器学习的方法、基于深度学习的方法</strong>。虽然三种范式有明显的发展先后顺序，在大部分 NLP 任务的标准评测集上深度学习也明显优于机器学习、更优于规则，但三者各有利弊，实际应用中需要根据任务特点、计算量、可控制性与可解释性等具体情况选择。</p>
            <p><strong>基于规则的方法</strong>：通过词汇、形式文法等制定的规则引入语言学知识。以机器翻译为例可构造如下规则库：</p>
            <ul>
              <li>IF 源语言主语 = 我 THEN 英语译文主语 = I</li>
              <li>IF 英语译文主语 = I THEN 英语译文 be 动词为 am/was</li>
              <li>IF 源语言 = 苹果 AND 没有修饰量词 THEN 英语译文 = apples</li>
            </ul>
            <p>从某种程度上说，基于规则的方法是在试图模拟人类完成某个任务时的思维过程。优点：直观、可解释、不依赖大规模数据，规则表达的语言知识可读、可交流。缺点：覆盖率差、大规模规则构建代价大、难度高。</p>
            <p><strong>基于机器学习的方法</strong>：把 NLP 任务转化为某种分类任务，分四个步骤——① <strong>数据构建</strong>：针对任务要求构建训练语料（语料库）；② <strong>数据预处理</strong>：用 NLP 基础算法对原始输入从词汇、句法、结构、语义等层面处理；③ <strong>特征构建</strong>：从原始输入、词性标注、句法分析、语义分析结果中提取对模型有用的特征；④ <strong>模型学习</strong>：选择合适的模型，确定学习准则，采用优化算法训练参数。它以人工特征构建为核心，整个流程中需要人工参与和选择的环节非常多（从特征设计到模型、优化方法、超参数），且非常依赖经验、缺乏理论支持；复杂任务还需在预处理阶段引入很多模块，这些模块单独优化、目标不一定与任务一致，级联会造成<strong>错误传播</strong>。</p>
            <p><strong>基于深度学习的方法</strong>：把特征学习和预测模型融合，通过优化算法让模型自动学习出好的特征表示，并基于此预测。流程简化很多，通常只包含数据构建、数据预处理和模型学习三部分，预处理也仅包含非常少量的模块。通过多层特征转换把原始数据转换为更抽象的表示，这些学到的表示可以在一定程度上完全代替人工设计的特征，这个过程叫做<strong>表示学习</strong>（Representation Learning）。进一步地，先利用自监督任务对模型进行<strong>预训练</strong>（从海量语料学到更通用的语言表示），再根据下游任务调整（微调），这种预训练范式在几乎所有 NLP 任务上都表现非常出色。</p>
            <p><strong>基于大模型的方法</strong>（正在成型）：把大量各类型 NLP 任务统一为<strong>生成式自然语言理解框架</strong>。ChatGPT 展现出的通用任务理解能力和未知任务泛化能力，使未来的研究范式可能进一步变化。值得注意的局限是：在机器学习与深度学习范式下，对模型预测目标进行微小修正通常都需要重新训练，而<strong>零样本学习</strong>（Zero-shot Learning）能力很少在上述范式中讨论——大模型带来的正是这一维度的突破。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii7-seq2seq',
      heading: '7.5 Seq2Seq 与信息瓶颈',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>Sequence-to-Sequence</strong>（Seq2Seq）指输入是一个序列、输出也是一个序列，代表作是 Google Brain 团队的《Sequence to Sequence Learning with Neural Networks》与 Yoshua Bengio 团队的《Learning Phrase Representation using RNN Encoder-Decoder for Statistical Machine Translation》。Seq2Seq 属于 encoder-decoder 结构，常见结构是用两个 RNN：</p>
            <ul>
              <li><strong>Encoder</strong> 负责将输入序列压缩成指定长度的向量，这个向量可以看成这个序列的语义，这个过程称为<strong>编码</strong>；</li>
              <li><strong>Decoder</strong> 负责根据语义向量生成指定的序列，这个过程也称为<strong>解码</strong>。</li>
            </ul>
            <p>解码有两种方式：方式一是把 encoder 得到的语义变量作为 decoder RNN 的<strong>初始状态</strong>，得到输出序列，其间上一时刻的输出会作为当前时刻的输入，语义向量 c 只作为初始状态参与运算，后面与 c 无关；方式二是语义向量 c <strong>参与所有时刻</strong>的运算。Encoder 与 Decoder 的实现可以是 RNN、CNN 或 Attention；Decoder 又分自回归（Autoregressive）与非自回归（Non-Autoregressive）两类。Seq2Seq 应用广泛：机器翻译、对话、问答、语音识别、对话生成（「Hi」→「Hello! How are you today?」）、多标签分类。</p>
            <p><strong>信息瓶颈问题</strong>：基于 RNN 的 Seq2Seq 架构中，长文本的生成效果会大幅下降，原因是<strong>把任意长度的输入序列强行压缩成一个固定维度的向量，会导致早期输入信息在传递过程中丢失、遗忘，尤其是长序列</strong>。在这之上还叠加了 RNN 的长距离依赖问题（梯度消失）。</p>
            <p><strong>Transformer 的解法</strong>：2017 年 6 月 NIPS 论文《Attention is all you need》。注意力机制的出现弥补了 RNN 等模型流水线式计算的缺陷，使大规模并行计算在深度学习中变得可行，也使大规模深度模型变得可行。<strong>Transformer 完全基于注意力机制，不用卷积和循环</strong>，模型在性能上更优，同时更易并行化，所需的训练时间明显变少。</p>`,
        },
      ],
    },
    {
      id: 'sec-ii7-encoder',
      heading: '7.6 Transformer 编码器',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>编码器的基本构成</strong>：每个编码器由若干层组成，每层包含两个主要子层——<strong>多头注意力层</strong>与<strong>前馈神经网络层</strong>。编码器的功能是把输入序列映射到高维表示空间，通过自注意力和前馈网络层处理。由 N 个这样的编码器层叠组成，每个编码器的输出作为下一个编码器的输入，最终编码器的输出作为给定源语句的表征（编码器表征），用于后续处理或作为解码器的输入。</p>
            <p><strong>① 输入嵌入层。</strong>先用 <strong>Subword 分词器</strong>（如 BPE）把原始文本分解成更小的 token，并为每个 token 映射一个唯一的整数 ID。例如输入「The lowest prices.」被切分为 <code>The ｜ low ｜ est ｜ price ｜ s ｜ .</code> 六个子词（每个子词带单词结束标记），对应 ID 序列 <code>[110, 543, 876, 1024, 28, 15]</code>。再用<strong>词嵌入</strong>把 token 转换为维度 512 的向量，这些向量随机初始化、作为可学习参数参与训练。</p>
            <p><strong>② 位置编码。</strong>自注意力本身是「词袋模型」的加权升级版——打乱输入顺序，输出不变（置换不变性）。如果不加位置编码，模型无法区分「狗咬人」和「人咬狗」。原始论文用<strong>正弦/余弦函数</strong>做绝对位置编码，<code>pos</code> 是 token 在序列中的位置、<code>i</code> 是维度索引（0, 1, …, d_model/2 − 1），把它加到嵌入矩阵上，使模型能同时感知 token 在序列中的绝对位置与相对距离。两种方案各有取舍：</p>
            <ul>
              <li><strong>正弦/余弦（绝对固定）</strong>：优点是具有外推性，理论上可以处理比训练时更长的序列；缺点是这种人为设定的数学规律不一定最优，模型表达受限。</li>
              <li><strong>可学习位置编码</strong>（BERT、GPT）：优点是模型可以根据数据自己学出最适合当前任务的位置表示，通常在固定长度内效果更好；缺点是完全<strong>没有外推性</strong>，遇到超过训练时长度的序列就会报错或表现极差。</li>
            </ul>
            <p><strong>③ 缩放点积注意力。</strong>三步走：</p>
            <ul>
              <li><strong>计算关注度</strong>：序列中第 i 个词（作为 Query）与第 j 个词（作为 Key）做点积，得到的值代表第 i 个词对第 j 个词有多么「感兴趣」；</li>
              <li><strong>分配权重</strong>：Softmax 把相似度分数转化为概率分布；</li>
              <li><strong>输出</strong>：根据当前查询（Query）对输入信息（Value）加权聚合，得到上下文相关的特征表示。</li>
            </ul>
            <p>公式为 <code>Attention(Q, K, V) = softmax(QKᵀ / √d_k) V</code>，维度流向为 <code>N×d_k</code> 与 <code>d_k×N</code> 相乘得到 <code>N×N</code> 的注意力矩阵，再与 <code>N×d_k</code> 的 V 相乘得到 <code>N×d_k</code>。其中 <code>√d_k</code> 的<strong>缩放是为了防止点积结果过大导致 softmax 梯度消失</strong>。</p>
            <p><strong>自注意力</strong>指序列内部元素「自己与自己计算关联度」，主要用于提取当前序列内部的全局上下文依赖：使模型能够计算序列中每个 token 的表示，通过考虑序列中所有其他元素与之的相互作用。</p>
            <p><strong>多头注意力</strong>把输入向量分割到多个子空间，每个子空间的输出被串联起来，通过一个全连接层变换形成最终输出。这使得模型可以并行处理信息、捕捉序列中的多种关系，提高表达能力和学习效率。</p>
            <p><strong>④ 前馈网络层。</strong>对每个位置进行非线性变换，包含两个全连接层，中间插入 ReLU 激活函数；输入输出维度均为 d_model = 512，中间全连接层的维度为 d_ff = 2048。它有三个性质：<strong>位置独立性</strong>（每个位置的处理方式相同，不直接依赖位置信息，需要位置编码融合位置信息）、<strong>平移不变性</strong>、<strong>非线性能力</strong>。它的作用是对多头注意力层得到的表示做进一步处理，映射到新的空间中。</p>
            <p><strong>⑤ 残差连接与层归一化。</strong>编码器和解码器的每个子层后均应用 <strong>Add &amp; Norm</strong> 结构。残差连接将当前层的输入和输出相加，帮助解决梯度消失和爆炸问题，使信息能在模型深层之间有效传递；层归一化在残差连接后的结果上应用，使每个特征的平均值为 0、标准差为 1，<code>LayerNorm(v) = γ((v − μ)/σ) + β</code>（μ、σ 为向量 v 的均值与标准差），促进模型更快收敛、提高泛化能力。归一化的位置有两种：</p>
            <ul>
              <li><strong>层前归一化</strong>（Pre-LN）：在子层计算前对输入归一化。优点：减小梯度消失问题，提高训练的稳定性和速度；</li>
              <li><strong>层后归一化</strong>（Post-LN）：在子层计算后对输出归一化。优点：减少训练时的内存占用，适应自回归结构，保持激活函数稳定。原始 Transformer 用的是 Post-LN，后来的大模型普遍改用 Pre-LN。</li>
            </ul>`,
        },
      ],
    },
    {
      id: 'sec-ii7-decoder',
      heading: '7.7 Transformer 解码器与生成',
      blocks: [
        {
          type: 'html',
          html: `
            <p><strong>解码器的功能</strong>是生成目标序列，每个位置的输出基于编码器的输出和解码器之前位置的输出；在每个时间步以自回归方式逐个生成目标语句的单词。它由三部分组成：<strong>掩码多头注意力</strong>（第一个子层）、<strong>交叉多头注意力</strong>（第二个子层）与前馈网络。</p>
            <p><strong>掩码多头注意力</strong>：在解码器的第一个子层中使用掩码矩阵隐藏未来的单词，确保解码器只关注已生成的单词。掩码操作通过使用一个指示向量与注意力矩阵相乘，从而避免未来词的干扰。</p>
            <p><strong>为什么必须掩码？</strong>解码器的工作原理是自回归，即根据已经生成的词去预测下一个词。训练时为了并行计算会把完整的句子一次性输入；如果不加 Mask，第 1 个词在计算注意力时就能直接「看到」第 5 个词的正确答案，这就成了作弊，模型根本学不到预测下一个词的能力。</p>
            <p><strong>交叉多头注意力</strong>：每个子层接收两个输入——来自前一个子层掩码多头注意力的输出 Z 与编码器的输出表征 R。第一步是创建 Q、K、V 矩阵：<strong>查询矩阵 Q 由 Z 与权重矩阵 W^Q 相乘产生，键矩阵 K 和值矩阵 V 由编码器表征 R 与对应的 W^K、W^V 相乘产生</strong>。为什么这样分工？因为 Q 来自解码器的前一层输出，包含目标句子的表征，用于生成翻译输出；K、V 来自编码器的输出，包含源句子的表征，用于模型对源句子的理解和特征提取。自注意力首先计算 Q 与 K 的点积，以此评估各位置间的关联强度。</p>
            <p><strong>线性层与 Softmax</strong>：线性层把解码器的输出向量映射到目标语言的词表空间，生成的向量维度等于目标语言的词汇量，每个维度代表一个单词的 logit（在二分类中表示某事件发生与不发生的概率的对数比）；Softmax 把 logits 向量转换为概率分布，每个元素映射为 0～1 之间的实数且所有概率之和为 1。示例：假设词表为 <code>["avant", "Autobots", "en"]</code>，解码器输入 <code>&lt;sos&gt;</code> 与 <code>Autobots</code>，线性层输出 logits <code>[45, 40, 49]</code>，Softmax 后为 <code>[0.0179, 0.000, 0.981]</code>，用<strong>贪婪算法</strong>取高概率索引 2，对应词汇「en」，作为下一个单词。</p>
            <p><strong>训练期间的教师强制（Teacher Forcing）</strong>：用于序列生成模型训练（机器翻译、语音识别、文本生成等），通过使用真实的标签作为输入来指导模型生成输出序列，而不是依赖模型自身的输出。做法是在训练过程中把模型先前生成的输出替换为真实标签。优点：加速模型收敛；提高准确性；避免错误累积（每个时间步的输入都是正确的）。缺点：在测试时可能无法处理未知单词或短语，导致翻译错误；模型可能过度依赖真实标签，难以处理与训练数据不同的新输入，这称为<strong>曝光偏差</strong>。</p>
            <p><strong>推理期间的生成</strong>：测试时解码器没有目标语句作为参考，初始输入包括编码器输出和特殊的 <code>&lt;sos&gt;</code> 标记，解码器逐步预测下一个输出标记，直到生成 <code>&lt;eos&gt;</code> 标记为止。两种生成算法：</p>
            <ul>
              <li><strong>贪心搜索</strong>：每一步都只取当前概率最大的那一个词，时间复杂度 O(V × T)。痛点是容易陷入局部最优——第一步选了概率最大的词 A，却导致第二步所有词概率都极低；而若第一步选概率第二大的词 B，第二步可能遇到概率极高的词。贪心搜索一旦选错就无法回头。</li>
              <li><strong>束搜索</strong>（Beam Search）：每一步保留 K（束宽）个最优的候选序列往下探索，用更多计算换更优的整条路径。</li>
            </ul>
            <p><strong>Encoder-Decoder 与 Decoder-Only 的取舍</strong>：Encoder-Decoder 的优点是双向上下文建模（Encoder 可同时看到左右上下文，在翻译、摘要等序列映射任务中表现佳）与参数解耦（理解与表达由不同模块负责），缺点是参数冗余、推理时 KV Cache 管理更复杂；Decoder-Only 的优点是统一范式（万物皆可生成，即 Next Token Prediction）、训练效率与扩展性好、零样本/少样本能力（In-context Learning）、推理优化纯粹（KV Cache 配合 vLLM、FlashAttention），缺点是单向限制——当前 Token 看不到后续 Token，纯粹的自然语言理解任务上可能略逊于双向 Encoder。</p>
            <p><strong>Transformer 家族</strong>：2017.6 的 Transformer 之后，2018.10 出现 BERT，随后按结构分支：<strong>Encoder</strong> 一路是 BERT 系，<strong>Decoder</strong> 一路是 GPT 系，<strong>Encoder-Decoder</strong> 一路是 BART、T5。工程生态则以 Hugging Face 为中心：Hub 托管模型（Models）、数据集（Datasets）与演示空间（Spaces），Transformers 提供统一的 API，Tokenizers 提供高速文本处理，Datasets 提供标准化的数据加载，Accelerate 简化分布式训练，Evaluate 提供标准评估指标（Accuracy、F1、BLEU、ROUGE），PEFT 支持 LoRA 等参数高效微调。</p>`,
        },
      ],
    },
  ],
};

export default ch7;
