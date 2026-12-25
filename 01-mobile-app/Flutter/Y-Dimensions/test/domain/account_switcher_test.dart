import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/entities/account.dart';
import 'package:yousuf_toolkit/domain/usecases/account_switcher.dart';

void main() {
  final initial = AccountSwitcher(
    accounts: const [Account(id: 'a', label: 'A', token: 't1')],
    activeId: 'a',
  );

  test('addAccount sets it active and rejects duplicates', () {
    expect(initial.addAccount(const Account(id: 'a', label: 'A')),
        isA<Err<AccountSwitcher>>());
    final r = initial.addAccount(const Account(id: 'b', label: 'B'));
    expect(r, isA<Ok<AccountSwitcher>>());
    expect((r as Ok<AccountSwitcher>).value.activeId, 'b');
  });

  test('switchTo existing account and rejects unknown', () {
    final withB = (initial.addAccount(const Account(id: 'b', label: 'B'))
        as Ok<AccountSwitcher>).value;
    expect(withB.switchTo('a'), isA<Ok<AccountSwitcher>>());
    expect((withB.switchTo('a') as Ok<AccountSwitcher>).value.activeId, 'a');
    expect(withB.switchTo('z'), isA<Err<AccountSwitcher>>());
  });

  test('removeAccount prevents removing the last and switches active', () {
    expect(initial.removeAccount('a'), isA<Err<AccountSwitcher>>());
    final withB = (initial.addAccount(const Account(id: 'b', label: 'B'))
        as Ok<AccountSwitcher>).value;
    final removed = (withB.removeAccount('a') as Ok<AccountSwitcher>).value;
    expect(removed.accounts, hasLength(1));
    expect(removed.activeId, 'b');
  });

  test('updateToken updates only the targeted account', () {
    final withB = (initial.addAccount(const Account(id: 'b', label: 'B', token: 't2'))
        as Ok<AccountSwitcher>).value;
    final up = (withB.updateToken('b', 'new') as Ok<AccountSwitcher>).value;
    expect(up.accounts.firstWhere((a) => a.id == 'b').token, 'new');
    expect(up.accounts.firstWhere((a) => a.id == 'a').token, 't1');
  });

  test('json round trips', () {
    final withB = (initial.addAccount(const Account(id: 'b', label: 'B'))
        as Ok<AccountSwitcher>).value;
    final back = AccountSwitcher.fromJson(withB.toJson());
    expect(back.accounts, hasLength(2));
    expect(back.activeId, 'b');
  });
}
