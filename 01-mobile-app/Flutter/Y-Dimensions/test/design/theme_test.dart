import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/design/app_theme.dart';
import 'package:yousuf_toolkit/core/design/experience_themes.dart';

void main() {
  test('all 8 experience themes build in light/dark and both UI modes', () {
    expect(ExperienceCatalog.all.length, 8);
    for (final t in ExperienceCatalog.all) {
      for (final b in Brightness.values) {
        for (final m in UiMode.values) {
          final theme = buildTheme(t, b, m);
          expect(theme.colorScheme.brightness, b);
          expect(theme.textTheme.bodyMedium?.fontFamily, kFontFamily);
        }
      }
    }
  });

  test('unknown legacy theme key falls back to default', () {
    expect(ExperienceCatalog.of('violet').key, ExperienceCatalog.fallback.key);
    expect(ExperienceCatalog.of('sunset').key, 'sunset');
  });

  test('simple mode scales typography up', () {
    final pro = buildTheme(ExperienceCatalog.neon, Brightness.light, UiMode.professional);
    final simple = buildTheme(ExperienceCatalog.neon, Brightness.light, UiMode.simple);
    expect(simple.textTheme.bodyMedium!.fontSize! > pro.textTheme.bodyMedium!.fontSize!, isTrue);
  });
}
