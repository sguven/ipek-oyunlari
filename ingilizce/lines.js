/* every sentence of the game, by id. tr / en: the helper's words in the chosen language. ing: Koko's words, always English.
   A changed Turkish sentence needs a new clip: tools/ses-anne.py ingilizce "Cümle."
   A changed English one: SES_LANG=en python3 tools/ses-uret.py ingilizce "Sentence."  (single words were recorded slower: "@-20%|Cat!") */
const TOPICS={ /* the words of each place, in the order they are met */
  hayvan:['cat','dog','cow','sheep','frog'],
  renk:['red','blue','yellow','green','pink'],
  yemek:['apple','banana','milk','bread','egg'],
  beden:['eyes','nose','mouth','ears','hands'],
  hareket:['jump','run','dance','sleep','clap'],
  sayi:['one','two','three','four','five']
};
const LINES={
tr:{
  hello:'Merhaba İpek! Bu benim arkadaşım Koko. Koko sadece İngilizce konuşuyor.',
  hello2:'Haydi, Koko ile İngilizce konuşalım!',
  menu:'Nereye gitmek istersin? Bir resme dokun!',
  t_hayvan:'Hayvanlara dokun, Koko sana adlarını söylesin!',
  t_renk:'Balonlara dokun, Koko sana renkleri söylesin!',
  t_yemek:'Yiyeceklere dokun, Koko sana adlarını söylesin!',
  t_beden:'Ayıcığın yüzüne ve ellerine dokun, Koko sana adlarını söylesin!',
  t_hareket:'Resimlere dokun, tavşan sana göstersin!',
  t_sayi:'Haydi ördekleri birlikte sayalım! Ördeklere dokun!',
  listen:'Şimdi Koko soracak. İyi dinle ve bul!',
  sound:'Bir hayvan saklandı! Bu ses kimden geliyor?',
  pop:'Koko bir balon istiyor. İyi dinle ve patlat!',
  paint:'Haydi tırtılı boyayalım! Koko hangi rengi istiyor?',
  feed:'Koko çok acıktı! Ne istediğini dinle ve ona ver.',
  touch:'Koko nereye dokunmanı istiyor? İyi dinle!',
  act:'Koko söylesin, tavşan yapsın! Doğru resmi bul.',
  candle:'Haydi pastaya mum dikelim! Koko kaç tane istiyor?',
  you:'Şimdi sıra sende İpek! Koko ne derse sen de yap!',
  echo:'Şimdi sıra sende İpek! Koko söylesin, sen de arkasından söyle!',
  star:'Aferin İpek! Bir yıldız kazandın!',
  party:'Bugün Koko’nun doğum günü! Bakalım hangi hediyeleri istiyor?',
  end:'Harikasın İpek! Koko seninle İngilizce konuşmaya bayıldı!'
},
en:{
  hello:'Hi Ipek! This is my friend Coco. Coco speaks English.',
  hello2:"Let's speak English with Coco!",
  menu:'Where do you want to go? Tap a picture!',
  t_hayvan:'Tap the animals and hear their names!',
  t_renk:'Tap the balloons and hear the colors!',
  t_yemek:'Tap the food and hear the names!',
  t_beden:"Tap the bear's face and hands and hear the names!",
  t_hareket:'Tap the pictures and the rabbit will show you!',
  t_sayi:"Let's count the ducks together! Tap the ducks!",
  listen:'Now Coco will ask. Listen and find it!',
  sound:'An animal is hiding! Who makes this sound?',
  pop:'Coco wants a balloon. Listen and pop it!',
  paint:"Let's paint the caterpillar! Which color does Coco want?",
  feed:'Coco is very hungry! Listen and give Coco the food.',
  touch:'Where should you touch? Listen to Coco!',
  act:'Coco says it, the rabbit does it! Find the right picture.',
  candle:"Let's put candles on the cake! How many does Coco want?",
  you:"Now it's your turn, Ipek! Do what Coco says!",
  echo:"Now it's your turn, Ipek! Say it after Coco!",
  star:'Great job, Ipek! You got a star!',
  party:"It's Coco's birthday! Which presents does Coco want?",
  end:'You are wonderful, Ipek! Coco loved speaking English with you!'
},
ing:{
  hi:"Hello, Ipek! I'm Coco!",yes1:'Yes!',yes2:"That's right!",yes3:'Good job!',yes4:'Well done!',
  yum:'Yum, yum! Thank you!',thanks:'Wow! Thank you!',bye:'Thank you, Ipek! Bye-bye!',birthday:'Happy birthday to me!'
}};
/* Koko's sentences for every word. w_: the word, is_: naming it, q_: asking for it, plus me_ (do it yourself), f_ and c_ */
(()=>{const cap=w=>w[0].toUpperCase()+w.slice(1),L=LINES.ing,add=(p,w,t)=>{L[p+'_'+w]=t};
  for(const ws of Object.values(TOPICS))for(const w of ws)add('w',w,cap(w)+'!');
  for(const w of TOPICS.hayvan){add('is',w,`It's a ${w}!`);add('q',w,`Where is the ${w}?`)}
  for(const w of TOPICS.renk){add('is',w,`It's ${w}!`);add('q',w,`Can you find ${w}?`);add('p',w,`Pop the ${w} balloon!`)}
  for(const w of TOPICS.yemek){const a={apple:'an apple',egg:'an egg',banana:'a banana'}[w]||w;add('is',w,`It's ${a}!`);add('q',w,`Can I have ${a}, please?`)}
  for(const w of TOPICS.beden){const s=/s$/.test(w);add('is',w,s?`These are the ${w}!`:`This is the ${w}!`);add('q',w,`Touch the ${w}!`);add('me',w,`Touch your ${w}!`)}
  for(const [w,ing] of [['jump','jumping'],['run','running'],['dance','dancing'],['sleep','sleeping'],['clap','clapping']]){add('is',w,`The rabbit is ${ing}!`);add('q',w,`Let's ${w}!`)}
  for(const w of TOPICS.sayi){add('is',w,`That's ${w}!`);add('q',w,`Can you find ${w}?`);add('c',w,`${cap(w)} candle${w==='one'?'':'s'}, please!`)}
})();
