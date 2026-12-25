// نماذج مركز الصحة — بيانات محلية only؛ الحساسة منها تُحفظ عبر SecureStorage لاحقاً.
import 'package:flutter/foundation.dart' show immutable;

import 'entities.dart';

enum HygieneKind { shower, nails, beard, haircut }

@immutable
class HygieneLog {
  const HygieneLog({required this.id, required this.kind, required this.at, this.note = ''});
  final int id;
  final HygieneKind kind;
  final int at;
  final String note;

  Map<String, Object?> toJson() => {'id': id, 'kind': kind.name, 'at': at, 'note': note};

  factory HygieneLog.fromJson(Map<String, Object?> j) => HygieneLog(
        id: (j['id'] as num?)?.toInt() ?? 0,
        kind: HygieneKind.values.firstWhere(
          (value) => value.name == j['kind'],
          orElse: () => HygieneKind.shower,
        ),
        at: (j['at'] as num?)?.toInt() ?? 0,
        note: j['note'] as String? ?? '',
      );
}

@immutable
class MealEntry {
  const MealEntry({
    required this.id,
    required this.title,
    required this.calories,
    required this.at,
    this.productId,
  });
  final int id;
  final String title;
  final int calories;
  final int at;
  final String? productId;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'calories': calories,
        'at': at,
        'productId': productId,
      };

  factory MealEntry.fromJson(Map<String, Object?> j) => MealEntry(
        id: (j['id'] as num?)?.toInt() ?? 0,
        title: j['title'] as String? ?? '',
        calories: (j['calories'] as num?)?.toInt() ?? 0,
        at: (j['at'] as num?)?.toInt() ?? 0,
        productId: j['productId'] as String?,
      );
}

@immutable
class Product {
  const Product({
    required this.id,
    required this.name,
    this.barcode = '',
    this.price,
    this.quantity = 1,
    this.caloriesPer100g = 0,
  });
  final String id;
  final String name;
  final String barcode;
  final double? price;
  final int quantity;
  final double caloriesPer100g;

  Map<String, Object?> toJson() => {
        'id': id,
        'name': name,
        'barcode': barcode,
        'price': price,
        'quantity': quantity,
        'caloriesPer100g': caloriesPer100g,
      };

  factory Product.fromJson(Map<String, Object?> j) => Product(
        id: j['id'] as String? ?? '',
        name: j['name'] as String? ?? '',
        barcode: j['barcode'] as String? ?? '',
        price: (j['price'] as num?)?.toDouble(),
        quantity: (j['quantity'] as num?)?.toInt() ?? 1,
        caloriesPer100g: (j['caloriesPer100g'] as num?)?.toDouble() ?? 0,
      );
}

@immutable
class RecipeIngredient {
  const RecipeIngredient({required this.productId, required this.quantity});
  final String productId;
  /// الكمية بالوحدة نفسها التي يقاس بها price/caloriesPer100g.
  final double quantity;
}

@immutable
class Recipe {
  const Recipe({
    required this.id,
    required this.title,
    this.ingredients = const [],
    this.instructions = const [],
  });
  final String id;
  final String title;
  final List<RecipeIngredient> ingredients;
  final List<String> instructions;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'ingredients': [
          for (final item in ingredients) {'productId': item.productId, 'quantity': item.quantity},
        ],
        'instructions': instructions,
      };

  factory Recipe.fromJson(Map<String, Object?> j) => Recipe(
        id: j['id'] as String? ?? '',
        title: j['title'] as String? ?? '',
        ingredients: [
          for (final item in (j['ingredients'] as List?) ?? const [])
            if (item is Map<String, Object?>)
              RecipeIngredient(
                productId: item['productId'] as String? ?? '',
                quantity: (item['quantity'] as num?)?.toDouble() ?? 0,
              ),
        ],
        instructions: [
          for (final step in (j['instructions'] as List?) ?? const []) step.toString(),
        ],
      );
}

@immutable
class Routine {
  const Routine({required this.id, required this.title, required this.dueAt, this.repeat = RepeatRule.daily});
  final String id;
  final String title;
  final int dueAt;
  final RepeatRule repeat;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'dueAt': dueAt,
        'repeat': repeat.code,
      };

  factory Routine.fromJson(Map<String, Object?> j) => Routine(
        id: j['id'] as String? ?? '',
        title: j['title'] as String? ?? '',
        dueAt: (j['dueAt'] as num?)?.toInt() ?? 0,
        repeat: RepeatRule.fromCode(j['repeat'] as String?),
      );
}
