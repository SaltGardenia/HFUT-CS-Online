import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';

import '../theme/tokens.dart';
import '../widgets/common.dart';
import '../widgets/html_text.dart';
import 'content.dart';

/// 一道题的统一视图模型：把两套数据契约（课程练习卷 / 学习通题库）的答案格式归一。
class QuestionView {
  QuestionView({
    required this.id,
    required this.kind,
    required this.question,
    required this.options,
    required this.answer,
    required this.explanation,
    required this.correct,
    this.tags = const [],
    this.label,
    this.revealOnly = false,
  });

  final String id;
  final String kind;
  final String question;
  final List<String> options;
  final String answer;
  final String explanation;
  final Set<int> correct;
  final List<String> tags;
  final String? label;
  final bool revealOnly;

  factory QuestionView.fromPractice(
    Question q, {
    List<String> kindLabels = const [],
  }) {
    return QuestionView(
      id: q.id,
      kind: q.kind,
      question: q.question,
      options: q.options ?? [],
      answer: q.answer,
      explanation: q.explanation,
      correct: q.correctIndexes,
      tags: q.tags.map((t) => t.text).where((t) => t.isNotEmpty).toList(),
      label: q.label,
      revealOnly: q.revealOnly,
    );
  }

  factory QuestionView.fromBank(BankQuestion q) {
    return QuestionView(
      id: q.id,
      kind: q.kind,
      question: q.question,
      options: q.options.isEmpty && q.kind == 'judge'
          ? const ['正确', '错误']
          : q.options,
      answer: q.answerText,
      explanation: q.explanation,
      correct: q.correctIndexes,
    );
  }

  bool get isChoice =>
      kind == 'single' ||
      kind == 'multi' ||
      kind == 'judge' ||
      kind == 'multiple';
  bool get isMultiChoice => kind == 'multi' || kind == 'multiple';

  /// 客观题判分；填空/简答只看答案
  bool? judge(Set<int> picked) {
    if (!isChoice) return null;
    return picked.length == correct.length && picked.containsAll(correct);
  }
}

/// 题目卡片：题干 + 选项 + 判分/核对答案（网页 .qcard 的移动端形态）
class QuestionCard extends StatefulWidget {
  const QuestionCard({
    super.key,
    required this.q,
    required this.index,
    required this.accent,
    this.onAnswered,
    this.showAnswerInitially = false,
  });

  final QuestionView q;
  final int index;
  final Color accent;

  /// 提交（或核对）时回调，用于统计与错题本
  final void Function(bool correct)? onAnswered;
  final bool showAnswerInitially;

  @override
  State<QuestionCard> createState() => _QuestionCardState();
}

class _QuestionCardState extends State<QuestionCard> {
  final Set<int> _picked = {};
  bool _submitted = false;

  QuestionView get q => widget.q;
  bool get _revealed => _submitted || widget.showAnswerInitially;

  bool? get _result => q.judge(_picked);

  void _submit() {
    if (_picked.isEmpty) return;
    setState(() => _submitted = true);
    widget.onAnswered?.call(_result ?? false);
  }

  void _revealOnly() {
    setState(() => _submitted = true);
    widget.onAnswered?.call(true);
  }

  void _reset() => setState(() {
    _submitted = false;
    _picked.clear();
  });

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    final result = _result;
    // 题干与解析用 SelectArea 呈现，整卡给一个可定位的语义标签（走查/读屏都能按名字找到）
    return Semantics(
      container: true,
      label: '题目 ${widget.index + 1}',
      child: GlassPanel(
        accent: widget.accent,
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 头部：题号 + 题型 + 标签
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: widget.accent.withValues(alpha: 0.13),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    q.label ?? '第 ${widget.index + 1} 题',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: widget.accent,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Pill(
                  kindLabel(q.kind),
                  color: dark ? Colors.white60 : Tokens.inkFaint,
                ),
                const Spacer(),
                if (_revealed && result != null) _ResultBadge(correct: result),
              ],
            ),
            const SizedBox(height: 10),
            HtmlText(q.question, base: 15.5, accent: widget.accent),
            if (q.options.isNotEmpty) ...[
              const SizedBox(height: 8),
              ...List.generate(q.options.length, (i) {
                final letter = String.fromCharCode(65 + i);
                final correct = q.correct.contains(i);
                final picked = _picked.contains(i);
                return _OptionTile(
                  letter: letter,
                  text: q.options[i],
                  picked: picked,
                  correct: _revealed ? correct : null,
                  multi: q.isMultiChoice,
                  accent: widget.accent,
                  onTap: _revealed
                      ? null
                      : () => setState(() {
                          if (q.isMultiChoice) {
                            picked ? _picked.remove(i) : _picked.add(i);
                          } else {
                            _picked
                              ..clear()
                              ..add(i);
                            // 单选立即判分（网页交互一致）
                            _submit();
                            if (!q.isMultiChoice) {}
                          }
                        }),
                );
              }),
            ],
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: !_revealed
                      ? Align(
                          alignment: Alignment.centerLeft,
                          child: CupertinoButton(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 14,
                              vertical: 6,
                            ),
                            // 选择题用主题色实底「提交答案」；填空/解答只是核对答案，用线框，免得满屏实心块
                            color: q.isChoice
                                ? widget.accent
                                : Colors.transparent,
                            borderRadius: BorderRadius.circular(12),
                            onPressed: q.isChoice
                                ? (_picked.isEmpty ? null : _submit)
                                : _revealOnly,
                            child: Text(
                              q.isChoice ? '提交答案' : '查看参考答案',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: q.isChoice
                                    ? onColor(widget.accent)
                                    : widget.accent,
                                decoration: q.isChoice
                                    ? null
                                    : TextDecoration.underline,
                                decorationColor: widget.accent.withValues(
                                  alpha: 0.5,
                                ),
                              ),
                            ),
                          ),
                        )
                      : CupertinoButton(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 6,
                          ),
                          onPressed: _reset,
                          child: Text(
                            '重做',
                            style: TextStyle(
                              fontSize: 13.5,
                              color: widget.accent,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                ),
                if (q.tags.isNotEmpty)
                  Flexible(
                    child: Wrap(
                      alignment: WrapAlignment.end,
                      spacing: 6,
                      children: q.tags
                          .take(3)
                          .map(
                            (t) => Pill(t, color: widget.accent, filled: true),
                          )
                          .toList(),
                    ),
                  ),
              ],
            ),
            if (_revealed) ...[
              const Divider(height: 22, thickness: 1),
              _AnswerBlock(q: q, accent: widget.accent),
            ],
          ],
        ),
      ),
    );
  }
}

