// عقد Domain للكورسات؛ التنفيذ الشبكي يبقى في Data.
import '../../core/error/failure.dart';
import '../entities/course.dart';

abstract interface class CourseRepository {
  Future<Result<List<Course>>> list({String category = ''});
  Future<Result<Course>> detail(int courseId);
  Future<Result<CourseEnrollment>> enroll(int courseId);
  Future<Result<CourseProgress>> attendance({
    required int enrollmentId,
    required String attendedOn,
    required int minutes,
    String note = '',
  });
  Future<Result<List<CourseEnrollment>>> myEnrollments();
}
