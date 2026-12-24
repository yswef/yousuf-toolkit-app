// كتالوج «ثيمات التجربة» — منقول من ExperienceCatalog.kt (8 ثيمات) مع الحفاظ على
// الألوان الأصلية كبذور (seed) لنظام ألوان Material 3 الديناميكي.
import 'package:flutter/material.dart';

/// أسلوب التنقّل الرئيسي الذي يفرضه الثيم.
enum NavMode { bottomBar, sideRail, dropdown, dashboard }

@immutable
class ExperienceTheme {
  const ExperienceTheme({
    required this.key,
    required this.nav,
    required this.seed,
    required this.secondary,
    required this.tertiary,
    required this.characters,
    this.premium = false,
    this.pricePoints = 0,
  });

  final String key;
  final NavMode nav;

  /// اللون الأساسي (البذرة) واللونان الثانوي والثالث من الثيم الأصلي.
  final Color seed;
  final Color secondary;
  final Color tertiary;

  /// «شخصيات» الثيم (إيموجي) تُستخدم في الحالات الفارغة والتهنئة.
  final List<String> characters;
  final bool premium;
  final int pricePoints;

  /// مفتاح ترجمة اسم الثيم — لا نص مباشر في الكود (يصلح البند 4.2 من مراجعة
  /// الكود: الاسم بلغتيه يُقرأ من ملفي assets/l10n/*.json عبر l.t(nameKey)).
  String get nameKey => 'exp_${key}_name';

  /// الشخصية الأولى/الثانية بأمان حتى لو كانت `characters` فارغة أو بعنصر
  /// واحد (يصلح البند 2.6: `.first`/`[1]` غير محميين في الشاشات).
  String get primaryCharacter => characters.isEmpty ? '' : characters.first;
  String get secondaryCharacter => characters.length < 2 ? primaryCharacter : characters[1];
}

abstract final class ExperienceCatalog {
  static const neon = ExperienceTheme(
    key: 'neon', nav: NavMode.bottomBar,
    seed: Color(0xFF6C4CF1), secondary: Color(0xFFB8A6FF), tertiary: Color(0xFF00D4FF),
    characters: ['🤖', '⚡'],
  );
  static const fayrouz = ExperienceTheme(
    key: 'fayrouz', nav: NavMode.bottomBar,
    seed: Color(0xFF0E8278), secondary: Color(0xFF6FE3D5), tertiary: Color(0xFFB3E5FC),
    characters: ['🐱', '☁️'],
  );
  static const sunset = ExperienceTheme(
    key: 'sunset', nav: NavMode.bottomBar,
    seed: Color(0xFFF0653A), secondary: Color(0xFFFFB199), tertiary: Color(0xFFFFB347),
    characters: ['🦊', '☀️'], premium: true, pricePoints: 500,
  );
  static const orchana = ExperienceTheme(
    key: 'orchana', nav: NavMode.sideRail,
    seed: Color(0xFF1B3B6F), secondary: Color(0xFF8FA8FF), tertiary: Color(0xFFD4AF37),
    characters: ['🦅', '💎'], premium: true, pricePoints: 500,
  );
  static const spring = ExperienceTheme(
    key: 'spring', nav: NavMode.sideRail,
    seed: Color(0xFF2E7D32), secondary: Color(0xFF8CE6B4), tertiary: Color(0xFFB9F6CA),
    characters: ['🐰', '🌹'],
  );
  static const cloud = ExperienceTheme(
    key: 'cloud', nav: NavMode.dropdown,
    seed: Color(0xFF7C6CB0), secondary: Color(0xFFC4B5FD), tertiary: Color(0xFFCBD5E1),
    characters: ['👾', '🌙'], premium: true, pricePoints: 500,
  );
  static const control = ExperienceTheme(
    key: 'control', nav: NavMode.dashboard,
    seed: Color(0xFF241A52), secondary: Color(0xFF8B7FFF), tertiary: Color(0xFF00E5FF),
    characters: ['🧑‍🚀', '🚀'], premium: true, pricePoints: 500,
  );
  static const carnival = ExperienceTheme(
    key: 'carnival', nav: NavMode.dashboard,
    seed: Color(0xFFE91E63), secondary: Color(0xFFFF8A9B), tertiary: Color(0xFFFFC66B),
    characters: ['🐼', '🎈'], premium: true, pricePoints: 500,
  );

  static const List<ExperienceTheme> all = [
    neon, fayrouz, sunset, orchana, spring, cloud, control, carnival,
  ];

  static const ExperienceTheme fallback = neon;

  /// أي مفتاح قديم/مجهول (مثل violet/gold/tokyo من نسخة Kotlin) يرجع للافتراضي،
  /// تماماً كما تفعل `migrateKey` في الأصل.
  static ExperienceTheme of(String key) {
    for (final t in all) {
      if (t.key == key) return t;
    }
    return fallback;
  }
}
