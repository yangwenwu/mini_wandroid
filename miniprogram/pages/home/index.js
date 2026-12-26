const feed=require('../../lib/feed')()
const tabs=[['picks','精选'],['home','最新'],['weekly','周刊']]
Page({
  ...feed,
  data:{
    ...feed.data,top:24,bar:44,mode:'picks',
    tabs:tabs.map(([key,name])=>({key,name})),
    entries:[
      {key:'routes',name:'学习路线'},
      {key:'square',name:'广场'},
      {key:'qa',name:'每日一问'},
      {key:'tools',name:'工具箱'}
    ]
  },
  onLoad(){
    const sys=wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const top=sys.statusBarHeight||20
    const capsule=wx.getMenuButtonBoundingClientRect()
    const bar=capsule && capsule.height ? Math.max(40,capsule.height+2*(capsule.top-top)) : 44
    this.setData({top,bar})
    this.switchFeed('picks')
  },
  choose(e){
    const mode=e.currentTarget.dataset.key
    if(mode===this.data.mode)return
    this.setData({mode})
    this.switchFeed(mode)
  },
  enter(e){
    wx.navigateTo({url:'/pages/feed/index?type='+e.currentTarget.dataset.key})
  },
  onShareAppMessage(){return {title:'玩 Android · 发现开发好文章',path:'/pages/home/index',imageUrl:'/assets/launch.jpg'}}
})
