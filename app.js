App({
  globalData: {
    openid: "",
    profile: null
  },

  onLaunch() {
    if (!wx.cloud) {
      wx.showModal({
        title: "环境不支持",
        content: "请使用支持云开发的微信开发者工具或微信版本。",
        showCancel: false
      });
      return;
    }

    wx.cloud.init({
      // TODO: 替换为你的微信云开发环境 ID，例如 "life-rings-xxxxxx"。
      env: "replace-with-your-cloud-env-id",
      traceUser: true
    });

    this.signIn();
  },

  async signIn() {
    try {
      const result = await wx.cloud.callFunction({ name: "login" });
      this.globalData.openid = result.result.openid;
    } catch (error) {
      console.error("登录失败", error);
    }
  }
});
