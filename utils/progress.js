function pad(value) {
  return `${value}`.padStart(2, "0");
}

function formatFullDate(date) {
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}

function percent(current, total) {
  if (!total) return 0;
  return Math.round((current / total) * 100);
}

function getWeekIndex(date) {
  return (date.getDay() + 6) % 7;
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = date - start;
  return Math.floor(diff / 86400000) + 1;
}

function makeCells(total, current, labels) {
  return Array.from({ length: total }).map((_, index) => {
    const value = index + 1;
    const status = value < current ? "done" : value === current ? "current" : "future";
    return {
      value,
      label: labels ? labels[index] : `${value}`,
      status
    };
  });
}

function makeYearDayCells(now) {
  const year = now.getFullYear();
  const total = getDayOfYear(new Date(year, 11, 31));
  const current = getDayOfYear(now);

  return Array.from({ length: total }).map((_, index) => {
    const value = index + 1;
    const day = new Date(year, 0, value);
    const status = value < current ? "done" : value === current ? "current" : "future";
    const isMonthStart = day.getDate() === 1;
    return {
      value,
      label: `${day.getMonth() + 1}/${day.getDate()}`,
      status,
      isMonthStart,
      monthLabel: isMonthStart ? `${day.getMonth() + 1}月` : ""
    };
  });
}

function buildProgress(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const weekIndex = getWeekIndex(now) + 1;
  const monthDays = new Date(year, month + 1, 0).getDate();
  const yearDayIndex = getDayOfYear(now);
  const yearDays = getDayOfYear(new Date(year, 11, 31));

  return {
    todayText: formatFullDate(now),
    week: {
      title: "本周进度",
      current: weekIndex,
      total: 7,
      percent: percent(weekIndex, 7),
      cells: makeCells(7, weekIndex, ["一", "二", "三", "四", "五", "六", "日"])
    },
    month: {
      title: "本月进度",
      current: date,
      total: monthDays,
      percent: percent(date, monthDays),
      cells: makeCells(monthDays, date)
    },
    year: {
      title: "今年进度",
      current: yearDayIndex,
      total: yearDays,
      percent: percent(yearDayIndex, yearDays),
      cells: makeYearDayCells(now)
    }
  };
}

module.exports = {
  buildProgress
};
