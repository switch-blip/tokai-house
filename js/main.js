// 東海ハウス株式会社 共通スクリプト（適度なモーション）
(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* SPメニュー */
  var burger = document.querySelector(".hamburger");
  var menu = document.querySelector(".sp-menu");
  if (burger && menu) {
    var close = menu.querySelector(".sp-menu-close");
    burger.addEventListener("click", function(){ menu.classList.add("open"); document.body.style.overflow = "hidden"; });
    function hide(){ menu.classList.remove("open"); document.body.style.overflow = ""; }
    if (close) close.addEventListener("click", hide);
    menu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", hide); });
  }

  /* スクロール出現（1回だけ） */
  var rvs = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rvs.forEach(function(el){ el.classList.add("on"); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function(el){ io.observe(el); });
  }

  /* カウントアップ: <span class="count-up" data-count="1000" data-dec="0">1,000</span> */
  function fmt(v, dec){
    var s = v.toFixed(dec);
    var parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }
  document.querySelectorAll(".count-up").forEach(function(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(target, dec); return; }
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        io2.unobserve(el);
        var t0 = null, dur = 1500;
        function step(ts){
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var ease = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(target * ease, dec);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    io2.observe(el);
  });

  /* バー伸長: 親に .bars を付け、<i style="--w:47%"> を伸ばす */
  document.querySelectorAll(".bars").forEach(function(box){
    if (reduce || !("IntersectionObserver" in window)) { box.classList.add("on"); return; }
    var io3 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { box.classList.add("on"); io3.unobserve(box); }
      });
    }, { threshold: 0.3 });
    io3.observe(box);
  });

  /* ドーナツ: <svg class="donut" data-segs="12,3,13"> を描画 */
  document.querySelectorAll("svg.donut").forEach(function(svg){
    var segs = (svg.getAttribute("data-segs") || "").split(",").map(Number);
    var colors = (svg.getAttribute("data-colors") || "#1dace4,#aace52,#f5ac3d").split(",");
    var total = segs.reduce(function(a,b){ return a+b; }, 0);
    var r = 80, c = 2 * Math.PI * r, acc = 0, NS = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", "0 0 200 200");
    var circles = segs.map(function(v, i){
      var frac = v / total;
      var cir = document.createElementNS(NS, "circle");
      cir.setAttribute("cx", 100); cir.setAttribute("cy", 100); cir.setAttribute("r", r);
      cir.setAttribute("fill", "none");
      cir.setAttribute("stroke", colors[i % colors.length]);
      cir.setAttribute("stroke-width", 34);
      cir.setAttribute("stroke-dasharray", (frac * c) + " " + c);
      cir.setAttribute("stroke-dashoffset", (-acc * c));
      cir.setAttribute("transform", "rotate(-90 100 100)");
      acc += frac;
      svg.appendChild(cir);
      return { cir: cir, len: frac * c };
    });
    if (reduce || !("IntersectionObserver" in window)) return;
    circles.forEach(function(o){ o.cir.style.strokeDasharray = "0 " + c; });
    var io4 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        io4.unobserve(svg);
        circles.forEach(function(o, i){
          o.cir.style.transition = "stroke-dasharray 1.2s cubic-bezier(.22,.8,.3,1) " + (i * 0.18) + "s";
          o.cir.style.strokeDasharray = o.len + " " + c;
        });
      });
    }, { threshold: 0.4 });
    io4.observe(svg);
  });

  /* アコーディオン: .acc-item > .acc-head + .acc-body */
  document.querySelectorAll(".acc-item").forEach(function(item){
    var head = item.querySelector(".acc-head");
    var body = item.querySelector(".acc-body");
    if (!head || !body) return;
    function set(open){
      item.classList.toggle("open", open);
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
    }
    set(item.classList.contains("open"));
    head.addEventListener("click", function(){ set(!item.classList.contains("open")); });
  });

})();
