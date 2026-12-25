import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/usecases/routing_gate.dart';

void main() {
  test('rights screen first when rights not accepted', () {
    expect(resolveRoute(const LifeState()), RouteDestination.rights);
  });

  test('auth when rights accepted but not onboarded', () {
    expect(resolveRoute(const LifeState().copyWith(rightsAccepted: true)),
        RouteDestination.auth);
  });

  test('home when a license code is present', () {
    expect(
      resolveRoute(const LifeState().copyWith(
        rightsAccepted: true,
        onboarded: true,
        licenseCode: 'ABC123',
      )),
      RouteDestination.home,
    );
  });

  test('intro when onboarded but no license code', () {
    expect(
      resolveRoute(const LifeState().copyWith(
        rightsAccepted: true,
        onboarded: true,
      )),
      RouteDestination.intro,
    );
  });
}
