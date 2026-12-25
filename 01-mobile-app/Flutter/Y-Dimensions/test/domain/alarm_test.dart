import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/entities/alarm.dart';
import 'package:yousuf_toolkit/domain/usecases/alarm_rules.dart';

void main() {
  const rules = AlarmRules();
  const mathTask = AlarmTask(id: 'math', type: AlarmTaskType.math);
  const alarm = Alarm(
    id: 'a1',
    title: 'Wake up',
    timeMinutes: 22 * 60,
    tasks: [mathTask],
    preNoticeMinutes: 60,
    preRepeatMinutes: 15,
  );

  test('validate accepts a complete alarm and rejects missing tasks', () {
    expect(rules.validate(alarm), isA<Ok<Alarm>>());
    expect(
      rules.validate(const Alarm(id: 'a', title: 'x', timeMinutes: 60)),
      isA<Err<Alarm>>(),
    );
  });

  test('pre notices repeat every 15 minutes before full ring', () {
    final triggers = rules.triggersForDay(alarm, DateTime(2026, 12, 20));
    expect(triggers.first.kind, AlarmTriggerKind.pre);
    expect(triggers.first.at.hour, 21);
    expect(triggers.first.at.minute, 0);
    expect(triggers.last.kind, AlarmTriggerKind.full);
    expect(triggers.last.at.hour, 22);
    expect(triggers, hasLength(5));
  });

  test('nextTrigger advances to next tick and then full ring', () {
    final next = rules.nextTrigger(alarm, DateTime(2026, 12, 20, 21, 10));
    expect(next?.at.minute, 15);
    final full = rules.nextTrigger(alarm, DateTime(2026, 12, 20, 21, 46));
    expect(full?.kind, AlarmTriggerKind.full);
    expect(full?.at.hour, 22);
  });

  test('dismiss requires every wake task', () {
    expect(rules.canDismiss(alarm, const {}), isFalse);
    expect(rules.canDismiss(alarm, const {'math'}), isTrue);
    expect(rules.canDismiss(const Alarm(id: 'x', title: 'x', timeMinutes: 0), const {}), isFalse);
  });
}
