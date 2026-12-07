package feature.device

import androidx.compose.runtime.Composable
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
    DeviceScreen(
        onBack = onBack,
        initialTab = 3,
        titleOverride = stringResource(R.string.device_tab_notifications),
        showTabs = false
    )
}
