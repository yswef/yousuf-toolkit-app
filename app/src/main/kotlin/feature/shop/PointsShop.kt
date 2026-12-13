// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.shop

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.V3SectionHeader
import data.local.Store

private data class PointPack(val points: Int, val usd: Double, val bonus: String)

private val packs = listOf(
    PointPack(100, 1.0, ""),
    PointPack(550, 5.0, "+10%"),
    PointPack(1200, 10.0, "+20%"),
    PointPack(3000, 25.0, "+20%"),
)

/** أسعار التحويل الرسمية المعلنة للمستخدمين. */
private const val USD_TO_YER = 530.0
private const val SAR_TO_YER = 140.0

private val paymentMethods = listOf(
    "جــيب (يمني)" to "784609423",
    "كريمي (يمني)" to "3121735503",
    "كريمي (دولار)" to "3121731133",
    "كريمي (سعودي)" to "3121800348",
)

/**
 * قسم النقاط والاشتراك والطاقة داخل صفحة المتجر:
 * باقات نقاط، طرق الدفع الحقيقية، تعبئة/توسعة الحيوية، وحالة الاشتراك.
 */
@Composable
fun PointsShopSection(store: Store) {
    val context = LocalContext.current
    var status by remember { mutableStateOf<String?>(null) }

    V3SectionHeader(title = stringResource(R.string.shop_packs))
    packs.forEach { pack ->
        val yerLabel = stringResource(R.string.shop_yer)
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.shop_pack_points, pack.points), fontWeight = FontWeight.Bold)
                Text(
                    buildString {
                        append("$")
                        append(pack.usd)
                        append(" ≈ ")
                        append((pack.usd * USD_TO_YER).toInt())
                        append(" ")
                        append(yerLabel)
                        if (pack.bonus.isNotEmpty()) append("  " + pack.bonus)
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Button(onClick = {
                status = context.getString(R.string.shop_transfer_note)
            }) { Text(stringResource(R.string.shop_buy_pack)) }
        }
    }

    V3SectionHeader(title = stringResource(R.string.shop_payment))
    paymentMethods.forEach { (label, number) ->
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Column(Modifier.weight(1f)) {
                Text(label, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                Text(number, style = MaterialTheme.typography.titleSmall)
            }
            OutlinedButton(onClick = {
                val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                clipboard.setPrimaryClip(ClipData.newPlainText(label, number))
                status = context.getString(R.string.shop_copied)
            }) { Text(stringResource(R.string.shop_copy)) }
        }
    }
    Text(
        stringResource(R.string.shop_rates, USD_TO_YER.toInt(), SAR_TO_YER.toInt()) + "\n" +
            stringResource(R.string.shop_owner_name),
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        modifier = Modifier.padding(16.dp)
    )
    TextButton(onClick = {
        val mail = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_EMAIL, arrayOf("yswefalhmzy@gmail.com"))
            putExtra(Intent.EXTRA_SUBJECT, context.getString(R.string.shop_mail_subject))
            putExtra(Intent.EXTRA_TEXT, context.getString(R.string.shop_mail_body, store.points))
        }
        runCatching { context.startActivity(Intent.createChooser(mail, context.getString(R.string.shop_support))) }
    }) { Text(stringResource(R.string.shop_support)) }

    V3SectionHeader(title = stringResource(R.string.shop_energy_title))
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Column(Modifier.weight(1f)) {
            Text(stringResource(R.string.shop_energy_pack), fontWeight = FontWeight.Bold)
            Text(stringResource(R.string.shop_energy_pack_hint, 50), style = MaterialTheme.typography.bodySmall)
        }
        Button(onClick = {
            status = context.getString(if (store.buyEnergyPack()) R.string.shop_energy_done else R.string.shop_not_enough)
        }) { Text(stringResource(R.string.shop_buy_pack)) }
    }
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Column(Modifier.weight(1f)) {
            Text(stringResource(R.string.shop_tank_upgrade), fontWeight = FontWeight.Bold)
            Text(
                stringResource(R.string.shop_tank_hint, 300, store.energyTankBonus),
                style = MaterialTheme.typography.bodySmall
            )
        }
        Button(onClick = {
            status = context.getString(if (store.upgradeEnergyTank()) R.string.shop_tank_done else R.string.shop_not_enough)
        }) { Text(stringResource(R.string.shop_upgrade)) }
    }

    V3SectionHeader(title = stringResource(R.string.shop_sub_title))
    Card(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp)) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                stringResource(R.string.header_free) + " — " + stringResource(R.string.shop_free_desc),
                style = MaterialTheme.typography.bodySmall
            )
            Text(
                stringResource(R.string.header_pro) + " — " + stringResource(R.string.shop_pro_desc),
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Bold
            )
            Text(
                stringResource(
                    R.string.shop_sub_state,
                    stringResource(if (store.licenseCode.isNotBlank()) R.string.header_pro else R.string.header_free)
                ),
                style = MaterialTheme.typography.labelMedium
            )
        }
    }
    status?.let {
        Text(
            it,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(16.dp)
        )
    }
}
