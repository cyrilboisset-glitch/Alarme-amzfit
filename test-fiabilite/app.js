// Garde le paramètre transmis par l'alarme (la doc @zos/alarm indique qu'il arrive dans App.onCreate)
App({
  globalData: { launchParam: '' },
  onCreate(params) {
    this.globalData.launchParam = params || ''
  },
  onDestroy() {}
})
