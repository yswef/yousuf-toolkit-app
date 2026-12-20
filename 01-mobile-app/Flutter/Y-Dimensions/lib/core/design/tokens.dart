// Design tokens — المصدر الوحيد للمسافات والزوايا والحركة في كل التطبيق.
// أي رقم هندسي يُكتب هنا فقط؛ لا أرقام سحرية داخل الشاشات.
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

/// مقياس المسافات (شبكة 4dp).
abstract final class Sp {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double xl = 24;
  static const double xxl = 32;
  static const double huge = 48;

  /// الحشوة الأفقية الموحّدة لكل شاشة.
  static const EdgeInsets page = EdgeInsets.symmetric(horizontal: lg);
}

/// أنصاف أقطار الزوايا — Material 3 Expressive يميل إلى زوايا أكبر وأشكال «كبسولية».
abstract final class Rad {
  static const double sm = 12;
  static const double md = 20;
  static const double lg = 28;
  static const double xl = 36;
  static const double pill = 999;

  static BorderRadius of(double r) => BorderRadius.circular(r);
  static const BorderRadius card = BorderRadius.all(Radius.circular(lg));
  static const BorderRadius chip = BorderRadius.all(Radius.circular(md));
}

/// أزمنة ومنحنيات الحركة.
abstract final class Motion {
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration medium = Duration(milliseconds: 300);
  static const Duration slow = Duration(milliseconds: 500);

  /// منحنيات M3 القياسية (emphasized).
  static const Curve emphasized = Cubic(0.2, 0, 0, 1);
  static const Curve emphasizedDecelerate = Cubic(0.05, 0.7, 0.1, 1);
  static const Curve emphasizedAccelerate = Cubic(0.3, 0, 0.8, 0.15);

  /// نابض «تعبيري»: يعطي ارتداداً خفيفاً عند الضغط والتبديل.
  static const SpringDescription spring =
      SpringDescription(mass: 1, stiffness: 420, damping: 26);
}

/// مقاسات ثابتة.
abstract final class Sizes {
  static const double minTap = 48;
  static const double iconSm = 20;
  static const double iconMd = 24;
  static const double iconLg = 32;
  static const double railWidth = 84;

  /// عرض يبدأ عنده التخطيط الواسع (تابلت/ويب).
  static const double wideBreakpoint = 840;
}
