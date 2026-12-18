// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.emergency

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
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
import core.design.ScreenScaffold
import core.design.V3Group
import core.design.V3Hero
import core.design.V3SectionHeader
import data.local.LocalStore

private class EmergencyField(val key: String, val labelRes: Int, val single: Boolean = false)

private val emergencyFields = listOf(
    EmergencyField("blood", R.string.emergency_blood, single = true),
    EmergencyField("allergy", R.string.emergency_allergy),
    EmergencyField("chronic", R.string.emergency_chronic),
    EmergencyField("medicine", R.string.emergency_medicine),
    EmergencyField("contacts", R.string.emergency_contacts),
    EmergencyField("notes", R.string.emergency_notes),
)

@Composable
fun EmergencyScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    ScreenScaffold(title = stringResource(R.string.emergency_title), onBack = onBack) {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            V3Hero {
                Text("🩺", style = MaterialTheme.typography.displaySmall)
                Text(stringResource(R.string.emergency_title), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(stringResource(R.string.emergency_hint), style = MaterialTheme.typography.bodyMedium)
            }
            V3SectionHeader(title = stringResource(R.string.emergency_fields))
            V3Group {
                emergencyFields.forEach { field ->
                    var value by remember { mutableStateOf(store.emergencyField(field.key)) }
                    OutlinedTextField(
                        value = value,
                        onValueChange = {
                            value = it
                            store.setEmergencyField(field.key, it)
                        },
                        label = { Text(stringResource(field.labelRes)) },
                        singleLine = field.single,
                        minLines = if (field.single) 1 else 2,
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    )
                }
            }
            Text(
                stringResource(R.string.emergency_privacy_note),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                stringResource(R.string.emergency_sos_note),
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Bold
            )
        }
    }
}
