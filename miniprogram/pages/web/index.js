Page({
  onLoad(options){
    let url=''
    try{url=decodeURIComponent(options.url||'')}catch{}
    const m=/^https:\/\/([a-z\d.-]+)(?:[/?#]|$)/i.exec(url)
    if(m && getApp().globalData.webHosts.includes(m[1].toLowerCase()))this.setData({url})
  },
  failed(){this.setData({failed:true})},
  back(){wx.navigateBack({fail(){wx.switchTab({url:'/pages/home/index'})}})}
})
