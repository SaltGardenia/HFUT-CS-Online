import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:liquid_glass_widgets/liquid_glass_widgets.dart';

import '../data/content.dart';
import '../data/question_card.dart';
import '../theme/tokens.dart';
import '../widgets/common.dart';

/// 学习通题库页：与网页 QuizHome 对齐 —— 练习设置（章节/数量/题型/顺序）→ 刷题/背题 → 学习数据。
class QuizPage extends StatefulWidget {
  const QuizPage({super.key, required this.slug});

  final String slug;

  @override
  State<QuizPage> createState() => _QuizPageState();
}

class _QuizPageState extends State<QuizPage> {
  static const _accent = Color(0xFFDE2910); // --maogai 家族色

  QuizBank? _bank;
  Object? _error;

  String _chapter = 'all';
  int _count = 20;
  String _kind = 'all';
  bool _shuffle = false;
  bool _wrongOnly = false;

  @override
  void initState() {
    super.initState();
    ContentRepository.instance
        .bank(widget.slug)
        .then((b) {
          if (mounted) setState(() => _bank = b);
        })
        .catchError((Object e) {
          if (mounted) setState(() => _error = e);
        });
  }

  List<BankQuestion> get _pool {
    final bank = _bank;
    if (bank == null) return const [];
    return bank.questions.where((q) {
      if (_chapter != 'all' && q.chapter != _chapter) return false;
      if (_kind != 'all' && q.kind != _kind) return false;
      if (_wrongOnly && AppScope.of(context).lastResult(q.id) != false) {
        return false;
      }
      return true;
    }).toList();
  }

