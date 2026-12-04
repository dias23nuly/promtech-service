
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep, join } from 'node:path';
const root = resolve(process.argv[2] || 'dist');
const port = Number(process.env.PORT || 4173);
if (!existsSync(join(root,'index.html'))) throw new Error('Сначала выполните npm run build');
const content = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
createServer((req,res)=>{
  let target;
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    target = resolve(root, '.' + path);
    if (!target.startsWith(root + sep) && target !== root) throw new Error('Invalid path');
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target,'index.html');
    if (!existsSync(target) || !statSync(target).isFile()) throw new Error('Missing file');
  } catch {
    res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}).end('Страница не найдена');
    return;
  }
  res.writeHead(200, {'Content-Type':content[extname(target)] || 'application/octet-stream','X-Content-Type-Options':'nosniff'});
  if (req.method === 'HEAD') res.end();
  else createReadStream(target).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:' + port));

