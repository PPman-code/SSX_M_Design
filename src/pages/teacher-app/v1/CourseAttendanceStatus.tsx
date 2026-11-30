const attendanceLabels = {
  recorded: '已点名',
  overdue: '超时未点名',
  pending: '未点名',
} as const;

export type AttendanceStatus = keyof typeof attendanceLabels;

export function CourseAttendanceStatus({ status }: { status: AttendanceStatus }) {
  return <span className="course-attendance-status" data-attendance={status}>{attendanceLabels[status]}</span>;
}
