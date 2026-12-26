const api=require('./api')
const library=require('./library')
const names={tree:'知识体系',nav:'网站导航',tools:'工具箱',routes:'学习路线'}
async function directory(type){
  const serial=this._serial=(this._serial||0)+1
  this.setData({kind:type,filter:'',groupList:[],dirBusy:true,dirError:false,dirOffline:false})
  try{
    const [data,routes]=await Promise.all([api.load(type==='routes'?'tree':type),type==='routes'?api.load('routes'):null])
    if(serial!==this._serial)return
    let groups=data.items
    if(routes)groups=groups.filter(g=>routes.items.some(r=>r.id===g.id))
    if(type==='tools') groups=[{name:'常用工具',links:groups}]
    this._groups=groups.map(g=>({
      name:g.name,
      entries:(g.children||g.links||[]).map(entry=>({...entry,title:entry.name||entry.title}))
    })).filter(g=>g.entries.length)
    this.setData({dirBusy:false,dirOffline:!!(data.offline||(routes&&routes.offline))})
    this.filterList()
  }catch(error){
    if(serial===this._serial)this.setData({dirBusy:false,dirError:true})
  }
}
const actions={
  directory,
  reloadDir(){return this.directory(this.data.kind)},
  onFilter(e){this.setData({filter:e.detail.value});this.filterList()},
  filterList(){
    if(this.data.dirBusy)return
    const query=this.data.filter.trim().toLowerCase()
    const groups=(this._groups||[]).map(group=>({
      name:group.name,entries:group.entries.filter(a=>(group.name+' '+a.title).toLowerCase().includes(query))
    })).filter(g=>g.entries.length)
    this.setData({groupList:groups})
  },
  selectEntry(e){
    const {group,index}=e.currentTarget.dataset
    const a=this.data.groupList[group].entries[index]
    if(a.url)return library.open({...a,by:this.data.groupList[group].name})
    wx.navigateTo({url:'/pages/feed/index?type=chapter&id='+a.id+'&title='+encodeURIComponent(a.title)})
  }
}
module.exports={actions,names,initial:{filter:'',groupList:[],dirBusy:false,dirOffline:false,dirError:false}}
