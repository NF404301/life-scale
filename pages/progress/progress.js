const { buildProgress } = require("../../utils/progress");
const { buildLifeScale } = require("../../utils/life-scale");
const {
  calculateAge,
  formatDate,
  isBeforeYear,
  isSameMonthDay,
  yearsSince
} = require("../../utils/date");
const { getProfile, listMoments } = require("../../services/db");

Page({
  data: {
    progress: null,
    lifeScale: null,
    todayMoments: [],
    loadingToday: true
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const today = new Date();
    this.setData({
      progress: buildProgress(today),
      loadingToday: true
    });

    try {
      const [profile, moments] = await Promise.all([getProfile(), listMoments()]);
      const lifeScale = buildLifeScale(profile, moments, today);
      const todayMoments = moments
        .filter((moment) => isSameMonthDay(moment.date, today) && isBeforeYear(moment.date, today))
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
        .map((moment) => ({
          ...moment,
          displayDate: formatDate(moment.date),
          age: calculateAge(profile && profile.birthday, moment.date),
          since: yearsSince(moment.date),
          starText: "★".repeat(moment.importance || 1)
        }));

      this.setData({
        lifeScale,
        todayMoments,
        loadingToday: false
      });
    } catch (error) {
      console.error(error);
      this.setData({ loadingToday: false });
      wx.showToast({ title: "今日回望加载失败", icon: "none" });
    }
  },

  goDetail(event) {
    wx.navigateTo({
      url: `/pages/detail/detail?id=${event.currentTarget.dataset.id}`
    });
  },

  goProfile() {
    wx.switchTab({
      url: "/pages/profile/profile"
    });
  }
});
