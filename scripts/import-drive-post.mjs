import fs from 'node:fs';
import path from 'node:path';
const convert=(html,filename,when)=>{
const meta=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
const slug=filename.replace(/^\d+-/,'').replace(/\.html$/,'');
if(!/^[a-z0-9-]+$/.test(slug)||meta.publisher.name!=='ProMows'||meta.wordCount<1000)throw Error('Check source');
const match=html.match(/<img src="data:image\/jpeg;base64,([a-zA-Z0-9+/=]+)" alt="([^"]+)" width="(\d+)" height="(\d+)">/);
if(!match||!match[1].startsWith('/9j/'))throw Error('Check JPEG');
const image='/images/journal/'+slug+'.jpg';
const article=html.split('<article>')[1].split('</main>')[0].replace(/^<h1>[^<]+<\/h1>/,'').replace('</article>','').replace(match[0],match[0].replace('data:image/jpeg;base64,'+match[1],image));
const remainder=article.replace(/<\/?(?:p|h2|h3|section|table|thead|tbody|tr|th|td|ul|li|aside|a|figure|img)>|<p class="answer">|<section class="faq">|<ul class="sources">|<aside aria-label="Sources">|<th scope="col">|<a href="https:\/\/[a-zA-Z0-9./_%?&=:#-]+">|<img src="\/images\/journal\/[a-z0-9-]+\.jpg" alt="[^"<>]+" width="\d+" height="\d+">/g,'');
if(remainder.includes('<'))throw Error('Review markup '+remainder.match(/<.{0,55}/)?.[0]);
return {b64:match[1],post:{slug,title:meta.headline,excerpt:meta.description,body:[],articleHtml:article,image,author:'ProMows Editorial',tags:[meta.articleSection],readMinutes:Math.ceil(meta.wordCount/220),publishedAt:when,updatedAt:when}}
};
const input=process.argv[2];
const {post,b64}=convert(fs.readFileSync(input,'utf8'),path.basename(input),new Date().toISOString());
const folder='src/data/journal';
const day=d=>new Date(d).toLocaleDateString('sv-SE',{timeZone:'America/Vancouver'});
for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.json'))){
 const existing=JSON.parse(fs.readFileSync(folder+'/'+file,'utf8'));
 if(existing.slug===post.slug || existing.title===post.title || day(existing.publishedAt)===day(post.publishedAt))throw Error('Already published or slot filled');
}
fs.writeFileSync('public'+post.image,Buffer.from(b64,'base64'),{flag:'wx'});
fs.writeFileSync(folder+'/'+post.slug+'.json',JSON.stringify(post,null,2)+'\n',{flag:'wx'});
