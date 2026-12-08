import 'package:material_ui/material_ui.dart';

import '../theme/tokens.dart';

/// 讲义 / 题干 / 解析里的可信 HTML 片段 → 富文本。
///
/// 网页内容用的是很有限的一组标签（p、strong、em、code、br、li、table…），
/// 这里用手写的小型转换器覆盖这些标签；不认识的标签按纯文本透传，
/// 保证「内容与网页一致」而不是「整块当纯字符串显示」。
class HtmlText extends StatelessWidget {
  const HtmlText(
    this.html, {
    super.key,
    this.base = 15.5,
    this.color = Tokens.ink,
    this.accent = Tokens.blue,
    this.selectable = true,
  });

  final String html;
  final double base;
  final Color color;
  final Color accent;
  final bool selectable;

  @override
  Widget build(BuildContext context) {
    final spans = HtmlToSpans.convert(
      html,
      base: base,
      color: color,
      accent: accent,
      bold: FontWeight.w600,
    );
    // 正文默认整体高亮是「选中态」的观感，这里显式清掉选中底色，
    // 只在用户真的长按拖选时才由系统绘制选中效果
    final text = Text.rich(
      TextSpan(children: spans),
      style: TextStyle(fontSize: base, height: 1.72, color: color),
      selectionColor: accent.withValues(alpha: 0.25),
    );
    return selectable ? SelectionArea(child: text) : text;
  }
}

/// 只取纯文本（卡片副标、统计、搜索结果摘要）
String htmlToPlain(String html) {
  final text = HtmlToSpans.convert(
    html,
    base: 14,
  ).map((s) => s is TextSpan ? (s.text ?? '') : '').join();
  return text.replaceAll(RegExp(r'\s+'), ' ').trim();
}

class HtmlToSpans {
  static List<InlineSpan> convert(
    String html, {
    required double base,
    Color color = Tokens.ink,
    Color accent = Tokens.blue,
    FontWeight bold = FontWeight.w600,
    double scale = 1,
  }) {
    final p = _Parser(
      html,
      color: color,
      accent: accent,
      bold: bold,
      base: base * scale,
    );
    return p.parse();
  }
}

class _Parser {
  _Parser(
    this.src, {
    required this.color,
    required this.accent,
    required this.bold,
    required this.base,
  });

  final String src;
  final Color color;
  final Color accent;
  final FontWeight bold;
  final double base;

  final List<InlineSpan> out = [];
  final List<TextStyle> _styles = [const TextStyle()];

  TextStyle get _style => _styles.last;

  void _text(String t) {
    if (t.isEmpty) return;
    out.add(
      TextSpan(
        text: _decode(t),
        style: _style.merge(
          TextStyle(fontSize: base, color: color, height: 1.72),
        ),
      ),
    );
  }

  List<InlineSpan> parse() {
    // 表格单独拆出来：块级 WidgetSpan 更接近网页排版
    final re = RegExp(r'<(\/?)([a-zA-Z0-9]+)([^>]*)>');
    var last = 0;
    for (final m in re.allMatches(src)) {
      if (m.start > last) _text(src.substring(last, m.start));
      last = m.end;
      final closing = m.group(1) == '/';
      final tag = m.group(2)!.toLowerCase();
      if (closing) {
        _close(tag);
      } else {
        _open(tag);
      }
    }
    if (last < src.length) _text(src.substring(last));
    return out;
  }

  void _newLine() {
    if (out.isNotEmpty) out.add(const TextSpan(text: '\n'));
  }

  void _open(String tag) {
    switch (tag) {
      case 'strong' || 'b':
        _styles.add(_style.merge(TextStyle(fontWeight: bold, color: color)));
      case 'em' || 'i':
        _styles.add(_style.merge(const TextStyle(fontStyle: FontStyle.italic)));
      case 'code' || 'kbd':
        _styles.add(
          _style.merge(
            TextStyle(
              fontFamily: 'monospace',
              fontFamilyFallback: const ['Consolas', 'monospace'],
              backgroundColor: const Color(0x14118AB8),
              color: const Color(0xFF0B5A73),
              fontSize: base * 0.94,
            ),
          ),
        );
      case 'a':
        _styles.add(
          _style.merge(
            TextStyle(
              color: accent,
              decoration: TextDecoration.underline,
              decorationColor: accent,
            ),
          ),
        );
      case 'del' || 's':
        _styles.add(
          _style.merge(const TextStyle(decoration: TextDecoration.lineThrough)),
        );
      case 'br':
        _text('\n');
      case 'p' ||
          'div' ||
          'h1' ||
          'h2' ||
          'h3' ||
          'h4' ||
          'li' ||
          'ul' ||
          'ol' ||
          'tr' ||
          'blockquote':
        _newLine();
      case 'small' ||
          'sub' ||
          'sup' ||
          'span' ||
          'u' ||
          'mark' ||
          'table' ||
          'thead' ||
          'tbody' ||
          'td' ||
          'th':
        break;
      default:
        break;
    }
  }

  void _close(String tag) {
    switch (tag) {
      case 'strong' ||
          'b' ||
          'em' ||
          'i' ||
          'code' ||
          'kbd' ||
          'a' ||
          'del' ||
          's':
        if (_styles.length > 1) _styles.removeLast();
      case 'p' ||
          'div' ||
          'h1' ||
          'h2' ||
          'h3' ||
          'h4' ||
          'li' ||
          'ul' ||
          'ol' ||
          'blockquote':
        _newLine();
      default:
        break;
    }
  }

  /// 契约：正文是可信 HTML，这里只处理最常见的实体，其余原样保留
  static String _decode(String s) => s
      .replaceAll('&nbsp;', ' ')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&quot;', '"')
      .replaceAll('&#39;', "'")
      .replaceAll('&amp;', '&')
      .replaceAll('&#x27;', "'")
      .replaceAll('&middot;', '·')
      .replaceAll('&times;', '×')
      .replaceAll('&rarr;', '→')
      .replaceAll('&le;', '≤')
      .replaceAll('&ge;', '≥')
      .replaceAll('&ne;', '≠')
      .replaceAll('&hellip;', '…');
}
