// بوابة التوجيه الرباعية — منطق الحارس فقط (بلا واجهة).
// مطابقة لـ NavGraph.kt الأصلي:
//   !rightsAccepted → RIGHTS
//   authToken فارغ || !onboarded → AUTH
//   licenseCode غير فارغ → HOME
//   وإلا → INTRO
import '../entities/life_state.dart';

enum RouteDestination { rights, auth, home, intro }

/// يحل الوجهة التالية بناءً على حقول LifeState (مجال فقط، بلا جلسة خادم).
RouteDestination resolveRoute(LifeState s) {
  if (!s.rightsAccepted) return RouteDestination.rights;
  if (!s.onboarded) return RouteDestination.auth;
  if (s.licenseCode.isNotEmpty) return RouteDestination.home;
  return RouteDestination.intro;
}
