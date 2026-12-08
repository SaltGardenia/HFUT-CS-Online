# HFUT-CS-Online 安卓客户端

与网页同源的安卓应用（Flutter + [liquid_glass_widgets](https://github.com/sdegenaar/liquid_glass_widgets)）。
本目录自成一体，不参与网页的构建与部署；网页（仓库根目录的 `src/`）仍是内容的唯一事实源。

## 功能对照

| 网页 | 安卓 |
|---|---|
| 首页课程目录（按学期分组、收藏/最近浏览） | 首页：站名与馆藏账目、继续学习、学习通题库、按学期分组的课程卡 |
| 课程总目录（导语/概况卡/章卡/试卷卡） | 同结构，移动端单列排布 |
| 章节阅读（目录锚点 + 讲义正文 + 章内自测） | 章节页：正文可选中、章内自测可作答；底栏上一节/下一节与本节进度 |
| 在线练习（试卷列表 → 逐题作答） | 试卷列表 → 作答页（单选即时判分、多选提交判分、填空/解答核对答案） |
| 学习通题库（章节/数量/题型筛选、刷题/背题） | 同结构，刷题会话逐题翻页、即时判分 |
| 账号同步（Supabase） | 暂未接入：学习记录只存在本机（shared_preferences） |
| 交互式动画、附件下载、全文检索 | 暂未移植 |

## 目录

```
android/
├─ lib/
│  ├─ main.dart              入口（MaterialApp + 玻璃初始化 + 本地记录恢复）
│  ├─ data/content.dart      内容模型与资源读取（index 常驻，课程/题库按需加载）
│  ├─ data/question_card.dart 题目卡片（作答/判分/解析）
│  ├─ pages/                 首页 / 课程与章节阅读 / 在线练习 / 学习通题库
│  ├─ widgets/               页面外壳、卡片、导航钮、HTML→富文本
│  └─ theme/tokens.dart      与网页 tokens.css 同口径的颜色与间距
├─ assets/content/           由前端导出的内容包（勿手改）
└─ tool/
   ├─ export_content.mjs     前端 src/content → assets/content（Node 直接加载前端 TS）
   └─ walkthrough.mjs        真机走查：按语义标签点开各页并截图
```

## 开发

需要 Flutter ≥ 3.50、JDK 21、Android SDK 36。

```bash
# 1. 内容有变化时先重新导出（在仓库根目录执行）
node android/tool/export_content.mjs

# 2. 调试运行（真机已连接）
cd android
flutter run

# 3. 打包
flutter build apk --release
```

走查（真机需开启无障碍，uiautomator 才能读到 Flutter 的语义树）：

```bash
node android/tool/walkthrough.mjs ~/shots
```

## 与网页的差异（有意为之）

- 列表与正文用纯净白/深灰面板，保证长文可读；玻璃质感只用在不压正文的控件上。
  库里的玻璃控件依赖 `BackdropFilter`，压在正文上会把整层内容一起模糊。
- 章节底栏不用 Material 的 `LinearProgressIndicator` 与 `IconButton`：它们会让 Impeller 整页渲染失败，
  进度条改为自绘。
