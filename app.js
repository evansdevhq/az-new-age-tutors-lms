(function(){
"use strict";
var store={
  get:function(k,d){try{var v=localStorage.getItem("az_"+k);return v?JSON.parse(v):d;}catch(e){return d;}},
  set:function(k,v){try{localStorage.setItem("az_"+k,JSON.stringify(v));}catch(e){}}
};
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function showStatus(el,msg,cls){if(!el)return;el.textContent=msg;el.className="status show "+(cls||"ok");}

/* Active nav */
var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
$$("nav a").forEach(function(a){
  var href=(a.getAttribute("href")||"").toLowerCase();
  if(href===page||(page===""&&href==="index.html"))a.classList.add("active");
});

/* Admin: approve enrolments */
var approved=store.get("approved",[]);
$$(".approve-btn").forEach(function(btn){
  var name=btn.getAttribute("data-name");
  function mark(){
    btn.textContent="Approved ✓";btn.disabled=true;
    var row=btn.closest("tr")||btn.closest("li");
    if(row){var p=row.querySelector(".pill");if(p){p.textContent="Approved";p.className="pill ok";}}
  }
  if(approved.indexOf(name)>-1)mark();
  btn.addEventListener("click",function(){
    if(approved.indexOf(name)===-1){approved.push(name);store.set("approved",approved);}
    mark();
    var c=$("#waiting-count");
    if(c){var left=$$(".approve-btn:not(:disabled)").length;c.textContent=left;}
    showStatus($("#admin-status"),name+" approved and added to the learner list. The parent can now be matched with a tutor.");
  });
});

/* Admin: tutor matching */
$$(".match-select").forEach(function(sel){
  var learner=sel.getAttribute("data-learner");
  var saved=store.get("matches",{});
  if(saved[learner])sel.value=saved[learner];
  var out=sel.parentNode.querySelector(".match-out");
  function render(){if(out)out.textContent=sel.value?("Matched with "+sel.value):"Not matched yet";}
  render();
  sel.addEventListener("change",function(){
    var m=store.get("matches",{});m[learner]=sel.value;store.set("matches",m);render();
    if(sel.value)showStatus($("#admin-status"),learner+" matched with "+sel.value+".");
  });
});

/* Admin: announcement */
var annForm=$("#announce-form");
if(annForm){
  var annList=$("#announce-list");
  store.get("announcements",[]).forEach(function(t){
    var li=document.createElement("li");li.innerHTML="<div class='grow'><b></b><small>Announcement</small></div>";
    li.querySelector("b").textContent=t;annList.insertBefore(li,annList.firstChild);
  });
  annForm.addEventListener("submit",function(e){
    e.preventDefault();
    var t=$("#announce-text").value.trim();if(!t)return;
    var arr=store.get("announcements",[]);arr.unshift(t);store.set("announcements",arr);
    var li=document.createElement("li");li.innerHTML="<div class='grow'><b></b><small>Just now</small></div>";
    li.querySelector("b").textContent=t;annList.insertBefore(li,annList.firstChild);
    $("#announce-text").value="";
    showStatus($("#announce-status"),"Announcement posted to parents, tutors and students.");
  });
}

/* Tutor: mark lessons complete */
var done=store.get("lessons_done",[]);
$$(".complete-btn").forEach(function(btn){
  var id=btn.getAttribute("data-id");
  function mark(){btn.textContent="Completed ✓";btn.disabled=true;
    var li=btn.closest("li");if(li){var p=li.querySelector(".pill");if(p){p.textContent="Done";p.className="pill ok";}}}
  if(done.indexOf(id)>-1)mark();
  btn.addEventListener("click",function(){
    if(done.indexOf(id)===-1){done.push(id);store.set("lessons_done",done);}
    mark();showStatus($("#tutor-status"),"Lesson marked complete. The parent can see this in their portal.");
  });
});

/* Tutor: set homework (student page reads it) */
var hwForm=$("#homework-form");
if(hwForm){
  hwForm.addEventListener("submit",function(e){
    e.preventDefault();
    var title=$("#hw-title").value.trim(),subj=$("#hw-subject").value,due=$("#hw-due").value;
    if(!title)return;
    var arr=store.get("homework_set",[]);
    arr.unshift({title:title,subject:subj,due:due||"This week"});
    store.set("homework_set",arr);
    var li=document.createElement("li");
    li.innerHTML="<div class='grow'><b></b><small></small></div><span class='pill wait'>Set</span>";
    li.querySelector("b").textContent=title;
    li.querySelector("small").textContent=subj+" · Due "+(due||"this week");
    var list=$("#hw-set-list");list.insertBefore(li,list.firstChild);
    hwForm.reset();
    showStatus($("#hw-status"),"Homework set. It now appears on the student page.");
  });
  store.get("homework_set",[]).forEach(function(h){
    var li=document.createElement("li");
    li.innerHTML="<div class='grow'><b></b><small></small></div><span class='pill wait'>Set</span>";
    li.querySelector("b").textContent=h.title;
    li.querySelector("small").textContent=h.subject+" · Due "+h.due;
    $("#hw-set-list").appendChild(li);
  });
}

/* Tutor: progress report */
var repForm=$("#report-form");
if(repForm){
  repForm.addEventListener("submit",function(e){
    e.preventDefault();
    var learner=$("#rep-learner").value,text=$("#rep-text").value.trim();
    if(!text)return;
    var arr=store.get("reports",[]);arr.unshift({learner:learner,text:text});store.set("reports",arr);
    repForm.reset();
    showStatus($("#rep-status"),"Progress report for "+learner+" saved. The parent can read it in their portal.");
  });
}

/* Student: tutor-set homework appears here */
var stuHw=$("#student-homework");
if(stuHw){
  store.get("homework_set",[]).forEach(function(h,i){
    var li=document.createElement("li");
    li.innerHTML="<div class='grow'><b></b><small></small></div><button class='btn small navy submit-hw' data-id='set-"+i+"'>Submit</button>";
    li.querySelector("b").textContent=h.title;
    li.querySelector("small").textContent=h.subject+" · Due "+h.due+" · Set by your tutor";
    stuHw.insertBefore(li,stuHw.firstChild);
  });
}
/* Student: submit homework */
var submitted=store.get("homework_submitted",[]);
$$(".submit-hw").forEach(function(btn){
  var id=btn.getAttribute("data-id");
  function mark(){btn.textContent="Submitted ✓";btn.disabled=true;}
  if(submitted.indexOf(id)>-1)mark();
  btn.addEventListener("click",function(){
    if(submitted.indexOf(id)===-1){submitted.push(id);store.set("homework_submitted",submitted);}
    mark();showStatus($("#student-status"),"Homework submitted. Well done — your tutor will mark it and update your progress.");
  });
});
var scoreEl=$("#last-quiz-score");
if(scoreEl){var s=store.get("quiz_score",null);if(s)scoreEl.textContent=s;}

/* Programmes: search + filter */
var search=$("#prog-search"),filter=$("#prog-filter");
if(search&&filter){
  function apply(){
    var q=search.value.toLowerCase(),cat=filter.value,shown=0;
    $$(".prog-card").forEach(function(card){
      var ok=(card.textContent.toLowerCase().indexOf(q)>-1)&&(cat==="all"||card.getAttribute("data-cat")===cat);
      card.style.display=ok?"":"none";if(ok)shown++;
    });
    var none=$("#prog-none");if(none)none.style.display=shown?"none":"block";
  }
  search.addEventListener("input",apply);filter.addEventListener("change",apply);
}

/* Lesson page by subject */
var lessonRoot=$("#lesson-root");
if(lessonRoot){
  var LESSONS={
    maths:{title:"Mathematics — Fractions of a Quantity",level:"Primary 5 · JSS 1 foundation",
      intro:"A fraction of a quantity means sharing the quantity into equal parts, then taking some of those parts. The bottom number (denominator) tells you how many equal parts to share into. The top number (numerator) tells you how many parts to take.",
      worked:"<b>Worked example:</b> Find 3/4 of 48.<br>Step 1 — Share 48 into 4 equal parts: 48 ÷ 4 = 12.<br>Step 2 — Take 3 parts: 12 × 3 = <b>36</b>.<br>So 3/4 of 48 = 36.",
      points:["Divide by the denominator first.","Then multiply by the numerator.","Check: your answer should be smaller than the starting quantity when the fraction is less than 1."],
      practice:"Try it: What is 2/5 of 35? (Answer: 35 ÷ 5 = 7, then 7 × 2 = 14.)"},
    english:{title:"English — Parts of Speech",level:"Primary 6 · JSS 1 foundation",
      intro:"Every word in a sentence does a job. Nouns name people, places and things. Verbs show action. Adjectives describe nouns. Adverbs describe verbs and often end in -ly.",
      worked:"<b>Worked example:</b> “The clever girl answered quickly.”<br>girl = noun · clever = adjective · answered = verb · quickly = adverb.",
      points:["Find the verb first — it is the action word.","Ask “who or what?” to find the noun.","Words that describe the noun are adjectives."],
      practice:"Try it: In “The tall boy ran home”, name the adjective and the verb. (Answer: tall = adjective, ran = verb.)"},
    science:{title:"Science — States of Matter",level:"Primary 5 · JSS 1 foundation",
      intro:"Matter exists as solid, liquid or gas. Solids keep their shape. Liquids flow and take the shape of their container. Gases spread out to fill all the space available. Heating and cooling can change matter from one state to another.",
      worked:"<b>Worked example:</b> Ice (solid) melts into water (liquid) when heated. Water boils into steam (gas). Cooling steam condenses it back to water, and freezing turns water back to ice.",
      points:["Melting: solid → liquid.","Evaporation/boiling: liquid → gas.","Condensation: gas → liquid. Freezing: liquid → solid."],
      practice:"Try it: Wet clothes dry on a line. Which change is happening? (Answer: evaporation — liquid water becomes water vapour.)"},
    french:{title:"French — Greetings and Introductions",level:"Beginner · All ages",
      intro:"French greetings change with the time of day and how well you know the person. Bonjour is used in the morning and afternoon. Bonsoir is used in the evening. To introduce yourself, say: Je m'appelle… (My name is…).",
      worked:"<b>Worked example:</b><br>— Bonjour ! Comment t'appelles-tu ? (Hello! What is your name?)<br>— Je m'appelle Amara. Et toi ? (My name is Amara. And you?)<br>— Je m'appelle Chidi. Enchanté ! (Pleased to meet you!)",
      points:["Bonjour = good morning / hello (daytime).","Merci = thank you. S'il vous plaît = please.","Comment ça va ? = How are you? — Ça va bien, merci."],
      practice:"Try it: How do you say “My name is…” in French? (Answer: Je m'appelle…)"},
    coding:{title:"Coding — What Is a Variable?",level:"Beginner · Ages 9+",
      intro:"A variable is a named box that stores a value your program can use and change. You give the box a name, put a value inside, and later read or update that value.",
      worked:"<b>Worked example (JavaScript):</b><br>let score = 0;<br>score = score + 10;<br>Now score holds <b>10</b>. The name stayed the same; the value inside changed.",
      points:["Use clear names: score, learnerName, totalPrice.","let creates a variable you can change.","= puts a value into the box; it does not mean “equals” in maths."],
      practice:"Try it: let age = 12; age = age + 1; What is age now? (Answer: 13.)"}
  };
  var params=new URLSearchParams(location.search);
  var key=(params.get("subject")||"maths").toLowerCase();
  if(!LESSONS[key])key="maths";
  var L=LESSONS[key];
  $$(".subject-tabs a").forEach(function(a){
    if(a.getAttribute("href")==="lesson.html?subject="+key)a.classList.add("active");
  });
  var html="<span class='tag'>"+L.level+"</span><h2 style='color:var(--navy);font-size:28px;margin-bottom:10px'>"+L.title+"</h2>"
    +"<p>"+L.intro+"</p><div class='worked'>"+L.worked+"</div><h3>Key points</h3><ul style='margin:0 0 6px 20px'>"
    +L.points.map(function(p){return "<li style='margin-bottom:6px'>"+p+"</li>";}).join("")
    +"</ul><h3>Practice</h3><p>"+L.practice+"</p>";
  lessonRoot.innerHTML=html;
  document.title=L.title+" · A-Z New Age Tutors";
}

/* Quiz */
var quizRoot=$("#quiz-root");
if(quizRoot){
  var QUESTIONS=[
    {q:"What is 3/4 of 20?",opts:["12","15","16","18"],a:1,why:"Share 20 into 4 parts: 20 ÷ 4 = 5. Take 3 parts: 5 × 3 = 15."},
    {q:"Which word is an adjective in “The tall boy ran home”?",opts:["boy","ran","tall","home"],a:2,why:"Tall describes the boy, so it is an adjective."},
    {q:"Ice melting into water is an example of…",opts:["Freezing","Condensation","Melting","Evaporation"],a:2,why:"A solid turning into a liquid when heated is melting."},
    {q:"How do you say “thank you” in French?",opts:["Bonjour","Merci","Bonsoir","Enchanté"],a:1,why:"Merci means thank you. Bonjour is a greeting."},
    {q:"In coding, let score = 5; score = score + 3; What is score now?",opts:["5","3","8","53"],a:2,why:"The variable starts at 5, then 3 is added, so it holds 8."},
    {q:"What is 2/5 of 35?",opts:["10","14","15","20"],a:1,why:"35 ÷ 5 = 7, then 7 × 2 = 14."}
  ];
  var idx=0,score=0,answered=false;
  function render(){
    answered=false;
    if(idx>=QUESTIONS.length){
      store.set("quiz_score",score+" / "+QUESTIONS.length);
      quizRoot.innerHTML="<div class='q-card' style='text-align:center'><p class='q-meta'>Quiz complete</p>"
        +"<p class='q-text'>You scored "+score+" out of "+QUESTIONS.length+"</p>"
        +"<p style='color:var(--mut);margin-bottom:20px'>"+(score===QUESTIONS.length?"Perfect score — excellent work!":score>=4?"Great work. Keep practising the ones you missed.":"Good effort. Revisit the lesson, then try again.")+"</p>"
        +"<button class='btn navy' id='quiz-restart'>Try again</button> "
        +"<a class='btn' href='student.html'>Back to Student Portal</a></div>";
      $("#quiz-restart").addEventListener("click",function(){idx=0;score=0;render();});
      return;
    }
    var item=QUESTIONS[idx];
    var letters=["A","B","C","D"];
    quizRoot.innerHTML="<div class='q-card'><p class='q-meta'>Question "+(idx+1)+" of "+QUESTIONS.length+" · Score "+score+"</p>"
      +"<p class='q-text'>"+item.q+"</p><div id='quiz-opts'>"
      +item.opts.map(function(o,i){return "<button class='opt' data-i='"+i+"'>"+letters[i]+". "+o+"</button>";}).join("")
      +"</div><div class='explain' id='quiz-why'></div>"
      +"<button class='btn navy' id='quiz-next' style='display:none'>"+(idx===QUESTIONS.length-1?"See my score":"Next question →")+"</button></div>";
    $$("#quiz-opts .opt").forEach(function(btn){
      btn.addEventListener("click",function(){
        if(answered)return;answered=true;
        var pick=parseInt(btn.getAttribute("data-i"),10);
        $$("#quiz-opts .opt").forEach(function(b,i){
          if(i===item.a)b.classList.add("correct");
          else if(i===pick)b.classList.add("wrong");
          b.disabled=true;
        });
        if(pick===item.a)score++;
        var why=$("#quiz-why");
        why.textContent=(pick===item.a?"Correct! ":"Not quite. ")+item.why;
        why.classList.add("show");
        var next=$("#quiz-next");next.style.display="inline-flex";
        next.addEventListener("click",function(){idx++;render();window.scrollTo(0,0);});
      });
    });
  }
  render();
}

/* Spelling Bee practice */
var spellRoot=$("#spell-root");
if(spellRoot){
  var WORDS=[
    {w:"confidence",hint:"Believing in yourself."},
    {w:"brilliant",hint:"Very bright or very clever."},
    {w:"journey",hint:"Travelling from one place to another."},
    {w:"knowledge",hint:"What you learn and understand."},
    {w:"courage",hint:"Being brave when something is hard."},
    {w:"rhythm",hint:"A regular pattern of beats in music."}
  ];
  var si=0,sscore=0;
  function renderSpell(){
    if(si>=WORDS.length){
      spellRoot.innerHTML="<p class='q-text'>Practice complete — "+sscore+" of "+WORDS.length+" correct</p>"
        +"<button class='btn navy' id='spell-restart'>Practise again</button>";
      $("#spell-restart").addEventListener("click",function(){si=0;sscore=0;renderSpell();});
      return;
    }
    var item=WORDS[si];
    spellRoot.innerHTML="<p class='q-meta'>Word "+(si+1)+" of "+WORDS.length+" · Score "+sscore+"</p>"
      +"<p style='margin:12px 0'><button class='btn small navy' id='spell-hear'>🔊 Hear the word</button></p>"
      +"<p style='color:var(--mut)'>Hint: "+item.hint+"</p>"
      +"<label for='spell-input'>Type the spelling</label>"
      +"<input id='spell-input' autocomplete='off' autocapitalize='none'>"
      +"<p style='margin-top:16px'><button class='btn' id='spell-check'>Check spelling</button></p>"
      +"<div class='status' id='spell-status'></div>"
      +"<p style='margin-top:14px'><button class='btn small navy' id='spell-next' style='display:none'>Next word →</button></p>";
    $("#spell-hear").addEventListener("click",function(){
      try{var u=new SpeechSynthesisUtterance(item.w);u.rate=0.85;speechSynthesis.speak(u);}catch(e){}
    });
    function check(){
      var val=$("#spell-input").value.trim().toLowerCase();
      var st=$("#spell-status");
      if(val===item.w){sscore++;showStatus(st,"Correct! “"+item.w+"” — well spelled.");}
      else{showStatus(st,"Not quite. The correct spelling is “"+item.w+"”.","info");}
      $("#spell-check").disabled=true;$("#spell-input").disabled=true;
      var nx=$("#spell-next");nx.style.display="inline-flex";
      nx.addEventListener("click",function(){si++;renderSpell();});
    }
    $("#spell-check").addEventListener("click",check);
    $("#spell-input").addEventListener("keydown",function(e){if(e.key==="Enter")check();});
  }
  renderSpell();
}

/* WhatsApp form composers (enrol + spelling bee registration) */
function waComposer(formId,btnId,build){
  var form=$(formId),btn=$(btnId);
  if(!form||!btn)return;
  function update(){
    var msg=build();
    btn.href="https://wa.me/2348092574598?text="+encodeURIComponent(msg);
  }
  form.addEventListener("input",update);form.addEventListener("change",update);update();
}
waComposer("#enrol-form","#enrol-wa",function(){
  var v=function(id){var el=$(id);return el?el.value.trim():"";};
  return "Hello A-Z New Age Tutors, I would like to enrol / book a free consultation.\n"
    +"Parent name: "+(v("#en-parent")||"-")+"\n"
    +"Learner name: "+(v("#en-learner")||"-")+"\n"
    +"Class / level: "+(v("#en-class")||"-")+"\n"
    +"Programme: "+(v("#en-programme")||"-")+"\n"
    +"Location: "+(v("#en-location")||"-")+"\n"
    +"Preferred mode: "+(v("#en-mode")||"-")+"\n"
    +"Message: "+(v("#en-message")||"-");
});
waComposer("#bee-form","#bee-wa",function(){
  var v=function(id){var el=$(id);return el?el.value.trim():"";};
  return "Hello A-Z New Age Tutors, I would like to register for the Spelling Bee Competition.\n"
    +"Learner name: "+(v("#bee-learner")||"-")+"\n"
    +"Class / level: "+(v("#bee-class")||"-")+"\n"
    +"School: "+(v("#bee-school")||"-")+"\n"
    +"Parent phone: "+(v("#bee-phone")||"-");
});

/* Home animation: rotating words, count-up, scroll reveal (tap-safe) */
var reduceMotion=false;
try{reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){}
var rot=$("#rotate-word");
if(rot&&!reduceMotion){
  var words=["Mathematics","English","Coding","WAEC & JAMB","French","Spelling Bee"];
  var wi=0,ci=words[0].length,deleting=true;
  (function type(){
    var word=words[wi];
    if(deleting){ci--;if(ci<=0){ci=0;deleting=false;wi=(wi+1)%words.length;word=words[wi];}}
    else{ci++;if(ci>=word.length){ci=word.length;deleting=true;rot.textContent=word;setTimeout(type,1700);return;}}
    rot.textContent=word.slice(0,ci);
    setTimeout(type,deleting?42:78);
  })();
}
function countUp(el){
  var target=parseInt(el.getAttribute("data-count"),10)||0;
  if(reduceMotion){el.textContent=target;return;}
  var start=null;
  function step(ts){
    if(!start)start=ts;
    var p=Math.min((ts-start)/1200,1);
    el.textContent=Math.round(target*(1-Math.pow(1-p,3)));
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
var revealEls=$$(".reveal");
if("IntersectionObserver" in window&&!reduceMotion){
  revealEls.forEach(function(el){el.classList.add("will-reveal");});
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add("revealed");io.unobserve(en.target);}
    });
  },{threshold:0.12});
  revealEls.forEach(function(el){io.observe(el);});
  var cio=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){countUp(en.target);cio.unobserve(en.target);}
    });
  },{threshold:0.4});
  $$(".count").forEach(function(el){cio.observe(el);});
}else{
  $$(".count").forEach(function(el){el.textContent=el.getAttribute("data-count");});
}
})();
