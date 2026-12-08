import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:liquid_glass_widgets/liquid_glass_widgets.dart';

import '../data/content.dart';
import '../theme/tokens.dart';
import '../widgets/common.dart';
import 'course_page.dart';
import 'quiz_page.dart';

/// 首页：与网页 CourseHubPage 对齐 —— 站名 / 导语 / 馆藏账目 / 学习通题库 / 按学期分组的课程卡。
class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  IndexData? _index;
  Object? _error;

  @override
  void initState() {
    super.initState();
    ContentRepository.instance
        .index()
        .then((v) {
          if (mounted) setState(() => _index = v);
        })
        .catchError((Object e) {
          if (mounted) setState(() => _error = e);
        });
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final accent = Tokens.blue;
    return PageScaffold(
      title: '',
      backButton: false,
      accent: accent,
      actions: [
        GlassButton(
          icon: Icon(
            app.darkMode ? CupertinoIcons.sun_max : CupertinoIcons.moon_stars,
            size: 19,
            color: app.darkMode ? Colors.white : Tokens.inkSoft,
          ),
          width: 40,
          height: 40,
          label: app.darkMode ? '切换浅色' : '切换深色',
          onTap: app.toggleDark,
        ),
      ],
      body: _index == null
          ? Center(
              child: _error == null
                  ? const CupertinoActivityIndicator(radius: 14)
                  : Text('内容加载失败：$_error'),
            )
          : _Body(index: _index!),
    );
  }
}

class _Body extends StatelessWidget {
  const _Body({required this.index});
  final IndexData index;

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final dark = app.darkMode;
    final m = Tokens.margin(MediaQuery.sizeOf(context).width);
    // 按学期分组（与网页 sections 顺序一致）
    final groups = <String, List<CourseCard>>{};
    for (final c in index.courses) {
      groups.putIfAbsent(c.semester, () => []).add(c);
    }
    final recent = index.courses
        .where((c) => app.recentCourses.contains(c.id) && c.hasContent)
        .toList();

    return ListView(
      padding: EdgeInsets.fromLTRB(m, 8, m, 120),
      children: [
        _Hero(index: index),
        if (recent.isNotEmpty) ...[
          const SizedBox(height: 22),
          const SectionHeader(title: '继续学习'),
          ...recent.map(
            (c) => _CourseTile(card: c, onTap: () => _openCourse(context, c)),
          ),
        ],
        const SizedBox(height: 24),
        const SectionHeader(title: '学习通题库'),
        GlassPanel(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Column(
            children: [
              for (var i = 0; i < index.quizzes.length; i++) ...[
                if (i > 0)
                  Divider(
                    height: 1,
                    thickness: 1,
                    color: dark ? const Color(0x14FFFFFF) : Tokens.line,
                  ),
                _QuizRow(card: index.quizzes[i]),
              ],
            ],
          ),
        ),
        for (final entry in groups.entries) ...[
          const SizedBox(height: 24),
          SectionHeader(title: entry.key),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: entry.value
                .map(
                  (c) => _CourseGridTile(
                    card: c,
                    onTap: () => _openCourse(context, c),
                  ),
                )
                .toList(),
          ),
        ],
        const SizedBox(height: 28),
        Center(
          child: Text(
            '© HFUT-CS-Online · 内容来自开源仓库',
            style: TextStyle(
              fontSize: 11.5,
              color: dark ? Colors.white38 : Tokens.inkFaint,
            ),
          ),
        ),
      ],
    );
  }

  void _openCourse(BuildContext context, CourseCard card) {
    AppScope.of(context).markRecent(card.id);
    Navigator.of(context).push(
      CupertinoPageRoute<void>(
        builder: (_) => CoursePage(id: card.id, card: card),
      ),
    );
  }
}

class _Hero extends StatelessWidget {
  const _Hero({required this.index});
  final IndexData index;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return GlassPanel(
      padding: const EdgeInsets.fromLTRB(20, 22, 20, 18),
      margin: const EdgeInsets.only(top: 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            index.site.name,
            style: TextStyle(
              fontSize: 30,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.6,
              color: dark ? Colors.white : Tokens.ink,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            index.site.sub,
            style: TextStyle(
              fontSize: 14,
              height: 1.6,
              color: dark ? Colors.white60 : Tokens.inkSoft,
            ),
          ),
          const SizedBox(height: 18),
          // 馆藏账目：标签左、虚点、数字右对齐（网页 .hub-stat）
          _Ledger(
            rows: [
              ('学期', '${index.stats.semesters}'),
              ('门课程', '${index.stats.courses}'),
              ('份文件', '${index.stats.files}'),
              ('份课件', '${index.stats.courseware}'),
              ('份试题', '${index.stats.exams}'),
              (
                '在线题目',
                '${index.courses.fold<int>(0, (n, c) => n + c.questions) + index.quizzes.fold<int>(0, (n, q) => n + q.count)}',
              ),
            ],
            dark: dark,
          ),
        ],
      ),
    );
  }
}

