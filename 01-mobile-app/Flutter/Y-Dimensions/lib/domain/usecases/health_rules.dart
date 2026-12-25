// قواعد الصحة النقية: كالوري اليوم، تكلفة/سعرات الوصفة، وتوليد مهام الروتين.
import '../entities/entities.dart';
import '../entities/health.dart';

class HealthRules {
  const HealthRules();

  int caloriesOn(List<MealEntry> entries, DateTime day) {
    final key = _dayKey(day);
    var total = 0;
    for (final entry in entries) {
      if (_dayKey(DateTime.fromMillisecondsSinceEpoch(entry.at)) == key) {
        total += entry.calories;
      }
    }
    return total;
  }

  double recipeCost(Recipe recipe, List<Product> products) {
    final byId = {for (final product in products) product.id: product};
    var total = 0.0;
    for (final ingredient in recipe.ingredients) {
      final product = byId[ingredient.productId];
      if (product == null) continue;
      final price = product.price;
      if (price == null) continue;
      final packageQuantity = product.quantity > 0 ? product.quantity : 1;
      total += price * ingredient.quantity / packageQuantity;
    }
    return total;
  }

  double recipeCalories(Recipe recipe, List<Product> products) {
    final byId = {for (final product in products) product.id: product};
    var total = 0.0;
    for (final ingredient in recipe.ingredients) {
      final product = byId[ingredient.productId];
      if (product != null) {
        total += product.caloriesPer100g * ingredient.quantity / 100;
      }
    }
    return total;
  }

  /// يحوّل كل روتين إلى Task دورية مع معرّفات متتابعة بلا تكرار.
  List<Task> routineTasks(List<Routine> routines, int startId, DateTime now) => [
        for (var i = 0; i < routines.length; i++)
          Task(
            id: startId + i,
            title: routines[i].title,
            createdAt: now.millisecondsSinceEpoch,
            dueAt: routines[i].dueAt,
            repeat: routines[i].repeat,
          ),
      ];

  String _dayKey(DateTime value) =>
      '${value.year.toString().padLeft(4, '0')}-'
      '${value.month.toString().padLeft(2, '0')}-'
      '${value.day.toString().padLeft(2, '0')}';
}
