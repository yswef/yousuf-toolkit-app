// مواقيت الصلاة فلكياً — طريقة رابطة العالم الإسلامي (الفجر 18°، العشاء 17°).
// منقول حرفياً من PrayerTimes.kt؛ لا يعتمد على أي مكتبة خارجية.
import 'dart:math' as math;

class DayTimes {
  const DayTimes({
    required this.fajr,
    required this.sunrise,
    required this.dhuhr,
    required this.asr,
    required this.maghrib,
    required this.isha,
  });

  /// كل القيم epoch milliseconds (UTC).
  final int fajr, sunrise, dhuhr, asr, maghrib, isha;
}

class _Sun {
  const _Sun(this.decl, this.eqt);
  final double decl;
  final double eqt;
}

abstract final class PrayerTimes {
  static double _rad(double d) => d * math.pi / 180;
  static double _deg(double r) => r * 180 / math.pi;
  static double _sin(double d) => math.sin(_rad(d));
  static double _cos(double d) => math.cos(_rad(d));
  static double _tan(double d) => math.tan(_rad(d));
  static double _arcsin(double x) => _deg(math.asin(x));
  static double _arccos(double x) => _deg(math.acos(x));
  static double _arctan2(double y, double x) => _deg(math.atan2(y, x));
  static double _arccot(double x) => _deg(math.atan2(1.0, x));
  static double _fixAngle(double a) => a - (a / 360.0).floorToDouble() * 360.0;
  static double _fixHour(double a) => a - (a / 24.0).floorToDouble() * 24.0;

  static _Sun _sunPosition(double jd) {
    final d = jd - 2451545.0;
    final g = _fixAngle(357.529 + 0.98560028 * d);
    final q = _fixAngle(280.459 + 0.98564736 * d);
    final l = _fixAngle(q + 1.915 * _sin(g) + 0.020 * _sin(2 * g));
    final e = 23.439 - 0.00000036 * d;
    final ra = _fixHour(_arctan2(_cos(e) * _sin(l), _cos(l)) / 15.0);
    final decl = _arcsin(_sin(e) * _sin(l));
    final eqt = q / 15.0 - ra;
    return _Sun(decl, eqt);
  }

  /// مواقيت يوم ([year]-[month]-[day]) لإحداثيات معيّنة.
  /// [utcOffsetHours] فرق المنطقة الزمنية عن UTC بالساعات (صنعاء = 3).
  /// نمرّره صراحةً لأن Dart لا يملك قاعدة بيانات مناطق زمنية مدمجة،
  /// وهذا يجعل الدالة حتمية وقابلة للاختبار.
  static DayTimes compute(
    int year,
    int month,
    int day,
    double lat,
    double lng,
    double utcOffsetHours,
  ) {
    // epochDay للتاريخ (UTC منتصف الليل).
    final epochDay = DateTime.utc(year, month, day).millisecondsSinceEpoch ~/ 86400000;
    final jDate = epochDay + 2440587.5 - lng / (15.0 * 24.0);

    double midDay(double t) => _fixHour(12.0 - _sunPosition(jDate + t).eqt);

    double sunAngleTime(double angle, double t, {required bool morning}) {
      final decl = _sunPosition(jDate + t).decl;
      final noon = midDay(t);
      final inner = (-_sin(angle) - _sin(decl) * _sin(lat)) / (_cos(decl) * _cos(lat));
      final x = _arccos(inner.clamp(-1.0, 1.0).toDouble()) / 15.0;
      return noon + (morning ? -x : x);
    }

    double asrTime(double factor, double t) {
      final decl = _sunPosition(jDate + t).decl;
      final angle = -_arccot(factor + _tan((lat - decl).abs()));
      return sunAngleTime(angle, t, morning: false);
    }

    final adjust = utcOffsetHours - lng / 15.0;
    // بداية اليوم المحلي بالـ UTC = منتصف ليل UTC − الفرق.
    final base = DateTime.utc(year, month, day).millisecondsSinceEpoch -
        (utcOffsetHours * 3600000).round();
    int toMillis(double hours) => base + (hours * 3600000.0).truncate();

    return DayTimes(
      fajr: toMillis(sunAngleTime(18.0, 5.0 / 24.0, morning: true) + adjust),
      sunrise: toMillis(sunAngleTime(0.833, 6.0 / 24.0, morning: true) + adjust),
      dhuhr: toMillis(midDay(12.0 / 24.0) + adjust),
      asr: toMillis(asrTime(1.0, 13.0 / 24.0) + adjust),
      maghrib: toMillis(sunAngleTime(0.833, 18.0 / 24.0, morning: false) + adjust),
      isha: toMillis(sunAngleTime(17.0, 18.0 / 24.0, morning: false) + adjust),
    );
  }
}
