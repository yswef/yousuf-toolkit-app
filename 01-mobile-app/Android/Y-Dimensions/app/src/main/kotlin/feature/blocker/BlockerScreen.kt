package feature.blocker

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.yousuf.toolkit.R
import feature.device.DeviceScreen

@Composable
fun BlockerScreen(onBack: () -> Unit) {
    DeviceScreen(onBack = onBack, initialTab = 1, titleOverride = stringResource(R.string.feature_blocker), showTabs = false)
}
