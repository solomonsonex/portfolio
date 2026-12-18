const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

const bar=$('#bar');
function onScroll(){
  const h=document.documentElement,m=h.scrollHeight-h.clientHeight;
  bar.style.width=(m>0?h.scrollTop/m*100:0)+'%';
  const tl=$('#tl').getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.6-tl.top)/tl.height));
  $('#fill').style.height=p*100+'%';
  $$('.st').forEach(s=>s.classList.toggle('on',s.getBoundingClientRect().top<innerHeight*.6));
}
addEventListener('scroll',onScroll,{passive:true});
onScroll();

addEventListener('pointermove',e=>{
  const g=$('#glow').style;
  g.setProperty('--mx',e.clientX+'px');
  g.setProperty('--my',e.clientY+'px');
});

const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const t=e.target;
  t.classList.add('in');
  t.querySelectorAll('[data-w]').forEach(i=>i.style.width=i.dataset.w+'%');
  t.querySelectorAll('[data-n]').forEach(n=>{
    const to=+n.dataset.n;
    let c=0;
    const id=setInterval(()=>{c++;n.textContent=c;if(c>=to)clearInterval(id)},260/to+120);
  });
  io.unobserve(t);
}),{threshold:.2});
$$('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%3)*90+'ms';io.observe(el)});

const so=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting)$$('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));
}),{rootMargin:'-45% 0px -50% 0px'});
$$('section[id]').forEach(s=>so.observe(s));

const CODE={
  py:{t:`from Solomon import Studio

studio = Studio(stack=["PHP", "Python", "SQL"])
app = studio.design(idea)
app.build(api="REST")
app.deploy(scale=True)
return "shipped ✓"`,o:['> building REST api ........ ok','> running 42 checks ........ ok','> deployed. status: "shipped ✓"']},
  php:{t:`// invoices/create.php
$stmt = $pdo->prepare(
  "INSERT INTO invoices (customer_id, total) VALUES (?, ?)"
);
$stmt->execute([$customerId, $total]);
echo json_encode(["status" => "created"]);`,o:['HTTP/1.1 201 Created','{"status":"created","id":1048}']},
  sql:{t:`-- paid revenue per customer
SELECT c.name, SUM(p.amount) AS paid
FROM payments p
JOIN customers c ON c.id = p.customer_id
GROUP BY c.name ORDER BY paid DESC;`,o:['name           paid','Acme Stores   482,000','Bright Foods  311,500','3 rows in 0.004s']}
};
const hl=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/(#[^\n]*|--[^\n]*|\/\/[^\n]*)|("[^"\n]*")|\b(from|import|return|echo|SELECT|FROM|JOIN|ON|GROUP|BY|ORDER|AS|DESC|SUM|True|False)\b|(\$\w+)|(\w+)(?=\()/g,(m,c,s,k,v,f)=>c?`<span class=c>${m}</span>`:s?`<span class=s>${m}</span>`:k?`<span class=k>${m}</span>`:v?`<span class=v>${m}</span>`:f?`<span class=f>${m}</span>`:m);
let lang='py',tm=0,run=0;
function show(txt,done){
  const lines=txt.split('\n');
  $('#src').innerHTML=lines.map(l=>`<span class=ln>${hl(l)||' '}</span>`).join('')+(done?'':'<span class=cur></span>');
}
function type(l){
  clearTimeout(tm);
  lang=l;
  const t=CODE[l].t;
  let i=0;
  $('#out').textContent='$ press Run to execute';
  const step=()=>{i+=2;show(t.slice(0,i),i>=t.length);if(i<t.length)tm=setTimeout(step,18)};
  step();
}
$$('.tabs [data-l]').forEach(b=>b.onclick=()=>{
  $$('.tabs [data-l]').forEach(x=>x.classList.toggle('on',x===b));
  type(b.dataset.l);
});
$('#run').onclick=()=>{
  const o=CODE[lang].o,out=$('#out');
  out.textContent='$ running…';
  let n=0;
  clearTimeout(run);
  const step=()=>{if(n<o.length){out.textContent=(n?out.textContent+'\n':'')+o[n++];run=setTimeout(step,420)}};
  run=setTimeout(()=>{out.textContent='';step()},350);
};
type('py');

const filters=$('#filters');
if(filters){
  filters.onclick=e=>{
    const f=e.target.dataset.f;
    if(!f)return;
    $$('#filters button').forEach(b=>b.classList.toggle('on',b===e.target));
    $$('#projs .proj').forEach(p=>p.classList.toggle('hide',f!=='all'&&!p.dataset.t.split(' ').includes(f)));
  };
}

const R=[['GET','/api/customers','200'],['POST','/api/invoices','201'],['GET','/api/payments?month=12','200'],['POST','/auth/login','200'],['GET','/api/results/class-4','200'],['PUT','/api/receipts/88','200'],['GET','/api/missing','404']];
const log=$('#log');
setInterval(()=>{
  const r=R[Math.random()*R.length|0],ms=8+Math.random()*40|0,d=document.createElement('div');
  d.innerHTML=`${r[0].padEnd(5)} ${r[1]} ${r[2]==='404'?'<em>404</em>':'<b>'+r[2]+'</b>'} ${ms}ms`;
  log.appendChild(d);
  while(log.children.length>9)log.firstChild.remove();
},900);

$('#contact-form').addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const message=[
    'Hi Solomon, I would like to discuss a project.',
    '',
    `Name: ${data.get('name')}`,
    `Email: ${data.get('email')}`,
    `Phone: ${data.get('phone')}`,
    `Project details: ${data.get('details')}`
  ].join('\n');
  location.href=`https://wa.me/2348074810067?text=${encodeURIComponent(message)}`;
});
