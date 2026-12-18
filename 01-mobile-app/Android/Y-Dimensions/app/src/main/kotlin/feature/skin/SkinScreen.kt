// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.skin

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.design.experience.ExperienceCatalog
import core.design.experience.ExperienceTheme
import data.local.LocalStore

/**
 * شاشة ثيمات التجربة: كل ثيم = طريقة تنقّل + هوية + شخصيات.
 * المجاني يُطبَّق مباشرة، والمميز يُشترى بالنقاط أو يُفعَّل بالترخيص.
 */
@Composable
fun SkinScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val context = LocalContext.current
    var refresh by remember { mutableIntStateOf(0) }
    ScreenScaffold(title = stringResource(R.string.skin_title), onBack = onBack) { padding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                stringResource(R.string.exp_store_sub),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            key(refresh) {
                ExperienceCatalog.all.forEach { exp ->
                    ExperienceCard(
                        exp = exp,
                        active = store.accent == exp.key,
                        owned = !exp.premium || store.ownsTheme(exp.key),
                        onApply = {
                            store.saveSkin(exp.key)
                            refresh++
                        },
                        onBuy = {
                            if (store.buyJournalAsset("theme", exp.key, exp.pricePoints)) {
                                store.saveSkin(exp.key)
                                refresh++
                            }
                        }
                    )
                }
            }
        }
    }
}

@Composable
private fun ExperienceCard(
    exp: ExperienceTheme,
    active: Boolean,
    owned: Boolean,
    onApply: () -> Unit,
    onBuy: () -> Unit
) {
    val shape = RoundedCornerShape(22.dp)
    val dark = androidx.compose.foundation.isSystemInDarkTheme()
    Column(
        Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f))
            .border(
                if (active) 2.dp else 1.dp,
                if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline.copy(alpha = 0.3f),
                shape
            )
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // معاينة التدرّج + الشخصيات
        Box(
            Modifier
                .fillMaxWidth()
                .height(74.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(exp.gradient(dark))
        ) {
            Row(
                Modifier
                    .align(Alignment.Center)
                    .padding(8.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                exp.characters.forEach { c ->
                    Text(c.emoji, fontSize = 26.sp)
                }
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(stringResource(exp.nameRes), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(
                    stringResource(exp.descRes),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // شارة طريقة التنقّل
            Box(
                Modifier
                    .clip(RoundedCornerShape(50))
                    .background(MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f))
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    stringResource(exp.navLabelRes),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
            }
            Box(Modifier.weight(1f))
            when {
                active -> Text(
                    stringResource(R.string.shop_theme_active),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                owned -> Button(onClick = onApply) { Text(stringResource(R.string.shop_theme_apply)) }
                else -> Button(onClick = onBuy) {
                    Text(stringResource(R.string.shop_theme_buy_points, exp.pricePoints))
                }
            }
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
