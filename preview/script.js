const seedMoments = [
  {
    id: "m1",
    title: "第一次来到北京",
    date: "2018-09-01",
    location: "北京",
    description: "拖着两个箱子到达新的城市，人生从熟悉的地方进入了新的阶段。",
    tags: ["城市", "转折", "成长"],
    occurrenceName: "来到新城市",
    importance: 5,
    isMilestone: true
  },
  {
    id: "m2",
    title: "大学毕业",
    date: "2017-06-20",
    location: "杭州",
    description: "正式告别学生时代，开始独自面对工作与生活。",
    tags: ["学业", "告别"],
    occurrenceName: "",
    importance: 4,
    isMilestone: true
  },
  {
    id: "m3",
    title: "完成第一份正式工作",
    date: "2019-12-28",
    location: "上海",
    description: "这一年学会了如何在真实世界里承担责任。",
    tags: ["事业", "责任"],
    occurrenceName: "完成正式工作",
    importance: 4,
    isMilestone: false
  },
  {
    id: "m4",
    title: "完成第二份正式工作",
    date: "2022-11-18",
    location: "上海",
    description: "再次完成一段职业阶段，也确认了自己真正想长期投入的方向。",
    tags: ["事业", "阶段"],
    occurrenceName: "完成正式工作",
    importance: 4,
    isMilestone: true
  },
  {
    id: "m5",
    title: "第一次公开展示个人项目",
    date: "2021-05-25",
    location: "深圳",
    description: "把一个长期打磨的个人项目第一次完整展示给别人，也开始认真看待自己的创造力。",
    tags: ["作品", "成就", "展示"],
    occurrenceName: "公开展示个人项目",
    importance: 5,
    isMilestone: true
  }
];

const state = {
  view: ["timeline", "overview", "progress", "map", "profile"].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : "timeline",
  keyword: "",
  selectedId: "",
  profile: JSON.parse(localStorage.getItem("life-rings-v1-profile") || localStorage.getItem("lifescale-v2-profile") || "null") || {
    nickName: "演示用户",
    birthday: "",
    signature: "人生由一个个刻度组成"
  },
  moments: JSON.parse(localStorage.getItem("life-rings-v1-moments") || localStorage.getItem("lifescale-v2-moments") || "null") || seedMoments
};

const content = document.querySelector("#content");
const modal = document.querySelector("#modal");
const form = document.querySelector("#momentForm");
const exportTypes = [
  {
    id: "json",
    label: "完整 JSON 备份",
    description: "用于迁移或后续导入恢复，包含档案和全部历史时刻。"
  },
  {
    id: "csv",
    label: "历史时刻 CSV",
    description: "适合用 Excel、Numbers 或表格工具查看。"
  },
  {
    id: "markdown",
    label: "Markdown 档案",
    description: "适合阅读、打印或放入笔记软件长期保存。"
  },
  {
    id: "yearlyMarkdown",
    label: "年度 Markdown",
    description: "按年份分组导出，适合做年度回顾。"
  }
];

function saveLocal() {
  localStorage.setItem("life-rings-v1-profile", JSON.stringify(state.profile));
  localStorage.setItem("life-rings-v1-moments", JSON.stringify(state.moments));
}

function makeExportFileName(type, date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  const extMap = {
    json: "json",
    csv: "csv",
    markdown: "md",
    yearlyMarkdown: "md"
  };
  const nameMap = {
    json: "backup",
    csv: "moments",
    markdown: "archive",
    yearlyMarkdown: "yearly"
  };
  return `life-rings-${nameMap[type] || "export"}-${stamp}.${extMap[type] || "txt"}`;
}

function buildBackup(date = new Date()) {
  return {
    app: "此生年轮",
    version: 1,
    exportedAt: date.toISOString(),
    profile: state.profile,
    moments: state.moments,
    counts: {
      moments: state.moments.length
    }
  };
}

