// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.workouts

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import feature.watch.ImageLoader
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.withTimeoutOrNull

/** حركة إرشادية نوعية تستخدم للصور الفعلية وللرسم الاحتياطي عند انقطاع الشبكة. */
enum class ExerciseMotionKind {
    SQUAT, LUNGE, PUSH, PLANK, PULL, PRESS, CURL, RAISE,
    BRIDGE, CRUNCH, LEG_RAISE, CALF_RAISE, HIP_MOBILITY, KICKBACK, SHRUG,
    MOUNTAIN_CLIMBER, CYCLING, WALK, JUMP, JUMP_ROPE, HIGH_KNEE, BURPEE, BIRD_DOG,
    SIDE_PLANK, HALO, TRICEPS_EXTENSION, HINGE, NECK_ROTATION, SHOULDER_ROTATION,
    KNEE_TO_CHEST, CHEST_STRETCH, ROTATION, CAT_COW, CHILD_POSE,
    NECK_STRETCH, STRETCH, GENERAL
}

/** يربط كل اسم تمرين في البرامج الجاهزة بصورة الحركة المطابقة إن توفرت في المكتبة. */
fun plannedExerciseAnimationId(name: String): String? {
    val n = name.lowercase()
    return when {
        "سكوات قفز" in n || "jump squat" in n -> "Freehand_Jump_Squat"
        "سكوات" in n || "قرفصاء" in n || "squat" in n -> "Bodyweight_Squat"
        "ضغط الكتف" in n -> "Dumbbell_Shoulder_Press"
        "ضغط (" in n -> "Pushups"
        "تجديف بذراع واحدة" in n -> "One-Arm_Dumbbell_Row"
        "إحماء" in n && "مشي" in n -> "Walking_Treadmill"
        "إحماء خفيف" in n -> "Jogging_Treadmill"
        "رفرفة جانبية" in n -> "Side_Lateral_Raise"
        "بايسبس" in n || "biceps curl" in n -> "Dumbbell_Bicep_Curl"
        "ترايسبس" in n -> "Dumbbell_One-Arm_Triceps_Extension"
        "بلانك جانبي" in n || "side plank" in n -> "Side_Bridge"
        "بلانك" in n || "plank" in n -> "Plank"
        "وضعية الطفل" in n || "child pose" in n -> "Childs_Pose"
        "دوران الكتفين" in n || "shoulder circles" in n -> "Shoulder_Circles"
        "طعنات" in n || "لانج" in n || "lunge" in n -> "Bodyweight_Walking_Lunge"
        "جسر الحوض" in n || "glute bridge" in n -> "Butt_Lift_Bridge"
        "كرنش" in n || "crunch" in n || "sit-up" in n -> "Crunches"
        "رفع الساقين" in n || "leg raise" in n -> "Flat_Bench_Lying_Leg_Raise"
        "تسلق الجبل" in n || "mountain climber" in n -> "Mountain_Climbers"
        "تمدد القط والجمل" in n || "cat-cow" in n -> "Cat_Stretch"
        "تمدد الرقبة" in n || "الرقبة" in n || "neck stretch" in n -> "Side_Neck_Stretch"
        "تمدد أمامي للأرجل" in n || "تمدد ختامي" in n || "hamstring stretch" in n -> "Hamstring_Stretch"
        "تمدد الصدر عند الجدار" in n || "تمدد الكتفين والصدر" in n || "chest stretch" in n -> "Dynamic_Chest_Stretch"
        "ركبة للصدر" in n || "knee to chest" in n -> "One_Knee_To_Chest"
        "التفاف الجذع جالساً" in n || "seated twist" in n -> "Seated_Barbell_Twist"
        "مشي" in n || "walk" in n -> "Walking_Treadmill"
        "هرولة" in n || "jog" in n -> "Jogging_Treadmill"
        // These movements are animated by the exercise-specific vector routine instead.
        else -> null
    }
}

/** الأداة المستخدمة في الخطط حتى تظهر أيضاً في الرسم الاحتياطي عند عدم تحميل الصور. */
fun plannedExerciseEquipment(name: String): String {
    val n = name.lowercase()
    return if (
        listOf("ضغط الكتف", "تجديف بذراع واحدة", "رفرفة جانبية", "بايسبس", "ترايسبس").any(n::contains)
    ) "dumbbell" else "body only"
}

