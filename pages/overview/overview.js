const { attachOccurrenceInfo, getYear } = require("../../utils/date");
const { getProfile, listMoments } = require("../../services/db");

Page({
  data: {
    profile: null,
    stats: null,
    years: [],
    tags: [],
    occurrences: []
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const [profile, momentsData] = await Promise.all([getProfile(), listMoments()]);
    const moments = attachOccurrenceInfo(momentsData);
    const yearsMap = {};
    const tagsMap = {};
    const occurrenceMap = {};

    moments.forEach((moment) => {
      const year = getYear(moment.date);
      yearsMap[year] = (yearsMap[year] || 0) + 1;
      (moment.tags || []).forEach((tag) => {
        tagsMap[tag] = (tagsMap[tag] || 0) + 1;
      });
      if (moment.occurrenceName) {
        occurrenceMap[moment.occurrenceName] = Math.max(
          occurrenceMap[moment.occurrenceName] || 0,
          moment.occurrenceIndex || 1
        );
      }
    });

    this.setData({
      profile,
      stats: {
        total: moments.length,
        milestones: moments.filter((item) => item.isMilestone).length,
        earliest: moments.length ? moments[moments.length - 1].date : "",
        latest: moments.length ? moments[0].date : "",
        averageImportance: this.averageImportance(moments)
      },
      years: Object.keys(yearsMap).map((year) => ({ year, count: yearsMap[year] })),
      tags: Object.keys(tagsMap).map((name) => ({ name, count: tagsMap[name] })),
      occurrences: Object.keys(occurrenceMap).map((name) => ({ name, count: occurrenceMap[name] }))
    });
  },

  averageImportance(moments) {
    if (!moments.length) return "0.0";
    const total = moments.reduce((sum, item) => sum + Number(item.importance || 0), 0);
    return (total / moments.length).toFixed(1);
  },

  goYear(event) {
    wx.navigateTo({ url: `/pages/yearly/yearly?year=${event.currentTarget.dataset.year}` });
  }
});
