function minutesOfDay(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function courseDurationMinutes(start: string, end: string) {
  return minutesOfDay(end) - minutesOfDay(start);
}
