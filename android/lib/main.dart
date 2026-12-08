import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:liquid_glass_widgets/liquid_glass_widgets.dart';
import 'package:material_ui/material_ui.dart';

import 'pages/home_page.dart';
import 'widgets/common.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await LiquidGlassWidgets.initialize();
  runApp(LiquidGlassWidgets.wrap(child: const HfutApp()));
}

/// HFUT-CS-Online 安卓客户端入口。
///
/// 内容与网页同源（android/tool/export_content.mjs 从 src/content 导出），
/// 交互形态为原生移动端：首页课程目录 → 课程总目录 → 章节阅读 / 在线练习、学习通题库。
class HfutApp extends StatefulWidget {
  const HfutApp({super.key});

  @override
  State<HfutApp> createState() => _HfutAppState();
}

class _HfutAppState extends State<HfutApp> {
  final _state = AppState();

  @override
  void initState() {
    super.initState();
    _state.restore();
  }

  @override
  void dispose() {
    _state.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      state: _state,
      // 用 MaterialApp 承载（正文里的可选中文本 SelectionArea 依赖 Material 本地化），
      // 主题仍按 Cupertino 的观感设定
      child: MaterialApp(
        title: 'HFUT-CS-Online',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          fontFamily: 'system-ui',
          colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0071A4)),
          scaffoldBackgroundColor: const Color(0xFFF6F7F9),
          splashFactory: NoSplash.splashFactory,
          textSelectionTheme: const TextSelectionThemeData(
            selectionColor: Color(0x330071A4),
            selectionHandleColor: Color(0xFF0071A4),
            cursorColor: Color(0xFF0071A4),
          ),
        ),
        builder: (context, child) => CupertinoTheme(
          data: const CupertinoThemeData(
            brightness: Brightness.light,
            primaryColor: Color(0xFF0071A4),
            scaffoldBackgroundColor: Color(0xFFF6F7F9),
            textTheme: CupertinoTextThemeData(
              textStyle: TextStyle(fontSize: 15),
            ),
          ),
          child: child!,
        ),
        // 启动后恢复本地学习记录（错题本 / 继续学习 / 深浅色）
        home: const HomePage(),
      ),
    );
  }
}
