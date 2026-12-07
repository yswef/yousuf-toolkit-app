// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.design

import androidx.compose.foundation.layout.size
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R

/**
 * زر علامة تعجب (!) لشرح الحقل: بدل عرض الشرح الطويل دائماً تحت كل حقل،
 * يظهر زر صغير (!) وعند الضغط تُعرض ملاحظة الحقل في نافذة صغيرة.
 */
@Composable
fun FieldHintButton(
    hint: String,
    modifier: Modifier = Modifier
) {
    var open by remember { mutableStateOf(false) }
    IconButton(onClick = { open = true }, modifier = modifier.size(30.dp)) {
        Text(
            "!",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = MaterialTheme.colorScheme.primary
        )
    }
    if (open) {
        AlertDialog(
            onDismissRequest = { open = false },
            title = { Text(stringResource(R.string.field_hint_title)) },
            text = { Text(hint) },
            confirmButton = {
                TextButton(onClick = { open = false }) {
                    Text(stringResource(R.string.theme_locked_ok))
                }
            }
        )
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
