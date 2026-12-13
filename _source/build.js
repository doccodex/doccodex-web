const fs=require('fs'),path=require('path');
const [SRC,OUT]=process.argv.slice(2);
const DOMAIN='https://doccodex.com';
const html=fs.readFileSync(SRC,'utf8');
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].split('var app=')[0];
const {CATS,POSTS,PAGES,ETORO_URL}=new Function(script+';return {CATS,POSTS,PAGES,ETORO_URL}')();
const MES={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,oct:10,nov:11,dic:12};
const iso=d=>{const [a,b,c]=d.split(' ');return `${c}-${String(MES[b]).padStart(2,'0')}-${a.padStart(2,'0')}`};
const fix=s=>s.replace(/href="#([a-z-]+)"/g,(m,k)=>PAGES[k]?`href="/${k}.html"`:m);
const footer=fix(html.match(/<footer>[\s\S]*?<\/footer>/)[0]);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const activeCats=Object.keys(CATS).filter(c=>POSTS.some(p=>p.cat===c));
const url=p=>`/${p.cat}/${p.slug}.html`;
const w=(f,c)=>{const p=path.join(OUT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)};

function layout({title,desc,path:u,body,active='',extra=''}){
  const nav=`<a href="/" class="${active==='home'?'on':''}">Inicio</a>`+activeCats.map(c=>`<a href="/${c}/" class="${active===c?'on':''}">${CATS[c]}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${DOMAIN}${u}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${DOMAIN}${u}">
<link rel="stylesheet" href="/style.css">${extra}</head><body>
<header><div class="w"><div class="brand"><a href="/">DocCodex</a></div><p class="tag">Aprende a comprar, vender y revender online</p><nav>${nav}</nav></div></header>
<main class="w">${body}</main>
${footer}
</body></html>`;
}
const list=ps=>ps.map(p=>`<article class="post"><div class="meta">${CATS[p.cat]} · ${p.date}</div><h2><a href="${url(p)}">${esc(p.title)}</a></h2><p>${esc(p.desc)}</p><a href="${url(p)}">Leer más →</a></article>`).join('');

w('style.css',css);
// Inicio
const box=`<section class="box"><h2>Invierte con responsabilidad</h2><p>Cuando tu negocio genere beneficios, piensa qué hacer con ellos. Si quieres empezar a invertir o practicar, puedes conocer eToro. Infórmate antes y decide solo con dinero que puedas permitirte perder.</p><p class="risk"><strong>Aviso de riesgo:</strong> invertir conlleva riesgo y puedes perder parte o la totalidad de tu capital. Algunos productos, como los CFD, son complejos y tienen un riesgo elevado por el apalancamiento. Esto no es asesoramiento financiero.</p><a class="btn" href="${ETORO_URL}" target="_blank" rel="sponsored noopener">Conocer eToro</a><p class="small">Enlace de afiliado: si te registras, DocCodex puede recibir una comisión, sin coste adicional para ti.</p></section><p>Análisis y novedades en nuestro canal de <a href="https://t.me/finanexplain" target="_blank" rel="noopener">Telegram</a>.</p>`;
w('index.html',layout({title:'DocCodex · Compraventa, dropshipping y reventa para principiantes',desc:'Guías claras sobre dropshipping, reventa de segunda mano, cómo vender más y encontrar gangas. Para quien empieza a vender online.',path:'/',active:'home',body:box+list(POSTS)}));
// Categorías
for(const c of activeCats)w(`${c}/index.html`,layout({title:`${CATS[c]} · DocCodex`,desc:`Guías y artículos de ${CATS[c].toLowerCase()} en DocCodex.`,path:`/${c}/`,active:c,body:`<h1>${CATS[c]}</h1>${list(POSTS.filter(p=>p.cat===c))}`}));
// Artículos
for(const p of POSTS){
  const rel=POSTS.filter(x=>x!==p).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)).slice(0,3);
  const ld=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.desc,datePublished:iso(p.date),dateModified:iso(p.date),author:{'@type':'Organization',name:'DocCodex'},publisher:{'@type':'Organization',name:'DocCodex'},mainEntityOfPage:DOMAIN+url(p)})}</script>`;
  const body=`<p class="meta small"><a href="/${p.cat}/">${CATS[p.cat]}</a> · ${p.date}</p><h1>${esc(p.title)}</h1>${p.body}<h2>Sigue leyendo</h2>${list(rel)}`;
  w(url(p).slice(1),layout({title:`${p.title} · DocCodex`,desc:p.desc,path:url(p),active:p.cat,body,extra:ld}));
}
// Páginas legales
for(const k in PAGES)w(`${k}.html`,layout({title:`${PAGES[k][0]} · DocCodex`,desc:PAGES[k][0]+' de DocCodex.',path:`/${k}.html`,body:`<h1>${PAGES[k][0]}</h1>${fix(PAGES[k][1])}`}));
w('404.html',layout({title:'Página no encontrada · DocCodex',desc:'Página no encontrada.',path:'/404.html',body:'<h1>Página no encontrada</h1><p><a href="/">Volver al inicio</a></p>'}));
// SEO
const urls=[['/', iso(POSTS[0].date)],...activeCats.map(c=>[`/${c}/`,iso(POSTS.find(p=>p.cat===c).date)]),...POSTS.map(p=>[url(p),iso(p.date)]),...Object.keys(PAGES).map(k=>[`/${k}.html`,iso(POSTS[0].date)])];
w('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u,d])=>`<url><loc>${DOMAIN}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`);
console.log('páginas:',urls.length+1);
