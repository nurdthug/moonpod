// MoonPod mint page. No outside code: it talks to the wallet and the MoonPod Genesis contract directly.
(function () {
  var S = window.MINT || { chainId: 1, rpc: ['https://eth.drpc.org', 'https://1rpc.io/eth'], address: '0x82d13340CEaF373884Ed6dc48f0ceD79954BDc76' };
  var PRICE = 10n ** 17n, MAX = 888, CAP = 5, $ = function (i) { return document.getElementById(i); };
  var F = { mintPublic: '0xefd0cbf9', totalSupply: '0x18160ddd', publicSaleActive: '0xbc8893b4', paused: '0x5c975abb', price: '0x611f3f10' };
  var me = null, W = null, st = null, busy = false, found = [], hex = '0x' + S.chainId.toString(16);
  window.addEventListener('eip6963:announceProvider', function (e) { if (!found.some(function (f) { return f.info.uuid === e.detail.info.uuid; })) found.push(e.detail); });
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  function say(t) { $('msg').textContent = t || ''; $('msg').classList.toggle('good', /^Done/.test(t || '')); }
  function qty() { return parseInt($('qty').value, 10); }
  function cost() { var n = qty(); return n === 10 ? '1' : '0.' + n; }
  function wallet(m, p) { return W.request({ method: m, params: p || [] }); }
  async function rpc(m, p) {
    var last;
    for (var k = 0; k < 2; k++) for (var i = 0; i < S.rpc.length; i++) {
      var j; try { var r = await fetch(S.rpc[i], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: m, params: p }) }); j = await r.json(); } catch (e) { last = e; continue; }
      if (!j.error) return j.result; last = j.error; if (j.error.data || /revert|insufficient/i.test(j.error.message || '')) throw last;
    }
    throw last;
  }
  async function read(f) { return BigInt(await rpc('eth_call', [{ to: S.address, data: F[f] }, 'latest'])); }
  async function load() {
    try {
      var n = Number(await read('totalSupply')), on = !!(await read('publicSaleActive')), p = !!(await read('paused')), pr = await read('price');
      st = { n: n, on: on && !p && pr === PRICE && n < MAX };
      $('minted').textContent = n + ' of ' + MAX + ' minted'; $('meter').setAttribute('aria-valuenow', n); $('meter').firstElementChild.style.width = n / MAX * 100 + '%';
    } catch (e) { st = null; }
    button();
  }
  function button() {
    var b = $('go'), t, off = true;
    $('out').textContent = cost() + ' ETH';
    if (!st) t = 'Loading';
    else if (st.n >= MAX) t = 'All 888 are minted';
    else if (!st.on) t = 'Minting is paused';
    else if (!me) { t = 'Connect wallet'; off = false; }
    else if (!$('agree').checked) t = 'Tick the box to go on';
    else { t = 'Mint ' + qty() + (qty() > 1 ? ' Pods' : ' Pod') + ' for ' + cost() + ' ETH'; off = false; }
    b.textContent = t; b.disabled = off || busy;
  }
  function choose() {
    if (found.length < 2) return Promise.resolve(found.length ? found[0].provider : window.ethereum);
    return new Promise(function (ok) {
      var box = $('wallets'); box.textContent = ''; box.hidden = false; say('Which wallet do you want to use?');
      found.forEach(function (f) { var b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = f.info.name; b.addEventListener('click', function () { box.hidden = true; say(''); ok(f.provider); }); box.appendChild(b); });
    });
  }
  async function chain() { if (await wallet('eth_chainId') !== hex) await wallet('wallet_switchEthereumChain', [{ chainId: hex }]); if (await wallet('eth_chainId') !== hex) throw new Error('wrong network'); }
  async function connect() {
    W = await choose();
    if (!W) { say('No wallet found. Open this page in a wallet app such as MetaMask, or add its extension to your browser.'); return; }
    var a = await wallet('eth_requestAccounts'); await chain(); me = a[0];
    if (W.on && !W.moonpodmint) { W.moonpodmint = true; W.on('accountsChanged', function (x) { me = x[0] || null; button(); }); }
    say('Connected: ' + me.slice(0, 6) + '\u2026' + me.slice(-4)); button();
  }
  function why(e) {
    var s = JSON.stringify(e, Object.getOwnPropertyNames(e || {})) || '';
    if (e && e.code === 4001) return 'You cancelled it in your wallet. Nothing was sent.';
    if (/524f409b/.test(s)) return 'That is over the limit of 5 Pods per wallet.';
    if (/insufficient funds|exceeds (the )?balance/i.test(s)) return 'There is not enough ETH in this wallet for the Pods and the network fee.';
    if (/wrong network/.test(s)) return 'Switch your wallet to Ethereum and try again.';
    return 'That did not go through. Check your wallet before you try again.';
  }
  async function mint() {
    var n = qty(), sent = null; busy = true; button(); say('Checking');
    try {
      await chain();
      var tx = { from: me, to: S.address, data: F.mintPublic + n.toString(16).padStart(64, '0'), value: '0x' + (PRICE * BigInt(n)).toString(16) };
      tx.gas = '0x' + (BigInt(await rpc('eth_estimateGas', [tx])) * 12n / 10n).toString(16);
      say('Confirm it in your wallet'); sent = await wallet('eth_sendTransaction', [tx]); say('Sent. Waiting for the network');
      var r = null, k = 0;
      while (!r && k++ < 150) { try { r = await rpc('eth_getTransactionReceipt', [sent]); } catch (e) {} if (!r) await new Promise(function (ok) { setTimeout(ok, 3000); }); }
      busy = false; await load();
      if (!r) { say('Still waiting. Check your wallet before you try again.'); return; }
      if (r.status !== '0x1') { say('The network turned it down. Your ETH stayed in your wallet, minus the fee.'); return; }
      var ids = r.logs.filter(function (l) { return l.topics.length === 4 && l.address.toLowerCase() === S.address.toLowerCase() && /^0xddf252ad/.test(l.topics[0]); }).map(function (l) { return '#' + BigInt(l.topics[3]); }).join(', ');
      say('Done. You minted Pod ' + ids + '.'); $('after').hidden = false;
      $('tell').href = 'mailto:mission@moonpod.space?subject=' + encodeURIComponent('Message for Pod ' + ids) + '&body=' + encodeURIComponent('My Pod: ' + ids + '\nTransaction: ' + sent + '\n\nMy message (up to 88 letters):\n');
      $('share').href = 'https://x.com/intent/post?text=' + encodeURIComponent('I just minted MoonPod ' + ids + ' of 888. @MoonPodSpace') + '&url=' + encodeURIComponent('https://moonpod.space/mint.html');
    } catch (e) { busy = false; button(); say(sent ? 'Sent, but we could not confirm it here. Check your wallet before you try again.' : why(e)); }
  }
  $('qty').addEventListener('change', button); $('agree').addEventListener('change', button);
  $('go').addEventListener('click', function () { (me ? mint() : connect()).catch(function (e) { say(why(e)); }); });
  load(); setInterval(function () { if (!busy && !document.hidden) load(); }, 30000);
})();
