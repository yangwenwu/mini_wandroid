const api = require('./api')
const library = require('./library')

// 每个页面独立持有请求序号。刷新、换分类或离开页面时，旧响应不能覆盖新内容。
function feed() {
  return {
    data: {rows:[], busy:false, error:'', more:false, offline:false, grid:false},
    onShow() {
      if (this._items) this.setData({rows:library.rows(this._items)})
    },
    onUnload() {this._seq=(this._seq||0)+1},
    switchFeed(name,query='') {
      this._source={name,query}
      this._items=[]
      this._next=0
      this.setData({rows:[],error:'',offline:false,more:false})
      return this.fetchPage(true)
    },
    async fetchPage(reset=false) {
      if (!this._source || (!reset&&this.data.busy)) return
      const seq=this._seq=(this._seq||0)+1
      const {name,query}=this._source
      const page=reset?0:this._next
      this._retryReset=reset
      this.setData({busy:true,error:''})
      try {
        const result=await api.load(name,page,query)
        if (seq!==this._seq) return
        if (result.offline && this._items.length && !this.data.offline) throw Error('刷新失败，已保留当前内容')
        this._items=api.unique((reset?[]:this._items).concat(result.items))
        this._next=page+1
        this.setData({busy:false,rows:library.rows(this._items),offline:!!result.offline,more:!!result.more})
      } catch(e) {
        if(seq===this._seq)this.setData({busy:false,error:e.message||'加载失败'})
      }
    },
    onReachBottom(){
      if (this.data.more&&!this.data.error&&!this.data.busy) this.fetchPage(false)
    },
    async onPullDownRefresh(){
      try {await this.fetchPage(true)} finally {wx.stopPullDownRefresh()}
    },
    retry(){if(!this.data.busy)this.fetchPage(this.data.offline||this._retryReset)},
    openItem(e){library.open(this._items[e.currentTarget.dataset.index])},
    saveItem(e){
      library.toggle(this._items[e.currentTarget.dataset.index])
      this.setData({rows:library.rows(this._items)})
    },
    layout(){this.setData({grid:!this.data.grid})},
    search(){wx.navigateTo({url:'/pages/search/index'})}
  }
}
module.exports=feed
