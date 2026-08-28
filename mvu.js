/**
 * 天道法典·万象 - MVU 前端交互脚本
 * 挂载方式: <script src="https://cdn.jsdelivr.net/gh/你的用户名/仓库名@main/mvu.js"></script>
 * 主题切换、面板切换、背包筛选、关系图谱、折叠面板
 * v1.0.0
 */
(function() {
    'use strict';
    if (window.__TD_MVU_LOADED) return;
    window.__TD_MVU_LOADED = true;

    // ===== 主题切换 =====
    function initThemeSwitcher() {
        var saved = localStorage.getItem('td_theme') || 'default';
        document.querySelectorAll('.xiuxian-container').forEach(function(c) {
            c.setAttribute('data-theme', saved === 'default' ? '' : saved);
        });
        document.querySelectorAll('.theme-switcher').forEach(function(sw) {
            if (sw.dataset.tdInit) return;
            sw.dataset.tdInit = '1';
            sw.innerHTML = '';
            var themes = [
                { id: 'default', name: '📜 古卷黄纸' },
                { id: 'dark-gold', name: '🌙 黑底金纹' },
                { id: 'jade', name: '💚 玉简青绿' },
                { id: 'demonic', name: '🔥 暗红魔纹' },
                { id: 'sakura', name: '🌸 烟雨粉' },
            ];
            themes.forEach(function(t) {
                var btn = document.createElement('button');
                btn.className = 'theme-btn' + (t.id === saved ? ' active' : '');
                btn.textContent = t.name;
                btn.dataset.theme = t.id;
                btn.addEventListener('click', function() {
                    sw.querySelectorAll('.theme-btn').forEach(function(b) { b.classList.remove('active'); });
                    this.classList.add('active');
                    var theme = this.dataset.theme;
                    document.querySelectorAll('.xiuxian-container').forEach(function(c) {
                        c.setAttribute('data-theme', theme === 'default' ? '' : theme);
                    });
                    localStorage.setItem('td_theme', theme);
                });
                sw.appendChild(btn);
            });
        });
    }

    // ===== 面板标签切换 =====
    function initPanelTabs() {
        document.querySelectorAll('.panel-tabs').forEach(function(tabBar) {
            if (tabBar.dataset.tdInit) return;
            tabBar.dataset.tdInit = '1';
            var container = tabBar.closest('.xiuxian-container') || tabBar.parentElement;
            tabBar.querySelectorAll('.panel-tab').forEach(function(tab) {
                tab.addEventListener('click', function() {
                    var target = this.dataset.target;
                    tabBar.querySelectorAll('.panel-tab').forEach(function(t) { t.classList.remove('active'); });
                    this.classList.add('active');
                    container.querySelectorAll('.panel-pane').forEach(function(p) {
                        p.classList.toggle('active', p.dataset.pane === target);
                    });
                });
            });
        });
    }

    // ===== 折叠面板 =====
    function initCollapsibles() {
        document.querySelectorAll('.panel-collapse-btn').forEach(function(btn) {
            if (btn.dataset.tdInit) return;
            btn.dataset.tdInit = '1';
            btn.addEventListener('click', function() {
                var panel = this.closest('.xiuxian-panel');
                if (panel) panel.classList.toggle('collapsed');
            });
        });
    }

    // ===== 背包筛选 =====
    function initBagFilters() {
        document.querySelectorAll('.bag-filter-btn').forEach(function(btn) {
            if (btn.dataset.tdInit) return;
            btn.dataset.tdInit = '1';
            btn.addEventListener('click', function() {
                var filterBar = this.parentElement;
                filterBar.querySelectorAll('.bag-filter-btn').forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                var filter = this.dataset.filter;
                var container = filterBar.closest('.xiuxian-container') || filterBar.parentElement;
                container.querySelectorAll('.bag-item').forEach(function(item) {
                    if (filter === 'all' || item.dataset.category === filter) {
                        item.style.display = '';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }

    // ===== 关系图谱高亮 =====
    function initRelationGraph() {
        document.querySelectorAll('.relation-node').forEach(function(node) {
            if (node.dataset.tdInit) return;
            node.dataset.tdInit = '1';
            node.addEventListener('mouseenter', function() {
                var id = this.dataset.npcId;
                document.querySelectorAll('.relation-node').forEach(function(n) {
                    n.style.opacity = n.dataset.npcId === id ? '1' : '0.5';
                });
                document.querySelectorAll('.relation-edge').forEach(function(e) {
                    e.style.opacity = (e.dataset.from === id || e.dataset.to === id) ? '1' : '0.2';
                });
            });
            node.addEventListener('mouseleave', function() {
                document.querySelectorAll('.relation-node, .relation-edge').forEach(function(el) {
                    el.style.opacity = '1';
                });
            });
        });
    }

    // ===== 好感度条动画 =====
    function initAffinityBars() {
        document.querySelectorAll('.affinity-bar-fill').forEach(function(bar) {
            if (bar.dataset.tdInit) return;
            bar.dataset.tdInit = '1';
            var target = parseFloat(bar.dataset.value) || 0;
            bar.style.width = '0%';
            setTimeout(function() { bar.style.width = target + '%'; }, 100);
        });
    }

    // ===== 全部初始化 =====
    function initAll() {
        initThemeSwitcher();
        initPanelTabs();
        initCollapsibles();
        initBagFilters();
        initRelationGraph();
        initAffinityBars();
    }

    // ===== MutationObserver 监听新消息 =====
    function watchNewMessages() {
        var observer = new MutationObserver(function(mutations) {
            var hasNew = false;
            mutations.forEach(function(m) {
                m.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1 && (node.classList.contains('xiuxian-container') || node.querySelector('.xiuxian-container'))) {
                        hasNew = true;
                    }
                });
            });
            if (hasNew) initAll();
        });
        // 监听聊天区域
        var chatArea = document.getElementById('chat');
        if (chatArea) {
            observer.observe(chatArea, { childList: true, subtree: true });
        } else {
            // 回退：监听 body
            observer.observe(document.body, { childList: true, subtree: true });
        }
        // 初始加载
        initAll();
    }

    // 启动
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', watchNewMessages);
    } else {
        watchNewMessages();
    }
})();