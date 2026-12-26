const feed=require('../../lib/feed')()
const api=require('../../lib/api')
const library=require('../../lib/library')
Page({
  ...feed,
  data:{...feed.data,value:'',submitted:'',terms:[],hot:[],emptyText:'没有匹配结果，换个关键词试试'},
  onLoad(){
    this.setData({terms:library.read('terms'),hot:api.seed.hot.items})
    api.load('hot').then(r=>{if(!this._gone&&r.items.length)this.setData({hot:r.items})})
  },
  onUnload(){this._gone=true;feed.onUnload.call(this)},
  input(e){
    const value=e.detail.value
    if(!value.trim())this.clearInput()
    else this.setData({value})
  },
  clearInput(){
    this._seq=(this._seq||0)+1
    this._items=[]
    this._source=null
    this.setData({submitted:'',value:'',rows:[],error:'',busy:false,more:false})
  },
  clearTerms(){
    if(library.write('terms',[]))this.setData({terms:[]})
  },
  submit(e){
    const query=(e.currentTarget.dataset.term||e.detail.value||this.data.value).trim()
    if(!query)return wx.showToast({title:'请先输入关键词',icon:'none'})
    library.remember('terms',query)
    this.setData({value:query,submitted:query,terms:library.read('terms')})
    this.switchFeed('search',query)
    wx.hideKeyboard()
    wx.pageScrollTo({scrollTop:0,duration:0})
  }
})
