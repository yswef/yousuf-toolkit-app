// تقييم مهام إيقاظ المنبّه بلا كاميرا أو مستشعرات أو شبكة.
// تُستدعى هذه الدوال من طبقة الجهاز بعد جمع القياس، فتبقى القواعد نقية ومختبرة.
import 'dart:math' as math;

import 'package:flutter/foundation.dart' show immutable;

import '../entities/alarm.dart';

enum AlarmMathOperator { add, subtract, multiply }

@immutable
class AlarmMathQuestion {
  const AlarmMathQuestion({
    required this.a,
    required this.b,
    required this.operator,
    required this.answer,
  });

  final int a;
  final int b;
  final AlarmMathOperator operator;
  final int answer;

  String get symbol => switch (operator) {
        AlarmMathOperator.add => '+',
        AlarmMathOperator.subtract => '-',
        AlarmMathOperator.multiply => '×',
      };
}

class MotionSample {
  const MotionSample({required this.atMs, required this.magnitude});
  final int atMs;
  final double magnitude;
}

class AlarmTaskRules {
  const AlarmTaskRules();

  /// توليد مسألة deterministic من بذرة المحطة؛ لا تغيير عند إعادة التقييم.
  AlarmMathQuestion mathQuestion(AlarmTask task) {
    var a = _between(task.mathSeed, 11, 2, 10);
    var b = _between(task.mathSeed, 29, 1, 9);
    final operator = AlarmMathOperator.values[
        _random(task.mathSeed, 47) % AlarmMathOperator.values.length];
    if (operator == AlarmMathOperator.subtract && a < b) {
      final temporary = a;
      a = b;
      b = temporary;
    }
    final answer = switch (operator) {
      AlarmMathOperator.add => a + b,
      AlarmMathOperator.subtract => a - b,
      AlarmMathOperator.multiply => a * b,
    };
    return AlarmMathQuestion(a: a, b: b, operator: operator, answer: answer);
  }

  bool checkMathAnswer(AlarmTask task, int answer) =>
      task.type == AlarmTaskType.math && mathQuestion(task).answer == answer;

  /// كل نبضة فوق العتبة تُحسب مرة واحدة ضمن فترة Debounce.
  bool motionComplete(
    List<MotionSample> samples, {
    int requiredPulses = 3,
    double threshold = 1.8,
    int debounceMs = 250,
  }) {
    if (requiredPulses <= 0 ||
        !threshold.isFinite ||
        threshold < 0 ||
        samples.isEmpty) {
      return false;
    }
    final ordered = [...samples]..sort((a, b) => a.atMs.compareTo(b.atMs));
    final gap = debounceMs < 0 ? 0 : debounceMs;
    var pulses = 0;
    var lastPulseAt = 0;
    for (final sample in ordered) {
      if (!sample.magnitude.isFinite || sample.magnitude < threshold) continue;
      if (pulses > 0 && sample.atMs - lastPulseAt < gap) continue;
      pulses++;
      lastPulseAt = sample.atMs;
      if (pulses >= requiredPulses) return true;
    }
    return false;
  }

  /// يتحقق من وجود كل عبارة المطلوبة بعد توحيد أشكال الألف والتشكيل.
  bool speechComplete(AlarmTask task, String recognizedText) {
    if (task.type != AlarmTaskType.speech || task.requiredPhrases.isEmpty) {
      return false;
    }
    final recognized = normalizeSpokenText(recognizedText);
    if (recognized.isEmpty) return false;
    final padded = ' $recognized ';
    return task.requiredPhrases.every((phrase) {
      final normalized = normalizeSpokenText(phrase);
      return normalized.isNotEmpty && padded.contains(' $normalized ');
    });
  }

  String normalizeSpokenText(String value) => value
      .replaceAll(RegExp('[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]'), '')
      .replaceAll(RegExp(r'[أإآٱ]'), 'ا')
      .replaceAll('ى', 'ي')
      .replaceAll('ة', 'ه')
      .replaceAll(RegExp('[^a-zA-Z0-9_\u0621-\u063A\u0641-\u064A\u0660-\u0669\u0671-\u06D3\u06F0-\u06F9]+'), ' ')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();

  bool locationComplete(AlarmTask task, double currentLat, double currentLng) {
    if (task.type != AlarmTaskType.location ||
        task.locationLat == null ||
        task.locationLng == null ||
        !currentLat.isFinite ||
        !currentLng.isFinite ||
        currentLat < -90 ||
        currentLat > 90 ||
        currentLng < -180 ||
        currentLng > 180 ||
        task.locationLat! < -90 ||
        task.locationLat! > 90 ||
        task.locationLng! < -180 ||
        task.locationLng! > 180 ||
        !task.locationRadiusMeters.isFinite ||
        task.locationRadiusMeters <= 0) {
      return false;
    }
    return distanceMeters(
          task.locationLat!,
          task.locationLng!,
          currentLat,
          currentLng,
        ) <=
        task.locationRadiusMeters;
  }

  double distanceMeters(
    double lat1,
    double lon1,
    double lat2,
    double lon2,
  ) {
    const earthRadiusMeters = 6371000.0;
    final phi1 = lat1 * math.pi / 180;
    final phi2 = lat2 * math.pi / 180;
    final deltaPhi = (lat2 - lat1) * math.pi / 180;
    final deltaLambda = (lon2 - lon1) * math.pi / 180;
    final sinPhi = math.sin(deltaPhi / 2);
    final sinLambda = math.sin(deltaLambda / 2);
    final h = sinPhi * sinPhi +
        math.cos(phi1) * math.cos(phi2) * sinLambda * sinLambda;
    final clamped = h < 0 ? 0.0 : h > 1 ? 1.0 : h;
    return 2 * earthRadiusMeters * math.asin(math.sqrt(clamped));
  }

  /// مقارنة محلية بسيطة للصورة؛ لا تدعي أنها بحث عكسي أو تعرّف بصري متقدم.
  bool imageComplete(
    AlarmTask task, {
    required double brightness,
    required List<double> colorHistogram,
  }) {
    if (task.type != AlarmTaskType.image ||
        !brightness.isFinite ||
        brightness < 0 ||
        brightness > 255 ||
        !task.referenceBrightness.isFinite ||
        !task.brightnessTolerance.isFinite ||
        task.brightnessTolerance < 0 ||
        !task.colorTolerance.isFinite ||
        task.colorTolerance < 0 ||
        (brightness - task.referenceBrightness).abs() > task.brightnessTolerance) {
      return false;
    }
    final reference = task.referenceColorHistogram;
    if (reference.isEmpty) return true;
    if (reference.length != colorHistogram.length || colorHistogram.isEmpty) {
      return false;
    }
    var difference = 0.0;
    for (var i = 0; i < reference.length; i++) {
      final value = colorHistogram[i];
      if (!value.isFinite ||
          !reference[i].isFinite ||
          value < 0 ||
          reference[i] < 0) {
        return false;
      }
      difference += (value - reference[i]).abs();
    }
    return difference / 2 <= task.colorTolerance;
  }

  int _between(int seed, int salt, int min, int max) =>
      min + _random(seed, salt) % (max - min + 1);

  int _random(int seed, int salt) {
    var value = (seed ^ salt) & 0x7fffffff;
    value = (1103515245 * value + 12345) & 0x7fffffff;
    return value;
  }
}
