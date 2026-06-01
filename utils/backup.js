const BACKUP_VERSION = 1;
const APP_NAME = "此生年轮";
const LEGACY_APP_NAMES = ["人生刻度"];
const EXPORT_TYPES = [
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

const IMPORT_RESULT = {
  ok: "ok",
  invalidJson: "invalidJson",
  invalidFormat: "invalidFormat"
};

function pad(value) {
  return `${value}`.padStart(2, "0");
}

function formatStamp(date = new Date()) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds())
  ].join("");
}

function makeBackupFileName(date = new Date()) {
  return `life-rings-backup-${formatStamp(date)}.json`;
}

function makeExportFileName(type, date = new Date()) {
  const stamp = formatStamp(date);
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

function stripPrivateCloudFields(record) {
  if (!record) return null;
  const { _openid, ...rest } = record;
  return rest;
}

function cleanString(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function clampImportance(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 3;
  return Math.max(1, Math.min(5, Math.round(number)));
}

function normalizeImportedProfile(profile) {
  return {
    nickName: cleanString(profile && profile.nickName),
    birthday: cleanString(profile && profile.birthday),
    signature: cleanString(profile && profile.signature)
  };
}

function normalizeImportedMoment(moment) {
  return {
    title: cleanString(moment && moment.title) || "未命名时刻",
    date: cleanString(moment && moment.date),
    location: cleanString(moment && moment.location),
    description: cleanString(moment && moment.description),
    tags: Array.isArray(moment && moment.tags)
      ? moment.tags.map(cleanString).filter(Boolean)
      : [],
    occurrenceName: cleanString(moment && moment.occurrenceName),
    importance: clampImportance(moment && moment.importance),
    isMilestone: Boolean(moment && moment.isMilestone)
  };
}

function parseBackupText(text) {
  try {
    return {
      status: IMPORT_RESULT.ok,
      data: JSON.parse(text)
    };
  } catch (error) {
    return {
      status: IMPORT_RESULT.invalidJson,
      error
    };
  }
}

function isSupportedBackupApp(appName) {
  return appName === APP_NAME || LEGACY_APP_NAMES.includes(appName);
}

function validateBackupData(data) {
  if (!data || !isSupportedBackupApp(data.app) || !Array.isArray(data.moments)) {
    return {
      status: IMPORT_RESULT.invalidFormat
    };
  }

  return {
    status: IMPORT_RESULT.ok,
    profile: normalizeImportedProfile(data.profile || {}),
    moments: data.moments.map(normalizeImportedMoment),
    exportedAt: data.exportedAt || "",
    version: data.version || 0
  };
}

function parseBackupImport(text) {
  const parsed = parseBackupText(text);
  if (parsed.status !== IMPORT_RESULT.ok) return parsed;
  return validateBackupData(parsed.data);
}

function buildBackup(profile, moments, date = new Date()) {
  return {
    app: APP_NAME,
    version: BACKUP_VERSION,
    exportedAt: date.toISOString(),
    profile: stripPrivateCloudFields(profile),
    moments: moments.map(stripPrivateCloudFields),
    counts: {
      moments: moments.length
    }
  };
}

function serializeBackup(backup) {
  return JSON.stringify(backup, null, 2);
}

function escapeCsv(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function serializeCsv(moments) {
  const header = [
    "标题",
    "日期",
    "地点",
    "正文",
    "标签",
    "事件序列",
    "重要程度",
    "关键节点"
  ];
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

  return [
    `### ${moment.date || "未设置日期"}｜${moment.title || "未命名时刻"}`,
    `- 重要程度：${moment.importance || 0} / 5`,
    `- 关键节点：${moment.isMilestone ? "是" : "否"}${location}${tags}${occurrence}`,
    description
  ].join("\n");
}

function serializeMarkdown(profile, moments, date = new Date()) {
  const title = profile && profile.nickName ? `${profile.nickName}的此生年轮` : "此生年轮档案";
  const signature = profile && profile.signature ? `\n\n> ${profile.signature}` : "";
  const birthday = profile && profile.birthday ? `\n- 出生日期：${profile.birthday}` : "";
  const body = moments.map(serializeMomentMarkdown).join("\n\n---\n\n");

  return [
    `# ${title}`,
    signature,
    `\n- 导出时间：${date.toISOString()}`,
    `- 历史时刻：${moments.length} 件${birthday}`,
    "\n## 时间轴",
    body || "暂无历史时刻。"
  ].join("\n");
}

function groupMomentsByYear(moments) {
  return moments.reduce((groups, moment) => {
    const year = String(moment.date || "未知年份").slice(0, 4);
    groups[year] = groups[year] || [];
    groups[year].push(moment);
    return groups;
  }, {});
}

function serializeYearlyMarkdown(profile, moments, date = new Date()) {
  const title = profile && profile.nickName ? `${profile.nickName}的年度回顾` : "此生年轮年度回顾";
  const groups = groupMomentsByYear(moments);
  const years = Object.keys(groups).sort((a, b) => b.localeCompare(a));
  const body = years.map((year) => {
    const items = groups[year]
      .map((moment) => `- ${moment.date || "未设置日期"}｜${moment.title || "未命名时刻"}${moment.isMilestone ? "（关键节点）" : ""}`)
      .join("\n");
    return `## ${year}\n\n${items}`;
  }).join("\n\n");

  return [
    `# ${title}`,
    `\n- 导出时间：${date.toISOString()}`,
    `- 历史时刻：${moments.length} 件`,
    "",
    body || "暂无历史时刻。"
  ].join("\n");
}

function normalizeMoments(moments) {
  return moments.map(stripPrivateCloudFields).sort((a, b) => {
    const dateCompare = String(b.date || "").localeCompare(String(a.date || ""));
    if (dateCompare !== 0) return dateCompare;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
}

function buildExport(type, profile, moments, date = new Date()) {
  const cleanProfile = stripPrivateCloudFields(profile);
  const cleanMoments = normalizeMoments(moments);

  if (type === "csv") {
    return {
      fileName: makeExportFileName(type, date),
      content: serializeCsv(cleanMoments),
      encoding: "utf8"
    };
  }

  if (type === "markdown") {
    return {
      fileName: makeExportFileName(type, date),
      content: serializeMarkdown(cleanProfile, cleanMoments, date),
      encoding: "utf8"
    };
  }

  if (type === "yearlyMarkdown") {
    return {
      fileName: makeExportFileName(type, date),
      content: serializeYearlyMarkdown(cleanProfile, cleanMoments, date),
      encoding: "utf8"
    };
  }

  return {
    fileName: makeExportFileName("json", date),
    content: serializeBackup(buildBackup(cleanProfile, cleanMoments, date)),
    encoding: "utf8"
  };
}

module.exports = {
  buildBackup,
  buildExport,
  EXPORT_TYPES,
  IMPORT_RESULT,
  makeBackupFileName,
  makeExportFileName,
  parseBackupImport,
  serializeBackup
};
