const { attachOccurrenceInfo, calculateAge, formatDate, getYear, yearsSince } = require("../../utils/date");
const { getProfile, listMoments } = require("../../services/db");

Page({
  data: {
    keyword: "",
    profile: null,
    groups: [],
    loading: true
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    this.setData({ loading: true });
    try {
      const [profile, moments] = await Promise.all([
        getProfile(),
        listMoments()
      ]);
      const keyword = this.data.keyword.trim();
      const decorated = attachOccurrenceInfo(moments)
        .filter((item) => !keyword || item.title.includes(keyword) || (item.description || "").includes(keyword))
        .map((item) => ({
        ...item,
        displayDate: formatDate(item.date),
        age: calculateAge(profile && profile.birthday, item.date),
        since: yearsSince(item.date),
        starText: "★".repeat(item.importance || 1)
      }));
      this.setData({
        profile,
        groups: this.groupByYear(decorated),
        loading: false
      });
    } catch (error) {
      console.error(error);
      this.setData({ loading: false });
      wx.showToast({ title: "加载失败", icon: "none" });
    }
  },

  groupByYear(moments) {
    const bucket = {};
    moments.forEach((moment) => {
      const year = getYear(moment.date);
      bucket[year] = bucket[year] || [];
      bucket[year].push(moment);
    });

    return Object.keys(bucket).map((year) => ({
      year,
      moments: bucket[year]
    }));
  },

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value });
  },

  onSearch() {
    this.loadData();
  },

  goCreate() {
    wx.navigateTo({ url: "/pages/editor/editor" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/profile/profile" });
  },

  goDetail(event) {
    wx.navigateTo({
      url: `/pages/detail/detail?id=${event.currentTarget.dataset.id}`
    });
  }
});
