const bank = {
 Animals: 'owl:Bird that hoots|crab:Walks sideways on the beach|frog:Starts as a tadpole|zebra:Striped cousin of a horse|otter:Floats on its back|panda:Loves bamboo|dolphin:Clicks and whistles underwater|penguin:Bird in a tuxedo|elephant:Has a trunk',
 Space: 'sun:Our nearest star|moon:Causes ocean tides|mars:The red planet|earth:Our home planet|comet:An icy visitor with a tail|rocket:Launches into orbit|gravity:Keeps your feet on the ground|asteroid:Rock orbiting the sun|astronaut:Space traveler',
 Food: 'pie:Dessert with a crust|pear:Green fruit with a narrow top|corn:Yellow kernels on a cob|pizza:Cheesy slices|carrot:Orange root vegetable|banana:Fruit with a slippery peel|popcorn:Movie snack|pancake:Breakfast with syrup|pineapple:Tropical fruit with a spiky crown',
 Sports: 'bat:Swings at a baseball|goal:Where a soccer ball scores|puck:Slides on ice|tennis:Rackets and a yellow ball|soccer:Kick a ball into a net|skate:Glide on ice|baseball:Hit a home run|swimming:Race in a pool|football:Score a touchdown'
}
const $ = id => document.getElementById(id)
const words = Object.entries(bank).flatMap(([topic,list]) => {
 $('category').add(new Option(topic))
 return list.split('|').map(item => {
   const [word,hint] = item.split(':')
   return {topic,answer:word.toUpperCase(),hint}
 })
})
let hintShown, round, guessed, misses, wins=0, streak=0, best=0, muted=false, audio
try { [wins,best]=JSON.parse(localStorage.balloonStats) } catch {}
function beep(freq){
 if(muted || !window.AudioContext) return
 audio ??= new AudioContext()
 const tone=audio.createOscillator(), gain=audio.createGain()
 tone.frequency.value=freq
 gain.gain.value=.08
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.22)
 tone.connect(gain).connect(audio.destination)
 tone.start()
 tone.stop(audio.currentTime+.23)
}
$('sound').onclick=()=>{
 muted=!muted
 $('sound').textContent=muted?'🔇':'🔊'
 beep(500)
}
function solo(){
 const pool=words.filter(w=>
  (!$('category').selectedIndex || w.topic===$('category').value) &&
  (!$('level').selectedIndex || $('level').selectedIndex===(w.answer.length<=4?1:w.answer.length<=6?2:3)))
 const choices=pool.filter(w=>w!==round)
 start(choices[Math.floor(Math.random()*choices.length)])
}
function start(item){
 round=item
 hintShown=false
 guessed=new Set()
 misses=0
 $('keys').replaceChildren()
 for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
  const button=document.createElement('button')
  button.textContent=letter
  button.onclick=()=>guess(letter,button)
  $('keys').append(button)
 }
 $('help').hidden=!item.hint
 $('help').disabled=false
 $('topic').textContent=item.topic
 draw()
}
function guess(letter,button){
 if(!round || guessed.has(letter) || misses===6 || !$('again').hidden) return
 guessed.add(letter)
 button.disabled=true
 const hit=round.answer.includes(letter)
 if(hit) button.className='hit'
 else misses++
 draw()
 beep(!$('again').hidden && misses<6?880:hit?550:160)
}
function draw(){
 const won=[...round.answer].every(c=>guessed.has(c))
 const done=won || misses===6
 $('word').innerHTML=[...round.answer].map(c=>'<b>'+(done||guessed.has(c)?c:'')+'</b>').join('')
 $('strings').innerHTML=['#ff5576','#ffd447','#55e29c','#ae82ff','#ff924a','#ff67b5'].slice(misses)
 .map((color,i,all)=>'<i style="--c:'+color+';transform:rotate('+((i-(all.length-1)/2)*24)+'deg)"></i>').join('')
 $('keys').style.display=done?'none':'flex'
 $('again').hidden=!done
 $('help').disabled=done
 $('message').textContent=won?'🎉 You got it! Streak · '+(streak+1):done?'Good try! The word was '+round.answer:
 (6-misses)+' 🎈 left'+(hintShown?' · '+round.hint:' · Guess a letter')
 if(won){
  wins++
  best=Math.max(best,++streak)
  try {localStorage.balloonStats=JSON.stringify([wins,best])} catch {}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('word').animate([{transform:'scale(.85)'},{transform:'scale(1)'}],400)
 } else if(done) streak=0
 $('score').textContent='🏆 '+wins+' · Best '+best
}
$('help').onclick=()=>{hintShown=true; draw()}
$('menu').onclick=()=>$('settings').showModal()
$('close').onclick=()=>$('settings').close()
$('settings').onclose=()=>{$('secret').value=$('clue').value=''}
$('mode').onchange=()=>{
 const pair=$('mode').selectedIndex===1
 $('solo').hidden=pair
 $('pair').hidden=!pair
 $('secret').disabled=!pair
 $('secret').required=pair
}
$('mode').onchange()
$('setup').onsubmit=e=>{
 e.preventDefault()
 const answer=$('secret').value.toUpperCase(), hint=$('clue').value.trim()
 $('settings').close()
 if(!$('mode').selectedIndex) return solo()
 start({answer,hint,topic:'Pass and play'})
 $('pass').showModal()
}
$('ready').onclick=()=>$('pass').close()
$('again').onclick=()=>round.topic==='Pass and play'?$('menu').onclick():solo()
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||!/^[a-z]$/i.test(e.key)) return
 $('keys').children[e.key.toUpperCase().charCodeAt(0)-65].click()
}
solo()
if('serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('./sw.js')
