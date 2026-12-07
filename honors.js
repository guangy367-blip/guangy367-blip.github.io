(() => {
  "use strict";
  const root=document.getElementById("honors");
  if(!root) return;
  const scriptRoot=new URL(".",document.currentScript?.src || location.href);
  function loadIfNeeded(test,src) {
    if(test()) return Promise.resolve();
    return new Promise(resolve=>{
      const el=document.createElement("script");el.src=new URL(src,scriptRoot).href;
      el.onload=el.onerror=resolve;document.head.append(el);
    });
  }
  let openRequested=location.hash==="#honor-records", showAll=null;
  window.addEventListener("open-honors",()=>{
    openRequested=true;if(showAll) showAll(true);
    root.scrollIntoView({behavior:"instant"});
  });
  // The paired sheets are lazy-loaded. The full archive viewer opens on demand.
  Promise.all([loadIfNeeded(()=>Array.isArray(window.designHonorRecords),"honors-data.js"),
    loadIfNeeded(()=>Array.isArray(window.designCertificates),"honors-certs.js")]).then(init);

function addAwardPairs(container, certificates, openScan) {
    const pairs = [
      {id:"monkey-traffic", name:"猴来猴往", title:"第九届中华设计奖", work:"猴来猴往 MONKEY TRAFFIC"},
      {id:"elephant", name:"盲人摸象", title:"台湾国际学生创意设计大赛", work:"Blind Men and an Elephant"}
    ].map(entry => ({...entry, cert:certificates.find(cert => cert.work === entry.work)}))
     .filter(entry => entry.cert);
    if (!pairs.length) { container.hidden = true; return; }

    container.innerHTML = '<div class="award-copy"><p class="award-year"></p><p class="award-rank"></p><p class="award-event"></p><div class="award-select" role="group" aria-label="选看获奖作品"></div></div><div class="award-spread"><a class="award-leaf"><span class="award-paper"><img loading="lazy" decoding="async" draggable="false" alt=""></span><span class="award-caption">看作品展板 <i aria-hidden="true">↗</i></span></a><button class="award-leaf" type="button" aria-haspopup="dialog"><span class="award-paper"><img loading="lazy" decoding="async" draggable="false" alt=""></span><span class="award-caption">读获奖证书 <i aria-hidden="true">↗</i></span></button></div>';
    const buttons = container.querySelector(".award-select");
    const art = container.querySelector("a.award-leaf");
    const proof = container.querySelector("button.award-leaf");
    const spread = container.querySelector(".award-spread");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    const choices = pairs.map((entry, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = entry.name;
      button.addEventListener("click", () => select(index));
      buttons.append(button);
      return button;
    });
    function select(index) {
      const changed = active !== index;
      active = index;
      const {id,name,title,cert} = pairs[index];
      choices.forEach((choice, i) => choice.setAttribute("aria-pressed", String(i === active)));
      container.querySelector(".award-year").textContent = cert.year + " · 获奖作品";
      container.querySelector(".award-rank").textContent = cert.level;
      container.querySelector(".award-event").textContent = title;
      art.href = "boards.html#" + id;
      art.setAttribute("aria-label", "查看《" + name + "》作品展板");
      art.querySelector("img").src = "boards/" + id + "/cover.webp";
      proof.setAttribute("aria-label", "阅读《" + name + "》的" + cert.level + "证书");
      proof.querySelector("img").src = cert.path;
      if (changed && !reduced.matches && spread.animate) {
        spread.getAnimations().forEach(animation => animation.cancel());
        spread.animate([{opacity:.65, transform:"translateY(4px)"}, {opacity:1, transform:"none"}],
          {duration:220, easing:"ease-out"});
      }
    }
    proof.addEventListener("click", () => openScan(proof, [pairs[active].cert]));
    select(active);
  }

  function init() {
    const records=window.designHonorRecords || [], certs=window.designCertificates || [];
    if(!records.length) return;
    const map=[
      ["graduate",/优秀毕业生/],["campus",/学年荣誉|学校荣誉|校级|奖学金|优秀学生|三好学生/],
      ["dgs",/大广赛|大学生广告艺术大赛/],["academy",/学院奖/],
      ["british",/英国国际艺术/],["hkdesign",/香港[当當]代[设設][计計]/],
      ["defence",/国防/],["ice",/冰雕|广厦/],["lanqiao",/蓝桥/],
      ["icad",/ICAD|当代青年美术/],["eaststar",/东方创意之星/],
      ["bicc",/BICC|中英国际/],["sgadc",/SGADC|新加坡金沙/],
      ["packaging",/中国包装/],["ccnc",/中国好创意/],["future",/未来设计师/],
      ["eastdesign",/东方设计奖/],["straits",/两岸数字/],["asian",/亚洲大学生创意/],
      ["zhongyi",/艺美中国|全国艺术博览作品展/],["huichuang",/汇创青春/],["milan",/米兰/],
      ["brand",/中国品牌设计/],["newpoint",/新质点/],["cgda",/CGDA/i],
      ["zodiac",/吉庆生肖/],["tisdc",/TISDC|[臺台]湾国际学生|臺灣國際學生/],
      ["chinese",/中华设计奖/],["ktk",/KTK/]
    ];
    const groups=new Map();
    for(const cert of certs){
      if(!cert.path || !cert.group)continue;
      const id=map.find(([,pattern])=>pattern.test(cert.group))?.[0] || cert.group;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(cert);
    }
    const rows=records.map(([date,title,level,family])=>({
      date,title,level,family,year:date.includes("学年")?"学年荣誉":date==="简历补录"?"简历补录":date.slice(0,4)
    })).sort((a,b)=>{
      const d=r=>r.date==="简历补录"?"0000":r.date.replace(/\D/g,"").padEnd(8,"0");
      return d(b).localeCompare(d(a));
    });
    root.setAttribute("aria-labelledby","honors-title");
    root.innerHTML=`<div class="honor-heading"><div><p class="eyebrow"><i></i> SELECTED HONORS</p><h2 id="honors-title">荣誉档案 <span lang="en">honors</span></h2></div><button class="honor-switch" type="button" aria-expanded="false" aria-controls="honor-records"></button></div>
      <div class="award-feature" role="group" aria-label="代表作品与获奖凭证"></div>
      <div class="honor-tools" hidden><label>按年份<select aria-label="筛选荣誉年份"></select></label><label>检索荣誉<input type="search" placeholder="作品名、赛事或奖项"></label><span class="honor-count" aria-live="polite"></span></div>
      <ul class="honor-records" id="honor-records"></ul><div class="honor-more-scans" hidden><h3>其他证书</h3><div class="honor-scan-groups"></div></div>
      <button class="honor-fold" type="button" hidden>收起档案</button>
      <dialog class="honor-viewer" aria-labelledby="honor-gallery-title"><header class="honor-dialog-head"><div><span class="honor-dialog-type">证书档案</span><h3 id="honor-gallery-title"></h3><p class="honor-current-detail" aria-live="polite"></p></div><button class="honor-close" type="button">关闭</button></header>
        <div class="honor-screen" tabindex="0" aria-label="证书图像"><img alt=""><span class="honor-error" role="status" hidden>这张证书未能载入。</span></div>
        <div class="honor-caption"><label class="honor-jump"><span>当前证书</span><select aria-label="跳至同组其他证书"></select></label><div class="honor-page-nav"><button type="button" class="honor-prev">上一张</button><span role="status" class="honor-position"></span><button type="button" class="honor-next">下一张</button></div></div></dialog>`;
    const $=s=>root.querySelector(s);
    const sw=$(".honor-switch"), tools=$(".honor-tools"), year=tools.querySelector("select"),
      search=tools.querySelector("input"), list=$(".honor-records"),extra=$(".honor-more-scans"),
      dlg=$(".honor-viewer"),img=$(".honor-screen img"),jump=$(".honor-jump select");
    const textEl=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
    let expanded=false,active=[],index=0,opener;
    const defaults=[
      rows.find(r=>r.date==="2026.08"&&r.family==="future"),
      rows.find(r=>r.date==="2026.04"&&r.family==="milan")
    ].filter(Boolean);
    const years=[...new Set([...rows.map(r=>r.year),...certs.map(c=>String(c.year || "")).filter(Boolean)])].sort((a,b)=>/^\d/.test(b)&&/^\d/.test(a)?b.localeCompare(a):/^\d/.test(a)?-1:/^\d/.test(b)?1:a.localeCompare(b));
    year.add(new Option("全部年份",""));years.forEach(y=>year.add(new Option(y,y)));
    const labelFor=c=>[c.year,c.title,c.level,c.work && "《"+c.work+"》"].filter((v,i,arr)=>v && arr.indexOf(v)===i).join(" · ");
    function selectImage(i) {
      if(i<0||i>=active.length)return;
      index=i;const cert=active[i];
      $(".honor-current-detail").textContent=[cert.year,cert.level,cert.work && "《"+cert.work+"》"].filter(Boolean).join(" · ");
      img.width=cert.width;img.height=cert.height;img.alt=labelFor(cert)||cert.group;
      img.hidden=false;$(".honor-error").hidden=true;img.src=cert.path;
      $(".honor-prev").disabled=i===0;$(".honor-next").disabled=i===active.length-1;
      $(".honor-position").textContent=(i+1)+" / "+active.length;jump.value=String(i);
    }
    function gallery(button,files,match) {
      active=files;opener=button;jump.replaceChildren();
      active.forEach((c,i)=>jump.add(new Option((i+1)+". "+(labelFor(c)||c.group),String(i))));
      $("#honor-gallery-title").textContent=active[0].group;
      dlg.showModal();document.body.classList.add("honor-modal-open");
      let selected=0;
      if(match){
        const years=match.date.match(/(?:19|20)\d{2}/g) || [];
        let best=0;
        active.forEach((cert,i)=>{
          const grades=String(cert.level || "").match(/金奖|银奖|铜奖|[一二三]等奖|优秀奖|入围奖|提名奖|提选/g) || [];
          const score=(years.includes(String(cert.year))?4:0)+(grades.some(g=>match.level.includes(g))?1:0);
          if(score>best){best=score;selected=i}
        });
      }
      selectImage(selected);$(".honor-close").focus();
    }
    function galleryButton(label,files,match) {
      const b=textEl("button",label);b.type="button";b.className="honor-scans";
      b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label",files[0].group+"，查看同组 "+files.length+" 张证书");
      b.addEventListener("click",()=>gallery(b,files,match));return b;
    }
    function draw() {
      sw.textContent=expanded?"收起全部":"查看完整档案";sw.setAttribute("aria-expanded",String(expanded));
      $(".award-feature").hidden=expanded;tools.hidden=!expanded;$(".honor-fold").hidden=!expanded;list.replaceChildren();
      const query=search.value.toLocaleLowerCase().trim(),needle=s=>s.toLocaleLowerCase().includes(query);
      const found=expanded?rows.filter(r=>(!year.value||year.value===r.year)&&needle(r.date+" "+r.title+" "+r.level)):defaults;
      for(const row of found) {
        const item=document.createElement("li"),desc=document.createElement("div"),date=textEl("span",row.date);
        date.className="honor-date";desc.append(textEl("h3",row.title),textEl("p",row.level));item.append(date,desc);
        const files=groups.get(row.family);if(files?.length)item.append(galleryButton("查看同组证书",files,row));
        list.append(item);
      }
      const extras = $(".honor-scan-groups");
      extras.replaceChildren();
      let matchedScans = 0;
      if (expanded) {
        for (const [key, files] of groups) {
          if (!query && rows.some(row => row.family === key)) continue;
          const filtered = files.filter(cert => {
            const translated = cert.work === "Blind Men and an Elephant" ? "盲人摸象" : "";
            return (!year.value || String(cert.year) === year.value) &&
              needle([cert.year, cert.group, cert.title, cert.level, cert.work, translated].join(" "));
          });
          if (!filtered.length) continue;
          matchedScans += filtered.length;
          const button = galleryButton(filtered[0].group + " · " + filtered.length + " 张", filtered);
          extras.append(button);
        }
      }
      extra.hidden = !matchedScans;
      extra.querySelector("h3").textContent = query ? "匹配的证书" : "其他证书";
      $(".honor-count").textContent = found.length + " 条履历记录" +
        (query && matchedScans ? " · " + matchedScans + " 张证书" : "");
      if (!found.length && !matchedScans) {
        const empty = textEl("li", "没有符合当前条件的荣誉或证书。");
        empty.className = "honor-empty";
        list.append(empty);
      }
    }
    showAll=value=>{expanded=value;if(!value){year.value="";search.value=""}draw()};
    sw.addEventListener("click",()=>showAll(!expanded));
    $(".honor-fold").addEventListener("click",()=>{showAll(false);sw.focus({preventScroll:true});root.scrollIntoView()});
    search.addEventListener("input",draw);year.addEventListener("change",draw);
    jump.addEventListener("change",()=>selectImage(Number(jump.value)));
    $(".honor-prev").addEventListener("click",()=>selectImage(index-1));
    $(".honor-next").addEventListener("click",()=>selectImage(index+1));
    $(".honor-close").addEventListener("click",()=>dlg.close());
    img.addEventListener("error",()=>{img.hidden=true;$(".honor-error").hidden=false});
    dlg.addEventListener("keydown",e=>{
      if(e.target===jump || e.altKey || e.ctrlKey || e.metaKey)return;
      if(e.key==="ArrowLeft" || e.key==="ArrowRight"){e.preventDefault();selectImage(index+(e.key==="ArrowLeft"?-1:1))}
    });
    dlg.addEventListener("close",()=>{document.body.classList.remove("honor-modal-open");img.removeAttribute("src");opener?.focus({preventScroll:true})});
    addAwardPairs($(".award-feature"),certs,gallery);
    window.addEventListener("hashchange", () => {
      if(location.hash === "#honors") showAll(false);
      if(location.hash === "#honor-records") showAll(true);
    });
    showAll(openRequested);
  }
})();
