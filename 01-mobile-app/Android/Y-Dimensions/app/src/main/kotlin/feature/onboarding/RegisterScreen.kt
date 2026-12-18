// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.onboarding

import android.graphics.BitmapFactory
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import data.local.LocalStore
import java.io.File

private val nationalities = listOf(
    "يمني", "سعودي", "مصري", "إماراتي", "أردني", "كويتي", "قطري", "بحريني", "عماني",
    "عراقي", "سوري", "سوداني", "مغربي", "تونسي", "ليبي", "جزائري", "فلسطيني", "لبناني",
    "تركي", "إندونيسي", "ماليزي", "باكستاني", "هندي", "بريطاني", "أمريكي", "ألماني", "فرنسي", "آخر"
)

/**
 * صفحة التسجيل متعددة الخطوات:
 * 1) الصورة والاسم  2) الجنس وتاريخ الميلاد (عمر تلقائي) والجنسية  3) الجسم والهدف وتفعيل الاشتراك.
 */
@Composable
fun RegisterScreen(onBack: () -> Unit, onDone: () -> Unit) {
    val store = LocalStore.current
    val context = LocalContext.current
    var step by remember { mutableIntStateOf(0) }

    var photoBitmap by remember { mutableStateOf<android.graphics.Bitmap?>(null) }
    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            runCatching {
                val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: return@runCatching
                val file = File(context.filesDir, "user_photo.jpg")
                file.writeBytes(bytes)
                store.saveProfilePhoto(file.absolutePath)
                photoBitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            }
        }
    }

    var name by remember { mutableStateOf(store.profileName) }
    var gender by remember { mutableStateOf(store.profileGender) }
    var day by remember { mutableStateOf(if (store.profileBirthDay > 0) store.profileBirthDay.toString() else "") }
    var month by remember { mutableStateOf(if (store.profileBirthMonth > 0) store.profileBirthMonth.toString() else "") }
    var year by remember { mutableStateOf(if (store.profileBirthYear > 0) store.profileBirthYear.toString() else "") }
    var nationality by remember { mutableStateOf(store.profileNationality) }
    var natDialog by remember { mutableStateOf(false) }
    var natStatus by remember { mutableStateOf<String?>(null) }

    var height by remember { mutableStateOf(if (store.profileHeight > 0) store.profileHeight.toString() else "") }
    var weight by remember { mutableStateOf(if (store.profileWeight > 0) store.profileWeight.toString() else "") }
    var goal by remember { mutableStateOf(store.profileGoal) }
    var note by remember { mutableStateOf("") }
    var license by remember { mutableStateOf("") }

    val computedAge = remember(day, month, year) {
        runCatching {
            val b = java.time.LocalDate.of(year.toInt(), month.toInt(), day.toInt())
            var age = java.time.LocalDate.now().year - b.year
            val t = java.time.LocalDate.now()
            if (t.monthValue < b.monthValue || (t.monthValue == b.monthValue && t.dayOfMonth < b.dayOfMonth)) age--
            if (age in 0..120) age else null
        }.getOrNull()
    }

    ScreenScaffold(title = stringResource(R.string.register_title) + " (${step + 1}/3)", onBack = onBack) {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).imePadding().padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (step) {
                0 -> {
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        if (photoBitmap != null) {
                            Image(
                                bitmap = photoBitmap!!.asImageBitmap(),
                                contentDescription = stringResource(R.string.register_photo),
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(110.dp).clip(CircleShape).clickable { photoPicker.launch("image/*") }
                            )
                        } else {
                            OutlinedButton(onClick = { photoPicker.launch("image/*") }) {
                                Text(stringResource(R.string.register_photo))
                            }
                        }
                    }
                    OutlinedTextField(
                        value = name, onValueChange = { name = it },
                        label = { Text(stringResource(R.string.register_name)) },
                        singleLine = true, modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = { if (name.isNotBlank()) step = 1 },
                        enabled = name.isNotBlank(),
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(stringResource(R.string.register_next)) }
                }
                1 -> {
                    Text(stringResource(R.string.register_gender), style = MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { gender = "male" }) {
                            Text(stringResource(R.string.gender_male) + if (gender == "male") " ✓" else "")
                        }
                        OutlinedButton(onClick = { gender = "female" }) {
                            Text(stringResource(R.string.gender_female) + if (gender == "female") " ✓" else "")
                        }
                    }
                    Text(stringResource(R.string.register_birth), style = MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = day, onValueChange = { day = it.filter { c -> c.isDigit() }.take(2) },
                            label = { Text(stringResource(R.string.agecalc_day)) }, singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = month, onValueChange = { month = it.filter { c -> c.isDigit() }.take(2) },
                            label = { Text(stringResource(R.string.agecalc_month)) }, singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = year, onValueChange = { year = it.filter { c -> c.isDigit() }.take(4) },
                            label = { Text(stringResource(R.string.agecalc_year)) }, singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1.2f)
                        )
                    }
                    computedAge?.let {
                        Text(
                            stringResource(R.string.register_age_is, it),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    OutlinedButton(onClick = { natDialog = true }, modifier = Modifier.fillMaxWidth()) {
                        Text(
                            if (nationality.isBlank()) stringResource(R.string.register_nationality)
                            else stringResource(R.string.register_nationality) + ": " + nationality
                        )
                    }
                    natStatus?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Button(
                        onClick = {
                            store.saveProfileDetails(
                                gender, day.toIntOrNull() ?: 0, month.toIntOrNull() ?: 0, year.toIntOrNull() ?: 0,
                                nationality, height.toIntOrNull() ?: 0, weight.toIntOrNull() ?: 0
                            )
                            step = 2
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(stringResource(R.string.register_next)) }
                }
                else -> {
                    Text(stringResource(R.string.register_body), style = MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = height, onValueChange = { height = it.filter { c -> c.isDigit() }.take(3) },
                            label = { Text(stringResource(R.string.register_height)) }, singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = weight, onValueChange = { weight = it.filter { c -> c.isDigit() }.take(3) },
                            label = { Text(stringResource(R.string.register_weight)) }, singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                    }
                    Text(
                        stringResource(R.string.register_body_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedTextField(
                        value = goal, onValueChange = { goal = it },
                        label = { Text(stringResource(R.string.register_goal)) },
                        minLines = 2, modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = note, onValueChange = { note = it },
                        label = { Text(stringResource(R.string.register_note)) },
                        minLines = 2, modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = license, onValueChange = { license = it },
                        label = { Text(stringResource(R.string.register_license)) },
                        singleLine = true, modifier = Modifier.fillMaxWidth()
                    )
                    Text(
                        stringResource(R.string.register_license_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        onClick = {
                            val age = computedAge ?: 0
                            store.saveProfile(name, age, goal, nationality)
                            store.saveProfileDetails(
                                gender, day.toIntOrNull() ?: 0, month.toIntOrNull() ?: 0, year.toIntOrNull() ?: 0,
                                nationality, height.toIntOrNull() ?: 0, weight.toIntOrNull() ?: 0
                            )
                            if (license.isNotBlank()) store.saveLicense(license.trim())
                            onDone()
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(stringResource(R.string.register_finish)) }
                }
            }
        }
    }

    if (natDialog) {
        AlertDialog(
            onDismissRequest = { natDialog = false },
            title = { Text(stringResource(R.string.register_nationality)) },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        stringResource(R.string.register_nat_auto_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    TextButton(onClick = {
                        natDialog = false
                        natStatus = runCatching {
                            val lm = context.getSystemService(android.content.Context.LOCATION_SERVICE)
                                as android.location.LocationManager
                            val loc = lm.getLastKnownLocation(android.location.LocationManager.NETWORK_PROVIDER)
                                ?: lm.getLastKnownLocation(android.location.LocationManager.GPS_PROVIDER)
                            if (loc != null) {
                                val geocoder = android.location.Geocoder(context, java.util.Locale("ar"))
                                @Suppress("DEPRECATION")
                                val addresses = geocoder.getFromLocation(loc.latitude, loc.longitude, 1)
                                val country = addresses?.firstOrNull()?.countryName
                                if (!country.isNullOrBlank()) {
                                    nationality = country
                                    context.getString(R.string.register_nat_found, country)
                                } else {
                                    context.getString(R.string.register_nat_failed)
                                }
                            } else {
                                context.getString(R.string.register_nat_failed)
                            }
                        }.getOrElse { context.getString(R.string.register_nat_failed) }
                    }) { Text(stringResource(R.string.register_nat_auto)) }
                    nationalities.forEach { n ->
                        Text(
                            n,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    nationality = n
                                    natDialog = false
                                }
                                .padding(vertical = 6.dp)
                        )
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { natDialog = false }) { Text(stringResource(R.string.setup_dismiss)) }
            }
        )
    }
}