  void _start({required bool memorize}) {
    final all = _pool;
    if (all.isEmpty) return;
    final list = [...all];
    if (_shuffle) list.shuffle();
    final picked = list.take(_count).toList();
    Navigator.of(context).push(
      CupertinoPageRoute<void>(
        builder: (_) => _SessionPage(
          title: memorize ? '背题 · ${_bank!.name}' : '刷题 · ${_bank!.name}',
          questions: picked,
          memorize: memorize,
          accent: _accent,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final dark = app.darkMode;
    final bank = _bank;
    return PageScaffold(
      title: bank?.name ?? '学习通题库',
      accent: _accent,
      body: bank == null
          ? Center(
              child: _error == null
                  ? const CupertinoActivityIndicator(radius: 14)
                  : Text('题库加载失败：$_error'),
            )
          : Builder(
              builder: (context) {
                final chapters = <String>[];
                for (final q in bank.questions) {
                  if (!chapters.contains(q.chapter)) chapters.add(q.chapter);
                }
                final allIds = bank.questions.map((q) => q.id).toList();
                final wrong = app.wrongCount(allIds);
                final answered = app.answeredCount(allIds);
                final pool = _pool;
                return ListView(
                  padding: EdgeInsets.fromLTRB(
                    Tokens.margin(MediaQuery.sizeOf(context).width),
                    10,
                    Tokens.margin(MediaQuery.sizeOf(context).width),
                    120,
                  ),
                  children: [
                    GlassPanel(
                      padding: const EdgeInsets.fromLTRB(18, 18, 18, 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            bank.name,
                            style: TextStyle(
                              fontSize: 21,
                              fontWeight: FontWeight.w800,
                              color: dark ? Colors.white : Tokens.ink,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '学习通题库共 ${bank.questions.length} 题 · 按章节、题型与学习状态组一套练习',
                            style: TextStyle(
                              fontSize: 13,
                              height: 1.6,
                              color: dark ? Colors.white60 : Tokens.inkSoft,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    SectionHeader(title: '开始新的练习', number: 1, accent: _accent),
                    GlassPanel(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _Label('题库章节'),
                          _ChipRow(
                            selected: _chapter,
                            options: [
                              ('all', '全部 ${bank.questions.length} 题'),
                              ...chapters.map(
                                (c) => (
                                  c,
                                  '$c · ${bank.questions.where((q) => q.chapter == c).length}',
                                ),
                              ),
                            ],
                            accent: _accent,
                            onPick: (v) => setState(() => _chapter = v),
                          ),
                          const SizedBox(height: 14),
                          _Label('题目数量'),
                          _ChipRow(
                            selected: '$_count',
                            options: const [
                              ('10', '10 题'),
                              ('20', '20 题'),
                              ('50', '50 题'),
                              ('200', '200 题'),
                            ],
                            accent: _accent,
                            onPick: (v) =>
                                setState(() => _count = int.parse(v)),
                          ),
                          const SizedBox(height: 14),
                          _Label('题目类型'),
                          _ChipRow(
                            selected: _kind,
                            options: const [
                              ('all', '全部'),
                              ('single', '单选'),
                              ('multiple', '多选'),
                              ('judge', '判断'),
                              ('fill', '填空'),
                              ('essay', '简答'),
                            ],
                            accent: _accent,
                            onPick: (v) => setState(() => _kind = v),
                          ),
                          const SizedBox(height: 6),
                          Row(
                            children: [
                              Expanded(
                                child: _GlassToggle(
                                  label: '乱序',
                                  value: _shuffle,
                                  onChanged: (v) =>
                                      setState(() => _shuffle = v),
                                ),
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: _GlassToggle(
                                  label: '只看错题',
                                  value: _wrongOnly,
                                  onChanged: (v) =>
                                      setState(() => _wrongOnly = v),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          GlassButton.custom(
                            width: MediaQuery.sizeOf(context).width,
                            height: 46,
                            onTap: () {
                              if (pool.isNotEmpty) _start(memorize: false);
                            },
                            child: _SolidLabel(
                              label: '开始刷题（${pool.length.clamp(0, _count)} 题）',
                              accent: _accent,
                              icon: CupertinoIcons.play_fill,
                            ),
                          ),
                          const SizedBox(height: 10),
                          SecondaryButton(
                            label: '背题模式（逐题对照答案）',
                            accent: _accent,
                            onTap: pool.isEmpty
                                ? null
                                : () => _start(memorize: true),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    SectionHeader(title: '学习数据', number: 2, accent: _accent),
                    GlassPanel(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      child: Row(
                        children: [
                          _Stat(
                            value: '${bank.questions.length}',
                            label: '总题量',
                          ),
                          _Stat(value: '$answered', label: '已刷'),
                          _Stat(value: '${answered - wrong}', label: '答对'),
                          _Stat(
                            value: '$wrong',
                            label: '错题本',
                            color: Tokens.hot,
                          ),
                        ],
                      ),
                    ),
                  ],
                );
              },
            ),
    );
  }
}

class _Label extends StatelessWidget {
  const _Label(this.text);
  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.w700,
          color: AppScope.of(context).darkMode
              ? Colors.white54
              : Tokens.inkSoft,
        ),
      ),
    );
  }
}

class _ChipRow extends StatelessWidget {
  const _ChipRow({
    required this.selected,
    required this.options,
    required this.accent,
    required this.onPick,
  });
  final String selected;
  final List<(String, String)> options;
  final Color accent;
  final ValueChanged<String> onPick;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    // 短选项（数量 / 题型）走库的玻璃分段控件；章节名太长、条目又多，用胶囊换行
    final fits = options.length <= 6 && options.every((o) => o.$2.length <= 6);
    if (fits) {
      final idx = options.indexWhere((o) => o.$1 == selected);
      return GlassSegmentedControl.scrollable(
        segments: options.map((o) => GlassSegment(label: o.$2)).toList(),
        selectedIndex: idx < 0 ? 0 : idx,
        onSegmentSelected: (i) => onPick(options[i].$1),
      );
    }
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: options.map((o) {
        final on = o.$1 == selected;
        return CupertinoButton(
          padding: EdgeInsets.zero,
          onPressed: () => onPick(o.$1),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
            decoration: BoxDecoration(
              color: on
                  ? accent
                  : (dark ? const Color(0x14FFFFFF) : Colors.white),
              borderRadius: BorderRadius.circular(999),
              border: Border.all(
                color: on
                    ? accent
                    : (dark
                          ? const Color(0x22FFFFFF)
                          : const Color(0x141D1D1F)),
              ),
            ),
            child: Text(
              o.$2,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: on
                    ? onColor(accent)
                    : (dark ? Colors.white70 : Tokens.inkSoft),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}

/// 开关行：标题 + 库的玻璃开关
class _GlassToggle extends StatelessWidget {
  const _GlassToggle({
    required this.label,
    required this.value,
    required this.onChanged,
  });
  final String label;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(
        color: dark ? const Color(0xFF23272F) : Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: dark ? const Color(0x22FFFFFF) : const Color(0x141D1D1F),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: dark ? Colors.white70 : Tokens.ink,
              ),
            ),
          ),
          GlassSwitch(value: value, onChanged: onChanged),
        ],
      ),
    );
  }
}

/// 玻璃按钮里的实底文案（主题色底 → 反白/黑字）
class _SolidLabel extends StatelessWidget {
  const _SolidLabel({
    required this.label,
    required this.accent,
    required this.icon,
  });
  final String label;
  final Color accent;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      height: double.infinity,
      decoration: BoxDecoration(
        color: accent,
        borderRadius: BorderRadius.circular(14),
      ),
      alignment: Alignment.center,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 17, color: onColor(accent)),
          const SizedBox(width: 8),
          Text(
            label,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: onColor(accent),
            ),
          ),
        ],
      ),
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat({required this.value, required this.label, this.color});
  final String value;
  final String label;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Expanded(
      child: Column(
        children: [
          Text(
            value,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w800,
              fontFeatures: const [FontFeature.tabularFigures()],
              color: color ?? (dark ? Colors.white : Tokens.ink),
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(
              fontSize: 11.5,
              color: dark ? Colors.white54 : Tokens.inkFaint,
            ),
          ),
        ],
      ),
    );
  }
}

class SecondaryButton extends StatelessWidget {
  const SecondaryButton({
    super.key,
    required this.label,
    required this.accent,
    required this.onTap,
  });
  final String label;
  final Color accent;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return CupertinoButton(
      padding: EdgeInsets.zero,
      onPressed: onTap,
      child: Container(
        height: 44,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: accent.withValues(alpha: onTap == null ? 0.2 : 0.5),
          ),
          color: dark ? const Color(0x0FFFFFFF) : null,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w700,
            color: onTap == null ? accent.withValues(alpha: 0.4) : accent,
          ),
        ),
      ),
    );
  }
}

