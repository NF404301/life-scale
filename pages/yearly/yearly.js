const { attachOccurrenceInfo, formatDate } = require("../../utils/date");
const { listMoments } = require("../../services/db");

Page({
  data: {
    year: "",
    moments: [],
    keyword: "",
    summary: null
  },

  onLoad(options) {
    const year = options.year || `${new Date().getFullYear()}`;
    this.setData({ year });
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const allMoments = attachOccurrenceInfo(await listMoments());
    const moments = allMoments.filter((moment) => String(moment.date || "").startsWith(`${this.data.year}-`));
    const decorated = moments.map((moment) => ({
      ...moment,
      displayDate: formatDate(moment.date),
      starText: "★".repeat(moment.importance || 1)
    }));
    this.setData({
      moments: decorated,
      summary: {
        total: decorated.length,
        milestones: decorated.filter((item) => item.isMilestone).length,
        top: decorated[0] || null
      }
    });
  },

  onYearInput(event) {
    this.setData({ year: event.detail.value });
  },

  refresh() {
    this.loadData();
  },

  goDetail(event) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${event.currentTarget.dataset.id}` });
  }
});
