import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:liquid_glass_widgets/liquid_glass_widgets.dart';

import '../data/content.dart';
import '../data/question_card.dart';
import '../theme/tokens.dart';
import '../widgets/common.dart';
import '../widgets/nav_button.dart';
import '../widgets/html_text.dart';

/// 课程页：总目录（导语 + 章节 + 试卷）→ 章节阅读 / 在线练习。
class CoursePage extends StatefulWidget {
  const CoursePage({super.key, required this.id, required this.card});

  final String id;
  final CourseCard card;

  @override
  State<CoursePage> createState() => _CoursePageState();
}

class _CoursePageState extends State<CoursePage> {
  CoursePackage? _pkg;

  @override
  void initState() {
    super.initState();
    ContentRepository.instance
        .course(widget.id)
        .then((v) {
          if (mounted) setState(() => _pkg = v);
        })
        .catchError((Object _) => null);
  }

  @override
  Widget build(BuildContext context) {
    final accent = parseHex(widget.card.accent);
    final pkg = _pkg;
    final app = AppScope.of(context);
    final allQuestionIds =
        pkg?.papers.expand((p) => p.questions.map((q) => q.id)).toList() ??
        const <String>[];

    return PageScaffold(
      title: widget.card.name,
      accent: accent,
      actions: [
        if (pkg != null && pkg.papers.isNotEmpty)
          NavIconButton(
            icon: CupertinoIcons.pencil_ellipsis_rectangle,
            color: accent,
            label:
                '练习进度 ${app.answeredCount(allQuestionIds)}/${allQuestionIds.length}',
            onTap: () => _openPapers(context, pkg),
          ),
      ],
      body: pkg == null
          ? Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    CupertinoIcons.chart_bar,
                    size: 34,
                    color: accent.withValues(alpha: 0.5),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    '这门课的课件与练习只在网页端整理，安卓端暂无内容',
                    style: TextStyle(
                      fontSize: 13.5,
                      color: AppScope.of(context).darkMode
                          ? Colors.white54
                          : Tokens.inkSoft,
                    ),
                  ),
                ],
              ),
            )
          : ListView(
              padding: EdgeInsets.fromLTRB(
                Tokens.margin(MediaQuery.sizeOf(context).width),
                10,
                Tokens.margin(MediaQuery.sizeOf(context).width),
                120,
              ),
              children: [
                _CourseHeader(card: widget.card, pkg: pkg, accent: accent),
                if (pkg.chapters.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  SectionHeader(
                    title: '课件${pkg.unit}',
                    number: 1,
                    accent: accent,
                  ),
                  ...pkg.chapters.map(
                    (ch) => _ChapterTile(
                      ch: ch,
                      accent: accent,
                      blurb: pkg.chapterBlurbs[ch.id] ?? '',
                      onTap: () => Navigator.of(context).push(
                        CupertinoPageRoute<void>(
                          builder: (_) => ChapterPage(
                            pkg: pkg,
                            chapter: ch,
                            accent: accent,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
                if (pkg.papers.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  SectionHeader(
                    title: '在线练习',
                    number: pkg.chapters.isEmpty ? 1 : 2,
                    accent: accent,
                  ),
                  ...pkg.papers.map(
                    (p) => _PaperTile(
                      paper: p,
                      accent: accent,
                      onTap: () => _openPractice(context, pkg, p),
                    ),
                  ),
                ],
                if (pkg.suggestions.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: pkg.suggestions
                        .map((s) => Pill(s, color: accent, filled: true))
                        .toList(),
                  ),
                ],
              ],
            ),
    );
  }

  /// 在线练习第一站：试卷列表（每份卷子单独进入作答）
  void _openPapers(BuildContext context, CoursePackage pkg) {
    Navigator.of(context).push(
      CupertinoPageRoute<void>(
        builder: (_) => PapersPage(
          courseName: widget.card.name,
          accent: parseHex(widget.card.accent),
          packages: [pkg],
        ),
      ),
    );
  }

  void _openPractice(BuildContext context, CoursePackage pkg, Paper? paper) {
    Navigator.of(context).push(
      CupertinoPageRoute<void>(
        builder: (_) => PracticePage(
          courseId: widget.id,
          accent: parseHex(widget.card.accent),
          papers: pkg.papers,
          paper: paper,
        ),
      ),
    );
  }
}

class _CourseHeader extends StatelessWidget {
  const _CourseHeader({
    required this.card,
    required this.pkg,
    required this.accent,
  });
  final CourseCard card;
  final CoursePackage pkg;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return GlassPanel(
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 5,
                height: 34,
                decoration: BoxDecoration(
                  color: accent,
                  borderRadius: BorderRadius.circular(3),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      card.name,
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: dark ? Colors.white : Tokens.ink,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      card.semester,
                      style: TextStyle(
                        fontSize: 12.5,
                        color: dark ? Colors.white54 : Tokens.inkFaint,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (pkg.lede.isNotEmpty) ...[
            const SizedBox(height: 12),
            HtmlText(
              pkg.lede,
              base: 14,
              color: dark ? Colors.white70 : Tokens.inkSoft,
              accent: accent,
            ),
          ],
          if (pkg.introCards.isNotEmpty) ...[
            const SizedBox(height: 14),
            ...pkg.introCards
                .take(3)
                .map(
                  (c) => Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: accent.withValues(alpha: 0.06),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (c.title.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(bottom: 4),
                              child: Text(
                                c.title,
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: accent,
                                ),
                              ),
                            ),
                          HtmlText(
                            c.body,
                            base: 13,
                            color: dark ? Colors.white70 : Tokens.inkSoft,
                            accent: accent,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
          ],
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: [
              if (pkg.chapters.isNotEmpty)
                Pill(
                  '${pkg.chapters.length} ${pkg.unit}',
                  color: accent,
                  filled: true,
                ),
              if (pkg.papers.isNotEmpty)
                Pill(
                  '${pkg.papers.fold<int>(0, (n, p) => n + p.questions.length)} 题',
                  color: accent,
                  filled: true,
                ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ChapterTile extends StatelessWidget {
  const _ChapterTile({
    required this.ch,
    required this.accent,
    required this.blurb,
    required this.onTap,
  });
  final Chapter ch;
  final Color accent;
  final String blurb;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Semantics(
      button: true,
      label: '章节 ${ch.title}',
      child: GlassPanel(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        onTap: onTap,
        accent: accent,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
              decoration: BoxDecoration(
                color: accent.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(7),
              ),
              child: Text(
                ch.no.isEmpty ? ch.id : ch.no,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: accent,
                ),
              ),
            ),
            const SizedBox(width: 11),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    ch.title,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      height: 1.4,
                      color: dark ? Colors.white : Tokens.ink,
                    ),
                  ),
                  if (blurb.isNotEmpty) ...[
                    const SizedBox(height: 4),
                    Text(
                      blurb,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12.5,
                        height: 1.5,
                        color: dark ? Colors.white54 : Tokens.inkSoft,
                      ),
                    ),
                  ],
                  const SizedBox(height: 5),
                  Text(
                    '${ch.sections.length} 节',
                    style: TextStyle(
                      fontSize: 11.5,
                      color: dark ? Colors.white38 : Tokens.inkFaint,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              CupertinoIcons.chevron_right,
              size: 14,
              color: dark ? Colors.white38 : Tokens.inkFaint,
            ),
          ],
        ),
      ),
    );
  }
}

class _PaperTile extends StatelessWidget {
  const _PaperTile({
    required this.paper,
    required this.accent,
    required this.onTap,
  });
  final Paper paper;
  final Color accent;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    final kinds = <String, int>{};
    for (final q in paper.questions) {
      kinds[kindLabel(q.kind)] = (kinds[kindLabel(q.kind)] ?? 0) + 1;
    }
    return Semantics(
      button: true,
      label: '试卷 ${paper.title}',
      child: GlassPanel(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.fromLTRB(15, 13, 15, 13),
        onTap: onTap,
        accent: accent,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(CupertinoIcons.pencil, size: 16, color: accent),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    paper.title,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: dark ? Colors.white : Tokens.ink,
                    ),
                  ),
                ),
                Icon(
                  CupertinoIcons.chevron_right,
                  size: 14,
                  color: dark ? Colors.white38 : Tokens.inkFaint,
                ),
              ],
            ),
            const SizedBox(height: 6),
            Wrap(
              spacing: 6,
              runSpacing: 5,
              children: [
                Pill(
                  '${paper.questions.length} 题',
                  color: accent,
                  filled: true,
                ),
                ...kinds.entries.map(
                  (e) => Pill(
                    '${e.key} ${e.value}',
                    color: dark ? Colors.white54 : Tokens.inkFaint,
                  ),
                ),
              ],
            ),
            if (paper.source.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(
                paper.source,
                style: TextStyle(
                  fontSize: 11.5,
                  height: 1.5,
                  color: dark ? Colors.white38 : Tokens.inkFaint,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// 章节阅读页：目录锚点 + 正文块（讲义 HTML 与章内自测题）
class ChapterPage extends StatefulWidget {
  const ChapterPage({
    super.key,
    required this.pkg,
    required this.chapter,
    required this.accent,
  });

  final CoursePackage pkg;
  final Chapter chapter;
  final Color accent;

  @override
  State<ChapterPage> createState() => _ChapterPageState();
}

class _ChapterPageState extends State<ChapterPage> {
  final _controller = ScrollController();
  final _keys = <String, GlobalKey>{};
  int _active = 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _jumpTo(int i) {
    final ch = widget.chapter;
    if (i < 0 || i >= ch.sections.length) return;
    final ctx = _keys[ch.sections[i].id]?.currentContext;
    if (ctx == null) return;
    Scrollable.ensureVisible(
      ctx,
      duration: const Duration(milliseconds: 420),
      curve: Curves.easeOutCubic,
    );
    setState(() => _active = i);
  }

  @override
  Widget build(BuildContext context) {
    final ch = widget.chapter;
    final dark = AppScope.of(context).darkMode;
    final accent = widget.accent;
    for (final s in ch.sections) {
      _keys.putIfAbsent(s.id, () => GlobalKey());
    }
    return PageScaffold(
      title: ch.title,
      accent: accent,
      actions: ch.sections.length > 1
          ? [
              NavIconButton(
                icon: CupertinoIcons.list_bullet,
                color: accent,
                label: '本章目录',
                onTap: () => _showToc(context, ch, accent),
              ),
            ]
          : const [],
      body: NotificationListener<ScrollNotification>(
        onNotification: (n) {
          if (n is ScrollUpdateNotification) {
            // 章节页当前读到哪一节：按各节 GlobalKey 的纵向位置估
            var idx = 0;
            for (var i = 0; i < ch.sections.length; i++) {
              final ctx = _keys[ch.sections[i].id]?.currentContext;
              if (ctx == null) continue;
              final box = ctx.findRenderObject() as RenderBox?;
              if (box == null || !box.attached) continue;
              final y = box.localToGlobal(Offset.zero).dy;
              if (y < 180) idx = i;
            }
            if (idx != _active) setState(() => _active = idx);
          }
          return false;
        },
        child: ListView(
          controller: _controller,
          padding: EdgeInsets.fromLTRB(
            Tokens.margin(MediaQuery.sizeOf(context).width),
            12,
            Tokens.margin(MediaQuery.sizeOf(context).width),
            120,
          ),
          children: [
            if (ch.no.isNotEmpty)
              Text(
                ch.no,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: accent,
                ),
              ),
            if (ch.title.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 4, bottom: 8),
                child: Text(
                  ch.title,
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w800,
                    height: 1.35,
                    color: dark ? Colors.white : Tokens.ink,
                  ),
                ),
              ),
            if (ch.lede.isNotEmpty)
              GlassPanel(
                padding: const EdgeInsets.all(14),
                margin: const EdgeInsets.only(bottom: 16),
                child: HtmlText(
                  ch.lede,
                  base: 14,
                  color: dark ? Colors.white70 : Tokens.inkSoft,
                  accent: accent,
                ),
              ),
            for (var i = 0; i < ch.sections.length; i++)
              Padding(
                key: _keys[ch.sections[i].id],
                padding: const EdgeInsets.only(bottom: 18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 4,
                          height: 18,
                          decoration: BoxDecoration(
                            color: accent,
                            borderRadius: BorderRadius.circular(2),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            ch.sections[i].heading,
                            style: TextStyle(
                              fontSize: 18.5,
                              fontWeight: FontWeight.w700,
                              height: 1.4,
                              color: dark ? Colors.white : Tokens.ink,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ...ch.sections[i].blocks.map(
                      (b) => _BlockView(block: b, accent: accent, dark: dark),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
      bottom: ch.sections.length > 1
          ? _ChapterNav(
              active: _active,
              total: ch.sections.length,
              accent: accent,
              onPrev: () => _jumpTo(_active - 1),
              onNext: () => _jumpTo(_active + 1),
              onPick: () => _showToc(context, ch, accent),
            )
          : null,
    );
  }

  void _showToc(BuildContext context, Chapter ch, Color accent) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => Container(
        margin: const EdgeInsets.all(10),
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(context).height * 0.7,
        ),
        decoration: BoxDecoration(
          color: AppScope.of(context).darkMode
              ? const Color(0xFF1B1E24)
              : Colors.white,
          borderRadius: BorderRadius.circular(20),
        ),
        child: ListView(
          padding: const EdgeInsets.symmetric(vertical: 8),
          children: [
            for (var i = 0; i < ch.sections.length; i++)
              ListTile(
                onTap: () {
                  Navigator.of(context).pop();
                  _jumpTo(i);
                },
                leading: Text(
                  '${i + 1}',
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: i == _active ? accent : Tokens.inkFaint,
                  ),
                ),
                title: Text(
                  ch.sections[i].heading,
                  style: const TextStyle(fontSize: 14.5),
                ),
                trailing: i == _active
                    ? Icon(CupertinoIcons.check_mark, size: 16, color: accent)
                    : null,
              ),
          ],
        ),
      ),
    );
  }
}

class _ChapterNav extends StatelessWidget {
  const _ChapterNav({
    required this.active,
    required this.total,
    required this.accent,
    required this.onPrev,
    required this.onNext,
    required this.onPick,
  });
  final int active;
  final int total;
  final Color accent;
  final VoidCallback onPrev;
  final VoidCallback onNext;
  final VoidCallback onPick;

  @override
  Widget build(BuildContext context) {
    // 玻璃工具条：浮在正文之上，左右上一节/下一节，中间进度可点开目录
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 0, 12, 10),
        // 底栏叠在正文之上：用不透明卡片（玻璃的 BackdropFilter 在 Impeller 下
        // 会把整层正文一起模糊掉，所以这里不用玻璃）
        child: Container(
          decoration: BoxDecoration(
            color: AppScope.of(context).darkMode
                ? const Color(0xFF23272F)
                : Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: accent.withValues(alpha: 0.18)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.10),
                blurRadius: 18,
                offset: const Offset(0, 6),
              ),
            ],
          ),
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
          // 底栏里不放 IconButton / GestureDetector / Stack：它们在 Scaffold 底栏+
          // 自定义顶栏的组合下会让 Impeller 整页渲染失败（实测整屏变白）。
          // 这里用最简单的 Row + 普通点击容器，表现一致且稳定。
          child: Row(
            children: [
              _NavArrow(
                icon: CupertinoIcons.chevron_left,
                enabled: active > 0,
                onTap: onPrev,
                accent: accent,
              ),
              Expanded(
                child: GestureDetector(
                  onTap: onPick,
                  behavior: HitTestBehavior.opaque,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '第 ${active + 1} / $total 节',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                          color: accent,
                        ),
                      ),
                      const SizedBox(height: 4),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(2),
                        child: SizedBox(
                          height: 3,
                          child: Stack(
                            children: [
                              Positioned.fill(
                                child: ColoredBox(
                                  color: accent.withValues(alpha: 0.15),
                                ),
                              ),
                              FractionallySizedBox(
                                widthFactor: ((active + 1) / total).clamp(
                                  0.0,
                                  1.0,
                                ),
                                child: ColoredBox(color: accent),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              _NavArrow(
                icon: CupertinoIcons.chevron_right,
                enabled: active < total - 1,
                onTap: onNext,
                accent: accent,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _BlockView extends StatelessWidget {
  const _BlockView({
    required this.block,
    required this.accent,
    required this.dark,
  });
  final Block block;
  final Color accent;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    if (block.quiz != null) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: _InlineQuiz(quiz: block.quiz!, accent: accent),
      );
    }
    final html = block.html ?? '';
    if (html.trim().isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: HtmlText(
        html,
        base: 15.5,
        color: dark ? Colors.white.withValues(alpha: 0.88) : Tokens.ink,
        accent: accent,
      ),
    );
  }
}

class _InlineQuiz extends StatefulWidget {
  const _InlineQuiz({required this.quiz, required this.accent});
  final Quiz quiz;
  final Color accent;

  @override
  State<_InlineQuiz> createState() => _InlineQuizState();
}

class _InlineQuizState extends State<_InlineQuiz> {
  int? _picked;

  @override
  Widget build(BuildContext context) {
    final q = widget.quiz;
    final dark = AppScope.of(context).darkMode;
    final answered = _picked != null;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: widget.accent.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: widget.accent.withValues(alpha: 0.18)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(CupertinoIcons.lab_flask, size: 14, color: widget.accent),
              const SizedBox(width: 6),
              Text(
                q.tag.isEmpty ? '本章自测' : q.tag,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: widget.accent,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          HtmlText(
            q.question,
            base: 14.5,
            accent: widget.accent,
            color: dark ? Colors.white : Tokens.ink,
          ),
          ...List.generate(q.options.length, (i) {
            final text = q.options[i];
            return Padding(
              padding: const EdgeInsets.only(top: 7),
              child: CupertinoButton(
                padding: EdgeInsets.zero,
                onPressed: answered ? null : () => setState(() => _picked = i),
                child: _QuizOption(
                  letter: String.fromCharCode(65 + i),
                  text: text,
                  picked: _picked == i,
                  accent: widget.accent,
                  // 章内自测答案可能是字母或文本；按文本或字母匹配
                  isAnswer: answered && _isAnswer(i),
                  dark: dark,
                ),
              ),
            );
          }),
          if (answered) ...[
            const SizedBox(height: 8),
            Text(
              '答案：${q.answer}',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: widget.accent,
              ),
            ),
            if (q.explanation.isNotEmpty) ...[
              const SizedBox(height: 4),
              HtmlText(
                q.explanation,
                base: 13,
                color: dark ? Colors.white70 : Tokens.inkSoft,
                accent: widget.accent,
              ),
            ],
          ],
        ],
      ),
    );
  }

  bool _isAnswer(int i) {
    final a = widget.quiz.answer.trim();
    if (_picked == i) {
      // 选中项即展示判定结果
      return a == widget.quiz.options[i] ||
          a.toUpperCase().contains(String.fromCharCode(65 + i));
    }
    return false;
  }
}

class _QuizOption extends StatelessWidget {
  const _QuizOption({
    required this.letter,
    required this.text,
    required this.picked,
    required this.accent,
    required this.isAnswer,
    required this.dark,
  });
  final String letter;
  final String text;
  final bool picked;
  final Color accent;
  final bool isAnswer;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final color = picked
        ? (isAnswer ? Tokens.ok : Tokens.hot)
        : (dark ? Colors.white.withValues(alpha: 0.78) : Tokens.ink);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 9),
      decoration: BoxDecoration(
        color: picked
            ? accent.withValues(alpha: 0.12)
            : (dark
                  ? const Color(0x12FFFFFF)
                  : Colors.white.withValues(alpha: 0.7)),
        borderRadius: BorderRadius.circular(11),
        border: Border.all(
          color: picked
              ? accent.withValues(alpha: 0.5)
              : (dark ? const Color(0x22FFFFFF) : const Color(0x111D1D1F)),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$letter. ',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
              color: picked
                  ? accent
                  : (dark ? Colors.white54 : Tokens.inkFaint),
            ),
          ),
          Expanded(
            child: HtmlText(text, base: 14, color: color, accent: accent),
          ),
        ],
      ),
    );
  }
}

