// src/utils/dateUtils.ts

export const formatLastUpdated = (isoTimestamp: string | null): string => {
  if (!isoTimestamp) return "Loading...";
  try {
    const date = new Date(isoTimestamp);
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch (e) {
    console.error("Error formatting date in formatLastUpdated:", e);
    return "Date unavailable";
  }
};

export const formatDateMMDDYYYY = (isoDateString: string | null): string => {
  if (!isoDateString) return "N/A";
  try {
    const date = new Date(isoDateString);
    if (isNaN(date.getTime())) return "N/A";
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  } catch (e) {
    console.error("Error formatting date in formatDateMMDDYYYY:", e);
    return "N/A";
  }
};

export const formatDateTimeMMDDYYYYHHMM = (isoDateString: string | null): string => {
  if (!isoDateString) return "N/A";
  try {
    const date = new Date(isoDateString);
    if (isNaN(date.getTime())) {
      return "N/A";
    }
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch (e) {
    console.error("Error formatting date and time in formatDateTimeMMDDYYYYHHMM:", e);
    return "N/A";
  }
};