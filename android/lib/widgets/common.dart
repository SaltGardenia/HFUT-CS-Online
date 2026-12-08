import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../theme/tokens.dart';
import 'nav_button.dart';

/// 全局应用状态：主题色（一课一色）、学习进度、收藏。
class AppScope extends InheritedNotifier<AppState> {
  const AppScope({super.key, required AppState state, required super.child})
    : super(notifier: state);

  static AppState of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<AppScope>()!.notifier!;
}

class AppState extends ChangeNotifier {
  AppState();

  // ── 本地持久化（shared_preferences）：重启后仍有错题本与继续学习 ──────────
  static const _kAnswers = 'answered'; //  题目 id → '1' 答对 / '0' 答错
  static const _kRecent = 'recent_courses';
  static const _kDark = 'dark_mode';

  /// 从磁盘恢复学习记录（首帧之后调用，不阻塞启动）
  Future<void> restore() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _answered
        ..clear()
        ..addEntries(
          prefs
              .getStringList(_kAnswers)
              .orEmpty()
              .map(_decodeAnswer)
              .whereType<MapEntry<String, bool>>(),
        );
      recentCourses
        ..clear()
        ..addAll(prefs.getStringList(_kRecent).orEmpty());
      darkMode = prefs.getBool(_kDark) ?? darkMode;
      notifyListeners();
    } catch (_) {
      // 读不到就按空记录启动，不影响使用
    }
  }

  Future<void> _save() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setStringList(
        _kAnswers,
        _answered.entries.map((e) => '${e.key}=${e.value ? 1 : 0}').toList(),
      );
      await prefs.setStringList(_kRecent, recentCourses);
      await prefs.setBool(_kDark, darkMode);
    } catch (_) {
      // 落盘失败只在下次启动时影响记录恢复，不打断作答
    }
  }

  static MapEntry<String, bool>? _decodeAnswer(String raw) {
    final i = raw.lastIndexOf('=');
    if (i <= 0) return null;
    return MapEntry(raw.substring(0, i), raw.substring(i + 1) == '1');
  }

  // 学习记录：题目 id → 最近一次是否答对（错题本 = 值为 false 的题）
  final Map<String, bool> _answered = {};

  /// 最近练习过的课程 id（首页「继续学习」）
  final List<String> recentCourses = [];

  bool darkMode = false;

  bool? lastResult(String id) => _answered[id];

  int wrongCount(Iterable<String> ids) =>
      ids.where((id) => _answered[id] == false).length;

  int answeredCount(Iterable<String> ids) =>
      ids.where((id) => _answered.containsKey(id)).length;

  void record(String id, bool correct) {
    _answered[id] = correct;
    _save();
    notifyListeners();
  }

  void markRecent(String courseId) {
    recentCourses.remove(courseId);
    recentCourses.insert(0, courseId);
    if (recentCourses.length > 4) recentCourses.removeLast();
    _save();
    notifyListeners();
  }

  void toggleDark() {
    darkMode = !darkMode;
    _save();
    notifyListeners();
  }
}

/// 统一的页面容器：玻璃底栏 + 大标题导航栏 + 底色。
/// 所有页面都用 GlassScaffold，保证玻璃条、安全区、滚动边缘行为一致。
extension _OrEmpty on List<String>? {
  List<String> orEmpty() => this ?? const [];
}

class PageScaffold extends StatelessWidget {
  const PageScaffold({
    super.key,
    required this.title,
    required this.body,
    this.accent = Tokens.fallbackAccent,
    this.actions = const [],
    this.bottom,
    this.largeTitle,
    this.leading,
    this.backButton = true,
    this.topInset = 0,
  });

  final String title;
  final Widget body;
  final Color accent;
  final List<Widget> actions;
  final Widget? bottom;
  final Widget? largeTitle;
  final Widget? leading;
  final bool backButton;

