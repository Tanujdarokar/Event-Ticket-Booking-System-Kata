export function hasEventStarted(dateTime: string): boolean {
  const eventTime = new Date(dateTime).getTime();
  return !Number.isFinite(eventTime) || eventTime <= Date.now();
}
