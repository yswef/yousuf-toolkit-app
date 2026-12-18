package feature.workouts

import java.io.File
import org.json.JSONArray
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ExerciseAnimationTest {
    @Test
    fun plannedExercisesUseMatchingLibraryFramesWhenAvailable() {
        val expectedFrames = mapOf(
            "إحماء: مشي في المكان + دوران الكتفين" to "Walking_Treadmill",
            "سكوات (قرفصاء)" to "Bodyweight_Squat",
            "ضغط (على الركبتين للمبتدئ)" to "Pushups",
            "طعنات (لانج) بالتبادل" to "Bodyweight_Walking_Lunge",
            "بلانك جانبي" to "Side_Bridge",
            "جسر الحوض" to "Butt_Lift_Bridge",
            "وضعية الطفل" to "Childs_Pose",
            "دوران الكتفين للخلف" to "Shoulder_Circles",
            "ضغط الكتف" to "Dumbbell_Shoulder_Press",
            "تجديف بذراع واحدة" to "One-Arm_Dumbbell_Row",
            "سكوات قفز" to "Freehand_Jump_Squat"
        )
        expectedFrames.forEach { (exercise, frameId) ->
            assertEquals("Wrong source exercise for $exercise", frameId, plannedExerciseAnimationId(exercise))
        }
    }

    @Test
    fun planEquipmentIsAvailableToTheOfflineFigure() {
        assertEquals("dumbbell", plannedExerciseEquipment("ضغط الكتف"))
        assertEquals("dumbbell", plannedExerciseEquipment("بايسبس كيرل"))
        assertEquals("body only", plannedExerciseEquipment("سكوات (قرفصاء)"))
    }

    @Test
    fun uncommonPlanMovesHaveDifferentOfflineMovementRoutines() {
        assertEquals(ExerciseMotionKind.JUMP_ROPE, exerciseMotionKind("قفز الحبل", "cardio"))
        assertEquals(ExerciseMotionKind.HIGH_KNEE, exerciseMotionKind("ركبة عالية", "cardio"))
        assertEquals(ExerciseMotionKind.BURPEE, exerciseMotionKind("بيربي مبسّط", "cardio"))
        assertEquals(ExerciseMotionKind.BIRD_DOG, exerciseMotionKind("تمرين الطائر-الكلب", "strength"))
        assertEquals(ExerciseMotionKind.SIDE_PLANK, exerciseMotionKind("بلانك جانبي", "strength"))
        assertEquals(ExerciseMotionKind.CHILD_POSE, exerciseMotionKind("وضعية الطفل", "stretch"))
        assertEquals(ExerciseMotionKind.NECK_ROTATION, exerciseMotionKind("دوران الرقبة والكتفين", "stretch"))
        assertEquals(ExerciseMotionKind.SHOULDER_ROTATION, exerciseMotionKind("دوران الكتفين للخلف", "stretch"))
        assertEquals(ExerciseMotionKind.KNEE_TO_CHEST, exerciseMotionKind("تمدد أسفل الظهر (ركبة للصدر)", "stretch"))
        assertEquals(ExerciseMotionKind.TRICEPS_EXTENSION, exerciseMotionKind("ترايسبس خلف الرأس", "strength"))
    }

    @Test
    fun everyCuratedWorkoutExerciseHasAMovementSpecificOfflineRoutine() {
        val exercises = workoutPlans.flatMap { it.exercises }
        assertEquals(37, exercises.size)
        workoutPlans.forEach { plan ->
            plan.exercises.forEach { exercise ->
                assertNotEquals(
                    "Generic fallback for ${exercise.name} in ${plan.id}",
                    ExerciseMotionKind.GENERAL,
                    exerciseMotionKind(exercise.name, plan.kind)
                )
            }
        }
        assertEquals(ExerciseMotionKind.SQUAT, exerciseMotionKind("Bodyweight Squat"))
        assertEquals(ExerciseMotionKind.LEG_RAISE, exerciseMotionKind("Leg Raises"))
        assertEquals(ExerciseMotionKind.MOUNTAIN_CLIMBER, exerciseMotionKind("Mountain Climbers"))
        assertEquals(ExerciseMotionKind.HALO, exerciseMotionKind("Kettlebell Halo"))
        assertEquals(ExerciseMotionKind.HALO, exerciseMotionKind("Kettlebell Halo with Overhead Extension"))
        assertEquals(
            ExerciseMotionKind.TRICEPS_EXTENSION,
            exerciseMotionKind("Kettlebell Overhead Triceps Extension", "strength", listOf("triceps"))
        )
    }

    @Test
    fun everyBundledLibraryExerciseHasANonGenericOfflineRoutine() {
        val asset = listOf(
            File("src/main/assets/exercises/exercises.json"),
            File("app/src/main/assets/exercises/exercises.json")
        ).firstOrNull { it.isFile }
        assertNotNull("Exercise JSON asset not found from the unit-test working directory", asset)

        val exercises = JSONArray(requireNotNull(asset).readText())
        assertEquals(876, exercises.length())
        var withSourceFrames = 0
        var withoutSourceFrames = 0
        val frameCountById = mutableMapOf<String, Int>()
        for (index in 0 until exercises.length()) {
            val exercise = exercises.getJSONObject(index)
            frameCountById[exercise.getString("id")] = exercise.optInt("m", 0)
            val primaryMusclesJson = exercise.getJSONArray("p")
            val primaryMuscles = List(primaryMusclesJson.length()) { primaryMusclesJson.getString(it) }
            val kind = exerciseMotionKind(
                name = exercise.getString("n"),
                category = exercise.getString("c"),
                primaryMuscles = primaryMuscles
            )
            assertNotEquals(
                "No movement-specific offline routine for ${exercise.getString("id")} (${exercise.getString("n")})",
                ExerciseMotionKind.GENERAL,
                kind
            )
            if (exercise.optInt("m", 0) >= 2) withSourceFrames++ else withoutSourceFrames++
        }
        assertEquals(873, withSourceFrames)
        assertEquals(3, withoutSourceFrames)

        workoutPlans.flatMap { it.exercises }.forEach { planned ->
            val mappedId = plannedExerciseAnimationId(planned.name)
            assertEquals("Plan stores the expected image mapping for ${planned.name}", mappedId, planned.animationId)
            if (mappedId != null) {
                assertTrue(
                    "Source frames are not available for ${planned.name} ($mappedId)",
                    (frameCountById[mappedId] ?: 0) >= 2
                )
            }
        }
    }
}
