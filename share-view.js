(() => {
  "use strict";
  const root = document.documentElement;
  const works = new Set(["monkey","cabinet","beasts","dufu"]);
  const notice = document.createElement("div");
  notice.className = "link-notice";
  notice.setAttribute("role","status");
  notice.setAttribute("aria-atomic","true");
  let timer = 0;
  let dialog = null;
  let opener = null;
  function address(button) {
    const current = new URL(location.href);
    if(button.dataset.shareView==="commission"&&button.dataset.sharePath)return button.dataset.sharePath;
    const name = current.pathname.replace(/\/$/,"").split("/").pop().replace(/\.html$/,"");
    const work = current.searchParams.get("p") || name;
    if (works.has(work) && (name === "case" || /\/works\/[^/]+\/?$/.test(current.pathname))) {
      const path = new URL("works/"+work+".html",document.baseURI);
      if (/^#chapter-[1-9]\d*$/.test(current.hash)) path.hash = current.hash;
      return path.href;
    }
    if (/\/pairs\/(paper|magnet|reveal|wish)(?:\.html)?\/?$/.test(current.pathname)) {
      current.pathname=current.pathname.replace(/(?:\.html)?\/?$/, ".html");
      current.search="";
      if (current.hash !== "#action") current.hash="";
      return current.href;
    }
    if (name === "boards") {
      const path = new URL(current);
      path.pathname = path.pathname.replace(/\/boards(?:\.html)?\/?$/,"/boards.html");
      path.search = "";
      if (button.dataset.sharePath) return new URL(button.dataset.sharePath,path).href;
      path.hash = current.hash;
      return path.href;
    }
    return new URL("./",document.baseURI).href;
  }
  function announce(message) {
    if (!notice.isConnected) document.body.append(notice);
    clearTimeout(timer);
    notice.textContent = message;
    notice.classList.add("visible");
    timer = setTimeout(() => {notice.classList.remove("visible");notice.textContent="";},2300);
  }
  function manual(link,button) {
    opener = button;
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "link-slip";
      dialog.setAttribute("aria-labelledby","link-slip-heading");
      dialog.innerHTML = '<div><h2 id="link-slip-heading">复制链接</h2><button class="link-close" type="button">关闭</button></div><label for="link-address">选中网址即可复制</label><input id="link-address" type="text" readonly spellcheck="false">';
      document.body.append(dialog);
      dialog.querySelector("button").addEventListener("click",() => {
        if (typeof dialog.close === "function") dialog.close();
        else {dialog.removeAttribute("open");opener?.focus({preventScroll:true});}
      });
      dialog.addEventListener("close",() => opener?.focus({preventScroll:true}));
    }
    dialog.querySelector("input").value = link;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open","");
    const input = dialog.querySelector("input");
    input.focus({preventScroll:true});
    input.select();
  }
  function legacyCopy(text,button) {
    const field = document.createElement("textarea");
    field.className = "link-clipboard";
    field.readOnly = true;
    field.value = text;
    const host = button.closest("dialog[open]") || document.body;
    host.append(field);
    field.select();
    let copied = false;
    try {copied = document.execCommand("copy");} catch {}
    field.remove();
    if (button.isConnected) button.focus({preventScroll:true});
    return copied;
  }
  async function share(button) {
    const url = address(button);
    const data = {title:button.dataset.shareTitle || document.title, url};
    if (typeof navigator.share === "function") {
      try {await navigator.share(data);return;}
      catch (error) {if (error.name === "AbortError") return;}
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      if (!legacyCopy(url,button)) {manual(url,button);return;}
    }
    announce("链接已复制");
  }
  root.classList.add("share-ready");
  document.addEventListener("click",event => {
    const button = event.target.closest?.("button[data-share-view]");
    if (button) share(button);
  });
})();