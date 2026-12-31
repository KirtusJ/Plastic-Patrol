// Static site with the shipping game script, a share card and a browser icon.
// No bundler, service worker, analytics or HTTP dependencies.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),site=path.join(root,'work','site');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const game=read('outputs/Plastic Patrol.html');
const url='https://kirtusj.github.io/Plastic-Patrol/';
const title='Plastic Patrol · Tape Creek &amp; Night Mail';
const summary='Command four green army men on a tabletop. Cross Tape Creek and escort the Night Mail in two turn-based 3D missions. Play in your browser.';
const head=`<title>${title}</title>
<meta name="description" content="${summary}">
<meta name="theme-color" content="#101e16">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="./icon.svg">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${summary}">
<meta property="og:image" content="${url}cover.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="Plastic Patrol box art with a green sergeant and a wind-up train">
<meta name="twitter:card" content="summary_large_image">`;
const page=game.replace(/<title>.*?<\/title>/,()=>head)
 .replace('aria-label="Tape Creek, 3D tabletop"','aria-label="Plastic Patrol, 3D tabletop"');
assert.ok(page.includes('og:title'));
assert.equal(page.slice(page.indexOf('<script>')),game.slice(game.indexOf('<script>')));
fs.mkdirSync(site,{recursive:true});
fs.writeFileSync(path.join(site,'index.html'),page);
fs.writeFileSync(path.join(site,'.nojekyll'),'');
fs.copyFileSync(path.join(root,'brand/icon.svg'),path.join(site,'icon.svg'));
fs.copyFileSync(path.join(root,'brand/social-preview.jpg'),path.join(site,'cover.jpg'));
console.log('Built work/site for',url);
