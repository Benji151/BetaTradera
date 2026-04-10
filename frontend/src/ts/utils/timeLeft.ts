const MS_IN_SECOND = 1000;
const SECONDS_IN_MINUTE = 60;
const MINUTES_IN_HOUR = 60;
const SECONDS_IN_HOUR = SECONDS_IN_MINUTE * MINUTES_IN_HOUR;

export const formatTimeLeft = (endTime: Date) => {
  const now = new Date();
  const diffInSeconds = Math.floor(
    (endTime.getTime() - now.getTime()) / MS_IN_SECOND
  );

  if (diffInSeconds <= 0) {
    return "Time's up!";
  }
  
  const hours = Math.floor(diffInSeconds / SECONDS_IN_HOUR);
  const minutes = Math.floor(
    (diffInSeconds % SECONDS_IN_HOUR) / SECONDS_IN_MINUTE
  );

  const seconds = diffInSeconds % SECONDS_IN_MINUTE;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString() .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};