/** تصنيف حركي مبني على اسم التمرين، العضلات وتعليماته؛ لا يحتاج اتصالاً بالشبكة. */
fun exerciseMotionKind(
    name: String,
    category: String = "strength",
    primaryMuscles: List<String> = emptyList()
): ExerciseMotionKind {
    val n = name.lowercase().replace('_', ' ').replace('-', ' ')
    val c = category.lowercase()
    return when {
        listOf("jump rope", "rope jumping", "قفز الحبل").any(n::contains) -> ExerciseMotionKind.JUMP_ROPE
        listOf("high knee", "ركبة عالية").any(n::contains) -> ExerciseMotionKind.HIGH_KNEE
        listOf("burpee", "بيربي").any(n::contains) -> ExerciseMotionKind.BURPEE
        listOf("bird dog", "bird-dog", "الطائر-الكلب", "الطائر الكلب").any(n::contains) -> ExerciseMotionKind.BIRD_DOG
        listOf("child pose", "child's pose", "وضعية الطفل").any(n::contains) -> ExerciseMotionKind.CHILD_POSE
        listOf("neck rotation", "neck roll", "دوران الرقبة", "لف الرقبة").any(n::contains) -> ExerciseMotionKind.NECK_ROTATION
        listOf("shoulder circle", "shoulder rotation", "دوران الكتفين", "دوائر الكتف").any(n::contains) -> ExerciseMotionKind.SHOULDER_ROTATION
        listOf("shrug", "ترابيس").any(n::contains) -> ExerciseMotionKind.SHRUG
        listOf("side plank", "بلانك جانبي", "side bridge").any(n::contains) -> ExerciseMotionKind.SIDE_PLANK
        listOf("plank", "بلانك").any(n::contains) -> ExerciseMotionKind.PLANK
        listOf("side neck stretch", "neck stretch", "تمدد الرقبة", "الرقبة الجانبي").any(n::contains) -> ExerciseMotionKind.NECK_STRETCH
        listOf("jump squat", "jumping jack", "jumping jacks", "jumping", "سكوات قفز").any(n::contains) -> ExerciseMotionKind.JUMP
        listOf("mountain climber", "تسلق الجبل").any(n::contains) -> ExerciseMotionKind.MOUNTAIN_CLIMBER
        listOf("kettlebell halo", "halo with", "هالة الكيتل").any(n::contains) -> ExerciseMotionKind.HALO
        listOf("kickback", "kick back", "donkey kick", "ركلة خلفية").any(n::contains) -> ExerciseMotionKind.KICKBACK
        listOf("hip abduction", "hip adduction", "hip circle", "adductor", "abductor", "groin", "داخل الفخذ", "خارج الفخذ").any(n::contains) -> ExerciseMotionKind.HIP_MOBILITY
        listOf("calf raise", "calves raise", "calf press", "heel raise", "سمانة", "السمانة").any(n::contains) -> ExerciseMotionKind.CALF_RAISE
        listOf("lunge", "طعنات", "لانج").any(n::contains) -> ExerciseMotionKind.LUNGE
        listOf("step up", "step-up", "صعود الدرجة").any(n::contains) -> ExerciseMotionKind.LUNGE
        listOf("squat", "قرفصاء", "سكوات").any(n::contains) -> ExerciseMotionKind.SQUAT
        listOf("bridge", "جسر الحوض", "hip thrust").any(n::contains) -> ExerciseMotionKind.BRIDGE
        listOf("leg raise", "leg raises", "leg lift", "رفع الساق").any(n::contains) -> ExerciseMotionKind.LEG_RAISE
        listOf("crunch", "sit up", "sit-up", "كرنش").any(n::contains) -> ExerciseMotionKind.CRUNCH
        listOf("bike", "cycling", "bicycle", "air bike", "دراجة").any(n::contains) -> ExerciseMotionKind.CYCLING
        listOf("knee to chest", "knees to chest", "hug knees", "ركبة للصدر", "الركبة للصدر").any(n::contains) -> ExerciseMotionKind.KNEE_TO_CHEST
        listOf("chest stretch", "doorway stretch", "تمدد الصدر", "تمدد الكتفين والصدر", "إطالة الصدر").any(n::contains) -> ExerciseMotionKind.CHEST_STRETCH
        listOf("cat stretch", "cat cow", "cat-cow", "القط والجمل").any(n::contains) -> ExerciseMotionKind.CAT_COW
        listOf("pull apart", "band pull apart").any(n::contains) -> ExerciseMotionKind.SHOULDER_ROTATION
        listOf("deadlift", "good morning", "hip hinge", "pull through", "hinge", "ديدلفت").any(n::contains) -> ExerciseMotionKind.HINGE
        listOf("twist", "rotation", "windmill", "التفاف", "دوران").any(n::contains) -> ExerciseMotionKind.ROTATION
        listOf("push press", "clean and press", "clean and jerk", "jerk", "snatch").any(n::contains) -> ExerciseMotionKind.PRESS
        listOf("shoulder press", "overhead press", "ضغط الكتف").any(n::contains) -> ExerciseMotionKind.PRESS
        n.contains("press") && primaryMuscles.any { it.equals("shoulders", true) } -> ExerciseMotionKind.PRESS
        listOf("push up", "pushup", "push-ups", "push ups", "dip", "ضغط (", "تمرين الضغط").any(n::contains) -> ExerciseMotionKind.PUSH
        listOf("row", "pulldown", "pull down", "pull up", "pull-up", "pull", "chin up", "chin-up", "face pull", "تجديف").any(n::contains) -> ExerciseMotionKind.PULL
        listOf("triceps extension", "tricep extension", "ترايسبس", "خلف الرأس").any(n::contains) -> ExerciseMotionKind.TRICEPS_EXTENSION
        listOf("curl", "بايسبس").any(n::contains) -> ExerciseMotionKind.CURL
        listOf("lateral raise", "front raise", "raise", "fly", "crossover", "رفرفة", "رفع الكتف").any(n::contains) -> ExerciseMotionKind.RAISE
        listOf("walk", "walking", "run", "running", "jog", "treadmill", "march", "مشي", "هرولة", "إحماء").any(n::contains) -> ExerciseMotionKind.WALK
        listOf("stretch", "تمدد", "إطالة").any(n::contains) || c == "stretching" || c == "stretch" -> ExerciseMotionKind.STRETCH
        c == "plyometrics" -> ExerciseMotionKind.JUMP
        c == "cardio" -> ExerciseMotionKind.WALK
        primaryMuscles.any { it.equals("abdominals", true) } -> ExerciseMotionKind.CRUNCH
        primaryMuscles.any { it.equals("neck", true) } -> ExerciseMotionKind.NECK_STRETCH
        primaryMuscles.any { it.equals("triceps", true) } -> ExerciseMotionKind.TRICEPS_EXTENSION
        primaryMuscles.any { it.equals("biceps", true) || it.equals("forearms", true) } -> ExerciseMotionKind.CURL
        primaryMuscles.any { it.equals("chest", true) } -> ExerciseMotionKind.PUSH
        primaryMuscles.any { it.equals("lats", true) || it.equals("middle back", true) } -> ExerciseMotionKind.PULL
        primaryMuscles.any { it.equals("lower back", true) || it.equals("hamstrings", true) } -> ExerciseMotionKind.HINGE
        primaryMuscles.any { it.equals("glutes", true) } -> ExerciseMotionKind.BRIDGE
        primaryMuscles.any { it.equals("quadriceps", true) } -> ExerciseMotionKind.SQUAT
        primaryMuscles.any { it.equals("calves", true) } -> ExerciseMotionKind.CALF_RAISE
        primaryMuscles.any { it.equals("adductors", true) || it.equals("abductors", true) } -> ExerciseMotionKind.HIP_MOBILITY
        primaryMuscles.any { it.equals("traps", true) } -> ExerciseMotionKind.SHRUG
        primaryMuscles.any { it.equals("shoulders", true) } -> ExerciseMotionKind.SHOULDER_ROTATION
        else -> ExerciseMotionKind.GENERAL
    }
}

