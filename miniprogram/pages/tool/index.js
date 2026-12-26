Page({
  data:{value:'',result:'',message:''},
  onLoad(opts){
    const json=opts.type==='json'
    this.setData({json})
    wx.setNavigationBarTitle({title:json?'JSON 格式化':'URL 编解码'})
  },
  input(e){this.setData({value:e.detail.value,result:'',message:''})},
  run(e){
    const {json,value}=this.data
    const primary=e.currentTarget.dataset.mode==='first'
    if(!value.trim())return this.setData({message:'请先输入内容'})
    try{
      const result=json?JSON.stringify(JSON.parse(value),null,primary?2:0):
        primary?encodeURIComponent(value):decodeURIComponent(value)
      this.setData({result,message:''})
    }catch{this.setData({result:'',message:json?'JSON 格式有误，请检查引号、括号和逗号。':'编码不正确，无法转换。'})}
  },
  copy(){wx.setClipboardData({data:this.data.result})},
  clear(){this.setData({value:'',result:'',message:''})}
})
