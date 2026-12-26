const api=require('../../lib/api')
const feed=require('../../lib/feed')()
Page({
  ...feed,
  data:{...feed.data,topics:api.seed.topics.items,cid:0,title:'最新项目'},
  onLoad(){
    this.switchFeed('projects')
    api.load('topics').then(result=>{
      if(result.items.length&&!this._gone)this.setData({topics:result.items})
    })
  },
  onUnload(){this._gone=true;feed.onUnload.call(this)},
  select(e){
    const cid=Number(e.currentTarget.dataset.cid)
    if(cid===this.data.cid)return
    const topic=this.data.topics.find(a=>a.id===cid)
    this.setData({cid,title:topic?topic.name:'最新项目'})
    this.switchFeed(cid?'project':'projects',cid)
  }
})