class _Ledger extends StatelessWidget {
  const _Ledger({required this.rows, required this.dark});
  final List<(String, String)> rows;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final line = dark ? const Color(0x33FFFFFF) : const Color(0x331D1D1F);
    return Column(
      children: [
        for (final (k, v) in rows)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Row(
              children: [
                Text(
                  k,
                  style: TextStyle(
                    fontSize: 13.5,
                    color: dark ? Colors.white60 : Tokens.inkSoft,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: LayoutBuilder(
                    builder: (_, c) => CustomPaint(
                      size: Size(c.maxWidth, 1),
                      painter: _DottedLine(color: line),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  v,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    fontFeatures: const [FontFeature.tabularFigures()],
                    color: dark ? Colors.white : Tokens.ink,
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

class _DottedLine extends CustomPainter {
  _DottedLine({required this.color});
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..strokeWidth = 1.2;
    for (double x = 0; x < size.width; x += 5) {
      canvas.drawLine(Offset(x, 0), Offset(x + 2, 0), p);
    }
  }

  @override
  bool shouldRepaint(covariant _DottedLine old) => old.color != color;
}

class _QuizRow extends StatelessWidget {
  const _QuizRow({required this.card});
  final QuizCard card;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Semantics(
      button: true,
      container: true,
      excludeSemantics: true,
      label: '题库课程 ${card.name}',
      child: CupertinoButton(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
        onPressed: () => Navigator.of(context).push(
          CupertinoPageRoute<void>(builder: (_) => QuizPage(slug: card.slug)),
        ),
        child: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                color: const Color(0xFFDE2910).withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(9),
              ),
              child: const Icon(
                CupertinoIcons.book_solid,
                size: 15,
                color: Color(0xFFDE2910),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                card.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: dark ? Colors.white : Tokens.ink,
                ),
              ),
            ),
            Pill('${card.count} 题', color: const Color(0xFFDE2910)),
            const SizedBox(width: 6),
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

class _CourseTile extends StatelessWidget {
  const _CourseTile({required this.card, required this.onTap});
  final CourseCard card;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GlassPanel(
      margin: const EdgeInsets.only(bottom: 10),
      onTap: onTap,
      accent: parseHex(card.accent),
      child: _CourseTileInner(card: card),
    );
  }
}

class _CourseTileInner extends StatelessWidget {
  const _CourseTileInner({required this.card});
  final CourseCard card;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Row(
      children: [
        Container(
          width: 4,
          height: 40,
          decoration: BoxDecoration(
            color: parseHex(card.accent),
            borderRadius: BorderRadius.circular(2),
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
                  fontSize: 15.5,
                  fontWeight: FontWeight.w700,
                  color: dark ? Colors.white : Tokens.ink,
                ),
              ),
              const SizedBox(height: 3),
              Text(
                card.source,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 12.5,
                  height: 1.5,
                  color: dark ? Colors.white54 : Tokens.inkSoft,
                ),
              ),
            ],
          ),
        ),
        Icon(
          CupertinoIcons.chevron_right,
          size: 15,
          color: dark ? Colors.white38 : Tokens.inkFaint,
        ),
      ],
    );
  }
}

/// 课程卡：主题色竖条 + 名称 + 资料概况（网页 CourseTile）
class _CourseGridTile extends StatelessWidget {
  const _CourseGridTile({required this.card, required this.onTap});
  final CourseCard card;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    final accent = parseHex(card.accent);
    return LayoutBuilder(
      builder: (context, c) {
        final width = (c.maxWidth - 10) / 2;
        return SizedBox(
          width: width,
          child: MergeSemantics(
            child: Semantics(
              button: true,
              container: true,
              excludeSemantics: true,
              label: '课程 ${card.name}',
              child: GlassPanel(
                padding: const EdgeInsets.fromLTRB(14, 13, 14, 13),
                onTap: onTap,
                accent: accent,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            card.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: dark ? Colors.white : Tokens.ink,
                            ),
                          ),
                        ),
                        if (!card.hasContent)
                          Icon(
                            CupertinoIcons.doc,
                            size: 13,
                            color: dark ? Colors.white38 : Tokens.inkFaint,
                          ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      card.source,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 11.5,
                        height: 1.45,
                        color: dark ? Colors.white54 : Tokens.inkSoft,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 5,
                      runSpacing: 5,
                      children: [
                        if (card.chapters > 0)
                          Pill('${card.chapters} 章', color: accent),
                        if (card.questions > 0)
                          Pill('${card.questions} 题', color: accent),
                        if (!card.hasContent)
                          Pill(
                            '资料附件',
                            color: dark ? Colors.white38 : Tokens.inkFaint,
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}