  /// 页面自己再留出一点顶部空白（首页没有导航标题行、只有浮动的深浅色按钮时用）
  final double topInset;

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final dark = app.darkMode;
    final top = MediaQuery.paddingOf(context).top;
    final nav = _NavHeader(
      title: title,
      actions: actions,
      dark: dark,
      showBack: backButton,
      leading: leading,
    );
    final gradient = dark
        ? const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF101114), Color(0xFF16181D)],
          )
        : const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFFF7F8FA), Color(0xFFEFF2F6)],
          );

    // 背景：渐变 + 两枚光晕（网页首页的 bg-grid 观感）
    final background = Stack(
      fit: StackFit.expand,
      children: [
        DecoratedBox(decoration: BoxDecoration(gradient: gradient)),
        Positioned(
          left: -80,
          top: -60,
          child: _Glow(color: accent.withValues(alpha: 0.16), size: 260),
        ),
        Positioned(
          right: -70,
          top: 120,
          child: _Glow(color: Tokens.glowB.withValues(alpha: 0.14), size: 220),
        ),
      ],
    );

    // 导航行自己画在内容之上：状态栏让给系统，下面 46dp 是玻璃导航行。
    // 不用 GlassScaffold 的 header——它会把内容画到状态栏区域上。
    return Scaffold(
      backgroundColor: Colors.transparent,
      extendBody: true,
      body: Stack(
        children: [
          Positioned.fill(child: background),
          Positioned.fill(
            child: Padding(
              padding: EdgeInsets.only(top: top + _kNavHeight + topInset),
              child: body,
            ),
          ),
          Positioned(
            left: 0,
            right: 0,
            top: 0,
            child: Column(
              children: [
                SizedBox(
                  height: top,
                  child: ColoredBox(
                    color: dark
                        ? const Color(0xFF101114)
                        : const Color(0xFFF7F8FA),
                  ),
                ),
                nav,
              ],
            ),
          ),
        ],
      ),
      // 底栏直接浮在内容上方（内容自己留底部空白），不额外包白底，
      // 否则会把正文压成一块实心面板
      bottomNavigationBar: bottom,
    );
  }
}

/// 导航行：状态栏之下（由 GlassScaffold 的 appBarHeight 让出）48dp，
/// 左侧返回（玻璃圆钮）或自定义前置，中间标题，右侧操作。
const double _kNavHeight = 46;

class _NavHeader extends StatelessWidget {
  const _NavHeader({
    required this.title,
    required this.actions,
    required this.dark,
    required this.showBack,
    this.leading,
  });

  final String title;
  final List<Widget> actions;
  final bool dark;
  final bool showBack;
  final Widget? leading;

  @override
  Widget build(BuildContext context) {
    final canPop = Navigator.of(context).canPop();
    final back = leading ?? NavBackButton();

    return Container(
      height: _kNavHeight,
      padding: const EdgeInsets.symmetric(horizontal: 10),
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: dark ? const Color(0xF215171B) : const Color(0xF7FFFFFF),
        border: Border(
          bottom: BorderSide(
            color: dark ? const Color(0x1FFFFFFF) : const Color(0x0D1D1D1F),
          ),
        ),
      ),
      child: Row(
        children: [
          if (showBack && canPop) back else const SizedBox(width: 40),
          Expanded(
            child: Text(
              title,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: dark ? Colors.white : Tokens.ink,
              ),
            ),
          ),
          // 操作区：没有操作时用等宽占位，保证标题居中
          if (actions.isEmpty) const SizedBox(width: 40) else actions.first,
        ],
      ),
    );
  }
}

class _Glow extends StatelessWidget {
  const _Glow({required this.color, required this.size});
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: RadialGradient(colors: [color, color.withValues(alpha: 0)]),
        ),
      ),
    );
  }
}

