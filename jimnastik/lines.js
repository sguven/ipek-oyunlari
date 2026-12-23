/* everything the game says. The Turkish sentences are recorded: tools/ses-uret.py jimnastik (see allLines at the end) */
'use strict';
(function(){
const up=s=>s[0].toLocaleUpperCase('tr')+s.slice(1),upE=s=>s[0].toUpperCase()+s.slice(1);
const NTR=['bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki','on üç','on dört','on beş','on altı','on yedi','on sekiz','on dokuz','yirmi'];
const NEN=['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const T={
tr:{title:"İpek'in Jimnastik Salonu",games:'Oyunlar',soundOn:'Ses açık',soundOff:'Ses kapalı',stars:'Yıldızlar',home:'Salona dön',replay:'Tekrar dinle',go:'Devam',again:'Bir daha',map:'İstasyonlar',jump:'Zıpla',hold:'Basılı tut',
  sta:{warm:'Isınma',mat:'Minderler',beam:'Denge',tramp:'Trambolin',stretch:'Esneme',ribbon:'Kurdele',show:'Gösteri',free:'Benim Gösterim'},
  hello:'Merhaba İpek! Ben Koç Bade. Jimnastik salonuna hoş geldin!',pick:'Bir resme dokun, başlayalım!',
  mv:{tiptoe:['parmak ucu duruşu','Topuklarını kaldır, kollarını yukarı uzat. Upuzun ol!'],
    star:['yıldız sıçraması','Yukarı zıpla, kollarını ve bacaklarını yıldız gibi aç!'],
    roll:['öne takla','Çömel, ellerini yere koy. Çeneni göğsüne yapıştır ve top gibi yuvarlan!'],
    flamingo:['flamingo duruşu','Kollarını yana aç, bir ayağını kaldır. Tek ayak üstünde dur!'],
    plane:['uçak duruşu','Öne eğil, bir bacağını arkaya uzat. Kolların uçağın kanatları olsun!'],
    tuck:['toplu sıçrama','Yukarı zıpla, dizlerini karnına çek. Havada küçücük bir top ol!'],
    butterfly:['kelebek oturuşu','Yere otur, ayaklarının altını birleştir. Dizlerini kelebek kanadı gibi çırp!'],
    table:['masa duruşu','Yere otur, ellerini arkana koy. Karnını yukarı kaldır, dümdüz bir masa ol!'],
    cat:['kedi duruşu','Ellerini ve dizlerini yere koy. Sırtını benim gibi yuvarla, sonra düzelt!'],
    spin:['parmak ucunda dönüş','Kollarını yukarı kaldır, parmak ucunda bir tur dön!'],
    wheel:['çember hareketi','Ellerini sırayla yere koy, bacaklarını havada aç. Tekerlek gibi dön!'],
    salute:['jimnastikçi selamı','Dimdik dur, kollarını yukarı kaldır ve gülümse!']},
  name:n=>`${up(n)}!`,learn:'Yeni bir hareket öğrenelim. İyi izle!',remind:'Hareketimizi hatırlayalım.',
  youHold:'Şimdi sıra sende! Ayağa kalk, birlikte beşe kadar sayalım.',youDo:'Şimdi sıra sende! Yerde, benimle birlikte say ve yap.',
  adult:'Bu hareketi yumuşak bir minderde, bir büyüğünle birlikte yap. Şimdi birlikte sayalım!',
  num:n=>`${up(n)}!`,press:'Hazırsan yeşil düğmeye bas.',
  good:['Aferin sana!','Harika!','Çok güzel!','Süpersin İpek!'],
  partIntro:'Isındık! Şimdi vücudumuzu tanıyalım.',
  part:{head:['Baş nerede? Başa dokun.','Evet, bu baş!','Sen de kendi başını tut.','Bu baş.'],shoulder:['Omuz nerede? Omza dokun.','Evet, bu omuz!','Sen de omuzlarını salla.','Bu omuz.'],hand:['El nerede? Ele dokun.','Evet, bu el!','Sen de ellerini çırp.','Bu el.'],belly:['Karın nerede? Karna dokun.','Evet, bu karın!','Sen de karnına dokun.','Bu karın.'],knee:['Diz nerede? Dize dokun.','Evet, bu diz!','Sen de dizlerine dokun.','Bu diz.'],foot:['Ayak nerede? Ayağa dokun.','Evet, bu ayak!','Sen de ayağını yere vur.','Bu ayak.']},
  col:{red:'kırmızı',blue:'mavi',yellow:'sarı',green:'yeşil',purple:'mor',orange:'turuncu'},
  matIntro:'Şimdi renkli minderlerde yuvarlanalım.',matAsk:c=>`${up(c)} mindere yuvarlan!`,matOk:c=>`Evet, ${c} minder!`,matIs:c=>`Bu ${c} minder.`,matFirst:c=>`Önce ${c} mindere,`,matThen:c=>`sonra ${c} mindere yuvarlan!`,
  beamIntro:'Denge aletinde sayıları sırayla yürüyelim.',beamNext:'Sırada hangi sayı var?',numOk:n=>`Evet, ${n}!`,numIs:n=>`Bu ${n}.`,
  holdAsk:'Şimdi flamingo gibi duralım. Yeşil düğmeye bas ve hiç bırakma!',holdMore:'Bir daha bas ve tut.',holdOk:'Beşe kadar hiç düşmeden durdun!',land:'Harika bir iniş!',
  jumpAsk:n=>`Trambolinde ${n} kere zıpla!`,jumpOk:n=>`${up(n)} kere zıpladın!`,guessIntro:'Şimdi sen say. İyi izle!',guessAsk:'Kaç kere zıpladı?',guessOk:n=>`Evet, ${n} kere!`,recount:'Haydi birlikte sayalım.',
  poseIntro:'Şimdi duruşları bulalım.',poseAsk:n=>`${up(n)} hangisi?`,poseOk:n=>`Evet, ${n}!`,poseIs:n=>`Bu ${n}.`,shadowAsk:'Bu gölge hangi hareketin?',
  ribIntro:'Kurdeleyle şekil çizelim! Yıldızı parmağınla tut, çizgide yürüt.',
  shape:{circle:['Kurdeleyle bir daire çiz.','Harika, bir daire! Dairenin hiç köşesi yok.'],square:['Kurdeleyle bir kare çiz.','Harika, bir kare! Karenin dört kenarı var.'],tri:['Kurdeleyle bir üçgen çiz.','Harika, bir üçgen! Üçgenin üç kenarı var.'],heart:['Kurdeleyle bir kalp çiz.','Harika, bir kalp! Seni çok seviyoruz İpek.']},
  digAsk:n=>`Kurdeleyle ${n} rakamını çiz.`,digOk:n=>`Harika, ${n} yazdın!`,
  showIntro:'Büyük gösteri başlıyor! Hareketleri iyi izle, sonra sırayla göster.',ord:['Önce','Sonra','Sonra','En son'],last:'En son',watch:'İyi izle!',
  ask1:'Şimdi sen! İlk hareket hangisiydi?',ask2:'Sonra hangisi vardı?',ask3:'En son hangisi vardı?',rewatch:'Bir daha izleyelim.',medal:'Yaşasın! Altın madalya senin!',
  free:'Kendi gösterini hazırla! Hareketleri seç, sonra yeşil düğmeye bas.',locked:'Bu hareketi henüz öğrenmedik. Haydi öğrenelim!',freeEnd:'Muhteşem bir gösteri! Seyirciler seni alkışlıyor!',
  done:'Bir yıldız kazandın!'},
en:{title:"Ipek's Gym",games:'Games',soundOn:'Sound on',soundOff:'Sound off',stars:'Stars',home:'Back to the gym',replay:'Listen again',go:'Go on',again:'Again',map:'Stations',jump:'Jump',hold:'Press and hold',
  sta:{warm:'Warm-up',mat:'Mats',beam:'Balance',tramp:'Trampoline',stretch:'Stretching',ribbon:'Ribbon',show:'Big Show',free:'My Show'},
  hello:'Hi Ipek! I am Coach Bade. Welcome to the gym!',pick:"Tap a picture and let's start!",
  mv:{tiptoe:['tiptoe stand','Lift your heels and stretch your arms up. Be very tall!'],
    star:['star jump','Jump up and open your arms and legs like a star!'],
    roll:['forward roll','Squat down, hands on the floor. Chin on your chest, and roll like a ball!'],
    flamingo:['flamingo stand','Open your arms and lift one foot. Stand on one leg!'],
    plane:['airplane balance','Lean forward and stretch one leg back. Your arms are the wings!'],
    tuck:['tuck jump','Jump up and pull your knees to your tummy. Be a tiny ball in the air!'],
    butterfly:['butterfly stretch','Sit down and put your feet together. Flap your knees like butterfly wings!'],
    table:['table pose','Sit down, hands behind you. Lift your tummy up and be a flat table!'],
    cat:['cat stretch','Hands and knees on the floor. Make your back round like me, then flat!'],
    spin:['tiptoe spin','Lift your arms and turn all the way around on your toes!'],
    wheel:['cartwheel','Put your hands down one by one, legs open in the air. Turn like a wheel!'],
    salute:["gymnast's salute",'Stand straight, lift your arms and smile!']},
  name:n=>`${upE(n)}!`,learn:"Let's learn a new move. Watch closely!",remind:"Let's remember our move.",
  youHold:"Now it's your turn! Stand up and let's count to five together.",youDo:"Now it's your turn! On the floor, count and move with me.",
  adult:"Do this one on a soft mat, together with a grown-up. Now let's count together!",
  num:n=>`${upE(n)}!`,press:'Press the green button when you are ready.',
  good:['Great job!','Wonderful!','Very nice!','You are super, Ipek!'],
  partIntro:"We are warm! Now let's get to know our body.",
  part:{head:['Where is the head? Tap the head.','Yes, this is the head!','Now hold your own head.','This is the head.'],shoulder:['Where is the shoulder? Tap the shoulder.','Yes, this is the shoulder!','Now shake your shoulders.','This is the shoulder.'],hand:['Where is the hand? Tap the hand.','Yes, this is the hand!','Now clap your hands.','This is the hand.'],belly:['Where is the tummy? Tap the tummy.','Yes, this is the tummy!','Now touch your tummy.','This is the tummy.'],knee:['Where is the knee? Tap the knee.','Yes, this is the knee!','Now touch your knees.','This is the knee.'],foot:['Where is the foot? Tap the foot.','Yes, this is the foot!','Now stamp your foot.','This is the foot.']},
  col:{red:'red',blue:'blue',yellow:'yellow',green:'green',purple:'purple',orange:'orange'},
  matIntro:"Now let's roll on the colourful mats.",matAsk:c=>`Roll to the ${c} mat!`,matOk:c=>`Yes, the ${c} mat!`,matIs:c=>`This is the ${c} mat.`,matFirst:c=>`First to the ${c} mat,`,matThen:c=>`then roll to the ${c} mat!`,
  beamIntro:"Let's walk along the numbers on the balance beam.",beamNext:'Which number comes next?',numOk:n=>`Yes, ${n}!`,numIs:n=>`This is ${n}.`,
  holdAsk:"Now let's stand like a flamingo. Press the green button and don't let go!",holdMore:'Press and hold again.',holdOk:'You stood still all the way to five!',land:'What a landing!',
  jumpAsk:n=>`Jump ${n} times on the trampoline!`,jumpOk:n=>`You jumped ${n} times!`,guessIntro:'Now you count. Watch closely!',guessAsk:'How many jumps was that?',guessOk:n=>`Yes, ${n} times!`,recount:"Let's count together.",
  poseIntro:"Now let's find the poses.",poseAsk:n=>`Which one is the ${n}?`,poseOk:n=>`Yes, the ${n}!`,poseIs:n=>`This is the ${n}.`,shadowAsk:'Which move makes this shadow?',
  ribIntro:"Let's draw shapes with the ribbon! Hold the star with your finger and move along the line.",
  shape:{circle:['Draw a circle with the ribbon.','Wonderful, a circle! A circle has no corners.'],square:['Draw a square with the ribbon.','Wonderful, a square! A square has four sides.'],tri:['Draw a triangle with the ribbon.','Wonderful, a triangle! A triangle has three sides.'],heart:['Draw a heart with the ribbon.','Wonderful, a heart! We love you, Ipek.']},
  digAsk:n=>`Draw the number ${n} with the ribbon.`,digOk:n=>`Wonderful, you wrote ${n}!`,
  showIntro:'The big show is starting! Watch the moves, then show them in order.',ord:['First','Then','Then','Last'],last:'Last',watch:'Watch closely!',
  ask1:'Now you! Which move was first?',ask2:'Which one came next?',ask3:'Which one was last?',rewatch:"Let's watch again.",medal:'Hooray! The gold medal is yours!',
  free:'Make your own show! Choose the moves, then press the green button.',locked:"We haven't learned this move yet. Let's learn it!",freeEnd:'What a wonderful show! Everyone is clapping for you!',
  done:'You won a star!'}
};
T.tr.n=NTR;T.en.n=NEN;
function allLines(lang){
  const l=T[lang],o=[l.hello,l.pick,l.learn,l.remind,l.youHold,l.youDo,l.adult,l.press,...l.good,l.partIntro,l.matIntro,l.beamIntro,l.beamNext,l.holdAsk,l.holdMore,l.holdOk,l.land,l.guessIntro,l.guessAsk,l.recount,l.poseIntro,l.shadowAsk,l.ribIntro,l.showIntro,...l.ord,l.last,l.watch,l.ask1,l.ask2,l.ask3,l.rewatch,l.medal,l.free,l.locked,l.freeEnd,l.done];
  for(const [n,h] of Object.values(l.mv))o.push(l.name(n),h,l.poseAsk(n),l.poseOk(n),l.poseIs(n));
  for(const p of Object.values(l.part))o.push(...p);for(const s of Object.values(l.shape))o.push(...s);
  for(const c of Object.values(l.col))o.push(l.matAsk(c),l.matOk(c),l.matIs(c),l.matFirst(c),l.matThen(c));
  l.n.forEach((n,i)=>{o.push(l.num(n),l.numOk(n),l.numIs(n));if(i<10)o.push(l.jumpAsk(n),l.jumpOk(n),l.guessOk(n));if(i<9)o.push(l.digAsk(n),l.digOk(n))});
  return [...new Set(o)];
}
window.Lines={T,allLines};
if(typeof module!=="undefined")module.exports=window.Lines; /* for tools: node with global.window={} */
})();
