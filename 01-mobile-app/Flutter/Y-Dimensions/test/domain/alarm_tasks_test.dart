import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/alarm.dart';
import 'package:yousuf_toolkit/domain/usecases/alarm_task_rules.dart';

void main() {
  const rules = AlarmTaskRules();

  test('math questions are deterministic and subtraction stays non-negative', () {
    const task = AlarmTask(id: 'math', type: AlarmTaskType.math, mathSeed: 42);
    final first = rules.mathQuestion(task);
    final second = rules.mathQuestion(task);
    expect(first.a, second.a);
    expect(first.b, second.b);
    expect(first.operator, second.operator);
    expect(first.answer, second.answer);
    expect(rules.checkMathAnswer(task, first.answer), isTrue);
    expect(rules.checkMathAnswer(task, first.answer + 1), isFalse);

    var sawSubtraction = false;
    for (var seed = 0; seed < 100; seed++) {
      final question = rules.mathQuestion(
        AlarmTask(id: '$seed', type: AlarmTaskType.math, mathSeed: seed),
      );
      if (question.operator == AlarmMathOperator.subtract) {
        sawSubtraction = true;
        expect(question.answer, greaterThanOrEqualTo(0));
      }
    }
    expect(sawSubtraction, isTrue);
  });

  test('motion counting removes duplicate pulses and sorts samples', () {
    final samples = [
      const MotionSample(atMs: 700, magnitude: 2),
      const MotionSample(atMs: 100, magnitude: 2.1),
      const MotionSample(atMs: 0, magnitude: 2),
      const MotionSample(atMs: 300, magnitude: 0.5),
      const MotionSample(atMs: 400, magnitude: 2),
    ];
    expect(
      rules.motionComplete(samples, requiredPulses: 3, debounceMs: 250),
      isTrue,
    );
    expect(
      rules.motionComplete(samples, requiredPulses: 4, debounceMs: 250),
      isFalse,
    );
    expect(rules.motionComplete(const [], requiredPulses: 1), isFalse);
  });

  test('speech matching ignores diacritics and requires every phrase', () {
    const task = AlarmTask(
      id: 'speech',
      type: AlarmTaskType.speech,
      requiredPhrases: ['الحمد لله', 'رب العالمين'],
    );
    expect(
      rules.normalizeSpokenText('الحَمْدُ لله، ربِّ العالمين'),
      'الحمد لله رب العالمين',
    );
    expect(
      rules.speechComplete(task, 'الحَمْدُ لله، ربِّ العالمين'),
      isTrue,
    );
    expect(rules.speechComplete(task, 'الحمد لله فقط'), isFalse);
    expect(rules.speechComplete(task, ''), isFalse);
  });

  test('location uses a real radius and rejects missing coordinates', () {
    const task = AlarmTask(
      id: 'place',
      type: AlarmTaskType.location,
      locationLat: 15.3694,
      locationLng: 44.191,
      locationRadiusMeters: 100,
    );
    expect(rules.locationComplete(task, 15.3694, 44.191), isTrue);
    expect(rules.locationComplete(task, 15.37, 44.2), isFalse);
    expect(
      rules.locationComplete(const AlarmTask(id: 'x', type: AlarmTaskType.location), 0, 0),
      isFalse,
    );
    expect(rules.distanceMeters(0, 0, 0, 0), 0);
  });

  test('image comparison uses brightness and histogram tolerance', () {
    const task = AlarmTask(
      id: 'image',
      type: AlarmTaskType.image,
      referenceBrightness: 100,
      referenceColorHistogram: [0.5, 0.5],
      brightnessTolerance: 20,
      colorTolerance: 0.1,
    );
    expect(
      rules.imageComplete(task, brightness: 110, colorHistogram: [0.55, 0.45]),
      isTrue,
    );
    expect(
      rules.imageComplete(task, brightness: 130, colorHistogram: [0.5, 0.5]),
      isFalse,
    );
    expect(
      rules.imageComplete(task, brightness: 100, colorHistogram: [1, 0]),
      isFalse,
    );
  });

  test('alarm task JSON preserves device verification settings', () {
    const original = AlarmTask(
      id: 'image',
      type: AlarmTaskType.image,
      locationLat: 1.5,
      locationLng: 2.5,
      locationRadiusMeters: 75,
      referenceBrightness: 90,
      referenceColorHistogram: [0.25, 0.75],
      brightnessTolerance: 12,
      colorTolerance: 0.15,
    );
    final decoded = AlarmTask.fromJson(original.toJson());
    expect(decoded.type, AlarmTaskType.image);
    expect(decoded.locationLat, 1.5);
    expect(decoded.locationLng, 2.5);
    expect(decoded.locationRadiusMeters, 75);
    expect(decoded.referenceColorHistogram, [0.25, 0.75]);
    expect(decoded.brightnessTolerance, 12);
    expect(decoded.colorTolerance, 0.15);
  });
}
