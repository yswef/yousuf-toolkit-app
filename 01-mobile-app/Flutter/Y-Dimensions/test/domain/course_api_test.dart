import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/core/network/api_client.dart';
import 'package:yousuf_toolkit/data/remote/course_api.dart';
import 'package:yousuf_toolkit/domain/entities/course.dart';

class FakeApiClient extends ApiClient {
  FakeApiClient(this._results) : super(baseUrl: 'https://example.test');

  final List<Result<Map<String, Object?>>> _results;
  final List<Map<String, Object?>> calls = [];

  @override
  Future<Result<Map<String, Object?>>> call(
    String path, {
    String method = 'GET',
    Map<String, Object?>? body,
    String sessionToken = '',
  }) async {
    calls.add({
      'path': path,
      'method': method,
      'body': body,
      'sessionToken': sessionToken,
    });
    if (_results.isEmpty) {
      return const Err(Failure(FailureKind.unknown, 'unknown'));
    }
    return _results.removeAt(0);
  }
}

void main() {
  test('course list and detail use the real endpoint and parse Arabic data', () async {
    final client = FakeApiClient([
      Ok({'courses': [
        {
          'id': 3,
          'title': 'دورة Flutter',
          'category': 'mobile',
          'description': 'وصف',
          'rating': 4.5,
          'lessons_count': 4,
          'quizzes_count': 2,
          'assignments_count': 1,
          'status': 'published',
          'site_url': 'https://example.test/course',
        },
      ]}),
      Ok({'course': {
        'id': 3,
        'title': 'دورة Flutter',
        'category': 'mobile',
        'rating': 4.5,
        'lessons_count': 4,
        'quizzes_count': 2,
        'assignments_count': 1,
        'site_url': 'https://example.test/course',
      }}),
    ]);
    final api = CourseApiClient(client, sessionToken: 'token');

    final listed = await api.list(category: 'mobile');
    expect(listed, isA<Ok<List<Course>>>());
    final course = (listed as Ok<List<Course>>).value.single;
    expect(course.title, 'دورة Flutter');
    expect(course.lessonsCount, 4);
    expect(client.calls[0]['path'], '/api/courses.php?action=list&category=mobile');

    final detail = await api.detail(3);
    expect((detail as Ok<Course>).value.id, 3);
    expect(client.calls[1]['path'], '/api/courses.php?action=detail&id=3');
    expect(client.calls.every((call) => call['sessionToken'] == 'token'), isTrue);
  });

  test('enrollment attendance and my courses preserve progress', () async {
    final client = FakeApiClient([
      Ok({'enrollment': {'id': 7, 'course_id': 3, 'enrolled_at': 100}}),
      Ok({'attendance': {'progress': {'days': 2, 'minutes': 75}}}),
      Ok({'enrollments': [
        {
          'id': 7,
          'course_id': 3,
          'enrolled_at': 100,
          'last_attended_date': '2026-12-25',
          'progress': {'days': 2, 'minutes': 75},
          'course': {
            'id': 3,
            'title': 'Course',
            'category': 'mobile',
            'rating': 4.5,
            'lessons_count': 4,
            'quizzes_count': 2,
            'assignments_count': 1,
            'site_url': 'https://example.test/course',
          },
        },
      ]}),
    ]);
    final api = CourseApiClient(client, sessionToken: 'token');

    final enrolled = await api.enroll(3);
    expect((enrolled as Ok<CourseEnrollment>).value.id, 7);
    expect(client.calls[0]['method'], 'POST');
    expect(client.calls[0]['body'], {'course_id': 3});

    final progress = await api.attendance(
      enrollmentId: 7,
      attendedOn: '2026-12-25',
      minutes: 45,
      note: 'done',
    );
    expect((progress as Ok<CourseProgress>).value.minutes, 75);
    expect(client.calls[1]['body'], {
      'enrollment_id': 7,
      'attended_on': '2026-12-25',
      'minutes': 45,
      'note': 'done',
    });

    final mine = await api.myEnrollments();
    final enrollment = (mine as Ok<List<CourseEnrollment>>).value.single;
    expect(enrollment.progress?.days, 2);
    expect(enrollment.course?.title, 'Course');
  });

  test('network errors and malformed payloads stay explicit', () async {
    final failure = const Failure(FailureKind.offline, 'offline');
    final offline = FakeApiClient([Err(failure)]);
    final result = await CourseApiClient(offline).list();
    expect(result, isA<Err<List<Course>>>());
    expect((result as Err<List<Course>>).failure, same(failure));

    final malformed = FakeApiClient([Ok({'courses': 'not-a-list'})]);
    expect(await CourseApiClient(malformed).list(), isA<Err<List<Course>>>());
  });
}
