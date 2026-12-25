// كيانات الإنجازات والمتجر — نقية، بلا اعتماد على Flutter أو أي مكتبة عرض.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class Achievement {
  const Achievement({
    required this.id,
    required this.title,
    required this.description,
    required this.pointsReward,
    this.iconKey = '',
  });

  final String id;
  final String title;
  final String description;
  final int pointsReward;
  final String iconKey;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'description': description,
        'pointsReward': pointsReward,
        'iconKey': iconKey,
      };
}

@immutable
class ShopItem {
  const ShopItem({
    required this.id,
    required this.title,
    required this.cost,
    this.iconKey = '',
    this.type = 'consumable',
  });

  final String id;
  final String title;
  final int cost; // بالنقاط
  final String iconKey;
  final String type; // 'consumable' | 'permanent'

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'cost': cost,
        'iconKey': iconKey,
        'type': type,
      };
}