/// 一组题目的作答会话：逐题翻页，即时判分，记入错题本。
class _SessionPage extends StatefulWidget {
  const _SessionPage({
    required this.title,
    required this.questions,
    required this.memorize,
    required this.accent,
  });

  final String title;
  final List<BankQuestion> questions;
  final bool memorize;
  final Color accent;

  @override
  State<_SessionPage> createState() => _SessionPageState();
}

class _SessionPageState extends State<_SessionPage> {
  final _controller = PageController();
  int _index = 0;
  int _correct = 0;
  final Set<String> _answered = {};

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return PageScaffold(
      title: widget.title,
      accent: widget.accent,
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Text(
                      '${_index + 1} / ${widget.questions.length}',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: widget.accent,
                      ),
                    ),
                    const Spacer(),
                    if (_answered.isNotEmpty)
                      Text(
                        '答对 $_correct',
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: Tokens.ok,
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                // 自绘进度条（不用 Material 的 LinearProgressIndicator：它常驻动画会拖住渲染）
                ClipRRect(
                  borderRadius: BorderRadius.circular(2),
                  child: SizedBox(
                    height: 3.5,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        ColoredBox(
                          color: widget.accent.withValues(alpha: 0.14),
                        ),
                        FractionallySizedBox(
                          alignment: Alignment.centerLeft,
                          widthFactor: ((_index + 1) / widget.questions.length)
                              .clamp(0.0, 1.0),
                          child: ColoredBox(color: widget.accent),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: PageView.builder(
              controller: _controller,
              itemCount: widget.questions.length,
              onPageChanged: (i) => setState(() => _index = i),
              itemBuilder: (context, i) {
                final item = widget.questions[i];
                return SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                  child: QuestionCard(
                    key: ValueKey(item.id),
                    q: QuestionView.fromBank(item),
                    index: i,
                    accent: widget.accent,
                    showAnswerInitially: widget.memorize,
                    onAnswered: (ok) {
                      AppScope.of(context).record(item.id, ok);
                      if (_answered.add(item.id) && ok) {
                        setState(() => _correct++);
                      }
                    },
                  ),
                );
              },
            ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 10),
              child: Row(
                children: [
                  Expanded(
                    child: SecondaryButton(
                      label: '上一题',
                      accent: widget.accent,
                      onTap: _index == 0
                          ? null
                          : () => _controller.previousPage(
                              duration: const Duration(milliseconds: 260),
                              curve: Curves.easeOut,
                            ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _index == widget.questions.length - 1
                        ? PrimaryButton(
                            label: '完成',
                            accent: widget.accent,
                            icon: CupertinoIcons.check_mark,
                            onTap: () => Navigator.of(context).pop(),
                          )
                        : PrimaryButton(
                            label: '下一题',
                            accent: widget.accent,
                            icon: CupertinoIcons.arrow_right,
                            onTap: () => _controller.nextPage(
                              duration: const Duration(milliseconds: 260),
                              curve: Curves.easeOut,
                            ),
                          ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 题库说明文字里的题目卡片（占位导出给未来「题库速览」复用）
class QuizPoolHint extends StatelessWidget {
  const QuizPoolHint({super.key, required this.count, required this.accent});
  final int count;
  final Color accent;

  @override
  Widget build(BuildContext context) => Pill('$count 题', color: accent);
}
