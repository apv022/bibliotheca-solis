'use strict';
// Synthetic responses. No live API access in the regression suite.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const requests=[];
let payload,status=200,type='application/json',clock=0;
const env={URL,URLSearchParams,TextDecoder,AbortController,
  Date:{now:()=>clock+=3000},setTimeout:(f,n)=>setTimeout(f,n).unref(),clearTimeout,
  fetch:async(url,options)=>{
    assert.equal(options.credentials,'omit');
    assert.equal(options.redirect,'error');
    assert.equal(options.referrerPolicy,'no-referrer');
    assert.equal(options.cache,'no-store');
    requests.push(new URL(url));
    return new Response(JSON.stringify(payload),{status,headers:{'content-type':type}});
  }};
const {api,search,imports}=vm.runInNewContext(['peers.js','public.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+
  ';({api:PublicCatalog,search:PeerSearch,imports:CatalogFile})',env);
const hosts={gutenberg:'archive.org',arxiv:'api.openalex.org',doab:'api.openalex.org',oapen:'api.openalex.org',
  openstax:'openstax.org',erara:'api.datacite.org',europepmc:'www.ebi.ac.uk',ia:'archive.org',zenodo:'zenodo.org',doaj:'doaj.org',openalex:'api.openalex.org',
  hathitrust:'catalog.hathitrust.org',openlibrary:'openlibrary.org',crossref:'api.crossref.org'};
const source=kind=>({kind,name:kind,origin:'https://'+hosts[kind]});
async function query(kind,data,q='Atlas',number=1){
  payload=data;
  return api.lookup(source(kind),q,new AbortController().signal,number);
}
(async()=>{
  const mark='https://creativecommons.org/publicdomain/mark/1.0/';
  const open={title:'Sky Atlas',creator:'Test',mediatype:'texts',identifier:'sky',licenseurl:mark,
    date:'1884',format:['Text PDF','EPUB','DjVuTXT'],language:'eng',subject:['Science','Meteorology']};
  const docs=[open,...[{identifier:'//x'},{mediatype:'audio'},{date:'2011'}, {licenseurl:mark+'extra'},
    {collection:['inlibrary']},{'access-restricted-item':'true'},{private:true},{licenseurl:'https://bad.example'}]
    .map(x=>({...open,...x}))];
  const rows=await query('ia',{response:{docs}},'atlas" OR *:*');
  assert.equal(rows.length,1);
  assert.equal(rows[0].language,'en');
  assert(!requests.at(-1).searchParams.get('q').includes('*:*'));
  const pg={...open,collection:['gutenberg'],'external-identifier':'urn:gutenberg:1497'};
  const pgRows=await query('gutenberg',{response:{docs:[pg,{...pg,collection:['other']},
    {...pg,'external-identifier':'urn:gutenberg:../1'},{...pg,'access-restricted-item':true}]}});
  assert.equal(pgRows.length,1);assert.equal(pgRows[0].access.url,'https://www.gutenberg.org/ebooks/1497');
  assert(!pgRows[0].formats);assert.equal(pgRows[0].access.kind,'reference');
  const files=[{name:'Sky Atlas [1884].pdf',size:'4502',format:'Text PDF'},
    ...['/bad.pdf','../bad.pdf','https://other.test/x.pdf','foo%2Fx.pdf','evil.js','a.exe?b.pdf']
      .map(name=>({name,size:'1',format:'Text PDF'})),
    {name:'secret.epub',size:103,private:'true',format:'EPUB'},{name:'c.txt',size:1,format:'Text PDF'}];
  const openFiles=()=>api.archiveFiles(rows[0],new AbortController().signal);
  for(const changes of [{is_dark:true},{metadata:{...open,identifier:'another'}},
    {metadata:{...open,'access-restricted-item':true}},{metadata:{...open,licenseurl:mark+'other'}}]){
    payload={metadata:open,files,...changes};await assert.rejects(openFiles());
  }
  payload={metadata:open,files};
  const offered=await openFiles();
  assert.equal(offered.length,1);
  assert.equal(offered[0].url,'https://archive.org/download/sky/Sky%20Atlas%20%5B1884%5D.pdf');
  const item={id:123,metadata:{title:'Study',resource_type:{type:'publication'},license:{id:'cc-by-4.0'},
    doi:'10.1234/test',access_right:'open'},files:[{key:'test.pdf',size:125,links:{self:'https://zenodo.org/api/records/123/files/test.pdf/content'}}]};
  const zen=async x=>(await query('zenodo',{hits:{hits:[x]}}))[0];
  const good=await zen(item);
  assert.equal(good.files.length,1);
  assert.equal((await zen({...item,metadata:{...item.metadata,access_right:'restricted'}})),undefined);
  assert(!(await zen({...item,metadata:{...item.metadata,license:{id:'unknown'}}})).files);
  assert.equal((await zen({...item,files:[{...item.files[0],links:{self:'https://elsewhere.example/file'}}]})).files.length,0);
  const cross=await query('crossref',{message:{items:[{title:['Study'],DOI:'10.1234/TEST'},{title:['Bad'],DOI:'10.1234/../evil'}]}});
  assert.equal(cross.length,1);
  const merged=search.merge([cross,[good]],'Study');
  assert.equal(merged.length,1);
  assert.equal(merged[0].files[0].media,'pdf');assert.equal(merged[0].sources.length,2);
  const [article]=await query('doaj',{results:[{id:'a'.repeat(32),bibjson:{title:'Study',link:[{url:'https://untrusted.test'}]}}]});
  assert.equal(article.access.kind,'reference');assert.equal(article.access.host,'doaj.org');
  const [oa]=await query('openalex',{results:[{id:'https://openalex.org/W876',title:'Open article',open_access:{is_oa:true,oa_url:'https://untrusted.test'}}]});
  assert.equal(oa.access.kind,'reference');assert.equal(oa.access.host,'openalex.org');
  const [loan]=await query('openlibrary',{docs:[{key:'/works/OL17W',title:'Borrowed',cover_i:'123?q=oops',ebook_access:'borrowable'}]});
  assert.equal(loan.access.kind,'lend');assert.equal(loan.art,undefined);
  const ht={records:{'004127601':{titles:['Jane'],recordURL:'https://catalog.hathitrust.org/Record/004127601'}},
    items:[{fromRecord:'004127601',rightsCode:'pd',usRightsString:'Full view'}]};
  assert.equal((await query('hathitrust',ht,'HT 004127601')).length,1);
  ht.items[0].rightsCode='ic';
  assert.equal((await query('hathitrust',ht,'oclc 2521239')).length,0);
  assert.equal(api.hathiID('LCCN 04002270'),'lccn/04002270');
  assert.equal(api.hathiID('ISSN 0028-0836'),'issn/00280836');
  assert.equal(api.hathiID('HTID dul1.ark:/13960/t33216529'),'htid/dul1.ark:/13960/t33216529');
  assert.equal(api.hathiID('HTID x.ark:/12/../path'),'');
  const work={id:'https://openalex.org/W123',title:'Sky',publication_year:2022};
  const ar={source:{id:'https://openalex.org/S4306400194'},is_oa:true,license:'cc-by',
    landing_page_url:'http://arxiv.org/abs/2201.12345',pdf_url:'https://arxiv.org/pdf/2201.12345'};
  const pre=async changes=>(await query('arxiv',{results:[{...work,locations:[{...ar,...changes}]}]}))[0];
  assert.equal((await pre({})).files[0].url,ar.pdf_url);
  assert.equal(requests.at(-1).searchParams.get('filter'),'locations.source.id:S4306400194');
  for(const changes of [{license:null},{is_oa:false},{pdf_url:ar.pdf_url+'6'},{pdf_url:'https://evil.example/book.pdf'}])
    assert.equal((await pre(changes)).files,undefined);
  assert.equal(await pre({landing_page_url:'https://arxiv.org/abs/../../test'}),undefined);
  assert.equal(await pre({source:{id:'wrong'}}),undefined);
  const references=[];
  for(const [kind,id] of [['doab','S4306400539'],['oapen','S4306402535']]){
    const location={...ar,source:{id:'https://openalex.org/'+id},landing_page_url:'https://evil.example/abc'};
    const [book]=await query(kind,{results:[{...work,locations:[location]}]});
    assert.equal(book.access.url,work.id);assert.equal(book.files,undefined);
    assert.equal(requests.at(-1).searchParams.get('filter'),'locations.source.id:'+id);
    references.push([book]);
  }
  assert.equal(search.merge(references,'Sky')[0].sources.length,2);
  const stax={title:'Biology',book_state:'live',meta:{type:'books.Book',slug:'biology',html_url:'https://openstax.org/details/books/biology'},
    license_url:'https://creativecommons.org/licenses/by-nc-sa/4.0/',require_login_message_text:null,
    pdf_url:'https://assets.openstax.org/oscms-prodcms/media/documents/Biology-2e.pdf'};
  const textbook=async change=>(await query('openstax',{items:[{...stax,...change}]}))[0];
  assert.equal((await textbook({})).files[0].url,stax.pdf_url);
  assert.equal(await textbook({book_state:'retired'}),undefined);
  for(const change of [{license_url:'invalid'},{pdf_url:stax.pdf_url+'?token=bad'},{require_login_message_text:'Sign in'}])
    assert.equal((await textbook(change)).files,undefined);
  const m={pmcid:'PMC123',title:'Article',isOpenAccess:'Y'};
  const pmcs=await query('europepmc',{resultList:{result:[m,{...m,isOpenAccess:'N'},{...m,pmcid:'../'}]}});
  assert.equal(pmcs.length,1);assert.equal(pmcs[0].access.url,'https://europepmc.org/articles/PMC123');
  const id='10.3931/e-rara-1';
  const data={id,attributes:{doi:id,url:'https://www.e-rara.ch/zut/doi/'+id,titles:[{title:'Edition'}]},
    relationships:{client:{data:{id:'ethz.e-rara'}}}};
  assert.equal((await query('erara',{data},id))[0].access.kind,'reference');
  await assert.rejects(query('erara',{data},'e-rara-2'));
  data.attributes.url='https://evil.example/'+id;await assert.rejects(query('erara',{data},id));
  for(const schema of ['bibliotheca-solis/1','bibliotheca-selected/1','bibliotheca-search/1','bibliotheca-solis/node/1']){
    const a={title:'Study',author:'Author',access:{kind:'download'},source:'https://evil.example',cover:{path:'x'}};
    const records=imports.parse({schema,records:[a,a]});
    assert.equal(records.length,1);assert(!records[0].access&&!records[0].art);
    assert(!JSON.stringify(records).includes('evil.example'));
    assert.throws(()=>imports.parse({schema,records:Array(201).fill(a)}));
  }
  const before=requests.length;
  await assert.rejects(query('erara',{},'10.3931/../other'));
  await assert.rejects(query('hathitrust',ht,'Jane'));
  await assert.rejects(query('ia',{},'a'.repeat(129)));
  await assert.rejects(query('ia',{},'q',4));
  assert.equal(requests.length,before);
  await assert.rejects(query('ia',{response:{docs:Array(17).fill(open)}}));
  await assert.rejects(query('openlibrary',{docs:[],padding:'x'.repeat(262145)}));
  const next=await query('ia',{response:{docs:Array(16).fill(open),numFound:60}},'query',2);
  assert.equal(next.more,true);assert.equal(requests.at(-1).searchParams.get('page'),'2');
  type='application/jsonp';
  await assert.rejects(query('doaj',{results:[]}));
  type='application/json';status=429;
  await assert.rejects(query('openlibrary',{docs:[]}));
  status=200;
  const after=requests.length;
  await assert.rejects(query('openlibrary',{docs:[]}));
  assert.equal(requests.length,after);
  console.log('All fourteen adapters, links, rights, withdrawal, injection, DOI merge, paging, body limits, 429 backoff passed');
})().catch(e=>{console.error(e);process.exitCode=1});
