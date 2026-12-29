// Fills the pages with picture cards from the list in questions.js
{
const root=new URL('.',document.currentScript.src).href;
const card=(href,picture,title,note='')=>`<a class="card" href="${root}${href}"><img src="${root}pictures/${picture}.webp" alt="" width="600" height="360" loading="lazy"><b>${title}</b>${note&&`<span>${note}</span>`}</a>`;
const cards=questions=>questions.map(([id,title])=>card(`questions/${id}.html`,id,title)).join('');

const topics=document.getElementById('topics');
if(topics)topics.innerHTML=TOPICS.map(t=>card(t.page+'.html',t.picture,t.name,t.questions.length+' questions')).join('');

const newest=document.getElementById('newest');
if(newest)newest.innerHTML=cards(NEWEST.map(id=>TOPICS.flatMap(t=>t.questions).find(q=>q[0]===id)).filter(Boolean).slice(0,3));

const list=document.getElementById('questions');
if(list)list.innerHTML=cards(TOPICS.find(t=>t.page===list.dataset.topic).questions);

// Under a question: the next three of the same topic. After the last one it starts again from the first
const more=document.getElementById('more');
if(more){
  const id=document.querySelector('section.q').id;
  const topic=TOPICS.find(t=>t.questions.some(q=>q[0]===id)),n=topic.questions.findIndex(q=>q[0]===id);
  const next=[...topic.questions.slice(n+1),...topic.questions.slice(0,n)].slice(0,3);
  more.innerHTML=`<div class="in"><h2>More about ${topic.about||topic.name}</h2><div class="cards">${cards(next)}</div><a class="all" href="${root}${topic.page}.html">All ${topic.questions.length} questions</a></div>`;
}
}