/// 卡片：网页 .card 的对应物（白底 + 极细描边 + 轻阴影）。
///
/// 列表与正文用「纯净实底」保证长文可读；真正浮在内容之上的控件（分段、按钮、
/// 开关、搜索、底栏）直接用 liquid_glass_widgets 的对应组件。
class GlassPanel extends StatelessWidget {
  const GlassPanel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.onTap,
    this.accent,
    this.radius = Tokens.radiusCard,
    this.margin,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry? margin;
  final VoidCallback? onTap;
  final Color? accent;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final dark = app.darkMode;
    final content = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: dark ? const Color(0xFF1B1E24) : Colors.white,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(
          color: dark ? const Color(0x22FFFFFF) : const Color(0x0F1D1D1F),
        ),
        boxShadow: [
          BoxShadow(
            color: (dark ? Colors.black : const Color(0xFF1D1D1F)).withValues(
              alpha: dark ? 0.35 : 0.05,
            ),
            blurRadius: 18,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: child,
    );
    return Padding(
      padding: margin ?? EdgeInsets.zero,
      child: onTap == null
          ? content
          : Material(
              type: MaterialType.transparency,
              child: InkWell(
                borderRadius: BorderRadius.circular(radius),
                splashColor: (accent ?? Tokens.blue).withValues(alpha: 0.10),
                highlightColor: (accent ?? Tokens.blue).withValues(alpha: 0.06),
                onTap: onTap,
                child: content,
              ),
            ),
    );
  }
}

/// 区块标题（网页 <h2>）：序号 + 标题 + 可选右侧动作
class SectionHeader extends StatelessWidget {
  const SectionHeader({
    super.key,
    required this.title,
    this.number,
    this.trailing,
    this.accent = Tokens.blue,
  });

  final String title;
  final int? number;
  final Widget? trailing;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Padding(
      padding: const EdgeInsets.fromLTRB(4, 0, 4, 10),
      child: Row(
        children: [
          if (number != null) ...[
            Container(
              width: 22,
              height: 22,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: accent.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(7),
              ),
              child: Text(
                '$number',
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: accent,
                ),
              ),
            ),
            const SizedBox(width: 9),
          ],
          Expanded(
            child: Text(
              title,
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.1,
                color: dark ? Colors.white : Tokens.ink,
              ),
            ),
          ),
          ?trailing,
        ],
      ),
    );
  }
}

/// 小号状态胶囊（「已上线」「N 题」「N 章」）
class Pill extends StatelessWidget {
  const Pill(
    this.text, {
    super.key,
    this.color = Tokens.inkSoft,
    this.filled = false,
    this.icon,
  });

  final String text;
  final Color color;
  final bool filled;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: filled
            ? color.withValues(alpha: 0.12)
            : (AppScope.of(context).darkMode
                  ? const Color(0x1AFFFFFF)
                  : const Color(0x0D1D1D1F)),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 12, color: color),
            const SizedBox(width: 4),
          ],
          Text(
            text,
            style: TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

/// 统一的主按钮（玻璃实底主题色）
class PrimaryButton extends StatelessWidget {
  const PrimaryButton({
    super.key,
    required this.label,
    required this.onTap,
    required this.accent,
    this.icon,
  });

  final String label;
  final VoidCallback? onTap;
  final Color accent;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final enabled = onTap != null;
    return CupertinoButton(
      padding: EdgeInsets.zero,
      onPressed: onTap,
      child: Container(
        height: 46,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: enabled ? accent : accent.withValues(alpha: 0.35),
          borderRadius: BorderRadius.circular(14),
          boxShadow: enabled
              ? [
                  BoxShadow(
                    color: accent.withValues(alpha: 0.28),
                    blurRadius: 16,
                    offset: const Offset(0, 6),
                  ),
                ]
              : null,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              Icon(icon, size: 17, color: onColor(accent)),
              const SizedBox(width: 8),
            ],
            Text(
              label,
              style: TextStyle(
                fontSize: 15.5,
                fontWeight: FontWeight.w700,
                color: onColor(accent),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 空状态（网页的诚实空态：没有就直说没有）
class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    this.body,
  });

  final IconData icon;
  final String title;
  final String? body;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 48),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 34,
              color: dark ? const Color(0xFF6E7480) : Tokens.inkFaint,
            ),
            const SizedBox(height: 12),
            Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 15.5,
                fontWeight: FontWeight.w600,
                color: dark ? Colors.white70 : Tokens.inkSoft,
              ),
            ),
            if (body != null) ...[
              const SizedBox(height: 6),
              Text(
                body!,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 13,
                  height: 1.6,
                  color: dark ? const Color(0xFF8A8F98) : Tokens.inkFaint,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