/**
 * مشغّل حركة مخصص لكل تمرين: يتناوب بين وضعيتيه الأصليتين من مكتبة التمارين،
 * ويعرض رسماً متجهياً متحركاً مطابقاً لنمط الحركة عند عدم توفر الصور/الشبكة.
 */
@Composable
fun ExerciseMotionPreview(
    name: String,
    animationId: String? = null,
    imageFrames: Int = 0,
    category: String = "strength",
    primaryMuscles: List<String> = emptyList(),
    equipment: String = "body only",
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var frames by remember(animationId) { mutableStateOf<List<ImageBitmap>>(emptyList()) }
    var loading by remember(animationId) { mutableStateOf(false) }
    var playing by remember(name, animationId) { mutableStateOf(true) }
    var frame by remember(name, animationId) { mutableIntStateOf(0) }

    LaunchedEffect(animationId, imageFrames, context) {
        frames = emptyList()
        loading = !animationId.isNullOrBlank() && imageFrames >= 2
        val id = animationId?.takeIf { it.isNotBlank() && imageFrames >= 2 }
        if (id != null) {
            val loaded = withTimeoutOrNull(18_000L) {
                coroutineScope {
                    (0..1).map { index ->
                        async {
                            ImageLoader.load(
                                context,
                                EXERCISE_IMAGE_BASE + id + "/" + index + ".jpg",
                                reqWidth = 480
                            )
                        }
                    }.mapNotNull { it.await() }
                }
            }.orEmpty()
            frames = loaded
        }
        loading = false
    }

    LaunchedEffect(playing, name, animationId) {
        if (playing) {
            while (true) {
                delay(900L)
                frame = 1 - frame
            }
        }
    }

    val motionProgress by animateFloatAsState(
        targetValue = frame.toFloat(),
        animationSpec = tween(720, easing = FastOutSlowInEasing),
        label = "exercise-motion-phase"
    )
    val kind = exerciseMotionKind(name, category, primaryMuscles)
    val scheme = MaterialTheme.colorScheme
    val backgroundBrush = Brush.linearGradient(
        listOf(scheme.surfaceContainerHigh, scheme.secondaryContainer.copy(alpha = 0.8f))
    )

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = scheme.surfaceContainer
    ) {
        Column(
            Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        stringResource(R.string.workout_motion_title),
                        style = MaterialTheme.typography.titleSmall,
                        color = scheme.primary
                    )
                    Text(name, style = MaterialTheme.typography.bodySmall, maxLines = 2)
                }
                TextButton(onClick = { playing = !playing }) {
                    if (playing) {
                        val pauseTint = LocalContentColor.current
                        Canvas(Modifier.size(18.dp)) {
                            val barWidth = size.width * 0.18f
                            val gap = size.width * 0.18f
                            val barHeight = size.height * 0.68f
                            val top = (size.height - barHeight) / 2f
                            val left = (size.width - (barWidth * 2f + gap)) / 2f
                            drawRect(
                                color = pauseTint,
                                topLeft = Offset(left, top),
                                size = Size(barWidth, barHeight)
                            )
                            drawRect(
                                color = pauseTint,
                                topLeft = Offset(left + barWidth + gap, top),
                                size = Size(barWidth, barHeight)
                            )
                        }
                    } else {
                        Icon(
                            Icons.Filled.PlayArrow,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    Text(
                        stringResource(if (playing) R.string.workout_motion_pause else R.string.workout_motion_play),
                        style = MaterialTheme.typography.labelMedium
                    )
                }
            }
            Box(
                Modifier
                    .fillMaxWidth()
                    .height(174.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(backgroundBrush),
                contentAlignment = Alignment.Center
            ) {
                if (frames.size >= 2) {
                    AnimatedContent(
                        targetState = frame,
                        transitionSpec = { fadeIn(tween(480)) togetherWith fadeOut(tween(480)) },
                        label = "exercise-photo-frames"
                    ) { pose ->
                        Image(
                            bitmap = frames[pose],
                            contentDescription = stringResource(R.string.workout_motion_image_desc, name),
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.Fit
                        )
                    }
                } else {
                    ExerciseMotionFigure(
                        kind = kind,
                        progress = motionProgress,
                        equipment = equipment,
                        targetMuscle = primaryMuscles.firstOrNull().orEmpty(),
                        modifier = Modifier.fillMaxSize()
                    )
                }
                if (loading) {
                    Text(
                        stringResource(R.string.workout_motion_loading),
                        style = MaterialTheme.typography.labelSmall,
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 4.dp)
                    )
                }
            }
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    stringResource(
                        if (frames.size >= 2) R.string.workout_motion_photo_caption
                        else R.string.workout_motion_vector_caption
                    ),
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant
                )
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                    repeat(2) { index ->
                        Box(
                            Modifier
                                .size(if (frame == index) 8.dp else 6.dp)
                                .clip(CircleShape)
                                .background(if (frame == index) scheme.primary else scheme.outlineVariant)
                        )
                    }
                    Text(
                        stringResource(R.string.workout_motion_pose, frame + 1),
                        style = MaterialTheme.typography.labelSmall,
                        color = scheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

private data class MotionPoint(val x: Float, val y: Float)

private data class MotionPose(
    val head: MotionPoint,
    val shoulderL: MotionPoint,
    val shoulderR: MotionPoint,
    val elbowL: MotionPoint,
    val elbowR: MotionPoint,
    val handL: MotionPoint,
    val handR: MotionPoint,
    val hipL: MotionPoint,
    val hipR: MotionPoint,
    val kneeL: MotionPoint,
    val kneeR: MotionPoint,
    val footL: MotionPoint,
    val footR: MotionPoint
)

@Composable
private fun ExerciseMotionFigure(
    kind: ExerciseMotionKind,
    progress: Float,
    equipment: String,
    targetMuscle: String,
    modifier: Modifier = Modifier
) {
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.tertiary
    val outline = MaterialTheme.colorScheme.outlineVariant
    val normalizedMuscle = targetMuscle.lowercase()
    Canvas(modifier.padding(horizontal = 14.dp, vertical = 10.dp)) {
        drawCircle(secondary.copy(alpha = 0.12f), size.minDimension * 0.27f, Offset(size.width * 0.5f, size.height * 0.47f))
        val floorY = size.height * 0.86f
        drawLine(outline.copy(alpha = 0.75f), Offset(size.width * 0.08f, floorY), Offset(size.width * 0.92f, floorY), strokeWidth = 2.dp.toPx())
        val pose = poseFor(kind, progress)
        fun point(p: MotionPoint) = Offset(size.width * p.x, size.height * p.y)
        val centerShoulder = Offset((point(pose.shoulderL).x + point(pose.shoulderR).x) / 2f, (point(pose.shoulderL).y + point(pose.shoulderR).y) / 2f)
        val centerHip = Offset((point(pose.hipL).x + point(pose.hipR).x) / 2f, (point(pose.hipL).y + point(pose.hipR).y) / 2f)
        val limbWidth = (size.minDimension * 0.042f).coerceAtLeast(5.dp.toPx())
        val torsoWidth = limbWidth * 1.25f
        val headRadius = (size.minDimension * 0.073f).coerceAtLeast(9.dp.toPx())

        val highlight = when {
            normalizedMuscle.contains("chest") || normalizedMuscle.contains("shoulder") || normalizedMuscle.contains("biceps") || normalizedMuscle.contains("triceps") -> centerShoulder
            normalizedMuscle.contains("quad") || normalizedMuscle.contains("hamstring") || normalizedMuscle.contains("glute") || normalizedMuscle.contains("calf") -> centerHip
            else -> Offset((centerShoulder.x + centerHip.x) / 2f, (centerShoulder.y + centerHip.y) / 2f)
        }
        drawCircle(secondary.copy(alpha = 0.17f), size.minDimension * 0.13f, highlight)

        fun segment(a: MotionPoint, b: MotionPoint, width: Float = limbWidth) {
            drawLine(primary, point(a), point(b), strokeWidth = width, cap = StrokeCap.Round)
        }
        // الرأس والعمود الفقري
        drawLine(primary, point(pose.head.copy(y = pose.head.y + 0.07f)), centerShoulder, strokeWidth = limbWidth, cap = StrokeCap.Round)
        drawCircle(primary, headRadius, point(pose.head))
        drawLine(primary, centerShoulder, centerHip, strokeWidth = torsoWidth, cap = StrokeCap.Round)
        // الذراعان والساقان مع مفاصل مستديرة
        segment(pose.shoulderL, pose.elbowL)
        segment(pose.elbowL, pose.handL)
        segment(pose.shoulderR, pose.elbowR)
        segment(pose.elbowR, pose.handR)
        segment(pose.hipL, pose.kneeL, limbWidth * 1.1f)
        segment(pose.kneeL, pose.footL, limbWidth * 1.1f)
        segment(pose.hipR, pose.kneeR, limbWidth * 1.1f)
        segment(pose.kneeR, pose.footR, limbWidth * 1.1f)
        listOf(pose.elbowL, pose.elbowR, pose.kneeL, pose.kneeR).forEach {
            drawCircle(secondary, limbWidth * 0.64f, point(it))
        }
        drawCircle(primary, limbWidth * 0.48f, point(pose.handL))
        drawCircle(primary, limbWidth * 0.48f, point(pose.handR))
        if (kind == ExerciseMotionKind.JUMP_ROPE) {
            val rope = Path().apply {
                moveTo(size.width * 0.25f, size.height * 0.49f)
                quadraticTo(
                    size.width * 0.5f,
                    if (progress < 0.5f) size.height * 0.04f else size.height * 0.92f,
                    size.width * 0.75f,
                    size.height * 0.49f
                )
            }
            drawPath(rope, secondary, style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round))
        }

        // أدوات مصغرة تتحرك مع اليد عند تمارين الأوزان أو البار.
        val gear = equipment.lowercase()
        if (gear.contains("dumbbell") || gear.contains("kettlebell") || gear.contains("medicine ball") || gear.contains("barbell") || gear.contains("bar")) {
            val left = point(pose.handL)
            val right = point(pose.handR)
            if (gear.contains("barbell") || gear.contains("bar")) {
                drawLine(secondary, left, right, strokeWidth = limbWidth * 0.6f, cap = StrokeCap.Round)
                drawCircle(secondary, limbWidth * 0.85f, left)
                drawCircle(secondary, limbWidth * 0.85f, right)
            } else {
                drawCircle(secondary, limbWidth * 0.85f, left)
                drawCircle(secondary, limbWidth * 0.85f, right)
            }
        }
    }
}

