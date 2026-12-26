const {link} = require('./api')
const prefix = 'orbit.'
function read(key) {
  try {
    const value = wx.getStorageSync(prefix+key)
    return Array.isArray(value) ? value : []
  } catch {return []}
}
function write(key,items) {
  try {wx.setStorageSync(prefix+key,items);return true}
  catch {wx.showToast({title:'本地存储空间不足',icon:'none'});return false}
}
function remember(key,entry) {
  const items = read(key).filter(old=>key==='terms' ? old!==entry : old.url!==entry.url)
  return write(key,[entry].concat(items).slice(0,key==='terms'?10:100))
}
function toggle(a) {
  const saved = read('saved')
  const exists = saved.some(x=>x.url===a.url)
  if (!exists && saved.length>=500) {
    wx.showToast({title:'已收藏 500 篇，请先整理',icon:'none'})
    return
  }
  if (write('saved',exists?saved.filter(x=>x.url!==a.url):[a].concat(saved))) {
    wx.showToast({title:exists?'已取消收藏':'已加入收藏',icon:'none',duration:1000})
  }
}

function topic(a) {
  const s = a.title || ''
  if (/Compose/i.test(s)) return ['compose','Compose']
  if (/Flutter|Dart/i.test(s)) return ['flutter','Flutter']
  if (/架构|MVVM|MVI/i.test(s)) return ['arch','架构']
  if (/Kotlin|协程/i.test(s)) return ['kotlin','Kotlin']
  if (/\bAI\b|开源模型|大模型|LLM/i.test(s)) return ['ai','AI']
  return ['android',/内存|卡顿|性能|优化/.test(s)?'性能优化':/周刊/.test(s)?'技术周刊':'Android']
}
function decorate(a, saved) {
  const [image,tag]=topic(a)
  const d = new Date(a.time)
  const date = !a.time||isNaN(d.getTime())?'':[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>n<10?'0'+n:n).join('.')
  return {...a,by:a.by||'玩 Android',image,tag,date,saved:saved.has(a.url)}
}
function rows(items) {
  const saved=new Set(read('saved').map(x=>x.url))
  return items.map(a=>decorate(a,saved))
}
function open(a) {
  if (!a || !link(a.url)) return
  wx.navigateTo({
    url:'/pages/detail/index',
    success(res){res.eventChannel.emit('article',a)}
  })
}
function copy(url) {
  if (!link(url)) return
  wx.setClipboardData({data:url,fail(){wx.showToast({title:'复制失败，请长按链接',icon:'none'})}})
}
module.exports={read,write,remember,toggle,rows,open,copy}
