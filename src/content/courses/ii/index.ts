/** 智能信息处理课程数据：八讲课件精讲（试题未收录，无在线练习） */
import type { GenPaper } from '../types';
import ch1 from './ch1';
import ch2 from './ch2';
import ch3 from './ch3';
import ch4 from './ch4';
import ch5 from './ch5';
import ch6 from './ch6';
import ch7 from './ch7';
import ch8 from './ch8';

const iiPapers: GenPaper[] = [];

export const iiSpec = {
  key: 'ii',
  base: '/ii',
  name: '智能信息处理',
  tip: '智能信息处理 · 八讲课件精讲',
  unit: '讲' as const,
  chapters: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8],
  papers: iiPapers,
  home: {
    lede: `<p>依据课程组课件（刁云峰、马绘等老师）整理的八讲精讲：从人工智能发展简史与三大流派出发，
    先补上数学地基（极大似然估计与回归），再进入统一框架（深度学习框架与 NumPy/PyTorch），
    然后是网络结构（人工神经网络、卷积神经网络），最后是数字图像处理基础与前沿专题（自然语言处理、
    大语言模型、AI 安全）。这条线索与课程的定位一致：智能信息处理是信号处理、人工神经网络、
    人工智能等理论和方法的综合应用，强调理论与应用相结合。</p>`,
    cards: [
      {
        title: '课程信息',
        html: `<p>课件按两条主线组织：一条是<strong>数据驱动的学习</strong>（回归 → 神经网络 → 卷积网络 → 语言模型），
        另一条是<strong>信号与视觉的处理</strong>（图像类型与表示、灰度变换、直方图、空间滤波）。
        考核方式为提问及讨论 10%、作业撰写 10%、上机测试 20%、期末报告 20%、期末考试 40%。</p>`,
      },
      {
        title: '资料构成',
        html: `<p>站点整理自 <strong>11 份课件</strong>：8 份 PDF（AI 发展简史、回归、深度学习框架、人工神经网络、
        卷积神经网络与图像分类、AI 安全与对抗样本、数字图像处理绪论与灰度变换及空间滤波）与 3 份 PPT
        （自然语言处理绪论、Transformer、从语言模型到大语言模型）。原课件在附件页可直接下载。</p>`,
      },
      {
        title: '期末报告要求',
        html: `<p>1～5 人为一组，后两周开始汇报展示：<strong>翻译一篇 AI 顶会文献</strong>（CVPR、ICCV、ECCV、NIPS、ICLR、ICML、AAAI 等）
        并作 PPT 讲解，或<strong>实现一个经典的 AI 项目</strong>（如手写数字识别、目标检测）并做 demo 展示。
        PPT 首页注明成员学号姓名，末尾注明每位同学的参与贡献。本课程无期末试卷，故不设在线练习。</p>`,
      },
    ],
    blurbs: {
      deck1: '人工智能的目标与「思考/行动」两条路线；哥德尔、图灵、冯·诺依曼的理论奠基；三次浪潮与两次寒冬的标志事件；符号主义、连接主义、行为主义三大流派；课程任务、考核与期末报告要求；智能信息处理的研究版图。',
      deck2: '参数估计的频率学派与贝叶斯学派；极大似然估计的三步法（似然函数、对数似然、解方程）与抛硬币例子；线性回归与梯度下降的三种形式（BGD/SGD/MBGD）；最小二乘对比；归一化与标准化；过拟合/欠拟合与 L1/L2 正则化；MSE、RMSE、MAE、R² 四个评价指标。',
      deck3: '框架存在的意义；Anaconda 与 conda 环境隔离；NumPy 的 ndarray（shape/ndim/size/dtype、创建、切片与视图、结构数组）与函数库（随机数、统计、排序、直方图、多项式）；PyTorch 的动态图与三个抽象层次；TensorFlow 的数据流图与计算图五属性及其批评；PaddlePaddle 与三大框架选型。',
      deck4: 'MP 模型到 Hopfield、BP、ELM 的发展史；感知机算法与「无法处理非线性」的结论；四类激活函数及 sigmoid 的优缺点；BP 算法七步推导（输出层阈值、隐层到输出层权值、隐层阈值、输入层到隐层权值）；「当前层梯度取决于下一层梯度」的精髓与四条更新规则；BP 的优缺点与 PyTorch 实现。',
      deck5: '手工特征分类的局限；卷积层的局部连接与权值共享、池化层的作用；LeNet 与 AlexNet 的四点区别；VGG 小卷积核堆叠（3 个 3×3 代替 7×7）、高宽减半通道翻倍；批量归一化与内部协变量偏移；ResNet 残差连接的原理与 DenseNet 稠密连接的区别。',
      deck6: '不同波段与不同类型的图像；图像工程三个层次；图像表示、分辨率与 RGB 加色法、半调输出；BMP/PCX/TIFF/GIF/TGA/JPEG 的特点与压缩方式；反转、对数、幂律、分段线性四种灰度变换；直方图均衡化六步与规定化；相关与卷积、边缘填充三种策略；邻域平均与高斯模糊、中值滤波；拉普拉斯、Sobel、Prewitt 锐化算子。',
      deck7: 'NLP 的定义（NLU/NLG）与研究历史四阶段；语言歧义的六种类型与实例；规则、机器学习、深度学习三种范式；Seq2Seq 的信息瓶颈；Transformer 编码器的输入嵌入、位置编码、缩放点积注意力、多头注意力、前馈网络、残差与层归一化；解码器的掩码注意力、交叉注意力、Teacher Forcing 与束搜索；Encoder-Decoder 与 Decoder-Only 的取舍。',
      deck8: '语言模型的链式法则与 n 元模型的马尔可夫假设、平滑与自监督性质；前馈与循环神经网络语言模型；ELMo 的动态词向量及其四个问题；BERT 的 MLM/NSP 与优缺点；GPT 三代的使用方式对比；BART 的五种加噪方式；ChatGPT 的三阶段（预训练、指令微调、RLHF）；AI 安全四维度；对抗样本、FGSM 与对抗训练的 min-max 形式。',
    },
  },
};
