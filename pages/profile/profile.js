const { getProfile, saveProfile } = require("../../services/db");

Page({
  data: {
    nickName: "",
    birthday: "",
    signature: "",
    saving: false
  },

  onShow() {
    this.loadProfile();
  },

  async loadProfile() {
    const profile = await getProfile();
    if (!profile) return;
    this.setData({
      nickName: profile.nickName || "",
      birthday: profile.birthday || "",
      signature: profile.signature || ""
    });
  },

  onInput(event) {
    this.setData({ [event.currentTarget.dataset.field]: event.detail.value });
  },

  onBirthdayChange(event) {
    this.setData({ birthday: event.detail.value });
  },

  async save() {
    this.setData({ saving: true });
    try {
      await saveProfile({
        nickName: this.data.nickName.trim(),
        birthday: this.data.birthday,
        signature: this.data.signature.trim()
      });
      wx.showToast({ title: "已保存", icon: "success" });
    } catch (error) {
      console.error(error);
      wx.showToast({ title: "保存失败", icon: "none" });
    } finally {
      this.setData({ saving: false });
    }
  },

  skipBirthday() {
    this.setData({ birthday: "" });
    wx.showToast({ title: "已跳过生日", icon: "none" });
  }
});

