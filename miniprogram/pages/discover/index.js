const {initial,actions}=require('../../lib/directory')
Page({
  ...actions,
  data:{...initial,kind:'tree',tabs:[{key:'tree',name:'知识体系'},{key:'routes',name:'学习路线'},{key:'nav',name:'导航'}]},
  onLoad(){this.directory('tree')},
  choose(e){this.directory(e.currentTarget.dataset.key)},
  onUnload(){this._serial++},
  async onPullDownRefresh(){try{await this.reloadDir()}finally{wx.stopPullDownRefresh()}}
})