/// 在线练习：一份卷子（或全部题目）逐题作答，题干/选项/解析与网页一致。
class PracticePage extends StatefulWidget {
  const PracticePage({
    super.key,
    required this.courseId,
    required this.accent,
    required this.papers,
    this.paper,
    this.title,
    this.questionsOverride,
  });

  final String courseId;
  final Color accent;
  final List<Paper> papers;
  final Paper? paper;
  final String? title;
  final List<Question>? questionsOverride;

  @override
  State<PracticePage> createState() => _PracticePageState();
}

class _PracticePageState extends State<PracticePage> {
  late final List<Question> _questions;
  String? _kind; // null = 全部

  @override
  void initState() {
    super.initState();
    _questions =
        widget.questionsOverride ??
        widget.paper?.questions ??
        widget.papers.expand((p) => p.questions).toList();
  }

  /// 分段控件下标 ↔ 题型 key（null = 全部）
  List<String?> get _kindKeys {
    final keys = <String?>[
      null,
      ...{for (final q in _questions) q.kind: q.kind}.keys,
    ];
    if (AppScope.of(context).wrongCount(_questions.map((q) => q.id)) > 0) {
      keys.add('__wrong');
    }
    return keys;
  }

  int _kindIndex() {
    final i = _kindKeys.indexOf(_kind);
    return i < 0 ? 0 : i;
  }

