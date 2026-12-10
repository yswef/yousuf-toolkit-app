// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.settings

import android.content.Intent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.List
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import com.yousuf.toolkit.R
import core.design.V3Group
import core.design.V3Row
import core.design.V3SectionHeader
import java.io.File

/**
 * قسم «كتب PDF» في الإعدادات:
 *  1) زر «استخراج ملف فئات الكتب (MD)» — يُنشئ ملفاً بكل الفئات الكبيرة
 *     وتحت كل فئة فئاتها الفرعية، وفي نهايته قالب بيانات JSON، ويشاركه.
 *  2) تحت الزر مباشرة: بطاقة «قالب بيانات الكتاب (JSON)» مع زر نسخ.
 */
@Composable
fun BookCategoriesSection() {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    var templateShown by remember { mutableStateOf(false) }
    var copied by remember { mutableStateOf(false) }

    val mdText = remember {
        runCatching {
            context.resources.openRawResource(R.raw.book_categories_md)
                .bufferedReader(Charsets.UTF_8).readText()
        }.getOrDefault("")
    }
    val templateJson = remember(mdText) {
        val marker = mdText.indexOf("```json")
        if (marker >= 0) {
            val start = marker + "```json".length
            val end = mdText.indexOf("```", start)
            if (end > start) mdText.substring(start, end).trim() else ""
        } else ""
    }

    V3SectionHeader(title = stringResource(R.string.book_section_title))
    V3Group {
        V3Row(
            title = stringResource(R.string.book_export_md),
            subtitle = stringResource(R.string.book_export_md_sub),
            icon = Icons.Filled.List,
            onClick = {
                runCatching {
                    val dir = File(context.cacheDir, "shared").apply { mkdirs() }
                    val file = File(dir, "book-categories.md")
                    file.writeText(mdText, Charsets.UTF_8)
                    val uri = FileProvider.getUriForFile(context, "${context.packageName}.files", file)
                    val send = Intent(Intent.ACTION_SEND).apply {
                        type = "text/markdown"
                        putExtra(Intent.EXTRA_STREAM, uri)
                        putExtra(Intent.EXTRA_SUBJECT, "فئات كتب PDF — Y- Dimensions")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    context.startActivity(
                        Intent.createChooser(send, context.getString(R.string.book_export_chooser))
                    )
                }
            }
        )
        V3Row(
            title = stringResource(R.string.book_template_row),
            subtitle = stringResource(R.string.book_template_sub),
            icon = Icons.Filled.Info,
            divider = true,
            onClick = { templateShown = !templateShown }
        )
    }

    if (templateShown && templateJson.isNotEmpty()) {
        Card(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp)
        ) {
            Column(Modifier.padding(16.dp)) {
                Text(
                    stringResource(R.string.book_template_title),
                    style = MaterialTheme.typography.titleSmall
                )
                Text(
                    templateJson,
                    style = MaterialTheme.typography.labelSmall,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier
                        .padding(top = 8.dp)
                        .heightIn(max = 260.dp)
                        .verticalScroll(rememberScrollState())
                )
                Button(
                    onClick = {
                        clipboard.setText(AnnotatedString(templateJson))
                        copied = true
                    },
                    Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp)
                ) {
                    Text(stringResource(R.string.book_copy_template))
                }
                if (copied) {
                    Text(
                        stringResource(R.string.book_copied),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.padding(top = 6.dp)
                    )
                }
            }
        }
    }
}
