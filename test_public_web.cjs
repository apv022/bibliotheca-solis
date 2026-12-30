'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const [hosted,personal]=process.argv.slice(2);
const staticSite=personal==="--static";
const headers={'Access-Control-Allow-Origin':'*'};
const mark='https://creativecommons.org/publicdomain/mark/1.0/';
const open={title:'Observations of the Moon',creator:'Luna Test',date:'1823',identifier:'moon',
  licenseurl:mark,language:'eng',mediatype:'texts',format:['Text PDF'],subject:['Astronomy']};
const astronomy={metadata:open,files:[{name:'Moon [1823].pdf',size:1337,format:'Text PDF'}]};
const article={id:723,metadata:{title:'The lunar surface',creators:[{name:'Tester'}],access_right:'open',
  resource_type:{type:'publication',title:'Book'},license:{id:'cc-by-4.0'},publication_date:'2001-03-05'},
  files:[{key:'lunar.txt',size:16,links:{self:'https://zenodo.org/api/records/723/files/lunar.txt/content'}}]};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Playwright's route handler runs before COEP strips credentials from
// no-cors images. Check the receiving socket, not intercepted cookie headers.
async function credentiallessImages(browser){
  const live=await fetch(hosted);
  const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',r));
  const url=s=>'http://127.0.0.1:'+s.address().port;
  const sent=[];
  const provider=http.createServer((req,res)=>{
    sent.push([req.headers.cookie,req.headers.referer]);
    res.setHeader('Content-Type','image/jpeg');
    res.end(fs.readFileSync('atalanta-1617.jpg'));
  });
  const site=http.createServer((req,res)=>{
    res.setHeader('Content-Type','text/html');
    for(const h of ['referrer-policy','cross-origin-opener-policy','cross-origin-embedder-policy'])
      res.setHeader(h,live.headers.get(h));
    res.end('<img src="'+url(provider)+'/pic">');
  });
  await listen(provider);await listen(site);
  try{
    const p=await browser.newPage();
    await p.context().addCookies([{name:'fixture',value:'test',url:url(provider)}]);
    assert.equal((await p.context().cookies(url(provider))).length,1);
    await p.goto(url(site));
    assert(await p.evaluate(()=>crossOriginIsolated&&document.querySelector('img').naturalWidth>0));
    assert.deepEqual(sent,[[undefined,undefined]]);
    await p.close();
    console.log('Credentialless image socket received neither cookies nor referrer');
  }finally{site.close();provider.close()}
}
async function test(browser,url,mobile,cache){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1360,height:940},hasTouch:mobile,isMobile:mobile});
  await context.addCookies([{name:'private',value:'fixture',url:'https://archive.org',secure:true,sameSite:'None'}]);
  const page=await context.newPage();
  page.setDefaultTimeout(7000);
  const errors=[],requests=[],local=[],covers=[],files=[];
  let offline=false;
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url()),path=u.pathname;
    if(u.origin===url){local.push(path+u.search);return route.continue()}
    const ok=data=>route.fulfill({json:data,headers});
    if(offline){errors.push('remote lookup while offline');return route.abort()}
    const hdr=await req.allHeaders();
    if(hdr.referer||(hdr.cookie&&req.resourceType()!=='image'))errors.push('credential or referrer sent to '+u.host);
    if(u.hostname==='archive.org'&&path.startsWith('/services/img/')){
      covers.push(path);
      return path==='/services/img/moon'?route.fulfill({body:fs.readFileSync('atalanta-1617.jpg'),contentType:'image/jpeg',headers}):route.fulfill({status:404,headers});
    }
    if(u.hostname==='archive.org'&&path==='/metadata/moon')return ok(astronomy);
    if(path.startsWith('/download/')||path.endsWith('/content')){
      files.push(u.href);
      return route.fulfill({contentType:'text/plain',body:'Original fixture',headers});
    }
    requests.push(u);
    if(u.hostname==='archive.org'&&path==='/advancedsearch.php'){
      const number=Number(u.searchParams.get('page')||1);
      const docs=[open,...Array.from({length:15},(_,n)=>({...open,identifier:'sky'+number+'-'+n,title:'Sky '+number+' '+n}))];
      if(u.searchParams.get('q').includes('Stop'))await delay(800);
      return ok({response:{docs,numFound:500}});
    }
    if(u.hostname==='zenodo.org'&&path==='/api/records'){
      if(u.searchParams.get('q').includes('outage'))return route.abort('failed');
      await delay(280);
      return ok({hits:{hits:[article],total:1}});
    }
    if(u.hostname==='openlibrary.org')return ok({docs:[
      {key:'/works/OL1W',title:'Borrow me',ebook_access:'borrowable'},
      {key:'/works/OL2W',title:'Reference title',ebook_access:'public'}]});
    if(u.hostname==='museum.example'&&path==='/v1/search'){
      assert.equal(req.method(),'POST');
      return ok({schema:'bibliotheca-search/1',records:[{title:'Curated object',author:'Test',
        language:'en',date:'2001',format:'map',edition:'Original',category:'Maps',subject:'Sea'}]});
    }
    errors.push('Unexpected '+u.origin+u.pathname);return route.abort();
  });
  const click=async target=>{
    const el=typeof target==='string'?page.locator(target):target;
    return mobile?el.tap():el.click();
  };
  const search=async q=>{
    await page.locator('#query').fill(q);
    await click('#filters [type=submit]');
  };
  const wait=async text=>page.waitForFunction(t=>document.querySelector('#peer-status').textContent.includes(t),text);
  const count=async n=>assert.equal(await page.locator('#list article').count(),n);
  await page.goto(url);
  await page.locator('#featured .illustrated').waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await page.locator('#cache-panel').isVisible(),cache);
  assert.equal(await page.locator('#peer-covers').isChecked(),false);
  assert.equal(await page.locator('#peer-list label').count(),staticSite||cache?14:15);
  assert.match(await page.locator('#coverage').textContent(),/WorldCat/);
  assert.match(await page.locator('#coverage').textContent(),/Google Books/);
  await click('#file-view');
  assert.equal(await page.locator('#lookups').isVisible(),false);
  const traffic=local.length;
  const entry={metadata:{title:'Private Study',author:[{name:'Test'}],published:'2020-01-01',
    identifier:'urn:isbn:9781783748112'},links:[{href:'https://example.org/book.pdf'}]};
  const upload=async buffer=>page.locator('#catalog-file').setInputFiles({name:'sample.json',mimeType:'application/json',buffer});
  await upload(Buffer.from(JSON.stringify({metadata:{title:'Example institution'},publications:[entry,entry]})));
  await page.locator('#list article').first().waitFor();await count(1);
  await search('Private');await count(1);
  await click('#list article button');
  assert.equal(await page.locator('#edition-dialog a').count(),0);
  assert.match(await page.locator('#edition-facts').innerText(),/Example institution/);
  assert.match(await page.locator('#edition-facts').innerText(),/Language\s+Unknown/);
  assert(!page.url().includes('edition'));
  await click('#edition-close');
  await upload(Buffer.alloc(262145));await page.getByText(/Could not open this catalog/).waitFor();
  await count(1);
  await page.locator('#catalog-file').setInputFiles('samples/open-catalog.json');
  await page.waitForFunction(()=>document.querySelectorAll('#list article').length===2);
  await search('Japji');await count(1);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await click('#clear-file');await count(0);
  assert.equal(local.length,traffic);
  await click('#index-view');
  assert.equal(await page.locator('#query').inputValue(),'');
  await click('#featured');
  assert.equal(await page.locator('#edition-external a').getAttribute('href'),'https://www.e-rara.ch/cgj/download/pdf/1905969');
  await click('#edition-close');
  // Lookup links follow the typed query and never request anything by themselves.
  const links=async()=>Object.fromEntries(await page.locator('#lookups a').evaluateAll(list=>
    list.map(a=>[a.textContent,a.href])));
  const fill=q=>page.locator('#query').fill(q);
  await fill('anonymous test');
  let shown=await links();
  assert.deepEqual(Object.keys(shown),['WorldCat','Goodreads','OverDrive / Libby','ISBN register',
    'Bloomsbury Collections','Taiwan eBook','SKLIB','iRead eBooks']);
  assert.equal(shown.WorldCat,'https://www.worldcat.org/search?q=anonymous%20test');
  assert.equal(shown['Taiwan eBook'],
    'https://taiwanebook.ncl.edu.tw/en/search/all/%22anonymous%20test%22/all/asc/grid/1');
  assert(shown.SKLIB.includes('&q=anonymous%2520test&'));
  assert(shown['iRead eBooks'].includes('&sl%5B2%5D.k=anonymous%20test&sl%5B2%5D.fn=1&'));
  assert(await page.locator('#lookups a').evaluateAll(list=>list.every(a=>a.protocol==='https:'&&
    a.target==='_blank'&&a.rel==='noopener noreferrer'&&a.referrerPolicy==='no-referrer')));
  await click('#lookups summary');
  assert(await page.locator('#lookups a').first().isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await fill('978-1-78374-811-2');
  shown=await links();
  assert.equal(shown['Google Books'],'https://books.google.com/books?vid=ISBN9781783748112');
  assert.equal(shown.ISBNdb,'https://isbndb.com/book/9781783748112');
  assert.equal(shown['ISBN register'],undefined);
  await fill('10.1000/demo');
  assert.equal((await links())['Taiwan eBook'],undefined);
  await fill('???');
  assert.equal(await page.locator('#lookups').isVisible(),false);
  await fill('a & b?#');
  assert.equal((await links()).WorldCat,'https://www.worldcat.org/search?q=a%20%26%20b%3F%23');
  await click('#lookups summary');
  await fill('anonymous test');
  assert.deepEqual([requests.length,files.length,covers.length],[0,0,0]);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  if(cache)await click('#cache-opt');
  await click('#filters [type=submit]');
  await wait('2 of 2');await count(17);
  assert.equal(requests.length,2);
  assert.equal(covers.length,0);
  assert.equal(files.length,0);
  if(cache){
    await page.waitForFunction(()=>document.querySelector('#cached-view').innerText.includes('17'));
    const key='bibliotheca:local-metadata:1';
    const raw=await page.evaluate(key=>localStorage.getItem(key),key);
    for(const word of ['anonymous test','https://','/download/','access','licenseurl','files','cover_i'])assert(!raw.includes(word));
    offline=true;
    await page.reload();
    await click('#cached-view');
    await count(17);
    const before=local.length;
    await page.locator('#query').fill('Observations');
    await count(1);
    await click('#list article button');
    assert.equal(await page.locator('#edition-external a').count(),0);
    assert.match(await page.locator('#edition-facts').innerText(),/Saved metadata only/);
    await click('#edition-close');
    assert.deepEqual(local.slice(before),[]);
    const sharedHost=await page.evaluate(async key=>{
      const item=JSON.parse(localStorage.getItem(key))[0].rows[0];
      for(const [kind,title] of [['ia','First'],['gutenberg','Second'],['ia','Updated']]){
        await LocalCache.capture('Plato',[{origin:'https://archive.org',kind}],[{...item,title}]);
      }
      return JSON.parse(localStorage.getItem(key)).slice(0,2).map(p=>p.rows[0].title);
    },key);
    assert.deepEqual(sharedHost,['Updated','Second']);
    // Feed the same cache implementation more than one full retention window.
    const stats=await page.evaluate(async key=>{
      const item=JSON.parse(localStorage.getItem(key))[0].rows[0];
      for(let i=0;i<16;i++)await LocalCache.capture('query'+i,[{origin:'https://example.org'}],[{...item,title:'item '+i}]);
      const kept=JSON.parse(localStorage.getItem(key));
      for(let i=0;i<15;i++)await LocalCache.capture('big'+i,[],Array.from({length:90},(_,j)=>({
        ...item,author:'測'.repeat(240),title:'文'.repeat(202)+i+' '+j})));
      const data=localStorage.getItem(key),parsed=JSON.parse(data);
      return [kept.length,kept[0].rows[0].title,new TextEncoder().encode(data).length,parsed.length,parsed[0].rows.length];
    },key);
    assert.equal(stats[0],12);assert.equal(stats[1],'item 15');
    assert(stats[2]<=524288&&stats[3]>0&&stats[3]<12);assert.equal(stats[4],64);
    await page.evaluate(key=>{
      const pages=JSON.parse(localStorage.getItem(key));
      for(const p of pages)p.time=Date.now()-86400001;
      localStorage.setItem(key,JSON.stringify(pages));
    },key);
    await page.reload();
    await click('#cached-view');await count(0);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'[]');
    await page.evaluate(async()=>LocalCache.capture('term',[],[{title:'Record',provider:'Catalog',language:'en',date:'2000',format:'book'}]));
    await count(1);
    await click('#clear-cache');await count(0);
    await click('#cache-opt');
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    console.log('Offline browser lookup, no query/file/link storage, expiry, replacement, count and byte bounds, clear and opt-out passed',stats);
  }else{
    await click('#filters [type=submit]');await wait('2 of 2');
    assert.equal(requests.length,2,'same search should reuse page');
    await click('#peer-covers');
    await page.locator('article[data-source$="/moon"] img').waitFor();
    await page.waitForFunction(()=>document.querySelector('[data-art=unavailable]'));
    assert(covers.length>0&&covers.length<=16);
    await click('article[data-source$="/moon"] button');
    await page.locator('#edition-external a').waitFor();
    assert.equal(await page.locator('#edition-external a').getAttribute('href'),'https://archive.org/download/moon/Moon%20%5B1823%5D.pdf');
    await click('#edition-close');
    await click('#peer-covers');
    assert.equal(await page.locator('#list img').count(),0);
    await click('article[data-source$="/723"] button');
    const direct=page.locator('#edition-external a');
    const [popup]=await Promise.all([page.waitForEvent('popup'),click(direct)]);
    await popup.waitForLoadState();
    assert.equal(await popup.locator('body').innerText(),'Original fixture');
    assert.equal(await popup.evaluate(()=>window.opener===null),true);await popup.close();
    assert.deepEqual(files,['https://zenodo.org/api/records/723/files/lunar.txt/content']);
    await click('#edition-close');
    await click('#next-page');await wait('Page 2 · Internet Archive answered');await count(32);
    await click('#next-page');await wait('Page 3 · Internet Archive answered');await count(47);
    assert.equal(await page.locator('#next-page').isVisible(),false);
    await search('outage');await wait('Unavailable');await wait('1 of 2');
    await count(16);
    await search('Stop');await click('#cancel-query');await wait('Search stopped');
    await delay(950);await wait('Search stopped');
    await click('#source-picker');
    for(const name of ['Internet Archive','Zenodo','Open Library',...(staticSite?[]:['Museum'])])
      await click(page.locator('#peer-list label').filter({hasText:new RegExp('^'+name)}));
    await search('Reference');await wait(staticSite?'Open Library answered':'2 of 2');
    await click('[data-access=references]');await count(staticSite?1:2);
    await click(page.getByRole('button',{name:'Reference title'}));
    assert.equal(await page.locator('#edition-external a').innerText(),'View provider record');
    await click('#edition-close');
    await click('[data-access=loans]');await count(1);
    await click('#list article button');
    assert.equal(await page.locator('#edition-external a').innerText(),'Check borrowing options');
    await click('#edition-close');
    await click('[data-access=downloads]');await count(0);
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
    assert.equal(await page.locator('#selection-peer option').count(),staticSite?0:1);
    console.log(mobile?'Touch':'Desktop','consent, download, fallback, references, loans, user paging, outage, cancellation and peer isolation passed');
  }
  assert(!local.some(l=>l.includes('anonymous')||l.includes('outage')||l.includes('Reference')));
  assert.deepEqual(errors,[]);
  await context.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.THOTH_TEST_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    await credentiallessImages(browser);
    await test(browser,hosted,false,false);
    await test(browser,hosted,true,false);
    if(!staticSite)await test(browser,personal,false,true);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