class _ResultBadge extends StatelessWidget {
  const _ResultBadge({required this.correct});
  final bool correct;

  @override
  Widget build(BuildContext context) {
    final c = correct ? Tokens.ok : Tokens.hot;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(
          correct
              ? CupertinoIcons.check_mark_circled_solid
              : CupertinoIcons.xmark_circle_fill,
          size: 15,
          color: c,
        ),
        const SizedBox(width: 4),
        Text(
          correct ? '答对' : '答错',
          style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: c),
        ),
      ],
    );
  }
}

class _OptionTile extends StatelessWidget {
  const _OptionTile({
    required this.letter,
    required this.text,
    required this.picked,
    required this.correct,
    required this.multi,
    required this.accent,
    required this.onTap,
  });

  final String letter;
  final String text;
  final bool picked;
  final bool? correct;
  final bool multi;
  final Color accent;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    Color border = dark ? const Color(0x22FFFFFF) : const Color(0x141D1D1F);
    Color fill = dark ? const Color(0x14FFFFFF) : const Color(0x07000000);
    Color inkCol = dark ? Colors.white : Tokens.ink;
    if (correct == true) {
      border = Tokens.ok;
      fill = Tokens.ok.withValues(alpha: 0.10);
    } else if (correct == false && picked) {
      border = Tokens.hot;
      fill = Tokens.hot.withValues(alpha: 0.08);
    } else if (picked) {
      border = accent;
      fill = accent.withValues(alpha: 0.10);
    }
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Semantics(
        button: true,
        label: '选项 $letter',
        child: GestureDetector(
          onTap: onTap,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 160),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
            decoration: BoxDecoration(
              color: fill,
              borderRadius: BorderRadius.circular(13),
              border: Border.all(color: border, width: 1.2),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 22,
                  height: 22,
                  margin: const EdgeInsets.only(top: 1),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: multi ? BoxShape.rectangle : BoxShape.circle,
                    borderRadius: multi ? BorderRadius.circular(6) : null,
                    color: picked || correct == true
                        ? (correct == false && picked
                              ? Tokens.hot
                              : (correct == true ? Tokens.ok : accent))
                        : Colors.transparent,
                    border: Border.all(
                      color:
                          border ==
                              (dark
                                  ? const Color(0x22FFFFFF)
                                  : const Color(0x141D1D1F))
                          ? (dark ? const Color(0x44FFFFFF) : Tokens.inkFaint)
                          : border,
                      width: 1.3,
                    ),
                  ),
                  child: picked || correct == true
                      ? Icon(
                          CupertinoIcons.check_mark,
                          size: 13,
                          color: Colors.white,
                        )
                      : null,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: HtmlText(
                    '$letter. $text',
                    base: 14.5,
                    color: inkCol,
                    accent: accent,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 答案与解析（展开后显示，与网页 .qanswer 一致）
class _AnswerBlock extends StatelessWidget {
  const _AnswerBlock({required this.q, required this.accent});
  final QuestionView q;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    final answerText = q.isChoice
        ? q.correct.map((i) => String.fromCharCode(65 + i)).join('、')
        : q.answer.isEmpty
        ? '（原题未附答案）'
        : q.answer;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(CupertinoIcons.doc_text, size: 14, color: accent),
            const SizedBox(width: 6),
            Text(
              '答案',
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: accent,
              ),
            ),
          ],
        ),
        const SizedBox(height: 4),
        Text(
          answerText,
          style: TextStyle(
            fontSize: 14.5,
            fontWeight: FontWeight.w600,
            color: dark ? Colors.white : Tokens.ink,
            height: 1.6,
          ),
        ),
        if (q.explanation.trim().isNotEmpty) ...[
          const SizedBox(height: 10),
          Row(
            children: [
              Icon(
                CupertinoIcons.lightbulb,
                size: 14,
                color: dark ? Colors.white54 : Tokens.inkFaint,
              ),
              const SizedBox(width: 6),
              Text(
                '解析',
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: dark ? Colors.white54 : Tokens.inkSoft,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          HtmlText(
            q.explanation,
            base: 14,
            color: dark ? Colors.white70 : Tokens.inkSoft,
            accent: accent,
          ),
        ],
      ],
    );
  }
}

String kindLabel(String kind) => switch (kind) {
  'single' => '单选',
  'multi' || 'multiple' => '多选',
  'judge' => '判断',
  'fill' => '填空',
  'essay' => '解答',
  _ => '题目',
};
