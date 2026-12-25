// نماذج كتالوج الكورسات وتقدمها، متوافقة مع public/api/courses.php.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class Course {
  const Course({
    required this.id,
    required this.title,
    this.category = '',
    this.description = '',
    this.rating = 0,
    this.lessonsCount = 0,
    this.quizzesCount = 0,
    this.assignmentsCount = 0,
    this.siteUrl = '',
    this.status = 'published',
  });

  final int id;
  final String title;
  final String category;
  final String description;
  final double rating;
  final int lessonsCount;
  final int quizzesCount;
  final int assignmentsCount;
  final String siteUrl;
  final String status;

  factory Course.fromJson(Map<String, Object?> json) => Course(
        id: (json['id'] as num?)?.toInt() ?? 0,
        title: json['title'] as String? ?? '',
        category: json['category'] as String? ?? '',
        description: json['description'] as String? ?? '',
        rating: (json['rating'] as num?)?.toDouble() ?? 0,
        lessonsCount: (json['lessons_count'] as num?)?.toInt() ?? 0,
        quizzesCount: (json['quizzes_count'] as num?)?.toInt() ?? 0,
        assignmentsCount: (json['assignments_count'] as num?)?.toInt() ?? 0,
        siteUrl: json['site_url'] as String? ?? '',
        status: json['status'] as String? ?? 'published',
      );
}

@immutable
class CourseProgress {
  const CourseProgress({this.days = 0, this.minutes = 0});
  final int days;
  final int minutes;

  factory CourseProgress.fromJson(Map<String, Object?> json) => CourseProgress(
        days: (json['days'] as num?)?.toInt() ?? 0,
        minutes: (json['minutes'] as num?)?.toInt() ?? 0,
      );
}

@immutable
class CourseEnrollment {
  const CourseEnrollment({
    required this.id,
    required this.courseId,
    required this.enrolledAt,
    this.lastAttendedDate,
    this.progress,
    this.course,
  });

  final int id;
  final int courseId;
  final int enrolledAt;
  final String? lastAttendedDate;
  final CourseProgress? progress;
  final Course? course;

  factory CourseEnrollment.fromJson(Map<String, Object?> json) {
    final progress = json['progress'];
    final course = json['course'];
    return CourseEnrollment(
      id: (json['id'] as num?)?.toInt() ?? 0,
      courseId: (json['course_id'] as num?)?.toInt() ?? 0,
      enrolledAt: (json['enrolled_at'] as num?)?.toInt() ?? 0,
      lastAttendedDate: json['last_attended_date'] as String?,
      progress: progress is Map<String, Object?>
          ? CourseProgress.fromJson(progress)
          : null,
      course: course is Map<String, Object?> ? Course.fromJson(course) : null,
    );
  }
}
