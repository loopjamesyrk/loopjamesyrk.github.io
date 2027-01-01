
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.setAttribute('aria-label','展开导航菜单');
    }
  });
  window.addEventListener('resize', function(){
    if(window.innerWidth >= 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 搜索 + 标签筛选 ---------- */
  var searchInput = document.getElementById('searchInput');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var entries = Array.prototype.slice.call(document.querySelectorAll('#entryList .entry'));
  var filterStatus = document.getElementById('filterStatus');
  var emptyNote = document.getElementById('emptyNote');
  var activeCat = 'all';

  function applyFilter(){
    var q = searchInput.value.trim().toLowerCase();
    var shown = 0;
    entries.forEach(function(el){
      var cat = el.getAttribute('data-cat');
      var kw = (el.getAttribute('data-keywords') || '').toLowerCase();
      var text = (el.textContent || '').toLowerCase();
      var matchCat = (activeCat === 'all') || (cat === activeCat);
      var matchQ = !q || kw.indexOf(q) > -1 || text.indexOf(q) > -1;
      var visible = matchCat && matchQ;
      el.style.display = visible ? '' : 'none';
      if(visible) shown++;
    });
    if(shown === 0){
      filterStatus.textContent = '没有匹配的条目，请调整关键词或切换标签。';
      emptyNote.classList.add('show');
    }else{
      filterStatus.textContent = '共 ' + entries.length + ' 条观察，当前显示 ' + shown + ' 条。';
      emptyNote.classList.remove('show');
    }
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      activeCat = chip.getAttribute('data-filter');
      applyFilter();
    });
  });
  searchInput.addEventListener('input', applyFilter);

  /* ---------- 点赞 ---------- */
  document.querySelectorAll('.like-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var numEl = btn.querySelector('.num');
      var base = parseInt(btn.getAttribute('data-count'), 10) || 0;
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      if(pressed){
        btn.setAttribute('aria-pressed','false');
        numEl.textContent = base;
      }else{
        btn.setAttribute('aria-pressed','true');
        numEl.textContent = base + 1;
      }
    });
  });

  /* ---------- 收藏切换 ---------- */
  document.querySelectorAll('.fav-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      var label = btn.querySelector('.fav-label');
      var ic = btn.querySelector('.ic');
      if(pressed){
        btn.setAttribute('aria-pressed','false');
        label.textContent = '收藏';
        ic.textContent = '☆';
      }else{
        btn.setAttribute('aria-pressed','true');
        label.textContent = '已收藏';
        ic.textContent = '★';
      }
    });
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove('show');
    }, 1900);
  }

  /* ---------- 复制链接 ---------- */
  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly','');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try{ ok = document.execCommand('copy'); }catch(err){ ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll('.copy-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var title = btn.getAttribute('data-title') || '女儿起疑心悄悄跟踪';
      var text = title + ' · ' + window.location.href.split('#')[0];
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(function(){
          showToast('已复制链接，可分享给朋友');
        }).catch(function(){
          if(fallbackCopy(text)) showToast('已复制链接，可分享给朋友');
          else showToast('复制失败，请手动复制地址栏链接');
        });
      }else{
        if(fallbackCopy(text)) showToast('已复制链接，可分享给朋友');
        else showToast('复制失败，请手动复制地址栏链接');
      }
    });
  });

  /* ---------- FAQ 展开折叠 ---------- */
  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click', function(){
      var expanded = q.getAttribute('aria-expanded') === 'true';
      var panel = q.nextElementSibling;
      q.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if(expanded){
        panel.style.maxHeight = '0px';
      }else{
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------- 回到顶部 + 导航高亮 ---------- */
  var toTop = document.getElementById('toTop');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks.map(function(a){
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  var ticking = false;
  function onScroll(){
    var y = window.pageYOffset || document.documentElement.scrollTop;
    toTop.classList.toggle('show', y > 420);

    var currentId = null;
    sections.forEach(function(sec){
      var top = sec.getBoundingClientRect().top + y;
      if(top - 120 <= y) currentId = '#' + sec.id;
    });
    navLinks.forEach(function(a){
      a.classList.toggle('active', a.getAttribute('href') === currentId);
    });
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if(!ticking){
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  });
  onScroll();

  toTop.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 作者信息弹窗 ---------- */
  var dialog = document.getElementById('infoDialog');
  var dialogClose = document.getElementById('dialogClose');
  var footerTitle = document.querySelector('.footer-bottom span');
  if(footerTitle && dialog && typeof dialog.showModal === 'function'){
    footerTitle.setAttribute('role','button');
    footerTitle.setAttribute('tabindex','0');
    footerTitle.style.cursor = 'pointer';
    footerTitle.style.textDecoration = 'underline';
    function openDialog(e){
      e.preventDefault();
      dialog.showModal();
    }
    footerTitle.addEventListener('click', openDialog);
    footerTitle.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ openDialog(e); }
    });
    dialogClose.addEventListener('click', function(){ dialog.close(); });
    dialog.addEventListener('click', function(e){
      if(e.target === dialog) dialog.close();
    });
  }
})();
