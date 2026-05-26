const { buildExport, EXPORT_TYPES } = require("../../utils/backup");
const { getProfile, listMoments, saveProfile } = require("../../services/db");

Page({
  data: {
    nickName: "",
    birthday: "",
    signature: "",
    saving: false,
    exporting: false,
    exportTypes: EXPORT_TYPES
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
  },

  async exportBackup(event) {
    const type = event.currentTarget.dataset.type || "json";
    this.setData({ exporting: true });
    try {
      const [profile, moments] = await Promise.all([getProfile(), listMoments()]);
      const exportDate = new Date();
      const exported = buildExport(type, profile, moments, exportDate);
      const filePath = `${wx.env.USER_DATA_PATH}/${exported.fileName}`;

      wx.getFileSystemManager().writeFileSync(filePath, exported.content, exported.encoding);

      if (wx.shareFileMessage) {
        await wx.shareFileMessage({
          filePath,
          fileName: exported.fileName
        });
      } else {
        await wx.setClipboardData({ data: exported.content });
        wx.showModal({
          title: "已复制备份",
          content: "当前微信版本不支持直接分享文件，导出内容已复制到剪贴板。",
          showCancel: false
        });
      }
    } catch (error) {
      console.error(error);
      wx.showToast({ title: "导出失败", icon: "none" });
    } finally {
      this.setData({ exporting: false });
    }
  }
});
