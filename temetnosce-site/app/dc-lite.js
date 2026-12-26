// Temet Nosce prototype runtime.
// Runs one board page: expands <sc-for>/<sc-if> and {{ }} from the page's template, calls the
// board's Component.renderVals(), wires onClick/onChange/... and ref, and re-renders on setState.
// The DOM is patched with morphdom, so CSS animations keep running between renders.
(function () {
  var tplEl = document.getElementById('dc-tpl');
  var root = document.getElementById('dc-root');
  var PROPS = window.__DC_PROPS || {};
  var handlers = [], refs = [];

  function ev(expr, scope) {
    try { return new Function('s', 'with(s){return (' + expr + ')}')(scope); } catch (e) { return ''; }
  }
  function attrExpr(attrs, name) {
    var m = attrs.match(new RegExp(name + '="\\{\\{([\\s\\S]*?)\\}\\}"'));
    return m ? m[1].trim() : '';
  }
  function subst(str, scope) {
    // event handlers and refs: keep a pointer to the function, not its text
    str = str.replace(/\s(on[a-z]\w*)="\{\{([\s\S]*?)\}\}"/gi, function (_, name, e) {
      var fn = ev(e.trim(), scope);
      if (typeof fn !== 'function') return '';
      handlers.push(fn);
      return ' data-dc-' + name.slice(2).toLowerCase() + '="' + (handlers.length - 1) + '"';
    });
    str = str.replace(/\sref="\{\{([\s\S]*?)\}\}"/g, function (_, e) {
      var fn = ev(e.trim(), scope);
      if (typeof fn !== 'function') return '';
      refs.push(fn);
      return ' data-dc-ref="' + (refs.length - 1) + '"';
    });
    return str.replace(/\{\{([\s\S]*?)\}\}/g, function (_, e) {
      var v = ev(e.trim(), scope);
      return v == null || v === false ? '' : String(v);
    });
  }
  function expand(str, scope) {
    var re = /<(sc-for|sc-if)\b([^>]*)>/, m, out = '';
    while ((m = re.exec(str))) {
      var tag = m[1], start = m.index, openEnd = start + m[0].length;
      var depth = 1, i = openEnd, tr = new RegExp('<' + tag + '\\b|</' + tag + '>', 'g'), t;
      tr.lastIndex = openEnd;
      while ((t = tr.exec(str))) { depth += t[0][1] === '/' ? -1 : 1; if (!depth) { i = t.index; break; } }
      var inner = str.slice(openEnd, i), after = str.slice(i + tag.length + 3);
      out += subst(str.slice(0, start), scope);
      if (tag === 'sc-if') { if (ev(attrExpr(m[2], 'value'), scope)) out += expand(inner, scope); }
      else {
        var as = (m[2].match(/as="(\w+)"/) || [])[1] || 'item';
        var list = ev(attrExpr(m[2], 'list'), scope) || [];
        for (var k = 0; k < list.length; k++) {
          var sc = Object.create(scope); sc[as] = list[k]; sc.$index = k;
          out += expand(inner, sc);
        }
      }
      str = after;
    }
    return out + subst(str, scope);
  }

  var comp = null, pending = false, mounted = false;
  window.DCLogic = function DCLogic() { this.state = {}; this.props = PROPS; };
  window.DCLogic.prototype.setState = function (s) {
    var next = typeof s === 'function' ? s(this.state, this.props) : s;
    Object.assign(this.state, next || {});
    if (!pending) { pending = true; requestAnimationFrame(render); }
  };

  function render() {
    pending = false;
    handlers = []; refs = [];
    var vals = {};
    try { vals = comp && comp.renderVals ? comp.renderVals() : {}; } catch (e) { console.error(e); }
    var scope = Object.assign(Object.create(null), vals);
    var html = expand(tplEl.innerHTML, scope);
    var next = document.createElement('div');
    next.id = 'dc-root';
    next.innerHTML = html;
    window.morphdom(root, next, {
      onBeforeElUpdated: function (from, to) {
        // keep what the visitor typed
        if ((from.tagName === 'INPUT' || from.tagName === 'TEXTAREA' || from.tagName === 'SELECT') && from === document.activeElement) {
          to.value = from.value;
        }
        return !from.isEqualNode(to);
      }
    });
    root.querySelectorAll('[data-dc-ref]').forEach(function (el) {
      var fn = refs[+el.getAttribute('data-dc-ref')]; if (fn) try { fn(el); } catch (e) {}
    });
    if (!mounted) {
      mounted = true;
      if (comp && comp.componentDidMount) try { comp.componentDidMount(); } catch (e) { console.error(e); }
    }
  }

  ['click', 'change', 'input', 'keydown', 'keyup', 'pointerdown', 'pointerup', 'mouseenter', 'mouseleave', 'submit'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var attr = 'data-dc-' + type, el = e.target && e.target.closest ? e.target.closest('[' + attr + ']') : null;
      if (!el && type === 'input') { attr = 'data-dc-change'; el = e.target && e.target.closest ? e.target.closest('[' + attr + ']') : null; }
      if (!el || !root.contains(el)) return;
      var fn = handlers[+el.getAttribute(attr)];
      if (fn) { try { fn(e); } catch (err) { console.error(err); } }
    }, type === 'mouseenter' || type === 'mouseleave');
  });

  window.__dcStart = function (Component) {
    if (Component) { comp = new Component(); comp.props = PROPS; comp.state = comp.state || {}; }
    render();
  };
})();
