// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.home

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.outlined.ShoppingCart
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.V3Avatar
import data.local.LocalStore

/**
 * الهيدر الموحّد لكل الصفحات: الأفاتار → الملف الشخصي، المستوى وXP، الحيوية،
 * النقاط (◆) مع شراء، شارة PRO/FREE، المتجر، والإعدادات.
 */
@Composable
fun AppHeader(
    onProfile: () -> Unit,
    onSettings: () -> Unit,
    onStore: () -> Unit,
    onBuyPoints: () -> Unit,
    onSubscribe: () -> Unit,
    modifier: Modifier = Modifier
) {
    val store = LocalStore.current
    LaunchedEffect(Unit) { store.refillEnergyTick() }
    Row(
        modifier = modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        V3Avatar(
            name = store.profileName,
            fallback = stringResource(R.string.v3_avatar_guest),
            onClick = onProfile
        )
        Column(Modifier.weight(1f)) {
            Text(
                if (store.profileName.isNotBlank()) store.profileName else stringResource(R.string.v3_avatar_guest),
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    stringResource(R.string.header_level, store.level),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.primary
                )
                LinearProgressIndicator(
                    progress = { store.xpInLevel / 100f },
                    modifier = Modifier.weight(1f).height(4.dp).clip(CircleShape)
                )
            }
        }
        Surface(
            shape = RoundedCornerShape(12.dp),
            color = MaterialTheme.colorScheme.secondaryContainer,
            onClick = onBuyPoints
        ) {
            Row(
                Modifier.padding(horizontal = 7.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                Text("◆", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                Text(
                    store.points.toString(),
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold
                )
                Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.shop_buy_points), Modifier.size(13.dp))
            }
        }
        Surface(
            shape = RoundedCornerShape(12.dp),
            color = MaterialTheme.colorScheme.tertiaryContainer,
            onClick = onBuyPoints
        ) {
            Row(
                Modifier.padding(horizontal = 7.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                Text("⚡", style = MaterialTheme.typography.labelSmall)
                Text(
                    "${store.energy}/${store.energyMax()}",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold
                )
            }
        }
        Surface(
            shape = RoundedCornerShape(10.dp),
            color = if (store.licenseCode.isNotBlank()) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
            onClick = onSubscribe
        ) {
            Text(
                if (store.licenseCode.isNotBlank()) stringResource(R.string.header_pro)
                else stringResource(R.string.header_free),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Black,
                color = if (store.licenseCode.isNotBlank()) MaterialTheme.colorScheme.onPrimary
                else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 7.dp, vertical = 4.dp)
            )
        }
        IconButton(onClick = onStore, modifier = Modifier.size(34.dp)) {
            Icon(Icons.Outlined.ShoppingCart, contentDescription = stringResource(R.string.header_store))
        }
        IconButton(onClick = onSettings, modifier = Modifier.size(34.dp)) {
            Icon(Icons.Filled.Settings, contentDescription = stringResource(R.string.feature_settings))
        }
    }
}
