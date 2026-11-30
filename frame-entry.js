// Component documents run only in their checkout iframe. Direct links open the workbench entrance.
if (window.parent === window) {
  location.replace(new URL('./',location.href));
} else {
  const script = document.createElement('script');
  script.src = document.currentScript.dataset.source;
  document.body.append(script);
}
