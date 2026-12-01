// Shared by the workbench and its isolated cashier frames (classic scripts in opaque origins).
(() => {
  const apiOrigins = {
    sg:'https://acquirer-payment-checkout-sg.pingpongx.com',
    fra:'https://acquirer-payment.pingpongx.com',
    us:'https://acquirer-payment-checkout-us.pingpongx.com',
    sandbox:'https://sandbox-acquirer-payment.pingpongx.com'
  };
  const cdn = 'https://acquirer-cdn.pingpongx.com/acquirer';
  const fraCdn = 'https://payssr-cdn.pingpongx.com/production-fra';
  const routes = Object.create(null);
  for (const [site, origin] of Object.entries(apiOrigins)) {
    const sandbox = site === 'sandbox';
    const regionalCdn = site === 'sg' || site === 'us';
    const directory = regionalCdn ? 'production-' + site : sandbox ? 'sandbox' : 'production';
    const script = sandbox ? 'sandbox/pp-checkout.js' : 'pp-checkout.js';
    routes[site] = Object.freeze({
      site, region:sandbox ? 'fra' : site, prePay:origin + '/v4/payment/prePay',
      elements:cdn + '/components/sdk/' + directory + '/v1/index.js',
      onepage:regionalCdn ? cdn + '/checkout-onepage/' + directory + '/pp-checkout.js' : fraCdn + '/acquirer-checkout-onepage/' + script,
      embedded:regionalCdn ? cdn + '/checkout-web/' + directory + '/pp-checkout.js' : fraCdn + '/acquirer-checkout-web/' + script
    });
  }
  function routeFor(env, productionSite) {
    if (env === 'sandbox') return routes.sandbox;
    if (env === 'production' && Object.hasOwn(routes,productionSite) && productionSite !== 'sandbox') return routes[productionSite];
    throw new Error('支付环境或生产站点无效');
  }
  function validateSdkUrl(route, mode, value) {
    const url = new URL(value);
    // Embedded prePay responses can append a signed query to the regional script URL.
    const address = mode === 'embedded' ? url.origin + url.pathname : url.href;
    if (url.username || url.password || !['elements','onepage','embedded'].includes(mode) || address !== route[mode]) {
      throw new Error('SDK 脚本地址与当前站点或支付模式不一致');
    }
    return url.href;
  }
  globalThis.CheckoutSites = Object.freeze({routeFor,validateSdkUrl});
})();
