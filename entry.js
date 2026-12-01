export async function loadPage() {
  const returned = location.pathname.endsWith('/return.html');
  const desktop = !returned && new URLSearchParams(location.search).get('desktop') === '1';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = desktop || returned ? './styles.css?v=2.6.2' : './workbench.css?v=2.6.2';
  try {
    const styled = new Promise((resolve,reject) => { css.onload = resolve; css.onerror = reject; });
    document.head.append(css);
    const view = returned ? './return-view.txt?v=2.6.2' : './workbench-view.txt?v=2.6.2';
    const [markup] = await Promise.all([fetch(view).then(response => {
      if (!response.ok) throw new Error('页面加载失败');
      return response.text();
    }), styled]);
    // Parse while detached so the desktop download image stays inside its inert template.
    const template = document.createElement('template');
    template.innerHTML = markup;
    document.body.replaceChildren(desktop ? template.content.querySelector('#desktop-view').content : template.content);
    document.body.classList.remove('access-page');
    document.getElementById('access-style')?.remove();
    if (returned) await import('./return.js?v=2.6.2');
    else if (desktop) await import('./local-workspace.js?v=2.6.2');
    else {
      await import('./checkout-options.js?v=2.6.2');
      await import('./workbench.js?v=2.6.2');
      const section = location.hash === '#orders' ? 'ordersWorkspace' : location.hash.slice(1);
      if (section) document.getElementById(section)?.scrollIntoView();
    }
  } catch {
    const message = document.createElement('p');
    message.textContent = '工作台未能加载。请检查网络后重试。';
    const retry = document.createElement('button');
    retry.type = 'button'; retry.textContent = '重新加载';
    retry.onclick = () => location.reload();
    document.body.replaceChildren(message,retry);
  } finally {
    document.body.inert = false;
    document.body.removeAttribute('aria-busy');
  }
}
