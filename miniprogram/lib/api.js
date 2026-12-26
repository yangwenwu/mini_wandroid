const seed = require('./seed')
const base = 'https://wanandroid.com/'
const arr = data => Array.isArray(data) ? data : []
const entities = {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',mdash:'—',ldquo:'“',rdquo:'”',hellip:'…',lsquo:'‘',rsquo:'’'}
function clean(value) {
  return String(value || '').replace(/<[^>]*>/g,'').replace(/&(#\d+|[a-z]+);/gi, (raw, code) => {
    if (code[0] !== '#') return entities[code] || raw
    const n = Number(code.slice(1))
    return n > 0 && n < 65536 ? String.fromCharCode(n) : raw
  }).replace(/\s+/g,' ').trim()
}

function link(url) {
  const text = String(url || '').trim()
  if (/^https?:\/\/[^/\s]+/i.test(text)) return text
  if (/^\/[^/]/.test(text)) return base + text.slice(1)
  return ''
}

function article(a) {
  return {
    id:a.id, url:link(a.link), title:clean(a.title),
    by:clean(a.author || a.shareUser || '玩 Android').split('@')[0],
    time:a.publishTime || a.shareDate || 0, category:clean(a.chapterName),
    desc:clean(a.desc).slice(0,650), source:link(a.projectLink)
  }
}

function normalize(name, data) {
  if (name === 'tree' || name === 'topics') {
    return {items:arr(data).map(g=>({id:g.id, name:clean(g.name),
      children:arr(g.children).map(c=>({id:c.id,name:clean(c.name)}))}))}
  }
  if (name === 'nav') return {items:arr(data).map(g=>({
    name:clean(g.name),links:arr(g.articles).map(article).filter(a=>a.url)
  }))}
  if (name === 'tools') return {items:arr(data).map(a=>({
    title:clean(a.name),url:link(a.link),desc:clean(a.desc)
  })).filter(a=>a.url)}
  if (name === 'hot') return {items:arr(data).map(a=>clean(a.name)).filter(Boolean)}
  if (name === 'routes') return {items:arr(data).map(a=>({id:a.id,title:clean(a.name||a.title)}))}
  if (!data || !Array.isArray(data.datas)) throw Error('数据格式异常')
  return {items:data.datas.map(article).filter(a=>a.url && a.title), more:!data.over}
}

function endpoint(name,page,query) {
  const paths = {
    home:'article/list/'+page+'/json', square:'user_article/list/'+page+'/json',
    qa:'wenda/list/'+(page+1)+'/json', projects:'article/listproject/'+page+'/json',
    project:'project/list/'+(page+1)+'/json', chapter:'article/list/'+page+'/json',
    search:'article/query/'+page+'/json', weekly:'article/query/'+page+'/json',
    hot:'hotkey/json', tree:'tree/json', topics:'project/tree/json',
    nav:'navi/json', tools:'tools/list/json', routes:'popular/route/json'
  }
  if (!Object.prototype.hasOwnProperty.call(paths,name)) throw Error('未知栏目')
  let url = base + paths[name]
  const post = name === 'weekly' || name === 'search'
  if (post || ['home','square','qa','projects','project','chapter'].includes(name)) url += '?page_size=20'
  if (name === 'project' || name === 'chapter') {
    if (!/^\d+$/.test(String(query))) throw Error('无效分类')
    url += '&cid=' + query
  }
  return post ? {
    url,method:'POST',header:{'content-type':'application/x-www-form-urlencoded'},
    data:'k='+encodeURIComponent(name==='weekly'?'Android 技术周刊':query)
  } : {url,method:'GET'}
}

function live(name,page=0,query='') {
  return new Promise((resolve,reject)=>{
    wx.request({
      ...endpoint(name,page,query), timeout:9500,
      success(res) {
        try {
          if (res.statusCode !== 200 || !res.data) throw Error('服务暂不可用')
          const {errorCode,errorMsg,data} = res.data
          if (errorCode !== 0 || data == null) throw Error(clean(errorMsg)||'请求失败')
          resolve(normalize(name,data))
        } catch(e) { reject(e) }
      },
      fail(){reject(Error('网络不可用，请检查网络或请求域名'))}
    })
  })
}

function unique(items) {
  const seen = new Set()
  return items.filter(item=>{
    if (!item.url || seen.has(item.url)) return false
    seen.add(item.url)
    return true
  })
}

async function load(name,page=0,query='') {
  if (name === 'picks') {
    const end = (page+1)*6
    return {items:seed.picks.items.slice(end-6,end),more:end<seed.picks.items.length}
  }
  try { return await live(name,page,query) }
  catch(error) {
    if (page !== 0) throw error
    if (name === 'search') {
      const terms = query.toLowerCase().split(/\s+/)
      const pool = ['picks','home','projects','weekly','qa','square'].reduce((all,k)=>all.concat(seed[k].items),[])
      return {offline:true,items:unique(pool).filter(a=>terms.every(t=>[a.title,a.by,a.category].join(' ').toLowerCase().includes(t)))}
    }
    if (seed[name]) return {offline:true,items:seed[name].items}
    throw error
  }
}
module.exports = {load, clean, link, unique, seed, endpoint, live}