private fun poseFor(kind: ExerciseMotionKind, progress: Float): MotionPose {
    val p = progress.coerceIn(0f, 1f)
    val mirror = p < 0.5f
    return when (kind) {
        ExerciseMotionKind.SQUAT -> {
            val drop = 0.12f * p
            MotionPose(
                MotionPoint(0.50f, 0.13f + drop * 0.18f),
                MotionPoint(0.42f, 0.29f + drop * 0.22f), MotionPoint(0.58f, 0.29f + drop * 0.22f),
                MotionPoint(0.34f, 0.40f + drop * 0.18f), MotionPoint(0.66f, 0.40f + drop * 0.18f),
                MotionPoint(0.34f, 0.47f + drop * 0.10f), MotionPoint(0.66f, 0.47f + drop * 0.10f),
                MotionPoint(0.45f, 0.54f + drop), MotionPoint(0.55f, 0.54f + drop),
                MotionPoint(0.37f, 0.70f + drop * 0.55f), MotionPoint(0.63f, 0.70f + drop * 0.55f),
                MotionPoint(0.31f, 0.87f), MotionPoint(0.69f, 0.87f)
            )
        }
        ExerciseMotionKind.LUNGE -> {
            val front = if (mirror) 1f else -1f
            MotionPose(
                MotionPoint(0.50f, 0.13f + 0.03f * p),
                MotionPoint(0.42f, 0.29f + 0.03f * p), MotionPoint(0.58f, 0.29f + 0.03f * p),
                MotionPoint(0.34f, 0.39f), MotionPoint(0.66f, 0.39f),
                MotionPoint(0.31f, 0.50f), MotionPoint(0.69f, 0.50f),
                MotionPoint(0.45f, 0.54f + 0.05f * p), MotionPoint(0.55f, 0.54f + 0.05f * p),
                MotionPoint(0.50f + front * (0.17f + 0.05f * p), 0.69f + 0.08f * p),
                MotionPoint(0.50f - front * 0.18f, 0.76f),
                MotionPoint(0.50f + front * 0.29f, 0.87f), MotionPoint(0.50f - front * 0.30f, 0.87f)
            )
        }
        ExerciseMotionKind.PUSH, ExerciseMotionKind.PLANK, ExerciseMotionKind.MOUNTAIN_CLIMBER -> {
            val climber = kind == ExerciseMotionKind.MOUNTAIN_CLIMBER
            val kneeY = if (climber) 0.58f - 0.14f * p else 0.62f
            MotionPose(
                MotionPoint(0.15f, 0.43f),
                MotionPoint(0.29f, 0.49f), MotionPoint(0.34f, 0.49f),
                MotionPoint(0.33f, 0.61f + 0.05f * p), MotionPoint(0.37f, 0.61f + 0.05f * p),
                MotionPoint(0.38f, 0.72f + 0.04f * p), MotionPoint(0.42f, 0.72f + 0.04f * p),
                MotionPoint(0.54f, 0.52f), MotionPoint(0.59f, 0.52f),
                MotionPoint(if (climber) 0.69f - 0.08f * p else 0.74f, kneeY),
                MotionPoint(0.78f, 0.62f),
                MotionPoint(0.91f, 0.62f), MotionPoint(0.91f, 0.66f)
            )
        }
        ExerciseMotionKind.PULL, ExerciseMotionKind.PRESS, ExerciseMotionKind.CURL, ExerciseMotionKind.RAISE -> {
            val press = kind == ExerciseMotionKind.PRESS
            val curl = kind == ExerciseMotionKind.CURL
            val raise = kind == ExerciseMotionKind.RAISE
            val pullBack = if (kind == ExerciseMotionKind.PULL) 0.12f * p else 0f
            val lean = if (kind == ExerciseMotionKind.PULL) 0.08f else 0f
            val raised = if (press) 0.16f * p else 0f
            val side = if (raise) 0.16f * p else 0f
            val curlLift = if (curl) 0.15f * p else 0f
            MotionPose(
                MotionPoint(0.50f, 0.13f + lean * 0.18f),
                MotionPoint(0.42f, 0.29f + lean), MotionPoint(0.58f, 0.29f + lean),
                MotionPoint(0.34f - pullBack, 0.40f + if (press) -raised else if (raise) -side else lean),
                MotionPoint(0.66f + pullBack, 0.40f + if (press) -raised else if (raise) -side else lean),
                MotionPoint(0.31f + pullBack, 0.52f + if (press) -raised * 1.7f else if (raise) -side * 1.7f else -curlLift),
                MotionPoint(0.69f - pullBack, 0.52f + if (press) -raised * 1.7f else if (raise) -side * 1.7f else -curlLift),
                MotionPoint(0.45f, 0.54f + lean), MotionPoint(0.55f, 0.54f + lean),
                MotionPoint(0.42f, 0.71f), MotionPoint(0.58f, 0.71f),
                MotionPoint(0.39f, 0.87f), MotionPoint(0.61f, 0.87f)
            )
        }
        ExerciseMotionKind.BRIDGE -> {
            val lift = 0.13f * p
            MotionPose(
                MotionPoint(0.14f, 0.68f),
                MotionPoint(0.27f, 0.65f), MotionPoint(0.33f, 0.65f),
                MotionPoint(0.23f, 0.75f), MotionPoint(0.37f, 0.75f),
                MotionPoint(0.18f, 0.80f), MotionPoint(0.42f, 0.80f),
                MotionPoint(0.52f, 0.67f - lift), MotionPoint(0.58f, 0.67f - lift),
                MotionPoint(0.70f, 0.54f), MotionPoint(0.76f, 0.54f),
                MotionPoint(0.88f, 0.77f), MotionPoint(0.92f, 0.77f)
            )
        }
        ExerciseMotionKind.CALF_RAISE -> {
            val heel = 0.05f * p
            MotionPose(
                MotionPoint(0.50f, 0.13f - heel * 0.3f),
                MotionPoint(0.42f, 0.29f - heel * 0.35f), MotionPoint(0.58f, 0.29f - heel * 0.35f),
                MotionPoint(0.36f, 0.40f), MotionPoint(0.64f, 0.40f),
                MotionPoint(0.35f, 0.53f), MotionPoint(0.65f, 0.53f),
                MotionPoint(0.45f, 0.55f - heel * 0.45f), MotionPoint(0.55f, 0.55f - heel * 0.45f),
                MotionPoint(0.43f, 0.70f - heel), MotionPoint(0.57f, 0.70f - heel),
                MotionPoint(0.40f, 0.87f - heel), MotionPoint(0.60f, 0.87f - heel)
            )
        }
        ExerciseMotionKind.HIP_MOBILITY -> {
            val lift = 0.18f * p
            val activeLeft = mirror
            MotionPose(
                MotionPoint(0.50f, 0.13f),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.35f, 0.40f), MotionPoint(0.65f, 0.40f),
                MotionPoint(0.35f, 0.53f), MotionPoint(0.65f, 0.53f),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(if (activeLeft) 0.43f - lift else 0.43f, if (activeLeft) 0.70f - lift else 0.70f),
                MotionPoint(if (activeLeft) 0.57f else 0.57f + lift, if (activeLeft) 0.70f else 0.70f - lift),
                MotionPoint(if (activeLeft) 0.40f - lift else 0.40f, 0.87f - lift * 0.5f),
                MotionPoint(if (activeLeft) 0.60f else 0.60f + lift, 0.87f - lift * 0.5f)
            )
        }
        ExerciseMotionKind.KICKBACK -> {
            val reach = 0.13f * p
            MotionPose(
                MotionPoint(0.18f, 0.43f),
                MotionPoint(0.30f, 0.49f), MotionPoint(0.36f, 0.49f),
                MotionPoint(0.26f, 0.61f), MotionPoint(0.40f, 0.61f),
                MotionPoint(0.26f, 0.72f), MotionPoint(0.41f, 0.72f),
                MotionPoint(0.58f, 0.53f), MotionPoint(0.64f, 0.53f),
                MotionPoint(0.66f, 0.67f), MotionPoint(0.72f, 0.67f),
                MotionPoint(0.83f + reach, 0.68f - reach), MotionPoint(0.85f, 0.70f)
            )
        }
        ExerciseMotionKind.SHRUG -> {
            val lift = 0.055f * p
            MotionPose(
                MotionPoint(0.50f, 0.13f - lift * 0.3f),
                MotionPoint(0.42f, 0.29f - lift), MotionPoint(0.58f, 0.29f - lift),
                MotionPoint(0.36f, 0.40f - lift * 0.7f), MotionPoint(0.64f, 0.40f - lift * 0.7f),
                MotionPoint(0.35f, 0.53f - lift * 0.4f), MotionPoint(0.65f, 0.53f - lift * 0.4f),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.43f, 0.70f), MotionPoint(0.57f, 0.70f),
                MotionPoint(0.40f, 0.87f), MotionPoint(0.60f, 0.87f)
            )
        }
        ExerciseMotionKind.CRUNCH, ExerciseMotionKind.LEG_RAISE, ExerciseMotionKind.CYCLING -> {
            val crunch = kind == ExerciseMotionKind.CRUNCH
            val cycle = kind == ExerciseMotionKind.CYCLING
            val curl = if (crunch) 0.10f * p else 0f
            val legLift = if (kind == ExerciseMotionKind.LEG_RAISE) 0.17f * p else if (cycle) 0.09f * p else 0f
            MotionPose(
                MotionPoint(0.15f, 0.68f - curl),
                MotionPoint(0.28f, 0.65f - curl), MotionPoint(0.34f, 0.65f - curl),
                MotionPoint(0.23f, 0.58f - curl), MotionPoint(0.39f, 0.59f - curl),
                MotionPoint(0.18f, 0.52f - curl), MotionPoint(0.44f, 0.53f - curl),
                MotionPoint(0.54f, 0.66f), MotionPoint(0.60f, 0.66f),
                MotionPoint(0.70f, 0.61f - legLift), MotionPoint(0.77f, 0.61f + legLift * 0.35f),
                MotionPoint(0.89f, 0.63f - legLift * 1.3f), MotionPoint(0.91f, 0.63f + legLift * 0.9f)
            )
        }
        ExerciseMotionKind.JUMP_ROPE -> {
            val hop = 0.045f * p
            MotionPose(
                MotionPoint(0.50f, 0.13f - hop),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.31f, 0.39f), MotionPoint(0.69f, 0.39f),
                MotionPoint(0.25f, 0.50f + 0.035f * p), MotionPoint(0.75f, 0.50f + 0.035f * p),
                MotionPoint(0.45f, 0.54f - hop), MotionPoint(0.55f, 0.54f - hop),
                MotionPoint(0.43f, 0.70f - hop), MotionPoint(0.57f, 0.70f - hop),
                MotionPoint(0.41f, 0.85f - hop), MotionPoint(0.59f, 0.85f - hop)
            )
        }
        ExerciseMotionKind.HIGH_KNEE -> {
            val lead = if (mirror) 1f else -1f
            MotionPose(
                MotionPoint(0.50f, 0.13f - 0.02f * p),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.35f, 0.40f), MotionPoint(0.65f, 0.40f),
                MotionPoint(0.31f, 0.50f - 0.05f * p), MotionPoint(0.69f, 0.50f - 0.05f * p),
                MotionPoint(0.45f, 0.54f), MotionPoint(0.55f, 0.54f),
                MotionPoint(0.50f + lead * 0.09f, 0.70f - 0.20f * p),
                MotionPoint(0.50f - lead * 0.04f, 0.70f),
                MotionPoint(0.50f + lead * 0.15f, 0.86f - 0.12f * p),
                MotionPoint(0.60f - lead * 0.04f, 0.86f)
            )
        }
        ExerciseMotionKind.BURPEE -> {
            fun mix(a: Float, b: Float) = a + (b - a) * p
            MotionPose(
                MotionPoint(mix(0.50f, 0.15f), mix(0.13f, 0.43f)),
                MotionPoint(mix(0.42f, 0.29f), mix(0.29f, 0.49f)), MotionPoint(mix(0.58f, 0.34f), mix(0.29f, 0.49f)),
                MotionPoint(mix(0.34f, 0.33f), mix(0.40f, 0.61f)), MotionPoint(mix(0.66f, 0.37f), mix(0.40f, 0.61f)),
                MotionPoint(mix(0.31f, 0.39f), mix(0.52f, 0.72f)), MotionPoint(mix(0.69f, 0.42f), mix(0.52f, 0.72f)),
                MotionPoint(mix(0.45f, 0.54f), mix(0.54f, 0.52f)), MotionPoint(mix(0.55f, 0.59f), mix(0.54f, 0.52f)),
                MotionPoint(mix(0.42f, 0.74f), mix(0.70f, 0.62f)), MotionPoint(mix(0.58f, 0.78f), mix(0.70f, 0.62f)),
                MotionPoint(mix(0.39f, 0.91f), mix(0.87f, 0.62f)), MotionPoint(mix(0.61f, 0.91f), mix(0.87f, 0.66f))
            )
        }
        ExerciseMotionKind.BIRD_DOG -> {
            val reach = if (mirror) 1f else 0f
            MotionPose(
                MotionPoint(0.22f, 0.44f),
                MotionPoint(0.32f, 0.51f), MotionPoint(0.38f, 0.51f),
                MotionPoint(0.28f, 0.62f), MotionPoint(0.42f, 0.62f),
                MotionPoint(0.28f, 0.72f - 0.18f * reach), MotionPoint(0.44f, 0.72f - 0.08f * (1f - reach)),
                MotionPoint(0.59f, 0.54f), MotionPoint(0.65f, 0.54f),
                MotionPoint(0.65f, 0.67f), MotionPoint(0.71f, 0.67f),
                MotionPoint(0.84f + 0.08f * (1f - reach), 0.69f - 0.18f * (1f - reach)),
                MotionPoint(0.85f, 0.69f)
            )
        }
        ExerciseMotionKind.CHILD_POSE -> {
            val reach = 0.08f * p
            MotionPose(
                MotionPoint(0.28f - reach, 0.67f),
                MotionPoint(0.37f - reach, 0.58f), MotionPoint(0.43f - reach, 0.58f),
                MotionPoint(0.28f - reach, 0.62f), MotionPoint(0.38f - reach, 0.62f),
                MotionPoint(0.16f - reach, 0.68f), MotionPoint(0.31f - reach, 0.70f),
                MotionPoint(0.67f, 0.60f), MotionPoint(0.73f, 0.60f),
                MotionPoint(0.70f, 0.72f), MotionPoint(0.76f, 0.72f),
                MotionPoint(0.80f, 0.80f), MotionPoint(0.86f, 0.80f)
            )
        }
        ExerciseMotionKind.NECK_STRETCH -> {
            val tilt = if (mirror) 0.035f * p else -0.035f * p
            MotionPose(
                MotionPoint(0.50f + tilt, 0.13f + 0.025f * p),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.33f, 0.40f), MotionPoint(0.67f, 0.40f),
                MotionPoint(0.31f, 0.51f), MotionPoint(0.69f, 0.51f),
                MotionPoint(0.45f, 0.54f), MotionPoint(0.55f, 0.54f),
                MotionPoint(0.43f, 0.70f), MotionPoint(0.57f, 0.70f),
                MotionPoint(0.40f, 0.87f), MotionPoint(0.60f, 0.87f)
            )
        }
        ExerciseMotionKind.SIDE_PLANK -> {
            val hipLift = 0.035f * p
            MotionPose(
                MotionPoint(0.17f, 0.39f),
                MotionPoint(0.28f, 0.43f), MotionPoint(0.32f, 0.44f),
                MotionPoint(0.31f, 0.56f), MotionPoint(0.35f, 0.34f),
                MotionPoint(0.34f, 0.69f), MotionPoint(0.25f, 0.25f),
                MotionPoint(0.53f, 0.49f - hipLift), MotionPoint(0.58f, 0.49f - hipLift),
                MotionPoint(0.70f, 0.52f), MotionPoint(0.73f, 0.55f),
                MotionPoint(0.88f, 0.55f), MotionPoint(0.91f, 0.58f)
            )
        }
        ExerciseMotionKind.HALO -> {
            val angle = p * (2f * kotlin.math.PI.toFloat())
            val handX = 0.50f + 0.14f * kotlin.math.cos(angle)
            val handY = 0.18f + 0.10f * kotlin.math.sin(angle)
            MotionPose(
                MotionPoint(0.50f, 0.14f),
                MotionPoint(0.42f, 0.30f), MotionPoint(0.58f, 0.30f),
                MotionPoint(0.36f + (handX - 0.36f) * 0.48f, 0.30f + (handY - 0.30f) * 0.48f),
                MotionPoint(0.64f + (handX - 0.64f) * 0.48f, 0.30f + (handY - 0.30f) * 0.48f),
                MotionPoint(handX - 0.025f, handY), MotionPoint(handX + 0.025f, handY),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.43f, 0.70f), MotionPoint(0.57f, 0.70f),
                MotionPoint(0.40f, 0.87f), MotionPoint(0.60f, 0.87f)
            )
        }
        ExerciseMotionKind.TRICEPS_EXTENSION -> {
            val extension = 0.17f * p
            MotionPose(
                MotionPoint(0.50f, 0.15f),
                MotionPoint(0.42f, 0.30f), MotionPoint(0.58f, 0.30f),
                MotionPoint(0.39f, 0.23f), MotionPoint(0.61f, 0.23f),
                MotionPoint(0.45f, 0.30f - extension), MotionPoint(0.55f, 0.30f - extension),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.43f, 0.70f), MotionPoint(0.57f, 0.70f),
                MotionPoint(0.40f, 0.87f), MotionPoint(0.60f, 0.87f)
            )
        }
        ExerciseMotionKind.HINGE -> {
            val bend = 0.10f * p
            MotionPose(
                MotionPoint(0.50f - bend * 1.4f, 0.13f + bend * 1.1f),
                MotionPoint(0.42f - bend, 0.29f + bend), MotionPoint(0.58f - bend, 0.29f + bend),
                MotionPoint(0.34f - bend * 0.7f, 0.41f + bend), MotionPoint(0.66f - bend * 0.7f, 0.41f + bend),
                MotionPoint(0.34f - bend * 0.6f, 0.53f + bend), MotionPoint(0.66f - bend * 0.6f, 0.53f + bend),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.42f, 0.70f), MotionPoint(0.58f, 0.70f),
                MotionPoint(0.39f, 0.87f), MotionPoint(0.61f, 0.87f)
            )
        }
        ExerciseMotionKind.NECK_ROTATION -> {
            val turn = if (mirror) 0.035f else -0.035f
            MotionPose(
                MotionPoint(0.50f + turn, 0.13f),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.37f, 0.40f), MotionPoint(0.63f, 0.40f),
                MotionPoint(0.37f, 0.53f), MotionPoint(0.63f, 0.53f),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.42f, 0.70f), MotionPoint(0.58f, 0.70f),
                MotionPoint(0.39f, 0.87f), MotionPoint(0.61f, 0.87f)
            )
        }
        ExerciseMotionKind.SHOULDER_ROTATION -> {
            val angle = p * (2f * kotlin.math.PI.toFloat())
            val leftX = 0.42f + 0.12f * kotlin.math.cos(angle)
            val rightX = 0.58f - 0.12f * kotlin.math.cos(angle)
            val handY = 0.41f + 0.12f * kotlin.math.sin(angle)
            MotionPose(
                MotionPoint(0.50f, 0.13f),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint((0.42f + leftX) / 2f, (0.29f + handY) / 2f),
                MotionPoint((0.58f + rightX) / 2f, (0.29f + handY) / 2f),
                MotionPoint(leftX, handY), MotionPoint(rightX, handY),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.42f, 0.70f), MotionPoint(0.58f, 0.70f),
                MotionPoint(0.39f, 0.87f), MotionPoint(0.61f, 0.87f)
            )
        }
        ExerciseMotionKind.KNEE_TO_CHEST -> {
            val activeLeft = mirror
            val kneeLift = 0.15f * p
            MotionPose(
                MotionPoint(0.14f, 0.67f),
                MotionPoint(0.26f, 0.64f), MotionPoint(0.32f, 0.64f),
                MotionPoint(0.22f, 0.56f), MotionPoint(0.38f, 0.56f),
                MotionPoint(0.18f, 0.51f), MotionPoint(0.43f, 0.51f),
                MotionPoint(0.52f, 0.66f), MotionPoint(0.58f, 0.66f),
                MotionPoint(if (activeLeft) 0.48f else 0.75f, if (activeLeft) 0.58f - kneeLift else 0.65f),
                MotionPoint(if (activeLeft) 0.73f else 0.50f, if (activeLeft) 0.65f else 0.58f - kneeLift),
                MotionPoint(if (activeLeft) 0.42f else 0.91f, if (activeLeft) 0.50f - kneeLift else 0.65f),
                MotionPoint(if (activeLeft) 0.91f else 0.42f, if (activeLeft) 0.65f else 0.50f - kneeLift)
            )
        }
        ExerciseMotionKind.CHEST_STRETCH -> {
            val open = 0.08f + 0.06f * p
            MotionPose(
                MotionPoint(0.50f, 0.13f),
                MotionPoint(0.42f, 0.29f), MotionPoint(0.58f, 0.29f),
                MotionPoint(0.32f - open, 0.36f), MotionPoint(0.68f + open, 0.36f),
                MotionPoint(0.24f - open, 0.31f), MotionPoint(0.76f + open, 0.31f),
                MotionPoint(0.45f, 0.55f), MotionPoint(0.55f, 0.55f),
                MotionPoint(0.42f, 0.70f), MotionPoint(0.58f, 0.70f),
                MotionPoint(0.39f, 0.87f), MotionPoint(0.61f, 0.87f)
            )
        }
        ExerciseMotionKind.CAT_COW -> {
            val arch = (p - 0.5f) * 0.09f
            MotionPose(
                MotionPoint(0.17f, 0.39f + arch),
                MotionPoint(0.29f, 0.49f + arch), MotionPoint(0.35f, 0.49f + arch),
                MotionPoint(0.27f, 0.60f), MotionPoint(0.39f, 0.60f),
                MotionPoint(0.26f, 0.71f), MotionPoint(0.40f, 0.71f),
                MotionPoint(0.59f, 0.51f - arch), MotionPoint(0.65f, 0.51f - arch),
                MotionPoint(0.63f, 0.67f), MotionPoint(0.70f, 0.67f),
                MotionPoint(0.62f, 0.80f), MotionPoint(0.73f, 0.80f)
            )
        }
        ExerciseMotionKind.WALK, ExerciseMotionKind.JUMP -> {
            val jump = kind == ExerciseMotionKind.JUMP
            val spread = if (jump) 0.10f * p else 0.04f * p
            val armUp = if (jump) 0.20f * p else 0.04f * p
            val step = if (mirror) 1f else -1f
            MotionPose(
                MotionPoint(0.50f, 0.13f - if (jump) 0.05f * p else 0.015f * p),
                MotionPoint(0.42f, 0.29f - armUp * 0.15f), MotionPoint(0.58f, 0.29f - armUp * 0.15f),
                MotionPoint(0.31f - spread, 0.39f - armUp), MotionPoint(0.69f + spread, 0.39f - armUp),
                MotionPoint(0.26f - spread * 1.4f, 0.48f - armUp * 1.6f), MotionPoint(0.74f + spread * 1.4f, 0.48f - armUp * 1.6f),
                MotionPoint(0.45f, 0.54f), MotionPoint(0.55f, 0.54f),
                MotionPoint(0.43f + step * 0.07f, 0.70f), MotionPoint(0.57f - step * 0.07f, 0.70f),
                MotionPoint(0.40f + step * (0.08f + spread), 0.86f - if (jump) 0.05f * p else 0f),
                MotionPoint(0.60f - step * (0.08f + spread), 0.86f - if (jump) 0.05f * p else 0f)
            )
        }
        ExerciseMotionKind.ROTATION, ExerciseMotionKind.STRETCH, ExerciseMotionKind.GENERAL -> {
            val twist = if (kind == ExerciseMotionKind.ROTATION) 0.08f * p else 0f
            val reach = if (kind == ExerciseMotionKind.STRETCH) 0.18f * p else 0f
            MotionPose(
                MotionPoint(0.50f + twist, 0.13f),
                MotionPoint(0.42f + twist, 0.29f), MotionPoint(0.58f + twist, 0.29f),
                MotionPoint(0.31f, 0.39f - reach), MotionPoint(0.69f, 0.39f - reach),
                MotionPoint(0.25f, 0.48f - reach * 1.6f), MotionPoint(0.75f, 0.48f - reach * 1.6f),
                MotionPoint(0.45f, 0.54f), MotionPoint(0.55f, 0.54f),
                MotionPoint(0.43f, 0.70f), MotionPoint(0.57f, 0.70f),
                MotionPoint(0.40f, 0.87f), MotionPoint(0.60f, 0.87f)
            )
        }
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