function escapeCsv(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function serializeCsv(moments) {
  const header = ["标题", "日期", "地点", "正文", "标签", "事件序列", "重要程度", "关键节点"];
  const rows = moments.map((moment) => [
    moment.title,
    moment.date,
    moment.location,
    moment.description,
    (moment.tags || []).join("、"),
    moment.occurrenceName,
    moment.importance,
    moment.isMilestone ? "是" : "否"
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
}

function serializeMomentMarkdown(moment) {
  const tags = (moment.tags || []).length ? `\n- 标签：${moment.tags.join("、")}` : "";
  const occurrence = moment.occurrenceName ? `\n- 事件序列：${moment.occurrenceName}` : "";
  const location = moment.location ? `\n- 地点：${moment.location}` : "";
  const description = moment.description ? `\n\n${moment.description}` : "\n\n暂无正文记录。";
  return `### ${moment.date || "未设置日期"}｜${moment.title || "未命名时刻"}\n- 重要程度：${moment.importance || 0} / 5\n- 关键节点：${moment.isMilestone ? "是" : "否"}${location}${tags}${occurrence}${description}`;
}

function sortedMoments() {
  return state.moments.slice().sort((a, b) => b.date.localeCompare(a.date));
}

function serializeMarkdown(date = new Date()) {
  const title = state.profile.nickName ? `${state.profile.nickName}的此生年轮` : "此生年轮档案";
  const signature = state.profile.signature ? `\n\n> ${state.profile.signature}` : "";
  const birthday = state.profile.birthday ? `\n- 出生日期：${state.profile.birthday}` : "";
  const body = sortedMoments().map(serializeMomentMarkdown).join("\n\n---\n\n");
  return `# ${title}${signature}\n\n- 导出时间：${date.toISOString()}\n- 历史时刻：${state.moments.length} 件${birthday}\n\n## 时间轴\n\n${body || "暂无历史时刻。"}`;
}

function serializeYearlyMarkdown(date = new Date()) {
  const title = state.profile.nickName ? `${state.profile.nickName}的年度回顾` : "此生年轮年度回顾";
  const groups = sortedMoments().reduce((bucket, moment) => {
    const year = String(moment.date || "未知年份").slice(0, 4);
    bucket[year] = bucket[year] || [];
    bucket[year].push(moment);
    return bucket;
  }, {});
  const body = Object.keys(groups).sort((a, b) => b.localeCompare(a)).map((year) => {
    const rows = groups[year].map((moment) => `- ${moment.date || "未设置日期"}｜${moment.title || "未命名时刻"}${moment.isMilestone ? "（关键节点）" : ""}`).join("\n");
    return `## ${year}\n\n${rows}`;
  }).join("\n\n");
  return `# ${title}\n\n- 导出时间：${date.toISOString()}\n- 历史时刻：${state.moments.length} 件\n\n${body || "暂无历史时刻。"}`;
}

function buildExport(type, date = new Date()) {
  if (type === "csv") {
    return {
      fileName: makeExportFileName(type, date),
      content: `\ufeff${serializeCsv(sortedMoments())}`,
      mime: "text/csv;charset=utf-8"
    };
  }
  if (type === "markdown") {
    return {
      fileName: makeExportFileName(type, date),
      content: serializeMarkdown(date),
      mime: "text/markdown;charset=utf-8"
    };
  }
  if (type === "yearlyMarkdown") {
    return {
      fileName: makeExportFileName(type, date),
      content: serializeYearlyMarkdown(date),
      mime: "text/markdown;charset=utf-8"
    };
  }
  return {
    fileName: makeExportFileName("json", date),
    content: JSON.stringify(buildBackup(date), null, 2),
    mime: "application/json;charset=utf-8"
  };
}

function exportBackup(type = "json") {
  const date = new Date();
  const exported = buildExport(type, date);
  const blob = new Blob([exported.content], { type: exported.mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = exported.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function cleanString(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function normalizeImportedProfile(profile) {
  return {
    nickName: cleanString(profile && profile.nickName),
    birthday: cleanString(profile && profile.birthday),
    signature: cleanString(profile && profile.signature)
  };
}

function normalizeImportedMoment(moment, index) {
  const importance = Number(moment && moment.importance);
  return {
    id: cleanString(moment && (moment.id || moment._id)) || `import-${Date.now()}-${index}`,
    title: cleanString(moment && moment.title) || "未命名时刻",
    date: cleanString(moment && moment.date),
    location: cleanString(moment && moment.location),
    description: cleanString(moment && moment.description),
    tags: Array.isArray(moment && moment.tags) ? moment.tags.map(cleanString).filter(Boolean) : [],
    occurrenceName: cleanString(moment && moment.occurrenceName),
    importance: Number.isFinite(importance) ? Math.max(1, Math.min(5, Math.round(importance))) : 3,
    isMilestone: Boolean(moment && moment.isMilestone)
  };
}

function parseBackupImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return { ok: false, message: "JSON 解析失败" };
  }
  if (!data || !["此生年轮", "人生刻度"].includes(data.app) || !Array.isArray(data.moments)) {
    return { ok: false, message: "不是有效的此生年轮 JSON 备份" };
  }
  return {
    ok: true,
    profile: normalizeImportedProfile(data.profile || {}),
    moments: data.moments.map(normalizeImportedMoment),
    exportedAt: data.exportedAt || "",
    version: data.version || 0
  };
}

function importBackupFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const parsed = parseBackupImport(String(reader.result || ""));
    if (!parsed.ok) {
      window.alert(parsed.message);
      return;
    }
    const confirmed = window.confirm(`将导入 ${parsed.moments.length} 条历史时刻，并覆盖当前档案和时刻。是否继续？`);
    if (!confirmed) return;
    state.profile = parsed.profile;
    state.moments = parsed.moments;
    state.selectedId = "";
    saveLocal();
    render();
    window.alert("导入完成");
  };
  reader.onerror = () => window.alert("读取备份文件失败");
  reader.readAsText(file, "utf-8");
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "未设置日期";
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
}

function getYear(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "未知年份" : String(date.getFullYear());
}

function calculateAge(birthday, eventDate) {
  if (!birthday) return "";
  const birth = new Date(`${birthday}T00:00:00`);
  const event = new Date(`${eventDate}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(event.getTime()) || event < birth) return "";
  let age = event.getFullYear() - birth.getFullYear();
  const passedBirthday =
    event.getMonth() > birth.getMonth() ||
    (event.getMonth() === birth.getMonth() && event.getDate() >= birth.getDate());
  if (!passedBirthday) age -= 1;
  return `${age}岁`;
}

function yearsSince(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  let years = now.getFullYear() - date.getFullYear();
  const passed =
    now.getMonth() > date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() >= date.getDate());
  if (!passed) years -= 1;
  return years <= 0 ? "今年" : `${years}年前`;
}

function isSameMonthDay(value, target = new Date()) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  return date.getMonth() === target.getMonth() && date.getDate() === target.getDate();
}

function isBeforeYear(value, target = new Date()) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  return date.getFullYear() < target.getFullYear();
}

function pad(value) {
  return `${value}`.padStart(2, "0");
}

function makeProgressCells(total, current, labels) {
  return Array.from({ length: total }).map((_, index) => {
    const value = index + 1;
    const status = value < current ? "done" : value === current ? "current" : "future";
    return {
      value,
      label: labels ? labels[index] : String(value),
      status
    };
  });
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.floor((date - start) / 86400000) + 1;
}

function makeYearDayCells(now) {
  const year = now.getFullYear();
  const total = getDayOfYear(new Date(year, 11, 31));
  const current = getDayOfYear(now);

  return Array.from({ length: total }).map((_, index) => {
    const value = index + 1;
    const day = new Date(year, 0, value);
    const status = value < current ? "done" : value === current ? "current" : "future";
    return {
      value,
      label: `${day.getMonth() + 1}/${day.getDate()}`,
      monthLabel: day.getDate() === 1 ? `${day.getMonth() + 1}月` : "",
      isMonthStart: day.getDate() === 1,
      status
    };
  });
}

function buildProgress(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const weekIndex = ((now.getDay() + 6) % 7) + 1;
  const monthDays = new Date(year, month + 1, 0).getDate();
  const yearDayIndex = getDayOfYear(now);
  const yearDays = getDayOfYear(new Date(year, 11, 31));
  const percent = (current, total) => Math.round((current / total) * 100);

  return {
    todayText: `${year}.${pad(month + 1)}.${pad(date)}`,
    week: {
      title: "本周进度",
      current: weekIndex,
      total: 7,
      percent: percent(weekIndex, 7),
      cells: makeProgressCells(7, weekIndex, ["一", "二", "三", "四", "五", "六", "日"])
    },
    month: {
      title: "本月进度",
      current: date,
      total: monthDays,
      percent: percent(date, monthDays),
      cells: makeProgressCells(monthDays, date)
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

function makeLifeMonthCells(birthday, now) {
  const total = (now.getFullYear() - birthday.getFullYear()) * 12 + now.getMonth() - birthday.getMonth() + 1;
  return Array.from({ length: Math.max(1, total) }).map((_, index) => {
    const date = new Date(birthday.getFullYear(), birthday.getMonth() + index, 1);
    const isYearStart = index === 0 || date.getMonth() === 0;
    return {
      value: index + 1,
      status: index === total - 1 ? "current" : "done",
      isYearStart,
      yearLabel: isYearStart ? String(date.getFullYear()) : ""
    };
  });
}

function buildLifeScale(now = new Date()) {
  const birthday = state.profile.birthday ? new Date(`${state.profile.birthday}T00:00:00`) : null;
  if (!birthday || Number.isNaN(birthday.getTime()) || birthday > now) {
    return { hasBirthday: false };
  }

  const livedDays = Math.floor((now - birthday) / 86400000) + 1;
  const livedWeeks = Math.floor(livedDays / 7);
  const livedMonths = getWholeMonths(birthday, now);
  const livedYears = getWholeYears(birthday, now);
  const totalSpan = Math.max(1, now - birthday);

  const nodes = state.moments
    .filter((moment) => moment.isMilestone || Number(moment.importance || 0) >= 5)
    .map((moment) => {
      const date = new Date(`${moment.date}T00:00:00`);
      if (Number.isNaN(date.getTime()) || date < birthday || date > now) return null;
      const position = Math.max(0, Math.min(100, Math.round(((date - birthday) / totalSpan) * 1000) / 10));
      return {
        id: moment.id,
        title: moment.title,
        displayDate: formatDate(moment.date),
        position,
        leftStyle: `left: ${position}%;`
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.position - b.position);

  return {
    hasBirthday: true,
    birthdayText: formatDate(state.profile.birthday),
    ageText: `${livedYears}岁${livedMonths % 12}个月`,
    livedDays,
    livedWeeks,
    livedMonths,
    livedYears,
    monthCells: makeLifeMonthCells(birthday, now),
    nodes
  };
}

function decorate(moment) {
  return {
    ...moment,
    displayDate: formatDate(moment.date),
    year: getYear(moment.date),
    age: calculateAge(state.profile.birthday, moment.date),
    since: yearsSince(moment.date),
    stars: "★".repeat(Number(moment.importance || 1))
  };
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
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((moment, index) => {
        moment.occurrenceIndex = index + 1;
        moment.occurrenceText = `第 ${index + 1} 次${name}`;
      });
  });

  return moments;
}

function momentCard(moment) {
  const age = moment.age ? ` · ${moment.age}` : "";
  const tags = moment.tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
  return `
    <article class="moment">
      <span class="dot ${moment.isMilestone ? "gold" : ""}"></span>
      <div class="card" data-id="${moment.id}">
        <div class="moment-top">
          <div class="moment-title">${moment.title}</div>
          <div class="stars">${moment.stars}</div>
        </div>
        <div class="meta">${moment.displayDate} · ${moment.since}${age}</div>
        ${moment.occurrenceText ? `<div class="summary occurrence-pill">${moment.occurrenceText}</div>` : ""}
        ${moment.location ? `<div class="meta">${moment.location}</div>` : ""}
        ${moment.description ? `<p class="summary">${moment.description}</p>` : ""}
        ${tags ? `<div class="tags">${tags}</div>` : ""}
      </div>
    </article>
  `;
}

function renderTimeline() {
  const moments = attachOccurrenceInfo(state.moments.map((moment) => ({ ...moment })));
  const decoratedMoments = moments
    .filter((moment) => moment.title.includes(state.keyword) || (moment.description || "").includes(state.keyword))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(decorate);

  if (!decoratedMoments.length) {
    content.innerHTML = '<div class="empty">还没有历史时刻。点击右上角添加第一条记录。</div>';
    return;
  }

  const groups = decoratedMoments.reduce((acc, moment) => {
    acc[moment.year] = acc[moment.year] || [];
    acc[moment.year].push(moment);
    return acc;
  }, {});

  content.innerHTML = Object.keys(groups)
    .map((year) => `
      <section class="year">
        <h2>${year}</h2>
        <div class="line">${groups[year].map(momentCard).join("")}</div>
      </section>
    `)
    .join("");
}

function renderOverview() {
  const moments = attachOccurrenceInfo(state.moments.map((moment) => ({ ...moment }))).map(decorate).sort((a, b) => b.date.localeCompare(a.date));
  const total = moments.length;
  const milestones = moments.filter((item) => item.isMilestone).length;
  const average = total
    ? (moments.reduce((sum, item) => sum + Number(item.importance || 0), 0) / total).toFixed(1)
    : "0.0";
  const yearMap = {};
  const tagMap = {};
  const occurrenceMap = {};
  moments.forEach((moment) => {
    yearMap[moment.year] = (yearMap[moment.year] || 0) + 1;
    moment.tags.forEach((tag) => {
      tagMap[tag] = (tagMap[tag] || 0) + 1;
    });
    if (moment.occurrenceName) {
      occurrenceMap[moment.occurrenceName] = Math.max(occurrenceMap[moment.occurrenceName] || 0, moment.occurrenceIndex || 1);
    }
  });

  content.innerHTML = `
    <section class="stats">
      <div class="card stat"><div class="num">${total}</div><div class="label">历史时刻</div></div>
      <div class="card stat"><div class="num">${milestones}</div><div class="label">关键节点</div></div>
      <div class="card stat"><div class="num">${average}</div><div class="label">平均重要度</div></div>
    </section>
    <section class="card stack-card">
      <h2 class="section-title">年份分布</h2>
      ${Object.keys(yearMap).map((year) => `<div class="list-row"><span>${year}</span><span class="meta">${yearMap[year]} 件</span></div>`).join("") || '<p class="meta">暂无数据</p>'}
    </section>
    <section class="card stack-card">
      <h2 class="section-title">标签统计</h2>
      <div class="tags">${Object.keys(tagMap).map((tag) => `<span class="tag">${tag} ${tagMap[tag]}</span>`).join("") || '<span class="meta">暂无标签</span>'}</div>
    </section>
    <section class="card stack-card">
      <h2 class="section-title">事件次数</h2>
      ${Object.keys(occurrenceMap).map((name) => `<div class="list-row"><span>${name}</span><span class="meta">已发生 ${occurrenceMap[name]} 次</span></div>`).join("") || '<p class="meta">暂无事件序列</p>'}
    </section>
  `;
}

function renderMap() {
  const groups = {};
  attachOccurrenceInfo(state.moments.map((moment) => ({ ...moment }))).filter((moment) => moment.location).map(decorate).forEach((moment) => {
    groups[moment.location] = groups[moment.location] || [];
    groups[moment.location].push(moment);
  });

  content.innerHTML = Object.keys(groups).map((location) => `
    <section class="card location-card">
      <h2 class="section-title location-heading">${location}</h2>
      ${groups[location].map((moment) => `
        <div class="list-row" data-id="${moment.id}">
          <div>
            <strong>${moment.title}</strong>
            <div class="meta">${moment.displayDate}${moment.occurrenceText ? ` · ${moment.occurrenceText}` : ""}</div>
          </div>
          <span class="stars">›</span>
        </div>
      `).join("")}
    </section>
  `).join("") || '<div class="empty">还没有带地点的历史时刻。</div>';
}

function renderProgress() {
  const progress = buildProgress(new Date());
  const lifeScale = buildLifeScale(new Date());
  const today = new Date();
  const todayMoments = state.moments
    .filter((moment) => isSameMonthDay(moment.date, today) && isBeforeYear(moment.date, today))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(decorate);
  const section = (item, gridClass, compact = false) => `
    <section class="card progress-card compact-card">
      <div class="progress-head">
        <div>
          <div class="progress-title">${item.title}</div>
          <div class="meta">${item.current} / ${item.total} · ${item.percent}%</div>
        </div>
        <div class="progress-number">${item.percent}%</div>
      </div>
      <div class="progress-grid ${gridClass}">
        ${item.cells.map((cell) => `<div class="progress-cell ${cell.status}" title="${cell.label}">${compact ? (cell.isMonthStart ? cell.monthLabel : "") : cell.label}</div>`).join("")}
      </div>
    </section>
  `;

  content.innerHTML = `
    <section class="progress-hero">
      <div>
        <div class="hero-kicker">RING INDEX</div>
        <h2 class="hero-title">时间进度</h2>
        <div class="hero-date">${progress.todayText}</div>
      </div>
      <div class="hero-ring">
        <div class="hero-ring-core">${progress.year.percent}%</div>
      </div>
    </section>
    <section class="metric-strip">
      <div class="metric"><div class="metric-value">${progress.week.percent}%</div><div class="metric-label">本周</div></div>
      <div class="metric"><div class="metric-value">${progress.month.percent}%</div><div class="metric-label">本月</div></div>
      <div class="metric"><div class="metric-value">${progress.year.percent}%</div><div class="metric-label">今年</div></div>
    </section>
    ${lifeScale.hasBirthday ? `
      <section class="card life-card compact-card">
        <div class="progress-head">
          <div>
            <div class="progress-title">此生年轮</div>
            <div class="meta">从 ${lifeScale.birthdayText} 到今天</div>
          </div>
          <div class="progress-number">${lifeScale.ageText}</div>
        </div>
        <div class="life-stats">
          <div><div class="life-value">${lifeScale.livedYears}</div><div class="metric-label">年</div></div>
          <div><div class="life-value">${lifeScale.livedMonths}</div><div class="metric-label">月</div></div>
          <div><div class="life-value">${lifeScale.livedWeeks}</div><div class="metric-label">周</div></div>
          <div><div class="life-value">${lifeScale.livedDays}</div><div class="metric-label">天</div></div>
        </div>
        <div class="life-line">
          <div class="life-line-fill"></div>
          ${lifeScale.nodes.map((node) => `<button class="life-marker" style="${node.leftStyle}" data-id="${node.id}" title="${node.title}"></button>`).join("")}
        </div>
        <div class="life-month-grid">
          ${lifeScale.monthCells.map((cell) => `<div class="life-month ${cell.status}">${cell.isYearStart ? cell.yearLabel : ""}</div>`).join("")}
        </div>
        ${lifeScale.nodes.length ? `
          <div class="node-list">
            ${lifeScale.nodes.map((node) => `
              <div class="node-row" data-id="${node.id}">
                <div>
                  <div class="node-title">${node.title}</div>
                  <div class="meta">${node.displayDate} · 年轮位置 ${node.position}%</div>
                </div>
                <div class="node-dot"></div>
              </div>
            `).join("")}
          </div>
        ` : '<div class="empty compact">还没有关键节点落在年轮上。</div>'}
      </section>
    ` : `
      <section class="card life-card compact-card">
        <div class="progress-title">此生年轮</div>
        <p class="summary">填写出生日期后，可以查看已度过的年、月、周、天，以及关键节点在年轮上的位置。</p>
        <button class="secondary profile-action" id="goProfileFromLife">去填写生日</button>
      </section>
    `}
    ${section(progress.week, "week-grid labeled-grid")}
    ${section(progress.month, "month-grid day-grid")}
    ${section(progress.year, "year-grid year-day-grid", true)}
    <section class="legend">
      <span class="done"><i></i>已过</span>
      <span class="current"><i></i>当前</span>
      <span class="future"><i></i>未到</span>
    </section>
    <section class="card today-card compact-card">
      <div class="progress-head">
        <div>
          <div class="progress-title">历史上的今天</div>
          <div class="meta">查看过去每一年今天发生过的已记录事件</div>
        </div>
      </div>
      ${todayMoments.length ? `
        <div class="today-list">
          ${todayMoments.map((moment) => `
            <div class="today-item" data-id="${moment.id}">
              <div class="today-year">${moment.date.slice(0, 4)}</div>
              <div class="today-body">
                <div class="today-title">${moment.title}</div>
                <div class="meta">${moment.displayDate} · ${moment.since}${moment.age ? ` · ${moment.age}` : ""}</div>
                ${moment.location ? `<div class="today-location">${moment.location}</div>` : ""}
                ${moment.description ? `<p class="today-summary">${moment.description}</p>` : ""}
                <div class="stars">${moment.stars}</div>
              </div>
            </div>
          `).join("")}
        </div>
      ` : '<div class="empty today-compact">过去的今天暂时没有记录。</div>'}
    </section>
  `;
}

function renderProfile() {
  content.innerHTML = `
    <section class="card profile-form">
      <label>昵称<input id="profileName" value="${state.profile.nickName}" /></label>
      <label>出生日期<input id="profileBirthday" type="date" value="${state.profile.birthday}" /></label>
      <label>人生签名<textarea id="profileSignature" rows="3">${state.profile.signature}</textarea></label>
      <button class="primary" id="saveProfile">保存档案</button>
      <button class="secondary" id="skipBirthday">暂时跳过生日</button>
    </section>
    <section class="card stack-card">
      <h2 class="section-title">隐私状态</h2>
      <p class="summary">当前版本不提供公开分享。微信云数据库建议设置为仅创建者可读写。</p>
    </section>
    <section class="card stack-card">
      <h2 class="section-title">数据备份</h2>
      <p class="summary">按不同用途导出档案。所有导出文件都不包含微信 openid。</p>
      <div class="export-list">
        ${exportTypes.map((type) => `
          <button class="export-option" data-export-type="${type.id}">
            <span class="export-title">${type.label}</span>
            <span class="export-desc">${type.description}</span>
          </button>
        `).join("")}
      </div>
    </section>
    <section class="card stack-card">
      <h2 class="section-title">导入恢复</h2>
      <p class="summary">选择完整 JSON 备份文件导入。导入会覆盖当前档案和全部历史时刻，请先确认已有数据已备份。</p>
      <input class="hidden-file" id="importBackupFile" type="file" accept="application/json,.json" />
      <button class="danger profile-action" id="chooseImportBackup">导入 JSON 备份</button>
    </section>
  `;
}

function renderDetail(id) {
  const source = attachOccurrenceInfo(state.moments.map((item) => ({ ...item }))).find((item) => item.id === id);
  if (!source) {
    renderTimeline();
    return;
  }
  const moment = decorate(source);
  const age = moment.age ? ` · ${moment.age}` : "";
  content.innerHTML = `
    <section class="card">
      <h2 class="section-title">${moment.title}</h2>
      <p class="meta">${moment.displayDate} · ${moment.since}${age}</p>
      <div class="list-row"><span>重要程度</span><span class="stars">${moment.stars}</span></div>
      <div class="list-row"><span>地点</span><span>${moment.location || "未填写"}</span></div>
      <div class="list-row"><span>关键节点</span><span>${moment.isMilestone ? "是" : "否"}</span></div>
      ${moment.occurrenceText ? `<div class="list-row"><span>事件次数</span><span>${moment.occurrenceText}</span></div>` : ""}
      <div class="tags">${moment.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
    </section>
    <section class="card stack-card">
      <p class="summary">${moment.description || "暂无正文记录。"}</p>
    </section>
    <div class="detail-actions">
      <button class="secondary" id="editMoment">编辑</button>
      <button class="danger" id="deleteMoment">删除</button>
    </div>
  `;
}

function updateChrome() {
  document.querySelector("#timelineSearch").style.display = state.view === "timeline" ? "flex" : "none";
  document.querySelector("#birthdayNotice").style.display = state.profile.birthday ? "none" : "grid";
  document.querySelectorAll(".tabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });
}

function render() {
  updateChrome();
  if (state.selectedId) {
    renderDetail(state.selectedId);
    return;
  }
  if (state.view === "timeline") renderTimeline();
  if (state.view === "overview") renderOverview();
  if (state.view === "progress") renderProgress();
  if (state.view === "map") renderMap();
  if (state.view === "profile") renderProfile();
}

function setView(view) {
  state.view = view;
  state.selectedId = "";
  if (location.hash.slice(1) !== view) {
    location.hash = view;
  }
  render();
}

window.setView = setView;

window.addEventListener("hashchange", () => {
  const view = location.hash.slice(1);
  if (!["timeline", "overview", "progress", "map", "profile"].includes(view)) return;
  state.view = view;
  state.selectedId = "";
  render();
});

function openModal(moment = null) {
  document.querySelector("#modalTitle").textContent = moment ? "编辑时刻" : "新增时刻";
  document.querySelector("#momentId").value = moment ? moment.id : "";
  document.querySelector("#title").value = moment ? moment.title : "";
  document.querySelector("#date").value = moment ? moment.date : "";
  document.querySelector("#location").value = moment ? moment.location : "";
  document.querySelector("#description").value = moment ? moment.description : "";
  document.querySelector("#tags").value = moment ? moment.tags.join("、") : "";
  document.querySelector("#occurrenceName").value = moment ? (moment.occurrenceName || "") : "";
  document.querySelector("#importance").value = moment ? String(moment.importance) : "3";
  document.querySelector("#isMilestone").checked = moment ? moment.isMilestone : false;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

document.querySelector("#addBtn").addEventListener("click", () => openModal());
document.querySelector("#closeModal").addEventListener("click", () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});

document.querySelector("#searchBtn").addEventListener("click", () => {
  state.keyword = document.querySelector("#searchInput").value.trim();
  render();
});

document.querySelector(".tabs").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.view = button.dataset.view;
  state.selectedId = "";
  render();
});

content.addEventListener("click", (event) => {
  const card = event.target.closest("[data-id]");
  if (!card) {
    if (event.target.id === "saveProfile") {
      state.profile = {
        nickName: document.querySelector("#profileName").value.trim(),
        birthday: document.querySelector("#profileBirthday").value,
        signature: document.querySelector("#profileSignature").value.trim()
      };
      saveLocal();
      render();
    }
    if (event.target.id === "skipBirthday") {
      state.profile.birthday = "";
      saveLocal();
      render();
    }
    if (event.target.id === "goProfileFromLife") {
      setView("profile");
    }
    if (event.target.id === "chooseImportBackup") {
      const input = document.querySelector("#importBackupFile");
      if (input) input.click();
    }
    const exportButton = event.target.closest("[data-export-type]");
    if (exportButton) {
      exportBackup(exportButton.dataset.exportType);
    }
    if (event.target.id === "editMoment") {
      openModal(state.moments.find((item) => item.id === state.selectedId));
    }
    if (event.target.id === "deleteMoment") {
      if (window.confirm("删除后不可恢复，是否继续？")) {
        state.moments = state.moments.filter((item) => item.id !== state.selectedId);
        state.selectedId = "";
        saveLocal();
        render();
      }
    }
    return;
  }
  state.selectedId = card.dataset.id;
  render();
});

content.addEventListener("change", (event) => {
  if (event.target.id !== "importBackupFile") return;
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  importBackupFile(file);
  event.target.value = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#momentId").value || `m-${Date.now()}`;
  const payload = {
    id,
    title: document.querySelector("#title").value.trim(),
    date: document.querySelector("#date").value,
    location: document.querySelector("#location").value.trim(),
    description: document.querySelector("#description").value.trim(),
    tags: document.querySelector("#tags").value.split(/[、,，\s]+/).map((tag) => tag.trim()).filter(Boolean),
    occurrenceName: document.querySelector("#occurrenceName").value.trim(),
    importance: Number(document.querySelector("#importance").value),
    isMilestone: document.querySelector("#isMilestone").checked
  };
  state.moments = state.moments.some((item) => item.id === id)
    ? state.moments.map((item) => item.id === id ? payload : item)
    : [payload, ...state.moments];
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  state.selectedId = payload.id;
  saveLocal();
  render();
});

render();
