// تنفيذ CourseRepository عبر endpoint الكورسات في لوحة التحكم.
import '../../core/error/failure.dart';
import '../../core/network/api_client.dart';
import '../../domain/entities/course.dart';
import '../../domain/repositories/course_repository.dart';

class CourseApiClient implements CourseRepository {
  CourseApiClient(this._client, {this.sessionToken = ''});

  final ApiClient _client;
  /// يتحدث بعد تسجيل الدخول/تجديد التوكن؛ ApiClient يضيف Bearer أو headers البوابة.
  String sessionToken;

  static const String _endpoint = '/api/courses.php';

  @override
  Future<Result<List<Course>>> list({String category = ''}) async {
    final value = category.trim();
    final query = value.isEmpty
        ? ''
        : '&category=${Uri.encodeQueryComponent(value)}';
    final response = await _client.call(
      '$_endpoint?action=list$query',
      sessionToken: sessionToken,
    );
    return response.when<Result<List<Course>>>(
      ok: (map) {
        final rows = map['courses'];
        if (rows is! List) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok([
          for (final row in rows)
            if (row is Map<String, Object?>) Course.fromJson(row),
        ]);
      },
      err: Err.new,
    );
  }

  @override
  Future<Result<Course>> detail(int courseId) async {
    final response = await _client.call(
      '$_endpoint?action=detail&id=$courseId',
      sessionToken: sessionToken,
    );
    return response.when<Result<Course>>(
      ok: (map) {
        final row = map['course'];
        if (row is! Map<String, Object?>) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok(Course.fromJson(row));
      },
      err: Err.new,
    );
  }

  @override
  Future<Result<CourseEnrollment>> enroll(int courseId) async {
    final response = await _client.call(
      '$_endpoint?action=enroll',
      method: 'POST',
      body: {'course_id': courseId},
      sessionToken: sessionToken,
    );
    return response.when<Result<CourseEnrollment>>(
      ok: (map) {
        final row = map['enrollment'];
        if (row is! Map<String, Object?>) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok(CourseEnrollment.fromJson(row));
      },
      err: Err.new,
    );
  }

  @override
  Future<Result<CourseProgress>> attendance({
    required int enrollmentId,
    required String attendedOn,
    required int minutes,
    String note = '',
  }) async {
    final response = await _client.call(
      '$_endpoint?action=attendance',
      method: 'POST',
      body: {
        'enrollment_id': enrollmentId,
        'attended_on': attendedOn,
        'minutes': minutes,
        'note': note,
      },
      sessionToken: sessionToken,
    );
    return response.when<Result<CourseProgress>>(
      ok: (map) {
        final attendance = map['attendance'];
        if (attendance is! Map<String, Object?>) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        final progress = attendance['progress'];
        if (progress is! Map<String, Object?>) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok(CourseProgress.fromJson(progress));
      },
      err: Err.new,
    );
  }

  @override
  Future<Result<List<CourseEnrollment>>> myEnrollments() async {
    final response = await _client.call(
      '$_endpoint?action=my',
      sessionToken: sessionToken,
    );
    return response.when<Result<List<CourseEnrollment>>>(
      ok: (map) {
        final rows = map['enrollments'];
        if (rows is! List) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok([
          for (final row in rows)
            if (row is Map<String, Object?>)
              CourseEnrollment.fromJson(row),
        ]);
      },
      err: Err.new,
    );
  }
}
