/** 机器视觉课程数据：十二讲课件精讲（试题未收录，无在线练习） */
import type { GenPaper } from '../types';
import ch1 from './ch1';
import ch2 from './ch2';
import ch3 from './ch3';
import ch4 from './ch4';
import ch5 from './ch5';
import ch6 from './ch6';
import ch7 from './ch7';
import ch8 from './ch8';
import ch9 from './ch9';
import ch10 from './ch10';
import ch11 from './ch11';
import ch12 from './ch12';

const mvPapers: GenPaper[] = [];

const mvHome = {
  lede: `<p>依据课程组十二讲课件（吴晶晶、秦伟等老师，2025 版）整理的机器视觉精讲：沿课程原有的三段式路线展开——
  <strong>Part 1 低级视觉</strong>从线性滤波、梯度与边缘、二值图像分析讲到纹理；<strong>Part 2 中级视觉</strong>讲拟合与霍夫变换、
  分割与分组、局部不变特征、立体视觉；<strong>Part 3 高级视觉</strong>讲实例识别、作为监督分类的目标检测、深度学习与卷积神经网络，
  最后一讲延伸到 Transformer、AIGC 与多模态大模型。</p>`,
  cards: [
    {
      title: '课程信息',
      html: `<p>课程为高年级本科课程，介绍计算机视觉的主要主题：图像处理、分组与多视图；识别部分重点放在监督学习（课程最后三分之一），
      并要求动手实践算法。评分政策：<strong>12 次作业 40 分、4 个实验 30 分、期末考试 30 分</strong>。
      主要参考书为 Rick Szeliski 的《Computer Vision: Algorithms and Applications》，并参考 UT Austin 的 376 课程材料。</p>`,
    },
    {
      title: '资料构成',
      html: `<p>站点整理自 <strong>12 份英文课件</strong>，共 <strong>1024 页</strong>：课程导论与线性滤波（92 页）、梯度与边缘（71 页）、
      边缘与二值图像分析（96 页）、纹理（117 页）、霍夫变换（67 页）、分割（87 页）、局部不变特征检测（93 页）、
      立体视觉（90 页）、实例识别（101 页）、目标检测（75 页）、深度学习视觉识别（64 页）、AIGC（71 页）。
      原课件在附件页可直接下载。课程未收录成套试卷，故不设在线练习。</p>`,
    },
    {
      title: '学习路线',
      html: `<p>三部分对应顶栏的三个单元：<strong>低级视觉</strong>（第 1～4 讲）建立滤波、梯度、二值图像与纹理的基本工具；
      <strong>中级视觉</strong>（第 5～8 讲）把局部特征组织成模型（拟合、分割、特征、立体）；<strong>高级视觉</strong>（第 9～12 讲）
      进入识别与生成（实例检索、目标检测、CNN、Transformer 与 AIGC）。每讲末尾附有课件中的作业与阅读论文，可作为复习检查点。</p>`,
    },
  ],
  blurbs: {
    deck1: '计算机视觉的定义（测量 / 感知 / 搜索）与相关学科；病态问题与干扰参数；课程三部分路线与评分；图像作为函数、采样与量化；椒盐/脉冲/高斯噪声；盒式与高斯平滑、边界处理；相关与卷积的区别、可分离性、中值滤波与混合图像。',
    deck2: '边缘的四类成因；有限差分与偏导滤波器；梯度幅值与方向；先平滑后求导与高斯导数；LoG 零交叉；σ 与检测尺度的关系；Canny 四步（高斯导数、梯度、非最大抑制、双阈值滞后）；缝裁剪的动态规划；归一化互相关模板匹配。',
    deck3: 'Chamfer 距离与距离变换；二值图像与阈值化（梯度、背景差、强度、颜色）；膨胀/腐蚀/开/闭与结构元素；灰度形态学；4/8 连通与两遍扫描标记；面积、质心、边界框、圆度等区域属性；OCR 与医学分割。',
    deck4: '纹理的定义与尺度效应；从纹理估计形状、分割分类、分析与合成四类任务；滤波器组与平均绝对响应特征；窗口尺度选择与特征空间距离；马尔可夫链与 MRF；Efros-Leung 非参数合成与 SSD 邻域匹配；最小误差边界块合成；纹理迁移。',
    deck5: '拟合的三个问题与线拟合困难；投票思想；霍夫直线变换（m,b 空间、点线对偶、极坐标 ρ-θ、累加器算法）；梯度方向、加权、分辨率等扩展；圆霍夫（固定/未知半径、三维投票）；广义霍夫（位移向量表、按梯度或视觉码字索引）；优缺点与实用技巧。',
    deck6: '视觉分组与自上而下/自下而上；格式塔原则（相似、接近、连续、共同命运、对称）；K-means 步骤、收敛性与优缺点；强度/颜色/位置/纹理特征空间；EM 软分配；均值漂移的带宽、吸引盆与模式；图表示、最小割偏差、归一化割与广义特征值。',
    deck7: '局部特征三要素（检测、描述、匹配）与四项期望属性；Harris 角点的窗口平移、M 矩阵、特征值分类与响应函数；旋转不变但尺度敏感；LoG/DoG 自动尺度选择；SIFT 子块方向直方图、旋转归一化与不变性；最近邻 + 比率检验。',
    deck8: '单视图深度歧义与 Shape from X；人类立体视觉、随机点立体图与视差；平行光轴下的 Z = fB/d；极线几何四要素（基线、极点、极平面、极线）与极线约束；图像校正；稠密/稀疏匹配与相似、唯一、顺序、视差梯度约束；窗口大小、遮挡、动态规划与图割。',
    deck9: '实例识别的难点；视觉词汇与 k-means 量化；词袋模型与 tf-idf；倒排文件；词汇树的层次聚类、查询与评分；空间验证的必要性；RANSAC 的假设—验证循环与仿射变换；广义霍夫的四维投票；RANSAC 与 GHT 的取舍；精确率/召回率。',
    deck10: '通用类别识别三步框架；滑动窗口的生成与评分；Boosting 的重加权与线性组合；AdaBoost 循环；Viola-Jones 的矩形特征、积分图常数时间求和、AdaBoost 特征选择、38 层级联；窗口检测的计算复杂度与局限；SVM+HOG、kNN+Gist/im2gps 案例。',
    deck11: '手工特征（SIFT/HOG/SPM）与特征学习的对比；生物神经元、感知机与多层网络；爬山/梯度下降、通用逼近定理、过拟合与局部最优；CNN 的局部连接与权共享、卷积/ReLU/池化/BN/全连接/Softmax；LeNet、AlexNet、GoogLeNet/Inception、ResNet 残差与深度退化；交叉熵与三元组损失。',
    deck12: 'Transformer 的动机、自注意力四步与矩阵形式、多头注意力、位置编码、编码器/解码器；ViT、DETR、TransT；符号智能→专门智能→通用智能；大数据+大模型与自监督；多模态数据与 LAION-5B；单流/双流/编解码架构；MLM/MVM、ITC、ITM、captioning；微调、In-context、指令微调、InstructBLIP；更大模型、更多模态、统一建模与具身智能。',
  },
};

const mvUnits = [
  { id: 'u1', label: '低级视觉', short: '低级', chapters: ['deck1', 'deck2', 'deck3', 'deck4'] },
  { id: 'u2', label: '中级视觉', short: '中级', chapters: ['deck5', 'deck6', 'deck7', 'deck8'] },
  { id: 'u3', label: '高级视觉', short: '高级', chapters: ['deck9', 'deck10', 'deck11', 'deck12'] },
];

export const mvSpec = {
  key: 'mv',
  base: '/mv',
  name: '机器视觉',
  tip: '机器视觉 · 十二讲课件精讲',
  unit: '讲' as const,
  chapters: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12],
  papers: mvPapers,
  units: mvUnits,
  home: mvHome,
};
