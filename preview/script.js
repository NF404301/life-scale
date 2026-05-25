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
  }
];

const state = {
  view: "timeline",
  keyword: "",
  selectedId: "",
  profile: JSON.parse(localStorage.getItem("lifescale-v2-profile") || "null") || {
    nickName: "演示用户",
    birthday: "",
    signature: "人生由一个个刻度组成"
  },
  moments: JSON.parse(localStorage.getItem("lifescale-v2-moments") || "null") || seedMoments
};

const content = document.querySelector("#content");
const modal = document.querySelector("#modal");
const form = document.querySelector("#momentForm");

function saveLocal() {
  localStorage.setItem("lifescale-v2-profile", JSON.stringify(state.profile));
  localStorage.setItem("lifescale-v2-moments", JSON.stringify(state.moments));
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
        ${moment.occurrenceText ? `<div class="summary" style="display:inline-block;padding:4px 8px;border-left:3px solid var(--gold);background:#f3ecdf;">${moment.occurrenceText}</div>` : ""}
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
    <section class="card" style="margin-top: 18px;">
      <h2 class="section-title">年份分布</h2>
      ${Object.keys(yearMap).map((year) => `<div class="list-row"><span>${year}</span><span class="meta">${yearMap[year]} 件</span></div>`).join("") || '<p class="meta">暂无数据</p>'}
    </section>
    <section class="card" style="margin-top: 18px;">
      <h2 class="section-title">标签统计</h2>
      <div class="tags">${Object.keys(tagMap).map((tag) => `<span class="tag">${tag} ${tagMap[tag]}</span>`).join("") || '<span class="meta">暂无标签</span>'}</div>
    </section>
    <section class="card" style="margin-top: 18px;">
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
    <section class="card" style="margin-bottom: 18px;">
      <h2 class="section-title" style="color: var(--gold);">${location}</h2>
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

function renderProfile() {
  content.innerHTML = `
    <section class="card profile-form">
      <label>昵称<input id="profileName" value="${state.profile.nickName}" /></label>
      <label>出生日期<input id="profileBirthday" type="date" value="${state.profile.birthday}" /></label>
      <label>人生签名<textarea id="profileSignature" rows="3">${state.profile.signature}</textarea></label>
      <button class="primary" id="saveProfile">保存档案</button>
      <button class="secondary" id="skipBirthday">暂时跳过生日</button>
    </section>
    <section class="card" style="margin-top: 18px;">
      <h2 class="section-title">隐私状态</h2>
      <p class="summary">当前版本不提供公开分享。微信云数据库建议设置为仅创建者可读写。</p>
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
    <section class="card" style="margin-top: 18px;">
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
  if (state.view === "map") renderMap();
  if (state.view === "profile") renderProfile();
}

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
