const MS_IN_SECOND = 1000;
const SECONDS_IN_MINUTE = 60;
const MINUTES_IN_HOUR = 60;
const SECONDS_IN_HOUR = SECONDS_IN_MINUTE * MINUTES_IN_HOUR;

export const formatTimeLeft = (endTime: Date | string) => {
  const now = new Date();
  const endDate = typeof endTime === 'string' ? new Date(endTime) : endTime;
  const diffInSeconds = Math.floor(
    (endDate.getTime() - now.getTime()) / MS_IN_SECOND
  );

  if (diffInSeconds <= 0) {
    return "Ended";
  }
   const days = Math.floor(diffInSeconds / (SECONDS_IN_HOUR * 24));
  const hours = Math.floor(diffInSeconds / SECONDS_IN_HOUR);
  const minutes = Math.floor(
    (diffInSeconds % SECONDS_IN_HOUR) / SECONDS_IN_MINUTE
  );

  if (days > 0) {
    return `${days} d ${hours % 24} h`;
  }

  const seconds = diffInSeconds % SECONDS_IN_MINUTE;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString() .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

export const startCountdown = (element: HTMLElement, endTime: Date | string) => {
  const updateTime = () => {
    const timeLeft = formatTimeLeft(endTime);
    element.textContent = timeLeft === "Ended" ? "Auction Ended" : `Time Left: ${timeLeft}`;
  };

  updateTime();

  const interval = setInterval(updateTime, 1000);

  return () => clearInterval(interval);
};