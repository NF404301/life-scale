const { createMoment, getMoment, updateMoment } = require("../../services/db");

Page({
  data: {
    id: "",
    title: "",
    date: "",
    location: "",
    description: "",
    tagsText: "",
    occurrenceName: "",
    importanceIndex: 2,
    importanceOptions: ["1", "2", "3", "4", "5"],
    isMilestone: false,
    saving: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ id: options.id });
      this.loadMoment(options.id);
    }
  },

  async loadMoment(id) {
    const moment = await getMoment(id);
    this.setData({
      title: moment.title,
      date: moment.date,
      location: moment.location,
      description: moment.description,
      tagsText: (moment.tags || []).join("、"),
      occurrenceName: moment.occurrenceName || "",
      importanceIndex: Number(moment.importance || 3) - 1,
      isMilestone: Boolean(moment.isMilestone)
    });
  },

  onInput(event) {
    this.setData({ [event.currentTarget.dataset.field]: event.detail.value });
  },

  onDateChange(event) {
    this.setData({ date: event.detail.value });
  },

  onImportanceChange(event) {
    this.setData({ importanceIndex: Number(event.detail.value) });
  },

  onMilestoneChange(event) {
    this.setData({ isMilestone: event.detail.value });
  },

  buildPayload() {
    return {
      title: this.data.title.trim(),
      date: this.data.date,
      location: this.data.location.trim(),
      description: this.data.description.trim(),
      tags: this.data.tagsText
        .split(/[、,，\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      occurrenceName: this.data.occurrenceName.trim(),
      importance: this.data.importanceIndex + 1,
      isMilestone: this.data.isMilestone
    };
  },

  async save() {
    const payload = this.buildPayload();
    if (!payload.title) {
      wx.showToast({ title: "请填写标题", icon: "none" });
      return;
    }
    if (!payload.date) {
      wx.showToast({ title: "请选择日期", icon: "none" });
      return;
    }

    this.setData({ saving: true });
    try {
      if (this.data.id) {
        await updateMoment(this.data.id, payload);
      } else {
        await createMoment(payload);
      }
      wx.showToast({ title: "已保存", icon: "success" });
      setTimeout(() => wx.navigateBack(), 500);
    } catch (error) {
      console.error(error);
      wx.showToast({ title: "保存失败", icon: "none" });
    } finally {
      this.setData({ saving: false });
    }
  }
});
