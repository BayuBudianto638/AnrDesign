/* antd-lite-jquery.js
   Vanilla jQuery implementations for Ant Design-like behaviors.
   Usage: include after jQuery. Elements use data-* attributes or classes below.
*/

var antdLite = (function ($) {
  'use strict';

  var messageRoot, notifRoot, modalRoot, drawerRoot;

  function createRoots() {
    if (!messageRoot) {
      messageRoot = $('<div id="antdlite-message-root" style="position:fixed;top:24px;left:50%;transform:translateX(-50%);z-index:1600;pointer-events:none;"></div>').appendTo('body');
    }
    if (!notifRoot) {
      notifRoot = $('<div id="antdlite-notif-root" style="position:fixed;top:24px;right:24px;width:320px;z-index:1500;"></div>').appendTo('body');
    }
    if (!modalRoot) {
      modalRoot = $('<div id="antdlite-modal-root"></div>').appendTo('body');
    }
    if (!drawerRoot) {
      drawerRoot = $('<div id="antdlite-drawer-root"></div>').appendTo('body');
    }
  }

  /* ---------------- Message / Toaster ---------------- */
  function showMessage(type, text, timeout) {
    createRoots();
    timeout = typeof timeout === 'number' ? timeout : 2600;
    var id = 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    var color = { success: '#52c41a', error: '#ff4d4f', warning: '#faad14', info: '#1890ff' }[type] || '#1890ff';
    var $notice = $('<div class="ant-message" role="alert" style="pointer-events:auto;margin:8px auto;min-width:160px;max-width:560px;"></div>');
    var inner = '<div class="ant-message-notice"><div class="ant-message-notice-content" style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:6px;background:#fff;border:1px solid rgba(0,0,0,0.06);box-shadow:0 2px 8px rgba(0,0,0,0.09);">' +
      ('<div style="width:28px;height:28px;border-radius:4px;display:flex;align-items:center;justify-content:center;background:' + color + ';color:#fff;font-size:14px;">' + (type==='success'?'✓':type==='error'?'✕':type==='warning'?'!' : 'i') + '</div>') +
      ('<div style="flex:1;color:rgba(0,0,0,0.85);font-size:14px;">' + $('<div>').text(text).html() + '</div>') +
      '</div></div>';
    $notice.html(inner).attr('id', id);
    messageRoot.append($notice);
    setTimeout(function () { $notice.fadeOut(240, function () { $notice.remove(); }); }, timeout);
    return id;
  }

  /* ---------------- Notification (stacked) ---------------- */
  function showNotification(opts) {
    createRoots();
    opts = opts || {};
    var title = opts.title || 'Notification';
    var desc = opts.description || '';
    var type = opts.type || 'info';
    var id = 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    var $card = $('<div class="ant-card" style="margin-bottom:12px;box-shadow:0 2px 8px rgba(0,0,0,0.06);"></div>');
    var $body = $('<div style="padding:12px;"></div>');
    var icon = { success:'✅', error:'⛔', warning:'⚠️', info:'ℹ️' }[type]||'ℹ️';
    $body.append('<div style="display:flex;gap:12px;align-items:flex-start;"><div style="font-size:20px;">'+icon+'</div><div style="flex:1;"><div style="font-weight:600">'+$('<div>').text(title).html()+'</div><div style="color:#666;margin-top:6px;font-size:13px;">'+$('<div>').text(desc).html()+'</div></div></div>');
    $card.append($body).attr('id', id);
    notifRoot.append($card);
    setTimeout(function(){ $card.fadeOut(300,function(){ $card.remove(); }); }, opts.duration || 6000);
    return id;
  }

  /* ---------------- Modal ----------------
     Usage:
       <button data-antd-modal-open="#myModal">Open</button>
       <div id="myModal" class="ant-modal" data-antd-modal>
         <div class="ant-modal-content"> ... </div>
       </div>
  */
  function openModal($modal) {
    createRoots();
    if (!$modal || !$modal.length) return;
    var $backdrop = $('<div class="ant-modal-mask" style="position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1700;display:flex;align-items:center;justify-content:center;"></div>');
    var $wrap = $('<div class="ant-modal-wrap" style="outline:0;"></div>');
    var $dialog = $modal.clone(true).show();
    $dialog.css({'position':'relative','z-index':1701,'display':'block'}); // ensure visible
    $wrap.append($dialog);
    $backdrop.append($wrap);
    $('body').append($backdrop).addClass('antd-lite-no-scroll');
    // close on mask click if not static
    if ($modal.attr('data-antd-modal-static') !== 'true') {
      $backdrop.on('click', function(e){ if(e.target === this) closeModal($backdrop); });
    }
    $backdrop.find('[data-antd-modal-close]').on('click', function(){ closeModal($backdrop); });
    $(document).on('keydown.antdlite', function(e){ if (e.key === 'Escape') closeModal($backdrop); });
    return $backdrop;
  }

  function closeModal($backdrop) {
    $(document).off('keydown.antdlite');
    if ($backdrop && $backdrop.length) {
      $backdrop.fadeOut(160, function(){ $backdrop.remove(); $('body').removeClass('antd-lite-no-scroll'); });
    } else {
      $('.ant-modal-mask').fadeOut(160, function(){ $(this).remove(); $('body').removeClass('antd-lite-no-scroll'); });
    }
  }

  /* ---------------- Drawer ----------------
     Usage:
       <button data-antd-drawer-open="#myDrawer">Open</button>
       <div id="myDrawer" class="ant-drawer" data-antd-drawer> ... </div>
  */
  function openDrawer($drawer) {
    if (!$drawer || !$drawer.length) return;
    var $copy = $drawer.clone(true).show().css({position:'fixed',top:0,right:0,height:'100%',zIndex:1702,transform:'translateX(100%)',transition:'transform .28s',background:'#fff',boxShadow:'-6px 0 16px rgba(0,0,0,0.12)'});
    $('body').append($copy).addClass('antd-lite-no-scroll');
    setTimeout(function(){ $copy.css({transform:'translateX(0)'}); },20);
    $copy.find('[data-antd-drawer-close]').on('click', function(){ closeDrawer($copy); });
    $copy.on('click', function(e){ if ($(e.target).is($copy) && $drawer.attr('data-antd-drawer-static') !== 'true') closeDrawer($copy); });
    $(document).on('keydown.antdliteDrawer', function(e){ if (e.key === 'Escape') closeDrawer($copy); });
    return $copy;
  }
  function closeDrawer($copy) {
    $(document).off('keydown.antdliteDrawer');
    if ($copy && $copy.length) {
      $copy.css({transform:'translateX(100%)'});
      setTimeout(function(){ $copy.remove(); $('body').removeClass('antd-lite-no-scroll'); }, 280);
    } else {
      $('.ant-drawer').remove();
      $('body').removeClass('antd-lite-no-scroll');
    }
  }

  /* ---------------- Dropdown ----------------
     Usage:
       <div class="antdlite-dropdown">
        <button class="ant-btn" data-antd-dropdown-toggle="#menu1">Menu</button>
        <div id="menu1" class="antdlite-dropdown-menu">...</div>
       </div>
  */
  function initDropdowns(scope) {
    scope = scope || document;
    $(scope).find('[data-antd-dropdown-toggle]').each(function(){
      var $btn = $(this);
      var target = $btn.attr('data-antd-dropdown-toggle');
      $btn.off('click.an').on('click.an', function(e){
        e.stopPropagation();
        var $menu = $(target);
        if (!$menu.length) return;
        $('.antdlite-dropdown-menu.open').not($menu).removeClass('open').hide();
        if ($menu.hasClass('open')) {
          $menu.removeClass('open').hide();
        } else {
          // position
          var off = $btn.offset();
          $menu.css({position:'absolute',left:off.left + 'px',top:(off.top + $btn.outerHeight())+'px',zIndex:1501}).addClass('open').show();
          $(document).one('click.an', function(){ $menu.removeClass('open').hide(); });
        }
      });
    });
  }

  /* ---------------- Tabs ----------------
     Markup:
       <div class="antd-lite-tabs">
         <div class="tabs-nav"><button data-tab-target="#t1">Tab1</button>...</div>
         <div class="tabs-body"><div id="t1">...</div>...</div>
       </div>
  */
  function initTabs(scope) {
    scope = scope || document;
    $(scope).find('.antd-lite-tabs').each(function(){
      var $wrap = $(this);
      $wrap.find('[data-tab-target]').off('click.an').on('click.an', function(){
        var t = $(this).attr('data-tab-target');
        $wrap.find('[data-tab-target]').removeClass('ant-active');
        $(this).addClass('ant-active');
        $wrap.find('.tabs-body > div').hide();
        $wrap.find(t).show();
      });
      // show first by default
      $wrap.find('[data-tab-target]').first().trigger('click.an');
    });
  }

  /* ---------------- Collapse (Accordion) ---------------- */
  function initCollapse(scope) {
    scope = scope || document;
    $(scope).find('.antd-lite-collapse .panel-header').off('click.an').on('click.an', function(){
      var $head = $(this), $panel = $head.closest('.panel');
      var accordion = $head.closest('.antd-lite-collapse').attr('data-accordion') === 'true';
      if (accordion) {
        $head.closest('.antd-lite-collapse').find('.panel.open').not($panel).removeClass('open').find('.panel-body').slideUp(200);
      }
      if ($panel.hasClass('open')) {
        $panel.removeClass('open').find('.panel-body').slideUp(180);
      } else {
        $panel.addClass('open').find('.panel-body').slideDown(180);
      }
    });
    // hide all bodies initially
    $(scope).find('.antd-lite-collapse .panel-body').hide();
  }

  /* ---------------- Tooltip & Popover ----------------
     Use data-antd-tooltip="text" or data-antd-popover="#id"
  */
  function initTooltips(scope) {
    scope = scope || document;
    $(scope).find('[data-antd-tooltip]').each(function(){
      var $el = $(this), txt = $el.attr('data-antd-tooltip');
      $el.off('mouseenter.an mouseleave.an').on('mouseenter.an', function(){
        var $tip = $('<div class="antd-lite-tooltip" style="position:fixed;padding:6px 8px;background:rgba(0,0,0,0.75);color:#fff;border-radius:4px;font-size:12px;z-index:1502;">'+$('<div>').text(txt).html()+'</div>');
        $('body').append($tip);
        var off = $el.offset();
        $tip.css({left: off.left + $el.outerWidth()/2 - $tip.outerWidth()/2, top: off.top - $tip.outerHeight() - 8});
        $el.data('antd-lite-tip', $tip);
      }).on('mouseleave.an', function(){ var $tip = $(this).data('antd-lite-tip'); if ($tip) { $tip.remove(); } });
    });
    $(scope).find('[data-antd-popover]').each(function(){
      var $el = $(this), target = $el.attr('data-antd-popover');
      $el.off('click.an').on('click.an', function(e){
        e.stopPropagation();
        var $pop = $(target);
        if (!$pop.length) return;
        if ($pop.hasClass('open')) {
          $pop.removeClass('open').hide();
        } else {
          var off = $el.offset();
          $pop.css({position:'absolute',left:off.left + 'px',top:(off.top + $el.outerHeight())+'px',zIndex:1503}).addClass('open').show();
          $(document).one('click.an', function(){ $pop.removeClass('open').hide(); });
        }
      });
    });
  }

  /* ---------------- Steps (visual) ---------------- */
  function renderSteps() {
    // just a CSS visual; if there's data-antd-steps-active attribute update classes
    $('[data-antd-steps]').each(function(){
      var $cont = $(this), active = parseInt($cont.attr('data-antd-steps-active') || '0', 10);
      $cont.find('.step').each(function(i){
        var $s = $(this);
        $s.removeClass('done active');
        if (i < active - 1) $s.addClass('done');
        if (i === active - 1) $s.addClass('active');
      });
    });
  }

  /* ---------------- Pagination (UI only) ---------------- */
  function initPagination(scope) {
    scope = scope || document;
    $(scope).find('.antd-lite-pagination [data-page]').off('click.an').on('click.an', function(){
      var $b = $(this), page = parseInt($b.attr('data-page'),10);
      var $wrap = $b.closest('.antd-lite-pagination');
      $wrap.find('[data-page]').removeClass('ant-pagination-item-active');
      $b.addClass('ant-pagination-item-active');
      // optional callback
      var cb = $wrap.data('on-change');
      if (cb) { try { window[cb](page); } catch(e){} }
    });
  }

  /* ---------------- Upload (file select UI) ---------------- */
  function initUpload(scope) {
    scope = scope || document;
    $(scope).find('.antd-lite-upload [data-upload-input]').each(function(){
      var $wrap = $(this).closest('.antd-lite-upload');
      var $input = $wrap.find('input[type=file]');
      $wrap.find('[data-upload-button]').off('click.an').on('click.an', function(){ $input.trigger('click'); });
      $input.off('change.an').on('change.an', function(){
        var files = this.files;
        var list = $wrap.find('.upload-list').empty();
        for (var i=0;i<files.length;i++){
          var fi = files[i];
          list.append($('<div style="padding:6px 0;">'+$('<div>').text(fi.name).html()+'</div>'));
        }
      });
    });
  }

  /* ---------------- Switch / Checkbox / Radio small helpers ---------------- */
  function initFormControls(scope) {
    scope = scope || document;
    // Switch (data-antd-switch)
    $(scope).find('[data-antd-switch]').off('click.an').on('click.an', function(){
      $(this).toggleClass('on');
      var cb = $(this).data('on-change'); if (cb && window[cb]) window[cb]($(this).hasClass('on'));
    });
  }

  /* ---------------- Menu with submenu toggles ---------------- */
  function initMenu(scope) {
    scope = scope || document;
    $(scope).find('.antdlite-menu .menu-submenu-title').off('click.an').on('click.an', function(){
      var $parent = $(this).closest('.menu-submenu');
      $parent.toggleClass('open');
      $parent.find('.menu-sub').first().slideToggle(160);
    });
  }

  /* ---------------- Table sorting UI (only visuals and callback) ---------------- */
  function initTableSorting(scope) {
    scope = scope || document;
    $(scope).find('table[data-antd-sortable] th[data-sort-key]').each(function(){
      var $th = $(this);
      $th.off('click.an').on('click.an', function(){
        var key = $th.attr('data-sort-key');
        var dir = $th.data('sort-dir') === 'asc' ? 'desc' : 'asc';
        $th.closest('table').find('th[data-sort-key]').data('sort-dir','').removeClass('sort-asc sort-desc');
        $th.data('sort-dir', dir).addClass(dir === 'asc' ? 'sort-asc' : 'sort-desc');
        var cb = $($th.closest('table')).data('on-sort');
        if (cb && window[cb]) window[cb](key, dir);
      });
    });
  }

  /* ---------------- Sidebar collapse toggle (for layout) ---------------- */
  function initSidebarToggle() {
    $(document).on('click', '[data-antd-sidebar-toggle]', function(){
      var target = $(this).attr('data-antd-sidebar-toggle') || '#sidebar';
      var $s = $(target);
      $s.toggleClass('collapsed');
      // hide text nodes if any
      $s.find('.menu-text').toggle(!$s.hasClass('collapsed'));
    });
  }

  /* ---------------- Affix (simple) ---------------- */
  function initAffix() {
    // attach .affix when scroll passes top
    $('[data-antd-affix]').each(function(){
      var $el = $(this), offset = parseInt($el.attr('data-antd-affix-offset')||0,10);
      $(window).on('scroll.an', function(){
        if ($(window).scrollTop() > offset) {
          $el.addClass('antdlite-affix-fixed');
        } else {
          $el.removeClass('antdlite-affix-fixed');
        }
      });
    });
  }

  /* ---------------- Init function ---------------- */
  function init(scope) {
    scope = scope || document;
    createRoots();
    initDropdowns(scope);
    initTabs(scope);
    initCollapse(scope);
    initTooltips(scope);
    initUpload(scope);
    initFormControls(scope);
    initMenu(scope);
    initTableSorting(scope);
    initPagination(scope);
    initSidebarToggle();
    initAffix();
    renderSteps();
    // global close handlers
    $(document).on('keydown.an', function(e){ if (e.key === 'Escape') { $('.ant-modal-mask').remove(); $('.ant-drawer').remove(); } });
  }

  // Expose API
  return {
    init: init,
    message: showMessage,
    notify: showNotification,
    openModalBySelector: function(sel){ openModal($(sel)); },
    closeModal: closeModal,
    openDrawerBySelector: function(sel){ openDrawer($(sel)); },
    closeDrawer: closeDrawer,
    renderSteps: renderSteps
  };

})(jQuery);

// auto init on DOM ready
$(function(){ antdLite.init(); });