  String? _kindAt(int i) => _kindKeys[i.clamp(0, _kindKeys.length - 1)];

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final accent = widget.accent;
    final kinds = <String, int>{};
    for (final q in _questions) {
      kinds[q.kind] = (kinds[q.kind] ?? 0) + 1;
    }
    final shown = _kind == null
        ? _questions
        : _questions.where((q) => q.kind == _kind).toList();
    final wrongIds = _questions.map((q) => q.id).toList();
    final wrong = app.wrongCount(wrongIds);
    final answered = app.answeredCount(wrongIds);

    return PageScaffold(
      title: widget.title ?? widget.paper?.title ?? '在线练习',
      accent: accent,
      actions: [
        if (wrong > 0)
          NavIconButton(
            icon: CupertinoIcons.exclamationmark_circle,
            color: Tokens.hot,
            label: '错题 $wrong',
            onTap: () => setState(() => _kind = '__wrong'),
          ),
      ],
      body: Column(
        children: [
          Padding(
            padding: EdgeInsets.fromLTRB(
              Tokens.margin(MediaQuery.sizeOf(context).width),
              8,
              Tokens.margin(MediaQuery.sizeOf(context).width),
              4,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Pill(
                      '共 ${_questions.length} 题',
                      color: accent,
                      filled: true,
                    ),
                    const SizedBox(width: 6),
                    Pill('已答 $answered', color: accent),
                    const SizedBox(width: 6),
                    Pill(
                      '答对率 ${answered == 0 ? 0 : ((answered - wrong) / answered * 100).round()}%',
                      color: Tokens.ok,
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                // 题型筛选：库的玻璃分段控件（条目多时可横向滚动）
                GlassSegmentedControl.scrollable(
                  segments: [
                    GlassSegment(label: '全部 ${_questions.length}'),
                    for (final e in kinds.entries)
                      GlassSegment(label: '${kindLabel(e.key)} ${e.value}'),
                    if (wrong > 0) GlassSegment(label: '错题 $wrong'),
                  ],
                  selectedIndex: _kindIndex(),
                  onSegmentSelected: (i) => setState(() => _kind = _kindAt(i)),
                ),
              ],
            ),
          ),
          Expanded(
            child: shown.isEmpty
                ? const EmptyState(
                    icon: CupertinoIcons.check_mark_circled,
                    title: '这里没有题目',
                    body: '换一个题型看看',
                  )
                : ListView.separated(
                    padding: EdgeInsets.fromLTRB(
                      Tokens.margin(MediaQuery.sizeOf(context).width),
                      6,
                      Tokens.margin(MediaQuery.sizeOf(context).width),
                      40,
                    ),
                    itemCount: shown.length,
                    separatorBuilder: (context, index) =>
                        const SizedBox(height: 12),
                    itemBuilder: (context, i) {
                      final q = shown[i];
                      return QuestionCard(
                        key: ValueKey('${q.id}-$_kind'),
                        q: QuestionView.fromPractice(q),
                        index: i,
                        accent: accent,
                        onAnswered: (ok) =>
                            AppScope.of(context).record(q.id, ok),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}

/// 试卷列表：一门课的所有试卷（标题 / 题量 / 题型分布 / 来源），点进即开始作答。
/// 只有一份试卷的课（如人工智能原理的设计报告题库）直接展示作答页，与网页一致。
class PapersPage extends StatelessWidget {
  const PapersPage({
    super.key,
    required this.courseName,
    required this.accent,
    required this.packages,
  });

  final String courseName;
  final Color accent;
  final List<CoursePackage> packages;

  @override
  Widget build(BuildContext context) {
    final all = packages.expand((p) => p.papers).toList();
    if (all.length == 1) {
      return PracticePage(
        courseId: courseName,
        accent: accent,
        papers: all,
        paper: all.first,
      );
    }
    final dark = AppScope.of(context).darkMode;
    final m = Tokens.margin(MediaQuery.sizeOf(context).width);
    return PageScaffold(
      title: '$courseName · 在线练习',
      accent: accent,
      body: ListView(
        padding: EdgeInsets.fromLTRB(m, 10, m, 100),
        children: [
          Text(
            '共 ${all.length} 份试卷 · ${all.fold<int>(0, (n, p) => n + p.questions.length)} 题',
            style: TextStyle(
              fontSize: 13,
              color: dark ? Colors.white54 : Tokens.inkSoft,
            ),
          ),
          const SizedBox(height: 12),
          for (final paper in all)
            _PaperRow(
              paper: paper,
              accent: accent,
              onTap: () => Navigator.of(context).push(
                CupertinoPageRoute<void>(
                  builder: (_) => PracticePage(
                    courseId: courseName,
                    accent: accent,
                    papers: all,
                    paper: paper,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _PaperRow extends StatelessWidget {
  const _PaperRow({
    required this.paper,
    required this.accent,
    required this.onTap,
  });
  final Paper paper;
  final Color accent;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    final kinds = <String, int>{};
    for (final q in paper.questions) {
      kinds[kindLabel(q.kind)] = (kinds[kindLabel(q.kind)] ?? 0) + 1;
    }
    return GlassPanel(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.fromLTRB(15, 13, 15, 13),
      onTap: onTap,
      accent: accent,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  paper.title,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    height: 1.4,
                    color: dark ? Colors.white : Tokens.ink,
                  ),
                ),
              ),
              Icon(
                CupertinoIcons.chevron_right,
                size: 14,
                color: dark ? Colors.white38 : Tokens.inkFaint,
              ),
            ],
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 6,
            runSpacing: 5,
            children: [
              Pill('${paper.questions.length} 题', color: accent, filled: true),
              ...kinds.entries.map(
                (e) => Pill(
                  '${e.key} ${e.value}',
                  color: dark ? Colors.white54 : Tokens.inkFaint,
                ),
              ),
            ],
          ),
          if (paper.source.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              paper.source,
              style: TextStyle(
                fontSize: 11.5,
                height: 1.5,
                color: dark ? Colors.white38 : Tokens.inkFaint,
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// 章节底栏的左右箭头（普通点击区域，不用 IconButton）
class _NavArrow extends StatelessWidget {
  const _NavArrow({
    required this.icon,
    required this.enabled,
    required this.onTap,
    required this.accent,
  });
  final IconData icon;
  final bool enabled;
  final VoidCallback onTap;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: enabled ? onTap : null,
      child: SizedBox(
        width: 44,
        height: 44,
        child: Icon(
          icon,
          size: 20,
          color: enabled ? accent : accent.withValues(alpha: 0.25),
        ),
      ),
    );
  }
}
