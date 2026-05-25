const { attachOccurrenceInfo, formatDate } = require("../../utils/date");
const { listMoments } = require("../../services/db");

Page({
  data: {
    locations: []
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const moments = attachOccurrenceInfo(await listMoments());
    const map = {};

    moments
      .filter((moment) => moment.location)
      .forEach((moment) => {
        map[moment.location] = map[moment.location] || [];
        map[moment.location].push({
          ...moment,
          displayDate: formatDate(moment.date)
        });
      });

    this.setData({
      locations: Object.keys(map).map((name) => ({
        name,
        moments: map[name]
      }))
    });
  },

  goDetail(event) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${event.currentTarget.dataset.id}` });
  }
});
