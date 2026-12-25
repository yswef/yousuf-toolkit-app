// قواعد المنبه النقية: تحقق، مواعيد pre/full، وإكمال مهام الإيقاظ.
import '../../core/error/failure.dart';
import '../entities/alarm.dart';

enum AlarmTriggerKind { pre, full }

class AlarmTrigger {
  const AlarmTrigger({required this.kind, required this.at});
  final AlarmTriggerKind kind;
  final DateTime at;
}

class AlarmRules {
  const AlarmRules();

  Result<Alarm> validate(Alarm alarm) {
    if (alarm.title.trim().isEmpty) {
      return const Err(Failure(FailureKind.rule, 'alarm_title_required'));
    }
    if (alarm.timeMinutes < 0 || alarm.timeMinutes > 1439) {
      return const Err(Failure(FailureKind.rule, 'alarm_time_invalid'));
    }
    if (alarm.preNoticeMinutes < 0 || alarm.preRepeatMinutes <= 0) {
      return const Err(Failure(FailureKind.rule, 'alarm_timing_invalid'));
    }
    if (alarm.enabled && alarm.tasks.isEmpty) {
      return const Err(Failure(FailureKind.rule, 'alarm_tasks_required'));
    }
    final ids = <String>{};
    for (final task in alarm.tasks) {
      if (task.id.trim().isEmpty || !ids.add(task.id)) {
        return const Err(Failure(FailureKind.rule, 'alarm_task_invalid'));
      }
    }
    return Ok(alarm);
  }

  /// كل مواعيد يوم محدد: تنبيهات pre كل preRepeatMinutes ثم الرنين الكامل.
  List<AlarmTrigger> triggersForDay(Alarm alarm, DateTime day) {
    if (!alarm.enabled) return const [];
    final full = DateTime(
      day.year,
      day.month,
      day.day,
      alarm.timeMinutes ~/ 60,
      alarm.timeMinutes % 60,
    );
    final triggers = <AlarmTrigger>[AlarmTrigger(kind: AlarmTriggerKind.full, at: full)];
    if (alarm.preNoticeMinutes > 0 && alarm.preRepeatMinutes > 0) {
      var cursor = full.subtract(Duration(minutes: alarm.preNoticeMinutes));
      while (cursor.isBefore(full)) {
        triggers.add(AlarmTrigger(kind: AlarmTriggerKind.pre, at: cursor));
        cursor = cursor.add(Duration(minutes: alarm.preRepeatMinutes));
      }
    }
    triggers.sort((a, b) => a.at.compareTo(b.at));
    return triggers;
  }

  /// أول trigger عند/بعد from؛ إذا انتهى يومه ينتقل تلقائياً لليوم التالي.
  AlarmTrigger? nextTrigger(Alarm alarm, DateTime from) {
    if (!alarm.enabled) return null;
    for (final trigger in triggersForDay(alarm, from)) {
      if (!trigger.at.isBefore(from)) return trigger;
    }
    final tomorrow = triggersForDay(alarm, from.add(const Duration(days: 1)));
    return tomorrow.isEmpty ? null : tomorrow.first;
  }

  /// لا غفوة: الإغلاق مسموح فقط بعد إكمال كل مهام الإيقاظ.
  bool tasksComplete(Alarm alarm, Set<String> completedTaskIds) {
    if (alarm.tasks.isEmpty) return false;
    return alarm.tasks.every((task) => completedTaskIds.contains(task.id));
  }

  bool canDismiss(Alarm alarm, Set<String> completedTaskIds) =>
      tasksComplete(alarm, completedTaskIds);
}
