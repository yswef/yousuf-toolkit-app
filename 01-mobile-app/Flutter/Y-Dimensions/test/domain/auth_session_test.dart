import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/core/storage/secure_storage.dart';
import 'package:yousuf_toolkit/data/auth/auth_session.dart';
import 'package:yousuf_toolkit/data/auth/session_store.dart';
import 'package:yousuf_toolkit/data/remote/auth_api.dart';

class FakeGateway implements AuthGateway {
  String? loginEmail;
  bool failLogin = false;
  bool logoutCalled = false;
  String refreshTokenInput = '';
  String newToken = 'tok2';

  @override
  Future<Result<AuthResult>> login(String email, String password,
      {String deviceName = ''}) async {
    loginEmail = email;
    if (failLogin) {
      return const Err(Failure(FailureKind.server, 'bad_credentials'));
    }
    return Ok(AuthResult('tok1', const RemoteUser(id: 1, name: 'n', email: 'e')));
  }

  @override
  Future<Result<AuthResult>> register(String name, String email, String password,
          {String deviceName = ''}) async =>
      Ok(AuthResult('tok1', const RemoteUser(id: 1, name: 'n', email: 'e')));

  @override
  Future<Result<void>> forgot(String email) async => const Ok(null);

  @override
  Future<Result<void>> logout(String token) async {
    logoutCalled = true;
    return const Ok(null);
  }

  @override
  Future<Result<String>> refreshToken(String token) async {
    refreshTokenInput = token;
    return Ok(newToken);
  }
}

void main() {
  test('SessionStore saves and reads session, clears properly', () async {
    final store = SessionStore(MemorySecureStorage());
    expect((await store.read()).when(ok: (s) => s.isEmpty, err: (_) => false),
        isTrue);
    await store.save(token: 't', userId: 1, email: 'e', name: 'n');
    final s = (await store.read() as Ok<Session>).value;
    expect(s.token, 't');
    expect(s.userId, 1);
    expect(s.email, 'e');
    expect(s.name, 'n');
    await store.clear();
    expect((await store.read() as Ok<Session>).value.isEmpty, isTrue);
  });

  test('AuthSession login persists and logout clears + calls server', () async {
    final gw = FakeGateway();
    final session =
        AuthSession(gateway: gw, store: SessionStore(MemorySecureStorage()));
    final r = await session.login('user@x.com', 'pw');
    expect(r, isA<Ok<Session>>());
    expect((r as Ok<Session>).value.token, 'tok1');
    expect(gw.loginEmail, 'user@x.com');

    final cur = await session.current();
    expect((cur as Ok<Session>).value.token, 'tok1');

    final lo = await session.logout();
    expect(lo, isA<Ok<void>>());
    expect(gw.logoutCalled, isTrue);
    expect((await session.current() as Ok<Session>).value.isEmpty, isTrue);
  });

  test('AuthSession refresh updates token in store', () async {
    final gw = FakeGateway();
    final session =
        AuthSession(gateway: gw, store: SessionStore(MemorySecureStorage()));
    await session.login('a@b.com', 'p');
    final r = await session.refresh();
    expect(r, isA<Ok<String>>());
    expect((r as Ok<String>).value, 'tok2');
    expect(gw.refreshTokenInput, 'tok1');
    expect((await session.current() as Ok<Session>).value.token, 'tok2');
  });

  test('AuthSession refresh fails without a session', () async {
    final gw = FakeGateway();
    final session =
        AuthSession(gateway: gw, store: SessionStore(MemorySecureStorage()));
    final r = await session.refresh();
    expect(r, isA<Err<String>>());
  });

  test('AuthSession does not persist on login failure', () async {
    final gw = FakeGateway()..failLogin = true;
    final session =
        AuthSession(gateway: gw, store: SessionStore(MemorySecureStorage()));
    final r = await session.login('a@b.com', 'p');
    expect(r, isA<Err<Session>>());
    expect((await session.current() as Ok<Session>).value.isEmpty, isTrue);
  });
}
