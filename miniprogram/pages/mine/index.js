const library=require('../../lib/library')
Page({
  data:{
    options:[
      {key:'saved',name:'我的收藏',icon:'saved'},
      {key:'history',name:'浏览历史',icon:'history'},
      {key:'weekly',name:'技术周刊',icon:'book'},
      {key:'tools',name:'开发工具',icon:'terminal'}
    ]
  },
  onShow(){
    const history=library.read('history')
    this.setData({historyCount:history.length,savedCount:library.read('saved').length,recent:history[0]||null})
  },
  enter(e){wx.navigateTo({url:'/pages/feed/index?type='+e.currentTarget.dataset.key})},
  recent(){library.open(this.data.recent)},
  about(){
    wx.showModal({title:'关于玩 Android',content:'内容来自玩 Android 开放 API，文章版权归原作者所有。收藏和历史仅存于当前设备。未配置业务域名的外部文章可复制链接后在浏览器中打开。',showCancel:false})
  }
})
