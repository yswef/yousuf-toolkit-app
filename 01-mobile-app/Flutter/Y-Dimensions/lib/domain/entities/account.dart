// كيان الحساب — نقي، بلا اعتماد على Flutter أو أي مكتبة عرض.
// يمثّل حساباً واحداً ضمن مبدّل الحسابات (AccountSwitcher).
import 'package:flutter/foundation.dart' show immutable;

@immutable
class Account {
  const Account({
    required this.id,
    required this.label,
    this.token = '',
  });

  final String id;
  final String label;
  final String token;

  Account copyWith({String? label, String? token}) =>
      Account(id: id, label: label ?? this.label, token: token ?? this.token);

  Map<String, Object?> toJson() => {
        'id': id,
        'label': label,
        'token': token,
      };

  factory Account.fromJson(Map<String, Object?> j) => Account(
        id: j['id'] as String? ?? '',
        label: j['label'] as String? ?? '',
        token: j['token'] as String? ?? '',
      );
}
