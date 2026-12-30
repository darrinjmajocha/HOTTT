const fs=require('node:fs'),path=require('node:path')
const types={html:'text/html',css:'text/css',js:'application/javascript',jpg:'image/jpeg',png:'image/png',json:'application/json',svg:'image/svg+xml',ttf:'font/ttf'}
const server=require('node:http').createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/(training-demo\/)?/,'')
 const file=path.resolve(name||'index.html')
 if(!file.startsWith(process.cwd()+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(err,data)=>{
  if(err){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',types[file.split('.').pop()]||'application/octet-stream');res.end(data)
 })
})
module.exports=server
