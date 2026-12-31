const { app, BrowserWindow, protocol, session, net } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const origin = 'yard://local';
protocol.registerSchemesAsPrivileged([{ scheme:'yard', privileges:{standard:true,secure:true,supportFetchAPI:true} }]);
app.setName('Истории одного двора');
const smoke = process.argv.includes('--yard-test');
if (smoke) app.setPath('userData',require('node:fs').mkdtempSync(path.join(app.getPath('temp'),'yard-test-')));
app.whenReady().then(async () => {
  const root = path.join(__dirname,'..',app.isPackaged?'dist':'public');
  protocol.handle('yard', req => {
    const url = new URL(req.url);
    let file = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
    if (url.host !== 'local' || req.method !== 'GET' || !/^\/[\w./-]+$/.test(file) || file.includes('..')) return new Response(null,{status:403});
    const target = !app.isPackaged && file.startsWith("/hd/") ? path.join(__dirname,"..",file) : path.join(root,file);
    return net.fetch(pathToFileURL(target).href);
  });
  session.defaultSession.setPermissionRequestHandler((_,__,reply)=>reply(false));
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,cb)=>cb({cancel:true}));
  const win = new BrowserWindow({width:1366,height:820,minWidth:360,minHeight:520,backgroundColor:'#101720',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(origin+'/')) e.preventDefault()});
  win.webContents.on('before-input-event',(e,input)=>{
    if (input.key==='F11' && input.type==='keyDown' && !input.isAutoRepeat) {e.preventDefault();win.setFullScreen(!win.isFullScreen())}
  });
  await win.loadURL(origin+'/game/');
  if(smoke){
    try {
      await win.webContents.executeJavaScript(`Promise.race([new Promise(resolve=>{function ready(){if(document.querySelector('.g-menu')) resolve(true);else requestAnimationFrame(ready)} ready()}),new Promise((_,reject)=>setTimeout(()=>reject(Error('boot timeout')),15000))])`);
      await win.webContents.executeJavaScript(`(async()=>{if(window.require || !(await fetch('./data/sounds.json')).ok) throw Error('isolation or data'); const img=new Image();img.src='./art/1-01-only-once.webp';await img.decode();localStorage.setItem('test','1')})()`);
      await win.webContents.executeJavaScript(`(() => {
        document.querySelector('[data-act="play"][data-id="step01-only-once"]').click();
        document.querySelector('#g-pick')?.click();
        for(let i=0;i<6;i++) document.querySelector('.g-next').click();
        document.querySelector('[data-id="feed"]').click();
        if(document.querySelectorAll('.segments i').length!==5) throw Error('missing story frames');
        const line=document.querySelector('.g-log').innerText;
        for(const key of ['lock','messages','chat','say1','mirror','clear','exit'])
          document.querySelector('[data-reel="'+key+'"]').click();
        if(document.querySelector('dialog[open]') || document.querySelector('.g-log').innerText!==line)
          throw Error('story return');
      })()`);
      await win.loadURL(origin+'/game/');
      app.exit(await win.webContents.executeJavaScript(`localStorage.getItem('test')==='1'`)?0:1);
    } catch(e){ console.error(e);app.exit(1) }
  }
});
app.on('window-all-closed',()=>app.quit());
