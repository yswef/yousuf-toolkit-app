// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.adhkar

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold

/**
 * شاشة الأذكار — أذكار الصباح وحدها والمساء وحدها، مع:
 * عدّاد دائري لكل ذكر، شريط «استمع» يقرأ النص صوتياً (TTS عربي)،
 * نقاط تقدّم «الذكر N من M»، ومفضلة بالنجوم.
 */
@Composable
fun AdhkarScreen(onBack: () -> Unit) {
    val context = LocalContext.current
    val categories = remember { AdhkarRepo.load(context) }
    val (morning, evening) = remember { AdhkarRepo.morningAndEvening(context) }
    val voice = remember { AdhkarVoice(context) }
    DisposableEffect(Unit) { onDispose { voice.shutdown() } }

    var selected by remember {
        val focus = AdhkarLaunch.pendingFocus
        AdhkarLaunch.pendingFocus = null
        mutableStateOf(
            when (focus) {
                AdhkarLaunch.FOCUS_MORNING -> morning
                AdhkarLaunch.FOCUS_EVENING -> evening
                else -> null
            }
        )
    }
    var query by remember { mutableStateOf("") }
    var favs by remember { mutableStateOf(AdhkarFavs.all(context)) }

    ScreenScaffold(
        title = selected?.title ?: stringResource(R.string.feature_adhkar),
        onBack = {
            voice.stop()
            if (selected != null) selected = null else onBack()
        }
    ) { padding ->
        val current = selected
        if (current != null) {
            DhikrPager(
                category = current,
                voice = voice,
                favs = favs,
                onToggleFav = { key ->
                    AdhkarFavs.toggle(context, key)
                    favs = AdhkarFavs.all(context)
                },
                modifier = Modifier.fillMaxSize().padding(padding)
            )
        } else {
            AdhkarHome(
                morning = morning,
                evening = evening,
                categories = categories,
                query = query,
                onQuery = { query = it },
                favs = favs,
                onOpen = { selected = it },
                onToggleFav = { key ->
                    AdhkarFavs.toggle(context, key)
                    favs = AdhkarFavs.all(context)
                },
                modifier = Modifier.fillMaxSize().padding(padding)
            )
        }
    }
}

private fun categoryIcon(title: String): String = when {
    title.contains("الصباح") -> "🌅"
    title.contains("المساء") -> "🌙"
    title.contains("النوم") -> "🛏"
    title.contains("الاستيقاظ") -> "⏰"
    title.contains("المسجد") -> "🕌"
    title.contains("الطعام") -> "🍽"
    title.contains("السفر") -> "✈"
    title.contains("الوضوء") -> "💧"
    title.contains("المنزل") -> "🏠"
    title.contains("الاستغفار") -> "📿"
    title.contains("الصلاة") -> "🕋"
    title.contains("الآذان") || title.contains("الأذان") -> "🔊"
    else -> "🤲"
}

