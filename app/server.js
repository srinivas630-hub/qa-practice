// Tiny demo app: UI + API to practise testing against
const http = require('http');
let todos = [{ id: 1, title: 'Learn Playwright', done: false }];
let nextId = 2;

const page = `<!doctype html><html><body>
<h1>QA Practice App</h1>
<div id="login">
  <input id="username" placeholder="Username"><input id="password" type="password" placeholder="Password">
  <button id="loginBtn">Login</button><p id="error" style="color:red"></p>
</div>
<div id="app" hidden>
  <h2 id="welcome"></h2>
  <input id="newTodo" placeholder="New todo"><button id="addBtn">Add</button>
  <ul id="list"></ul>
</div>
<script>
const $=s=>document.querySelector(s);
async function load(){const r=await fetch('/api/todos');const t=await r.json();
  $('#list').innerHTML=t.map(x=>'<li data-id="'+x.id+'">'+x.title+'</li>').join('');}
$('#loginBtn').onclick=async()=>{
  const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({username:$('#username').value,password:$('#password').value})});
  if(r.ok){$('#login').hidden=true;$('#app').hidden=false;$('#welcome').textContent='Welcome, '+$('#username').value;load();}
  else{$('#error').textContent='Invalid credentials';}};
$('#addBtn').onclick=async()=>{
  await fetch('/api/todos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:$('#newTodo').value})});
  $('#newTodo').value='';load();};
</script></body></html>`;

const send = (res, code, obj) => { res.writeHead(code, {'Content-Type':'application/json'}); res.end(JSON.stringify(obj)); };
const body = req => new Promise(r => { let d=''; req.on('data',c=>d+=c); req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}}); });

http.createServer(async (req, res) => {
  if (req.method==='GET' && req.url==='/') { res.writeHead(200,{'Content-Type':'text/html'}); return res.end(page); }
  if (req.url==='/api/login' && req.method==='POST') {
    const b = await body(req);
    return b.username==='tester' && b.password==='secret123' ? send(res,200,{token:'abc123'}) : send(res,401,{error:'Invalid credentials'});
  }
  if (req.url==='/api/todos' && req.method==='GET') return send(res,200,todos);
  if (req.url==='/api/todos' && req.method==='POST') {
    const b = await body(req);
    if (!b.title || !b.title.trim()) return send(res,400,{error:'title is required'});
    const t = {id:nextId++, title:b.title, done:false}; todos.push(t); return send(res,201,t);
  }
  const m = req.url.match(/^\/api\/todos\/(\d+)$/);
  if (m && req.method==='DELETE') {
    const i = todos.findIndex(t=>t.id==m[1]);
    if (i<0) return send(res,404,{error:'not found'});
    todos.splice(i,1); return send(res,200,{deleted:true});
  }
  send(res,404,{error:'not found'});
}).listen(3000, ()=>console.log('App on http://localhost:3000'));
