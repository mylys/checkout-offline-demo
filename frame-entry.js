// Component documents run only in their checkout iframe. Direct links open the workbench entrance.
if (window.parent === window) {
  location.replace(new URL('./',location.href));
} else {
  for (const src of ['./checkout-sites.js?v=2.6.1', document.currentScript.dataset.source]) {
    const script = document.createElement('script');
    script.async = false;
    script.src = src;
    document.body.append(script);
  }
}
