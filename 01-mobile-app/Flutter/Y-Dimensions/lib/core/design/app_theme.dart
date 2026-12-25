// بناء ThemeData كاملاً (فاتح/داكن) من ثيم التجربة + وضع الواجهة.
// نظام الألوان: ColorScheme.fromSeed (Material 3) من بذرة الثيم. الخط: Cairo مدمج (OFL).
import 'package:flutter/material.dart';

import 'experience_themes.dart';
import 'tokens.dart';

/// وضع الواجهة: «مبسّط» = خطوط أكبر لكبار السن، «احترافي» = الكامل.
enum UiMode { simple, professional }

const String kFontFamily = 'Cairo';

TextTheme buildTextTheme(ColorScheme scheme, {double scale = 1}) {
  final base = Typography.material2021(platform: TargetPlatform.android);
  final t = scheme.brightness == Brightness.dark ? base.white : base.black;

  // TextTheme.apply(fontSizeFactor:) تفترض وجود fontSize في كل النماذج؛
  // بعض نماذج Typography لها fontSize=null فتحدث assertion عند scale != 1.
  // نكبّر المقاسات الموجودة فقط ونبقي الباقي كما هو.
  TextStyle? style(TextStyle? source, {FontWeight? weight, double? fallbackSize}) {
    if (source == null) {
      return fallbackSize == null
          ? null
          : TextStyle(fontSize: fallbackSize * scale, fontWeight: weight);
    }
    final size = source.fontSize ?? fallbackSize;
    return source.copyWith(
      fontSize: size == null ? null : size * scale,
      fontWeight: weight ?? source.fontWeight,
    );
  }

  return TextTheme(
    displayLarge: style(t.displayLarge),
    displayMedium: style(t.displayMedium),
    // تدرّج واضح: العناوين Bold، النصوص Regular، التسميات Medium.
    displaySmall: style(t.displaySmall, weight: FontWeight.w700),
    headlineLarge: style(t.headlineLarge),
    headlineMedium: style(t.headlineMedium, weight: FontWeight.w700),
    headlineSmall: style(t.headlineSmall, weight: FontWeight.w700),
    titleLarge: style(t.titleLarge, weight: FontWeight.w700),
    titleMedium: style(t.titleMedium, weight: FontWeight.w500),
    titleSmall: style(t.titleSmall),
    bodyLarge: style(t.bodyLarge),
    bodyMedium: style(t.bodyMedium, fallbackSize: 14),
    bodySmall: style(t.bodySmall),
    labelLarge: style(t.labelLarge, weight: FontWeight.w500),
    labelMedium: style(t.labelMedium),
    labelSmall: style(t.labelSmall),
  ).apply(
    fontFamily: kFontFamily,
    displayColor: scheme.onSurface,
    bodyColor: scheme.onSurface,
  );
}

/// نظام الألوان يُشتق من بذرة الثيم (يضمن تباين WCAG تلقائياً).
/// ألوان الأصل الثانوية/الثالثة (exp.secondary / exp.tertiary) تُستخدم فقط
/// كلمسات زخرفية (تدرجات/مؤشرات) عبر `ExperienceTheme` لا كأدوار ألوان نصية.
ColorScheme schemeFor(ExperienceTheme exp, Brightness b) =>
    ColorScheme.fromSeed(seedColor: exp.seed, brightness: b);

ThemeData buildTheme(ExperienceTheme exp, Brightness brightness, UiMode mode) {
  final scheme = schemeFor(exp, brightness);
  final scale = mode == UiMode.simple ? 1.15 : 1.0;
  final text = buildTextTheme(scheme, scale: scale);

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    textTheme: text,
    fontFamily: kFontFamily,
    scaffoldBackgroundColor: scheme.surface,
    visualDensity: VisualDensity.standard,
    splashFactory: InkSparkle.splashFactory,
    pageTransitionsTheme: PageTransitionsTheme(builders: {
      TargetPlatform.android: const ZoomPageTransitionsBuilder(),
      // اقرأ الانتقال الافتراضي لنظام iOS بدلاً من تسمية الصنف مباشرة؛ فقد
      // انتقل CupertinoPageTransitionsBuilder من material إلى cupertino في
      // Flutter 3.44+, وهذا يبقى متوافقاً مع الإصدارات الأقدم أيضاً.
      TargetPlatform.iOS: const PageTransitionsTheme()
          .builders[TargetPlatform.iOS]!,
    }),
    appBarTheme: AppBarTheme(
      centerTitle: false,
      scrolledUnderElevation: 0,
      backgroundColor: scheme.surface,
      titleTextStyle: text.titleLarge,
    ),
    cardTheme: CardThemeData(
      elevation: 0,
      color: scheme.surfaceContainerHigh,
      shape: const RoundedRectangleBorder(borderRadius: Rad.card),
      margin: EdgeInsets.zero,
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size(Sizes.minTap, Sizes.minTap),
        shape: const StadiumBorder(),
        textStyle: text.labelLarge,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: scheme.surfaceContainerHighest,
      border: OutlineInputBorder(borderRadius: Rad.of(Rad.md), borderSide: BorderSide.none),
      focusedBorder: OutlineInputBorder(
        borderRadius: Rad.of(Rad.md),
        borderSide: BorderSide(color: scheme.primary, width: 2),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: const StadiumBorder(),
      side: BorderSide.none,
      labelStyle: text.labelLarge,
    ),
    navigationBarTheme: NavigationBarThemeData(
      height: 72,
      backgroundColor: scheme.surfaceContainer,
      indicatorColor: scheme.secondaryContainer,
      indicatorShape: const StadiumBorder(),
      labelTextStyle: WidgetStatePropertyAll(text.labelMedium),
    ),
    navigationRailTheme: NavigationRailThemeData(
      backgroundColor: scheme.surfaceContainer,
      indicatorColor: scheme.secondaryContainer,
      indicatorShape: const StadiumBorder(),
      minWidth: Sizes.railWidth,
    ),
    bottomSheetTheme: BottomSheetThemeData(
      backgroundColor: scheme.surfaceContainerLow,
      showDragHandle: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(Rad.xl)),
      ),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: Rad.of(Rad.md)),
    ),
  );
}
