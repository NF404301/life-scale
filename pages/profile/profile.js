const { buildExport, EXPORT_TYPES, parseBackupImport } = require("../../utils/backup");
const { getProfile, listMoments, replaceAllMoments, saveProfile } = require("../../services/db");

Page({
  data: {
    nickName: "",
    birthday: "",
    signature: "",
    saving: false,
    exporting: false,
    importing: false,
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
  },

  chooseImportFile() {
    if (!wx.chooseMessageFile) {
      wx.showToast({ title: "当前微信版本不支持选择文件", icon: "none" });
      return;
    }

    wx.chooseMessageFile({
      count: 1,
      type: "file",
      extension: ["json"],
      success: (result) => {
        const file = result.tempFiles && result.tempFiles[0];
        if (!file) return;
        this.importBackupFile(file.path);
      },
      fail: (error) => {
        if (error && String(error.errMsg || "").includes("cancel")) return;
        wx.showToast({ title: "选择文件失败", icon: "none" });
      }
    });
  },

  async importBackupFile(filePath) {
    this.setData({ importing: true });
    try {
      const backupText = wx.getFileSystemManager().readFileSync(filePath, "utf8");
      const parsed = parseBackupImport(backupText);

      if (parsed.status !== "ok") {
        wx.showToast({ title: "备份格式不正确", icon: "none" });
        return;
      }

      const confirmed = await new Promise((resolve) => {
        wx.showModal({
          title: "导入备份",
          content: `将导入 ${parsed.moments.length} 条历史时刻，并覆盖当前档案和时刻。是否继续？`,
          confirmText: "导入",
          confirmColor: "#943e34",
          success: (result) => resolve(Boolean(result.confirm)),
          fail: () => resolve(false)
        });
      });
      if (!confirmed) return;

      await saveProfile(parsed.profile);
      await replaceAllMoments(parsed.moments);
      this.setData({
        nickName: parsed.profile.nickName,
        birthday: parsed.profile.birthday,
        signature: parsed.profile.signature
      });
      wx.showToast({ title: "导入完成", icon: "success" });
    } catch (error) {
      console.error(error);
      wx.showToast({ title: "导入失败", icon: "none" });
    } finally {
      this.setData({ importing: false });
    }
  }
});
