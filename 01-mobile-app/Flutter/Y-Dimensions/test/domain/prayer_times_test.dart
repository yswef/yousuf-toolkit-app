// منقول من PrayerTimesTest.kt (الفرق الزمني يُمرَّر صراحةً: صنعاء/الرياض = +3، هلسنكي ≈ +2).
import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/services/prayer_times.dart';

({int h, int m}) _local(int ms, int offsetHours) {
  final d = DateTime.fromMillisecondsSinceEpoch(ms, isUtc: true).add(Duration(hours: offsetHours));
  return (h: d.hour, m: d.minute);
}

void main() {
  test('times are ordered within the day', () {
    final t = PrayerTimes.compute(2026, 6, 15, 15.3694, 44.1910, 3);
    expect(t.fajr < t.sunrise, isTrue);
    expect(t.sunrise < t.dhuhr, isTrue);
    expect(t.dhuhr < t.asr, isTrue);
    expect(t.asr < t.maghrib, isTrue);
    expect(t.maghrib < t.isha, isTrue);
  });

  test('dhuhr is near solar noon in Sanaa', () {
    final t = PrayerTimes.compute(2026, 6, 15, 15.3694, 44.1910, 3);
    final d = _local(t.dhuhr, 3);
    final minutes = d.h * 60 + d.m;
    expect(minutes, inInclusiveRange(11 * 60 + 30, 12 * 60 + 35));
  });

  test('fajr before sunrise in Makkah (January)', () {
    final t = PrayerTimes.compute(2026, 1, 10, 21.3891, 39.8579, 3);
    expect(_local(t.fajr, 3).h, inInclusiveRange(4, 6));
    expect(_local(t.sunrise, 3).h, inInclusiveRange(6, 7));
  });

  test('extreme latitude never throws', () {
    final t = PrayerTimes.compute(2026, 6, 21, 60.0, 24.9, 3);
    expect(t.dhuhr > 0, isTrue);
    expect(t.maghrib > t.dhuhr, isTrue);
  });
}
