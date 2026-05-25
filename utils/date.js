function parseDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "未设置日期";
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}.${month}.${day}`;
}

function getYear(value) {
  const date = parseDate(value);
  return date ? `${date.getFullYear()}` : "未知年份";
}

function isSameMonthDay(value, target = new Date()) {
  const date = parseDate(value);
  if (!date) return false;
  return date.getMonth() === target.getMonth() && date.getDate() === target.getDate();
}

function isBeforeYear(value, target = new Date()) {
  const date = parseDate(value);
  if (!date) return false;
  return date.getFullYear() < target.getFullYear();
}

function calculateAge(birthday, eventDate) {
  const birth = parseDate(birthday);
  const event = parseDate(eventDate);
  if (!birth || !event || event < birth) return "";

  let age = event.getFullYear() - birth.getFullYear();
  const passedBirthday =
    event.getMonth() > birth.getMonth() ||
    (event.getMonth() === birth.getMonth() && event.getDate() >= birth.getDate());

  if (!passedBirthday) age -= 1;
  return `${age}岁`;
}

function yearsSince(value) {
  const date = parseDate(value);
  if (!date) return "";

  const now = new Date();
  let years = now.getFullYear() - date.getFullYear();
  const passed =
    now.getMonth() > date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() >= date.getDate());

  if (!passed) years -= 1;
  if (years <= 0) return "今年";
  return `${years}年前`;
}

function attachOccurrenceInfo(moments) {
  const groups = {};

  moments.forEach((moment) => {
    const name = (moment.occurrenceName || "").trim();
    if (!name) return;
    groups[name] = groups[name] || [];
    groups[name].push(moment);
  });

  Object.keys(groups).forEach((name) => {
    groups[name]
      .sort((a, b) => {
        const dateCompare = String(a.date || "").localeCompare(String(b.date || ""));
        if (dateCompare !== 0) return dateCompare;
        return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
      })
      .forEach((moment, index) => {
        moment.occurrenceIndex = index + 1;
        moment.occurrenceText = `第 ${index + 1} 次${name}`;
      });
  });

  return moments;
}

module.exports = {
  attachOccurrenceInfo,
  calculateAge,
  formatDate,
  getYear,
  isBeforeYear,
  isSameMonthDay,
  yearsSince
};
