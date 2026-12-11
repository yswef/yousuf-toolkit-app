// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.device

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.yousuf.toolkit.R

@Composable
fun DeviceUsageScreen(onBack: () -> Unit) {
    DeviceScreen(
        onBack = onBack,
        initialTab = 0,
        titleOverride = stringResource(R.string.device_tab_usage),
        showTabs = false
    )
}

@Composable
fun DeviceNotificationsScreen(onBack: () -> Unit) {
    var tab by remember { mutableIntStateOf(0) }
    Column(Modifier.fillMaxSize()) {
        TabRow(selectedTabIndex = tab) {
            Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text(stringResource(R.string.notif_tab_notifications)) })
            Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text(stringResource(R.string.notif_tab_log)) })
        }
        when (tab) {
            0 -> DeviceScreen(
                onBack = onBack,
                initialTab = 3,
                titleOverride = stringResource(R.string.device_tab_notifications),
                showTabs = false
            )
            else -> feature.notiflog.NotiflogList()
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
