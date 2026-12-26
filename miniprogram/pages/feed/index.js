const feed=require('../../lib/feed')()
const {initial,actions,names}=require('../../lib/directory')
const library=require('../../lib/library')
const titles={...names,qa:'每日一问',square:'广场',chapter:'分类文章',saved:'我的收藏',history:'浏览历史',weekly:'Android 技术周刊'}
Page({
  ...feed,...actions,
  data:{...feed.data,...initial},
  onLoad(opts){
    const type=Object.keys(titles).includes(opts.type)?opts.type:'square'
    const local=['saved','history'].includes(type)
    const dir=!!names[type]
    const title=type==='chapter'&&opts.title?decodeURIComponent(opts.title):titles[type]
    wx.setNavigationBarTitle({title})
    this.setData({type,local,dir,title,emptyText:local?(type==='saved'?'点文章旁的书签，收藏想读的文章':'还没有浏览记录'):'暂无文章'})
    if(dir)this.directory(type)
    else if(!local)this.switchFeed(type,opts.id)
  },
  onShow(){
    if(this.data.local){
      this._items=library.read(this.data.type)
      this.setData({rows:library.rows(this._items)})
    }else feed.onShow.call(this)
  },
  onUnload(){this._serial++;feed.onUnload.call(this)},
  saveItem(e){
    feed.saveItem.call(this,e)
    if(this.data.local)this.onShow()
  },
  tool(e){wx.navigateTo({url:'/pages/tool/index?type='+e.currentTarget.dataset.key})},
  clear(){
    wx.showModal({title:'清空浏览历史？',content:'不会影响收藏的文章。',success:res=>{
      if(res.confirm&&library.write('history',[]))this.onShow()
    }})
  },
  async onPullDownRefresh(){
    if(this.data.dir){try{await this.reloadDir()}finally{wx.stopPullDownRefresh()}}
    else if(this.data.local){this.onShow();wx.stopPullDownRefresh()}
    else return feed.onPullDownRefresh.call(this)
  }
})