@Composable
private fun AdhkarHome(
    morning: DhikrCategory,
    evening: DhikrCategory,
    categories: List<DhikrCategory>,
    query: String,
    onQuery: (String) -> Unit,
    favs: Set<String>,
    onOpen: (DhikrCategory) -> Unit,
    onToggleFav: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val filtered = if (query.isBlank()) categories else categories.filter { category ->
        category.title.contains(query, true) || category.items.any { it.text.contains(query, true) }
    }
    val favCats = categories.filter { favs.contains("c${it.id}") }
    LazyColumn(
        modifier,
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                AdhkarHero(
                    title = stringResource(R.string.adhkar_morning),
                    subtitle = stringResource(R.string.adhkar_morning_sub),
                    icon = "🌅",
                    onClick = { onOpen(morning) },
                    modifier = Modifier.weight(1f)
                )
                AdhkarHero(
                    title = stringResource(R.string.adhkar_evening),
                    subtitle = stringResource(R.string.adhkar_evening_sub),
                    icon = "🌙",
                    onClick = { onOpen(evening) },
                    modifier = Modifier.weight(1f)
                )
            }
        }
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp)) {
                    Text(stringResource(R.string.adhkar_reminder), style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        if (favCats.isNotEmpty()) {
            item {
                Text(
                    "⭐ " + stringResource(R.string.adhkar_favs),
                    style = MaterialTheme.typography.titleSmall,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
            items(favCats, key = { "fav${it.id}" }) { category ->
                AdhkarCategoryRow(
                    category = category,
                    fav = true,
                    onOpen = { onOpen(category) },
                    onToggleFav = { onToggleFav("c${category.id}") }
                )
            }
        }
        item {
            OutlinedTextField(
                value = query,
                onValueChange = onQuery,
                label = { Text(stringResource(R.string.adhkar_search)) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }
        if (filtered.isEmpty()) {
            item {
                Text(
                    stringResource(R.string.adhkar_none),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(16.dp)
                )
            }
        }
        items(filtered, key = { it.id }) { category ->
            AdhkarCategoryRow(
                category = category,
                fav = favs.contains("c${category.id}"),
                onOpen = { onOpen(category) },
                onToggleFav = { onToggleFav("c${category.id}") }
            )
        }
        item {
            Text(
                stringResource(R.string.adhkar_source),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 12.dp)
            )
        }
    }
}

@Composable
private fun AdhkarHero(
    title: String,
    subtitle: String,
    icon: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(modifier.clip(RoundedCornerShape(18.dp)).clickable(onClick = onClick)) {
        Column(
            Modifier.fillMaxWidth().padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(icon, fontSize = 30.sp)
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
            Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
        }
    }
}

@Composable
private fun AdhkarCategoryRow(
    category: DhikrCategory,
    fav: Boolean,
    onOpen: () -> Unit,
    onToggleFav: () -> Unit
) {
    Card(Modifier.fillMaxWidth().clickable(onClick = onOpen)) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(categoryIcon(category.title), fontSize = 22.sp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(category.title, fontWeight = FontWeight.Bold)
                Text(
                    stringResource(R.string.adhkar_items_count, category.items.size),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            TextButton(onClick = onToggleFav) {
                Text(if (fav) "⭐" else "☆", fontSize = 18.sp)
            }
        }
    }
}

/** صفحة الذكر الواحد: استمع + نقاط التقدّم + النص + عدّاد دائري + متابعة. */
@Composable
private fun DhikrPager(
    category: DhikrCategory,
    voice: AdhkarVoice,
    favs: Set<String>,
    onToggleFav: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val items = category.items
    var index by remember(category.id) { mutableIntStateOf(0) }
    val taps = remember(category.id) { mutableStateMapOf<Int, Int>() }
    if (items.isEmpty()) {
        Box(modifier, contentAlignment = Alignment.Center) {
            Text(stringResource(R.string.adhkar_none))
        }
        return
    }
    val pos = index.coerceIn(0, items.size - 1)
    val dhikr = items[pos]
    val tapped = taps[dhikr.id] ?: 0
    val remaining = (dhikr.count - tapped).coerceAtLeast(0)

    Column(modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // شريط الاستمع (تحويل النص إلى صوت)
        Card(Modifier.fillMaxWidth()) {
            Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    stringResource(R.string.adhkar_listen),
                    style = MaterialTheme.typography.titleSmall,
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = { voice.speak(dhikr.text) }) { Text("▶") }
                Spacer(Modifier.width(8.dp))
                Button(onClick = { voice.stop() }) { Text("⏹") }
            }
        }

        // التقدّم: الذكر N من M + نقاط
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                stringResource(R.string.adhkar_of, pos + 1, items.size),
                style = MaterialTheme.typography.labelLarge,
                modifier = Modifier.weight(1f)
            )
            Row(
                Modifier.weight(2f).horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                items.forEachIndexed { i, _ ->
                    Box(
                        Modifier
                            .size(if (i == pos) 10.dp else 7.dp)
                            .clip(CircleShape)
                            .background(
                                if (i == pos) MaterialTheme.colorScheme.primary
                                else MaterialTheme.colorScheme.surfaceVariant
                            )
                    )
                }
            }
        }

        // نص الذكر
        Card(Modifier.fillMaxWidth().weight(1f, fill = true)) {
            Column(
                Modifier.fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.Center
            ) {
                Text(
                    dhikr.text,
                    style = MaterialTheme.typography.bodyLarge,
                    lineHeight = 30.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        // النجمة + العدّاد الدائري + متابعة
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
            TextButton(onClick = { onToggleFav("d${dhikr.id}") }) {
                Text(if (favs.contains("d${dhikr.id}")) "⭐ مفضّل" else "☆ إضافة للمفضلة")
            }
        }
        Column(
            Modifier.fillMaxWidth().padding(bottom = 18.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(
                Modifier
                    .size(96.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primary)
                    .clickable { if (remaining > 0) taps[dhikr.id] = tapped + 1 },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    if (remaining == 0) "✓" else remaining.toString(),
                    color = MaterialTheme.colorScheme.onPrimary,
                    fontSize = 32.sp,
                    fontWeight = FontWeight.Black
                )
            }
            Text(
                if (remaining == 0) stringResource(R.string.adhkar_done) else stringResource(R.string.adhkar_tap),
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Button(
                onClick = {
                    voice.stop()
                    index = if (pos + 1 < items.size) pos + 1 else 0
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    if (pos + 1 < items.size) stringResource(R.string.adhkar_next)
                    else stringResource(R.string.adhkar_restart)
                )
            }
        }
    }
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
