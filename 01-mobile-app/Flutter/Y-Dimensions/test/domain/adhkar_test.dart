import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/adhkar.dart';
import 'package:yousuf_toolkit/domain/services/adhkar_progress.dart';

void main() {
  const dh = Dhikr(id: 'd1', text: 'سبحان الله', repeat: 3);

  test('increment accumulates count and reaches completion', () {
    var p = const AdhkarProgress();
    expect(p.count('d1'), 0);
    p = p.increment('d1');
    p = p.increment('d1', by: 2);
    expect(p.count('d1'), 3);
    expect(p.ratio(dh), 1.0);
    expect(p.isComplete(dh), isTrue);
  });

  test('ratio clamps and reports incomplete state', () {
    final p = const AdhkarProgress().increment('d1', by: 1);
    expect(p.ratio(dh), closeTo(1 / 3, 1e-9));
    expect(p.isComplete(dh), isFalse);
  });

  test('completedCount tallies fully-read adhkar', () {
    final p = const AdhkarProgress().increment('d1', by: 3);
    expect(p.completedCount([dh]), 1);
    expect(p.completedCount([dh, const Dhikr(id: 'd2', text: 'الحمد', repeat: 1)]), 1);
  });
}
