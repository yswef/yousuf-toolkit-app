import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/health.dart';
import 'package:yousuf_toolkit/domain/usecases/health_rules.dart';

void main() {
  const rules = HealthRules();
  final day = DateTime(2026, 3, 10, 12);
  final entries = [
    MealEntry(id: 1, title: 'breakfast', calories: 350, at: DateTime(2026, 3, 10, 8).millisecondsSinceEpoch),
    MealEntry(id: 2, title: 'lunch', calories: 650, at: day.millisecondsSinceEpoch),
    MealEntry(id: 3, title: 'other day', calories: 900, at: DateTime(2026, 3, 11, 8).millisecondsSinceEpoch),
  ];

  test('caloriesOn sums only the requested local day', () {
    expect(rules.caloriesOn(entries, day), 1000);
  });

  test('recipe cost and calories use actual product values', () {
    const recipe = Recipe(
      id: 'r1',
      title: 'Oats',
      ingredients: [
        RecipeIngredient(productId: 'p1', quantity: 50),
        RecipeIngredient(productId: 'p2', quantity: 2),
      ],
    );
    const products = [
      Product(id: 'p1', name: 'Oats', price: 2, quantity: 100, caloriesPer100g: 380),
      Product(id: 'p2', name: 'Milk', price: 1.5, quantity: 100, caloriesPer100g: 60),
    ];
    expect(rules.recipeCost(recipe, products), closeTo(1.03, 1e-9));
    expect(rules.recipeCalories(recipe, products), closeTo(191.2, 1e-9));
  });

  test('routines become recurring tasks with sequential ids', () {
    const routines = [
      Routine(id: 'h', title: 'Hygiene', dueAt: 100, repeat: RepeatRule.weekly),
      Routine(id: 'm', title: 'Meal log', dueAt: 200),
    ];
    final tasks = rules.routineTasks(routines, 10, DateTime(2026, 3, 10));
    expect(tasks.map((task) => task.id), [10, 11]);
    expect(tasks.first.repeat, RepeatRule.weekly);
    expect(tasks.last.repeat, RepeatRule.daily);
  });
}
