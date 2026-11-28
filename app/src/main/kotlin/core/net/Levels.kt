// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.net

/**
 * حساب المستوى من الخبرة بعدد نقاط الخبرة لكل مستوى القادم من app.json.
 * كان يُحسب بثابت 1000 في حمولة المزامنة بينما الشاشات تحسبه بـ xpPerLevel،
 * فيرى الخادم مستوى أقل من المستوى المعروض في التطبيق.
 */
fun syncLevel(xp: Int, xpPerLevel: Int): Int {
    if (xpPerLevel <= 0) return 1
    return (xp.coerceAtLeast(0) / xpPerLevel) + 1
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
