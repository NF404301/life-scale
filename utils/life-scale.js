function parseDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "未设置日期";
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}.${month}.${day}`;
}

function getWholeYears(start, end) {
  let years = end.getFullYear() - start.getFullYear();
  const passed =
    end.getMonth() > start.getMonth() ||
    (end.getMonth() === start.getMonth() && end.getDate() >= start.getDate());
  if (!passed) years -= 1;
  return Math.max(0, years);
}

function getWholeMonths(start, end) {
  let months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (end.getDate() < start.getDate()) months -= 1;
  return Math.max(0, months);
}

function makeMonthCells(birthday, now) {
  const total = (now.getFullYear() - birthday.getFullYear()) * 12 + now.getMonth() - birthday.getMonth() + 1;
  return Array.from({ length: Math.max(1, total) }).map((_, index) => {
    const date = new Date(birthday.getFullYear(), birthday.getMonth() + index, 1);
    const isYearStart = index === 0 || date.getMonth() === 0;
    const isCurrent = index === total - 1;

    return {
      value: index + 1,
      status: isCurrent ? "current" : "done",
      isYearStart,
      yearLabel: isYearStart ? `${date.getFullYear()}` : ""
    };
  });
}

function buildNodeMarkers(birthday, now, moments) {
  const totalSpan = Math.max(1, now.getTime() - birthday.getTime());
  return moments
    .filter((moment) => moment.isMilestone || Number(moment.importance || 0) >= 5)
    .map((moment) => {
      const date = parseDate(moment.date);
      if (!date || date < birthday || date > now) return null;
      const position = clamp(Math.round(((date.getTime() - birthday.getTime()) / totalSpan) * 1000) / 10, 0, 100);
      return {
        id: moment._id || moment.id,
        title: moment.title || "未命名时刻",
        displayDate: formatDate(moment.date),
        position,
        leftStyle: `left: ${position}%;`,
        importance: moment.importance || 0
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.position - b.position);
}

function buildLifeScale(profile, moments, now = new Date()) {
  const birthday = parseDate(profile && profile.birthday);
  if (!birthday || birthday > now) {
    return {
      hasBirthday: false
    };
  }

  const livedDays = Math.floor((now.getTime() - birthday.getTime()) / 86400000) + 1;
  const livedWeeks = Math.floor(livedDays / 7);
  const livedMonths = getWholeMonths(birthday, now);
  const livedYears = getWholeYears(birthday, now);

  return {
    hasBirthday: true,
    birthdayText: formatDate(profile.birthday),
    ageText: `${livedYears}岁${livedMonths % 12}个月`,
    livedDays,
    livedWeeks,
    livedMonths,
    livedYears,
    monthCells: makeMonthCells(birthday, now),
    nodes: buildNodeMarkers(birthday, now, moments)
  };
}

module.exports = {
  buildLifeScale
};
