#!/usr/bin/env node
/* Checks the word formation items in apps/wf.html:  node tools/wf/check.js
   Every item needs one gap, at least one answer, three wrong options that are not accepted answers, an explanation and a known type.
   It also reports the same sentence or the same base → answer pair twice. {off:1} marks a retired item (its number stays taken). */
const fs=require('fs'),path=require('path');
const s=fs.readFileSync(path.join(__dirname,'..','..','apps','wf.html'),'utf8');
const D=new Function(s.slice(s.indexOf('const D={};'),s.indexOf('const CATS='))+';return D')();
const CATS=JSON.parse(s.match(/const CATS=(\[\[.*?\]\]);/)[1]).map(c=>c[0]);
const norm=t=>String(t||'').normalize('NFC').replace(/ё/g,'е').replace(/Ё/g,'Е').replace(/\s+/g,' ').trim().toLowerCase();
let bad=0;const err=(...a)=>{bad++;console.log('!!',...a)};
for(const l in D){const sent={},pair={},n={};
  D[l].forEach((x,i)=>{if(x.off)return;n[x.c]=(n[x.c]||0)+1;
    if(!CATS.includes(x.c))err(l,i,'unknown type',x.c);
    if(!x.b||!x.e||!Array.isArray(x.a)||!x.a.length||!Array.isArray(x.d)||x.d.length!==3)return err(l,i,'incomplete');
    if((x.s.match(/___/g)||[]).length!==1)err(l,i,'needs exactly one ___');
    const na=x.a.map(norm);x.d.forEach(d=>{if(na.includes(norm(d)))err(l,i,'wrong option is an accepted answer:',d)});
    if(new Set(x.d.map(norm)).size!==3)err(l,i,'two wrong options are the same');
    if(new Set(na).size!==na.length)err(l,i,'the same answer twice');
    if(/^___/.test(x.s)&&x.a.concat(x.d).some(a=>a[0]!==a[0].toUpperCase()))err(l,i,'gap starts the sentence: capital letter');
    const k=norm(x.s);if(sent[k]!=null)err(l,i,'same sentence as',sent[k]);sent[k]=i;
    const p=norm(x.b)+' → '+na[0];if(pair[p]!=null)err(l,i,'same word and answer as',pair[p],p);pair[p]=i});
  console.log(l+': '+Object.values(n).reduce((a,b)=>a+b,0)+' items · '+CATS.map(c=>c+' '+(n[c]||0)).join(' · '))}
console.log(bad?bad+' problem(s)':'OK');process.exit(bad?1:0);
