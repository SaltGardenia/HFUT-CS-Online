import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';

import '../theme/tokens.dart';
import '../widgets/common.dart';

/// 导航行右侧的玻璃圆钮。
///
/// 导航行只有 46dp 高，库的 GlassButton 会各自浮起一层高光玻璃、容易溢出到状态栏上；
/// 这里用 GlassContainer（同一套玻璃着色，但不做浮动/拉伸），尺寸严格落在导航行内。
class NavIconButton extends StatelessWidget {
  const NavIconButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onTap,
    this.color,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return Semantics(
      button: true,
      label: label,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        // 玻璃的 BackdropFilter 会把下方整层内容一起模糊，导航钮压在内容上，
        // 因此改用「半透明底的浮起圆钮」表现玻璃质感
        child: Container(
          width: 38,
          height: 38,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: dark ? const Color(0xFF2A2E36) : const Color(0xFFF2F4F8),
            border: Border.all(
              color: dark ? const Color(0x2EFFFFFF) : const Color(0x141D1D1F),
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: dark ? 0.45 : 0.08),
                blurRadius: 6,
                offset: const Offset(0, 2),
              ),
              BoxShadow(
                color: Colors.white.withValues(alpha: dark ? 0.06 : 0.9),
                blurRadius: 1,
                offset: const Offset(0, -0.5),
              ),
            ],
          ),
          child: Center(
            child: Icon(
              icon,
              size: 19,
              color: color ?? (dark ? Colors.white : Tokens.ink),
            ),
          ),
        ),
      ),
    );
  }
}

/// 导航行左侧的返回钮
class NavBackButton extends StatelessWidget {
  const NavBackButton({super.key});

  @override
  Widget build(BuildContext context) {
    final dark = AppScope.of(context).darkMode;
    return NavIconButton(
      icon: CupertinoIcons.chevron_left,
      label: '返回',
      color: dark ? Colors.white : Tokens.ink,
      onTap: () => Navigator.of(context).maybePop(),
    );
  }
}
