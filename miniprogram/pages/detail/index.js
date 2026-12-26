const lib=require('../../lib/library')
const guides=require('../../lib/guides')
const {link}=require('../../lib/api')
function allowed(url) {
  const m=/^https:\/\/([a-z\d.-]+)(?:[/?#]|$)/i.exec(url)
  return !!m && getApp().globalData.webHosts.includes(m[1].toLowerCase())
}
Page({
  data:{entry:null},
  onLoad(){
    this.getOpenerEventChannel().on('article',a=>{
      const url=link(a.url)
      if(!url)return
      const item={...a,url}
      const entry=lib.rows([item])[0]
      const host=url.split('/')[2]
      const guide=guides[a.id] || ''
      this.setData({entry,host,guide,canOpen:allowed(url)})
      lib.remember('history',item)
    })
  },
  save(){
    lib.toggle(this.data.entry)
    this.setData({entry:lib.rows([this.data.entry])[0]})
  },
  read(){
    const {url}=this.data.entry
    if(allowed(url))wx.navigateTo({url:'/pages/web/index?url='+encodeURIComponent(url)})
    else lib.copy(url)
  },
  copy(){lib.copy(this.data.entry.url)},
  source(){lib.copy(this.data.entry.source)},
  home(){wx.switchTab({url:'/pages/home/index'})}
})
