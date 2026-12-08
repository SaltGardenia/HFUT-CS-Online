import 'package:flutter/painting.dart';

/// 设计令牌 —— 取值与网页 src/styles/tokens.css 保持同一口径（亮色主题）。
class Tokens {
  Tokens._();

  static const bg = Color(0xFFF6F7F9);
  static const surface = Color(0xFFFFFFFF);
  static const ink = Color(0xFF1D1D1F);
  static const inkSoft = Color(0xFF5F6368);
  static const inkFaint = Color(0xFF8A8F98);
  static const line = Color(0x1F1D1D1F); // 12% 分隔线
  static const ok = Color(0xFF248A3D);
  static const hot = Color(0xFFD70015);
  static const warn = Color(0xFFAD5700);
  static const blue = Color(0xFF0071A4);

  /// 首页双色光晕（网页 .bg-grid 的两枚径向光）
  static const glowA = Color(0x2E6FA8FF);
  static const glowB = Color(0x24FFB45E);

  static const radiusCard = 20.0;
  static const radiusTile = 18.0;

  /// 一课一色：未在内容包给出的课程兜底用蓝色
  static const fallbackAccent = blue;

  /// 页边距：手机端 16，平板收紧
  static double margin(double width) => width >= 720 ? 28 : 16;
}

/// 把 `#16a34a` 这样的色值解析成 Color
Color parseHex(String? hex, [Color fallback = Tokens.fallbackAccent]) {
  if (hex == null) return fallback;
  final v = int.tryParse(hex.replaceFirst('#', ''), radix: 16);
  if (v == null) return fallback;
  return Color(0xFF000000 | v);
}

/// 主题色上的文字：按亮度选黑/白（网页 --on-accent 同一规则）
Color onColor(Color accent) =>
    accent.computeLuminance() > 0.55 ? Tokens.ink : const Color(0xFFFFFFFF);
