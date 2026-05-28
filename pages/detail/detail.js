const { attachOccurrenceInfo, calculateAge, formatDate, yearsSince } = require("../../utils/date");
const { deleteMoment, getMoment, getProfile, listMoments } = require("../../services/db");

Page({
  data: {
    id: "",
    moment: null,
    profile: null
  },

  onLoad(options) {
    this.setData({ id: options.id });
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    try {
      const [profile, moment, moments] = await Promise.all([
        getProfile(),
        getMoment(this.data.id),
        listMoments()
      ]);
      const occurrenceMoment = attachOccurrenceInfo(moments).find((item) => item._id === moment._id);

      this.setData({
        profile,
        moment: {
          ...moment,
          occurrenceText: occurrenceMoment && occurrenceMoment.occurrenceText,
          displayDate: formatDate(moment.date),
          age: calculateAge(profile && profile.birthday, moment.date),
          since: yearsSince(moment.date),
          starText: "★".repeat(moment.importance || 1)
        }
      });
    } catch (error) {
      console.error(error);
      wx.showToast({ title: "加载失败", icon: "none" });
    }
  },

  goEdit() {
    wx.navigateTo({ url: `/pages/editor/editor?id=${this.data.id}` });
  },

  confirmDelete() {
    wx.showModal({
      title: "删除时刻",
      content: "删除后不可恢复，是否继续？",
      confirmColor: "#ff3b30",
      success: async (result) => {
        if (!result.confirm) return;
        await deleteMoment(this.data.id);
        wx.showToast({ title: "已删除", icon: "success" });
        wx.navigateBack();
      }
    });
  }
});
