// منطق المال النقي — منقول من MoneyMath.kt بنفس السلوك تماماً (مغطّى باختبارات).
import '../entities/entities.dart';

const double _maxAmount = 1000000000000000.0;

/// يحوّل نصاً (أرقام عربية/هندية، فاصلة عشرية أو منقوطة، فواصل آلاف) إلى مبلغ موجب.
/// يُرجع null لأي مدخل غير صالح (فارغ، صفر، سالب، NaN، ∞، نقطتان...).
double? positiveMoneyAmount(String input) {
  final out = StringBuffer();
  for (final rune in input.trim().runes) {
    final ch = String.fromCharCode(rune);
    final digit = _digitValue(rune);
    if (digit != null) {
      out.write(digit);
    } else if (ch == '.' || ch == ',' || ch == '٫') {
      out.write('.');
    } else if (ch == '٬' || ch.trim().isEmpty) {
      // فاصل آلاف أو مسافة: يُتجاهل.
    } else {
      return null;
    }
  }
  final value = double.tryParse(out.toString());
  if (value == null || !value.isFinite || value <= 0 || value > _maxAmount) return null;
  return value;
}

/// قيمة الرقم من الأرقام اللاتينية (0-9) أو العربية-الهندية (٠-٩) أو الفارسية (۰-۹).
int? _digitValue(int rune) {
  if (rune >= 0x30 && rune <= 0x39) return rune - 0x30;
  if (rune >= 0x660 && rune <= 0x669) return rune - 0x660;
  if (rune >= 0x6F0 && rune <= 0x6F9) return rune - 0x6F0;
  return null;
}

/// تحويل عملة: المعدلات = وحدات لكل عملة الأساس.
double? convertCurrency(double amount, double sourceRate, double targetRate) {
  if (!amount.isFinite || amount < 0) return null;
  if (!sourceRate.isFinite || sourceRate <= 0) return null;
  if (!targetRate.isFinite || targetRate <= 0) return null;
  final v = amount / sourceRate * targetRate;
  return v.isFinite ? v : null;
}

/// مصروف فئة في شهر وعملة محددين (المصروفات فقط). [zoneOffset] لتحديد حدود الشهر.
double monthlyCategorySpending(
  List<LedgerEntry> entries,
  String category,
  String currency,
  int year,
  int month, {
  Duration zoneOffset = Duration.zero,
}) {
  var sum = 0.0;
  for (final e in entries) {
    if (e.income || e.category != category || e.currency != currency) continue;
    final d = DateTime.fromMillisecondsSinceEpoch(e.at, isUtc: true).add(zoneOffset);
    if (d.year == year && d.month == month) sum += e.amount;
  }
  return sum;
}

/// صافي الرصيد لعملة معيّنة (دخل − مصروف).
double netBalance(List<LedgerEntry> entries, String currency) {
  var sum = 0.0;
  for (final e in entries) {
    if (e.currency != currency) continue;
    sum += e.income ? e.amount : -e.amount;
  }
  return sum;
}
