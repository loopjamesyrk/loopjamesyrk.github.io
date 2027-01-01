
(function(){
  "use strict";

  /* ---------- 1. 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var primaryNav = document.getElementById('primaryNav');
  navToggle.addEventListener('click', function(){
    var open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    primaryNav.classList.toggle('open', !open);
  });
  // 点击导航项后关闭移动端菜单
  primaryNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 860){
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 2. 风险清单搜索 + 标签筛选 ---------- */
  var searchInput = document.getElementById('kwSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var riskItems = Array.prototype.slice.call(document.querySelectorAll('#riskList li'));
  var resultNote = document.getElementById('resultNote');
  var noResult = document.getElementById('noResult');
  var currentCat = 'all';

  function applyFilter(){
    var kw = (searchInput.value || '').trim().toLowerCase();
    var shown = 0;
    riskItems.forEach(function(li){
      var catOk = (currentCat === 'all') || li.getAttribute('data-cat') === currentCat;
      var textOk = kw === '' || li.textContent.toLowerCase().indexOf(kw) !== -1;
      var ok = catOk && textOk;
      li.style.display = ok ? '' : 'none';
      if(ok){ shown++; }
    });
    resultNote.textContent = '共 ' + shown + ' 条风险提示';
    noResult.classList.toggle('show', shown === 0);
  }

  searchInput.addEventListener('input', applyFilter);

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      currentCat = chip.getAttribute('data-cat');
      applyFilter();
    });
  });

  /* ---------- 3. FAQ 折叠 ---------- */
  var faqButtons = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      var answer = btn.nextElementSibling;
      if(answer){ answer.classList.toggle('open', !expanded); }
    });
  });

  /* ---------- 4. Toast 提示 ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer){ clearTimeout(toastTimer); }
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
  }

  /* ---------- 5. 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCountEl = document.getElementById('likeCount');
  var baseLikes = 128;
  likeBtn.addEventListener('click', function(){
    var pressed = likeBtn.getAttribute('aria-pressed') === 'true';
    likeBtn.setAttribute('aria-pressed', String(!pressed));
    likeCountEl.textContent = pressed ? baseLikes : baseLikes + 1;
    likeBtn.querySelector('.ico').textContent = pressed ? '♡' : '♥';
  });

  /* ---------- 6. 收藏 ---------- */
  var favBtn = document.getElementById('favBtn');
  var favLabel = document.getElementById('favLabel');
  favBtn.addEventListener('click', function(){
    var pressed = favBtn.getAttribute('aria-pressed') === 'true';
    favBtn.setAttribute('aria-pressed', String(!pressed));
    favLabel.textContent = pressed ? '收藏本篇' : '已收藏';
    showToast(pressed ? '已取消收藏' : '已加入收藏');
  });

  /* ---------- 7. 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    function done(){ showToast('链接已复制到剪贴板'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly','');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); done(); }
      catch(err){ showToast('复制失败，请手动复制地址栏链接'); }
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(fallback);
    }else{
      fallback();
    }
  });

  /* ---------- 8. 分享提示 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.share){
      navigator.share({ title: document.title, url: url }).catch(function(){});
    }else{
      showToast('可复制页面链接后分享给朋友');
    }
  });

  /* ---------- 9. 关于本页弹窗 ---------- */
  var authorBtn = document.getElementById('authorBtn');
  var backdrop = document.getElementById('modalBackdrop');
  var modalClose = document.getElementById('modalClose');
  var lastFocus = null;

  function openModal(){
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden','false');
    modalClose.focus();
  }
  function closeModal(){
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden','true');
    if(lastFocus && lastFocus.focus){ lastFocus.focus(); }
  }
  authorBtn.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  backdrop.addEventListener('click', function(e){
    if(e.target === backdrop){ closeModal(); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && backdrop.classList.contains('open')){ closeModal(); }
  });

  /* ---------- 10. 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function toggleToTop(){
    if(window.scrollY > 420){ toTop.classList.add('show'); }
    else{ toTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', toggleToTop, { passive:true });
  toggleToTop();
  toTop.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

})();
