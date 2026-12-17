"use strict";
const $=q=>document.querySelector(q), panel=$('#panel'),page=$('#page'),err=$('#error');
const live=document.body.hasAttribute('data-live');
const pagesMode=live&&location.hostname.endsWith('.github.io');
const pageBot=new URLSearchParams(location.search).get('studio_bot')||'';
function toChat(payload){
 if(!info.bot){notice('Откройте студию из нового сообщения бота после команды /start.');panel.close();return}
 const url='https://t.me/'+info.bot+'?start='+payload;
 if(tg?.openTelegramLink&&init){tg.openTelegramLink(url);tg.close?.()}
 else window.location.assign(url)
}
let tg, init=new URLSearchParams(location.hash.slice(1)).get('tgWebAppData')||'';
function notice(text){
 const n=$('#notice');
 if(n){n.textContent=text;n.hidden=false}
}
function connectTelegram(){
 const app=window.Telegram?.WebApp;
 if(!app||tg)return;
 tg=app;
 init=tg.initData||init;
 headers['X-Telegram-Init-Data']=init;
 tg.ready();
 tg.expand?.();
 tg.BackButton?.onClick(()=>panel.close());
}
const money=v=>v.toLocaleString('ru-RU')+' ₽';
const types={essay:'Реферат',notes:'Конспект',lab:'Лабораторная',draw:'Черчение'};
const labels={side:'Тетрадная страница',double:'Работа на листе А4',lab:'Лабораторная работа',draw:'Черчение',topic:'Подготовка текста',book:'Тетрадь',pen:'Гелевая ручка',sheet:'Бумага А4 за лист',sleeve:'Прозрачный файл',new:'Добавление почерка'};
const titles={kind:'Вид работы',source:'Материалы',topic:'Тема работы',pages:'Объём',paper:'Бумага',ink:'Цвет ручки',style:'Почерк',sleeve:'Оформление',date:'Срок готовности',take:'Получение',wish:'Пожелания',promo:'Промокод',summary:'Ваш заказ',edit:'Изменить заказ',consent:'Согласие',receipt:'Чек перевода',reviewtext:'Ваш отзыв',stars:'Оценка',resume:'Черновик',gallery:'Примеры работ',price:'Прайс-лист',profile:'Личный кабинет',admin:'Управление',detail:'Заказ',list:'Заказы',delete:'Удаление профиля',confirmcancel:'Подтверждение'};
let info={prices:{side:18,double:78,lab:400,draw:300,topic:300,book:100,pen:80,sheet:40,sleeve:100,new:500}},key='',busy=false,urls=[],demo=[],chosen='',afterConsent='';
const headers={'X-Telegram-Init-Data':init};
if(live){
 const sdk=document.querySelector('script[src*="telegram-web-app.js"]');
 sdk?.addEventListener('load',connectTelegram);
 connectTelegram();
 if(!tg){
  try{window.TelegramWebviewProxy?.postEvent('web_app_ready','{}')}catch{}
  try{window.external?.notify?.(JSON.stringify({eventType:'web_app_ready',eventData:{}}))}catch{}
 }
}
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function btn(label,action,cls='choice'){const b=el('button',label,cls);b.type="button";b.dataset.go=action;return b}
function costLine(a,b,c='pair'){const row=el('div',null,c);row.append(el('span',a),el('b',b));return row}
function resetUrls(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
function show(title){
 resetUrls();err.textContent='';page.replaceChildren();let h=el('h2',title);h.id='heading';page.append(h);
 if(!panel.open)panel.showModal();panel.scrollTop=0;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)page.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
 tg?.BackButton?.show()
}
function services(){
 const p=info.prices;$('#work').replaceChildren();
 const costs={essay:p.side+' ₽ за тетрадную стр.',notes:p.side+' ₽ за тетрадную стр.',lab:money(p.lab)+' за работу',draw:money(p.draw)+' за работу'};
 for(const [i,[k,name]] of Object.entries(Object.entries(types))){
 let b=btn('','kind:'+k,'service');b.innerHTML='<svg><use href="#'+['file','book','star','pen'][i]+'"/></svg>';b.append(el('strong',name),el('span',costs[k]));$('#work').append(b)}
}
function menu(){
 show('Меню');
 for(const [title,go] of [['Оформить заказ','start'],['Рассчитать цену','calc'],['Услуги','services'],['Прайс-лист','price'],['Примеры работ','gallery:0'],['Мои заказы','orders:0'],['Личный кабинет','profile'],['Связаться со студией','contact']])page.append(btn(title,go,go==='start'?'primary':'choice'));
 if(info.admin)page.append(btn('Управление','admin'))
}
function rateTable(){
 show('Прайс-лист');
 for(const [k,l] of Object.entries(labels))page.append(costLine(l,money(info.prices[k])));
 page.append(el('p','За реферат и конспект с готовым текстом платите по объёму. Для лабораторной и черчения цена работы фиксирована. Расходники считаются отдельно.','hint'));
 const d=el('details'),img=el('img');img.src='price.jpg';img.alt='Прайс студии';d.append(el('summary','Открыть печатный прайс'),img);page.append(d,btn('Рассчитать цену','calc','primary'))
}
function calculate(d){
 const p=info.prices,n=Number(d.pages),a4=d.paper==='a4',sheets=Math.ceil(n/2),parts=[];
 function add(k,q=1){parts.push([labels[k]+(q>1?' × '+q:''),p[k]*q])}
 if(['lab','draw'].includes(d.kind))add(d.kind);else add(a4?'double':'side',a4?sheets:2*n);
 if(d.topic)add('topic');add(a4?'sheet':'book',a4?sheets:1);add('pen');if(d.sleeve)add('sleeve');if(d.style==='new')add('new');
 return {parts,total:parts.reduce((s,v)=>s+v[1],0)}
}
function calculator(order=false,kind='essay'){
 show(order?'Оформить заказ':'Расчёт стоимости');
 if(order)page.append(el('p',live?'Параметры передадим в Telegram. В чате прикрепите материалы или напишите тему, проверьте итоговый счёт и получите реквизиты.':'Демоверсия. Покажем, как заказ переходит в чат. Сообщения и деньги не отправляются.','hint'));
 const form=el('form');form.innerHTML=`
 <label>Вид работы<select name="kind"><option value="essay">Реферат</option><option value="notes">Конспект</option><option value="lab">Лабораторная работа</option><option value="draw">Черчение</option></select></label>
 <label>Страниц в исходном тексте<input name="pages" type="number" inputmode="numeric" min="1" max="1000" required value="10"></label>
 <label>Бумага<select name="paper"><option value="grid">Тетрадь в клетку</option><option value="line">Тетрадь в линейку</option><option value="a4">Листы А4</option></select></label>
 <label>Почерк<select name="style"><option value="std">Стандартный</option><option value="new">Добавить мой почерк</option><option value="saved">Уже есть в базе</option></select></label>
 <label><input name="topic" type="checkbox"> Нужна подготовка текста по теме</label>
 <label><input name="sleeve" type="checkbox"> Добавить прозрачный файл</label>
 ${order?'<label>Цвет ручки<select name="ink"><option>Синяя</option><option>Чёрная</option></select></label><label>Получение<select name="take"><option>Самовывоз</option><option>Доставка по договорённости</option></select></label>':''}
 <div id="amount" aria-live="polite"></div><button class="primary">${order?'Перейти к оплате в боте':'Перейти к оформлению'}</button>`;
 page.append(form);form.elements.kind.value=kind;
 if(order&&lastCalc)for(const [k,v] of Object.entries(lastCalc)){const e=form.elements[k];if(e)e.type==='checkbox'?e.checked=true:e.value=v}
 const data=()=>Object.fromEntries(new FormData(form));
 function refresh(){let target=$('#amount');target.replaceChildren();if(!form.checkValidity()){target.textContent="Введите число страниц от 1 до 1000.";return}
 let {parts,total}=calculate(data());for(const [n,v] of parts)target.append(costLine(n,money(v)));target.append(costLine('Итого',money(total),'sum'))}
 form.oninput=refresh;refresh();
 form.onsubmit=e=>{e.preventDefault();const d=data();if(order){if(live){
 if(!info.bot){err.textContent='Не удалось подключиться к боту. Обновите страницу.';return}
 const args=['web',d.kind,d.paper,d.style,d.sleeve?1:0,d.ink==='Синяя'?'blue':'black',d.take==='Самовывоз'?'self':'delivery',d.topic?Number(d.pages):0].join('_');
 toChat(args);
 return
}
demo.unshift({...d,...calculate(d)});lastCalc=null;showExample(d)}else{lastCalc=d;go('kind:'+d.kind)}}
}
let lastCalc=null;
function showExample(d){
 show('Оплата в Telegram');
 page.append(el('p','Так будет выглядеть счёт в личном чате с ботом. Это пример, переводить деньги не нужно.','hint'));
 const card=el('section',null,'telegramCard');
 card.append(el('b','The Calligrapher’s Studio'),el('p',types[d.kind]+' · '+d.pages+' стр.'),costLine('К оплате',money(calculate(d).total),'sum'),el('p','Перевод по СБП. В рабочем боте здесь появятся номер, банк и имя получателя.'));
 card.append(el('p','После перевода нажмите «Я оплатил» и прикрепите чек прямо в чате. Администратор проверит поступление.'));
 page.append(card,btn('Мои заказы','orders:0','primary'),btn('Вернуться на главную','home'))
}
function orders(){show('Мои заказы');page.append(el('p','Демонстрационные заказы хранятся до закрытия или обновления страницы.','hint'));
 if(!demo.length)page.append(el('p','У вас пока нет заказов.'));
 demo.forEach((d,i)=>{const a=el('details');a.append(el('summary',types[d.kind]+' · '+money(d.total)),el('p',d.pages+' стр. · '+d.ink+' ручка · '+d.take));for(const [n,v] of d.parts)a.append(costLine(n,money(v)));a.append(btn('Удалить пробный заказ','drop:'+i));page.append(a)});
 page.append(btn('Оформить заказ','start','primary'))
}
function preview(go){
 if(go==='start'){calculator(true,chosen||'essay');chosen='';return}
 if(go==='orders:0')return orders();
 if(go.startsWith('drop:')){demo.splice(Number(go.split(':')[1]),1);return orders()}
 if(go==='gallery:0'){
 show('Примеры работ');page.append(el('p','Фотографии и видео появятся здесь, когда студия добавит первые работы.'),btn('Посмотреть цены','price'));return}
 show(go==='contact'?'Связь со студией':'Личный кабинет');
 page.append(el('p',go==='contact'?'В рабочей версии здесь откроется личный чат с администратором в Telegram.':'Сейчас вы в деморежиме. В Telegram здесь появятся ваш профиль, статус почерка и настройки подписки.'),btn('Мои заказы','orders:0'),btn('Рассчитать стоимость','calc'))
}
function link(url){if(tg?.openTelegramLink&&init)tg.openTelegramLink(url);else window.open(url,'_blank','noopener,noreferrer')}
function login(){
 show('Открыть в Telegram');page.append(el('p','Для загрузки файлов и доступа к заказам откройте бота и нажмите «Студия».'));
 if(info.bot)page.append(btn('Перейти в бот','https://t.me/'+info.bot,'primary'))
}
async function request(path,opts={}){
 const timeout=path==='/api/config'?new AbortController():null;
 const timer=timeout&&setTimeout(()=>timeout.abort(),10000);
 let res;
 try{res=await fetch(path,{...opts,headers,cache:'no-store',signal:timeout?.signal})}
 finally{clearTimeout(timer)}
 if(!res.ok){const msg=await res.text();throw Error(msg.length<180?msg:'Не удалось получить ответ от студии.')}
 return res
}
function inputForm(mode){
 let accept={source:'.pdf,.docx,.png,.jpg,.jpeg',admin_gallery:'.jpg,.jpeg,.png,.mp4',admin_photo:'.jpg,.jpeg,.png'}[mode];
 if(!accept&&!['topic','pages','date','wish','promo','reviewtext'].includes(mode)&&!mode.startsWith('admin_'))return;
 const form=el('form'),input=el(['wish','reviewtext','admin_news'].includes(mode)?'textarea':'input');
 input.required=true;input.setAttribute('aria-label',titles[mode]||'Ваш ответ');
 if(accept){input.type='file';input.accept=accept;input.multiple=mode==='source'}
 else if(mode==='pages'){input.type='number';input.min=1;input.max=1000}
 else if(mode==='date')input.type='date';
 else{input.placeholder=mode==='promo'?'Промокод':'Ваш ответ';input.maxLength=mode==='admin_news'?3000:mode==='topic'?250:500}
 const submit=el('button',accept?'Загрузить':'Продолжить','primary');form.append(input,submit);
 if(accept)form.append(el('p','До 15 МБ на файл.','hint'));
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;
 if(accept){const files=Array.from(input.files);if(files.some(f=>f.size>15*1024*1024)){err.textContent='Размер файла превышает 15 МБ.';return}
 for(const f of files){let data=new FormData();data.append('file',f);if(!await go('input',data))break}}
 else{const v=input.value.trim();if(v)await go('input',mode==='date'?v.split('-').reverse().join('.'):v)}};
 page.append(form)
}
async function attachment(f){
 const holder=el('div','Загрузка…','hint');page.append(holder);
 try{const res=await request('/api/media/'+encodeURIComponent(f.ticket));let blob=await res.blob();
 if(!holder.isConnected)return;let url=URL.createObjectURL(blob);urls.push(url);
 if(['png','jpg','jpeg','mp4'].includes(f.ext)){
 let node=el(f.ext==='mp4'?'video':'img');node.src=url;node.alt=f.name;node.controls=true;node.playsInline=true;holder.replaceChildren(node);
 }else holder.replaceChildren();const a=el('a','Открыть · '+f.name);a.href=url;a.target='_blank';a.rel='noopener';holder.append(a)
 }catch(e){holder.textContent='Вложение доступно в чате бота.'}
}
function display(r){
 key=r.key;Object.assign(info,r);
 if(r.view==='home'&&r.blocks.length===1){const first=r.blocks[0].text.split('The Calligrapher')[0].trim();if(first){show('Студия');page.append(el('p',first),btn('Вернуться на главную','home','primary'))}else panel.close();return}
 show(titles[r.mode]||'Студия');
 for(const [i,b] of r.blocks.entries()){
 let message=b.text;
 const match=message.match(/^Шаг (\d+) из (\d+)/);
 if(match){const p=el('progress');p.value=+match[1];p.max=+match[2];page.append(p)}
 page.append(el('p',message,'text'));
 if(b.media)attachment(b.media);
 if(i===r.blocks.length-1)inputForm(r.mode);
 for(const row of b.buttons){
 let div=el('div',null,'row');
 for(let [label,a] of row){
 const primary=/Перейти к оплате|Подтвердить|Готово, продолжить|Я оплатил|Согласен|Оформить заказ/.test(label);
 label=label.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u,'').trim()||label;
 if(label==='←')label='Назад';if(label==='→')label='Далее';
 div.append(btn(label,a,primary?'primary':'choice'))}
 page.append(div)
 }
 }
}
async function server(a,body){
 const query=new URLSearchParams({action:a,key});
 const r=await (await request('/api/action?'+query,{method:'POST',body})).json();
 if(r.handoff){
    chosen='';key=r.key;Object.assign(info,r);
    const {status,order}=r.handoff;
    if(status==='closed'){display(r);return}
    const url=info.bot?'https://t.me/'+info.bot+'?start=pay_'+order:'';
    if(status==='sent'){
       show('Счёт в чате');
       page.append(el('p','Счёт по заказу №'+order+' отправлен в бот. После перевода нажмите «Я оплатил» и прикрепите чек в чате.'));
       if(url)page.append(btn('Открыть чат',url,'primary'));
       page.append(btn('Мои заказы','orders:0'));
       // Кнопка запуска находится в личном чате этого же бота.
       if(init&&tg?.close)tg.close();
    }else{
       show('Заказ №'+order+' сохранён');
       page.append(el('p','Не удалось подтвердить доставку счёта. Откройте чат и нажмите «Старт», если Telegram предложит. Если вы уже перевели деньги, повторно платить не нужно.'));
       if(url)page.append(btn('Получить счёт в боте',url,'primary'));
       page.append(btn('Повторить отправку','chatpay:'+order),btn('Мои заказы','orders:0'))
    }
    return
 }
 if(!r.registered&&r.blocks.some(b=>b.buttons.flat().some(v=>v[1]==='agree')))afterConsent=a;
 if(a==='agree'&&afterConsent){const next=afterConsent;afterConsent='';return server(next)}
 if(chosen&&r.mode==='kind'){
 const pick=r.blocks.flatMap(b=>b.buttons.flat()).find(b=>b[1].endsWith(':v:'+chosen));chosen='';
 if(pick){key=r.key;return server(pick[1])}}
 chosen='';display(r)
}
async function go(a,body){
 if(busy)return false;
 if(a==='home'){if(panel.open)panel.close();else scrollTo(0,0);return}
 if(a==='services'){panel.close();$('#services').scrollIntoView();return}
 if(a==='menu')return menu();
 if(a==='calc')return calculator();
 if(a.startsWith('https://t.me/')){link(a);if(init&&a.includes('?start=pay_'))tg?.close();return}
 if(a.startsWith('kind:')){chosen=a.split(':')[1];if(lastCalc)lastCalc.kind=chosen;a='start'}
 if(pagesMode){
  if(a==='price')return rateTable();
  if(a==='start'){calculator(true,chosen||'essay');chosen='';return}
  return toChat('studio_'+({'orders:0':'orders','gallery:0':'gallery',profile:'profile'}[a]||'contact'))
 }
 if(a==='price'&&(!live||!init))return rateTable();
 if(a==='contact'&&info.contact)return link(info.contact);
 if(!live)return preview(a);
 if(!init&&a==='start'){calculator(true,chosen||'essay');chosen='';return}
 if(!init)return login();
 busy=true;err.textContent='';page.classList.add('busy');panel.setAttribute('aria-busy','true');
 try{await server(a,body);return true}
 catch(e){if(!panel.open)show('Студия');
 if(a.endsWith(':confirm')||a.startsWith('chatpay:')){show('Проверьте заказ');page.append(el('p','Проверьте сообщения бота и раздел «Мои заказы». Если заказ уже создан, откройте его, чтобы получить счёт повторно.'),btn('Мои заказы','orders:0','primary'))}
 err.textContent=e.message;err.scrollIntoView({block:'nearest'});return false}
 finally{busy=false;page.classList.remove('busy');panel.removeAttribute('aria-busy')}
}
document.addEventListener('click',ev=>{let b=ev.target.closest('button[data-go]');if(b)go(b.dataset.go)});
panel.onclose=()=>{resetUrls();tg?.BackButton?.hide();chosen='';afterConsent=''};
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}});
services();
async function boot(){
 if(!live){$('#state').textContent='Демоверсия · заказы и платежи не отправляются';return}
 if(pagesMode){
  if(/^[A-Za-z0-9_]{5,32}$/.test(pageBot))info.bot=pageBot;
  else notice('Для заказа откройте студию через /start в Telegram.');
  $('#state').textContent='Предварительные цены. Итоговый счёт и загрузка файлов — в чате бота.';
  return
 }
 if(!tg&&!init){
  for(let i=0;i<20&&!tg;i++)await new Promise(r=>setTimeout(r,100));
 }
 if(!tg&&!init&&location.hash.includes('tgWebApp'))notice('Telegram не передал данные. Закройте окно и откройте студию через /start.');
 try{Object.assign(info,await (await request('/api/config')).json());services();
 if(init){Object.assign(info,await (await request('/api/action?open=1',{method:'POST'})).json());$('#admin').hidden=!info.admin;
 if(info.admin){const b=btn('Управление','admin','');$('nav').append(b)}
 if(!info.registered)await go('profile')}
 }catch(e){notice('Не удалось загрузить студию. Откройте новую кнопку через /start. '+e.message);$('#state').textContent='Повторно откройте студию в Telegram. '+e.message}
}
boot()
