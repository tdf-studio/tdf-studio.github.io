import { language, languages, t } from './i18n.mjs';
import { products } from './support-products.mjs';
import { openlabConfig as config } from './openlab-config.mjs';

const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const id = params.get('id');
const statusFilter = $('#status-filter');
const statuses = ['Under Review', 'Planned', 'In Development', 'Beta Testing', 'Released', 'Not Planned', 'Duplicate'];
const configured = Boolean(config.endpoint && config.turnstileSiteKey);
const proposalForm = $('#proposal');
const productFilter = $('#product-filter');
const inboundProduct = Object.hasOwn(products, params.get('product')) ? params.get('product') : 'studio';
const inboundType = ['support','problem','feature'].includes(params.get('type')) ? params.get('type') : 'proposal';
const rawInboundLang = params.get('lang') || '';
const inboundLang = rawInboundLang.length <= 20 && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(rawInboundLang) ? rawInboundLang : '';
const contentLanguage = proposalForm.elements.language;
let contentLanguageChosen = false;
function resetContentLanguage() {
  const options = Object.entries(languages).map(([code, name]) => new Option(name, code));
  if (inboundLang && !Object.hasOwn(languages, inboundLang)) {
    let name = inboundLang;
    try { name = new Intl.DisplayNames([inboundLang], { type: 'language' }).of(inboundLang) || inboundLang; } catch { /* Keep the supplied valid language code visible. */ }
    options.push(new Option(name, inboundLang));
  }
  contentLanguage.replaceChildren(...options);
  contentLanguage.value = inboundLang || language;
  contentLanguageChosen = false;
}
contentLanguage.addEventListener('change', () => { contentLanguageChosen = true; });
const inboundVersion = /^(?:development|[0-9]+(?:\.[0-9]+){0,3}(?:-[a-zA-Z0-9.]+)?)$/.test(params.get('version') || '') ? params.get('version') : '';
const inboundEdition = ['personal','pro','standard'].includes(params.get('edition')) ? params.get('edition') : '';
const inboundPlatform = ['windows','macos','linux','android','ios','fire-tv','android-tv','web','unknown'].includes(params.get('platform')) ? params.get('platform') : '';
const inboundRuntime = ['python-webview','godot','dotnet-winui'].includes(params.get('runtime')) ? params.get('runtime') : '';
const fragmentParams = new URLSearchParams(location.hash.slice(1));
const inboundRuntimeVersion = /^(?:[0-9]{1,3}\.){1,2}[0-9]{1,3}$/.test(fragmentParams.get('runtime_version') || '') ? fragmentParams.get('runtime_version') : '';
const privateRequest = () => ['support','problem'].includes(proposalForm.elements.request_type.value);
const integrationCopy = {
  en: ['Product','All products','Request type','Public proposal','Feature suggestion','Report a problem (private)','Contact support (private)','Your request is private and will be sent only to the OpenLab support team. Enable email updates to receive replies.','Preview optional diagnostics','Include this technical information'],
  de: ['Produkt','Alle Produkte','Anfragetyp','Öffentlicher Vorschlag','Funktionsvorschlag','Problem melden (privat)','Support kontaktieren (privat)','Deine Anfrage bleibt privat und geht nur an das OpenLab-Supportteam. Aktiviere E-Mail-Updates, um Antworten zu erhalten.','Optionale Diagnosedaten ansehen','Diese technischen Informationen beifügen'],
  hr: ['Proizvod','Svi proizvodi','Vrsta zahtjeva','Javni prijedlog','Prijedlog funkcionalnosti','Prijavi problem (privatno)','Kontaktiraj podršku (privatno)','Zahtjev je privatan i šalje se samo OpenLab podršci. Uključi obavijesti e-poštom za odgovore.','Pregled neobavezne dijagnostike','Priloži ove tehničke informacije']
};
function configureIntegration(reset = false) {
  const labels = integrationCopy[language] || ['product','allProducts','requestType','publicProposal','featureSuggestion','privateProblem','privateSupport','privateGuidance','diagnosticsTitle','diagnosticsConsent'].map(key => t(key));
  const productValue = reset ? inboundProduct : proposalForm.elements.product.value || inboundProduct;
  const typeValue = reset ? inboundType : proposalForm.elements.request_type.value || inboundType;
  const filterValue = reset ? (params.has('product') ? inboundProduct : '') : productFilter.value;
  productFilter.replaceChildren(new Option(labels[1], ''), ...Object.entries(products).map(([key,name]) => new Option(name,key)));
  productFilter.value = filterValue;
  productFilter.setAttribute('aria-label', labels[0]);
  proposalForm.elements.product.replaceChildren(...Object.entries(products).map(([key,name]) => new Option(name,key)));
  proposalForm.elements.product.value = productValue;
  proposalForm.elements.request_type.replaceChildren(...['proposal','feature','problem','support'].map((key,i) => new Option(labels[3+i],key)));
  proposalForm.elements.request_type.value = typeValue;
  $('#support-product-label').textContent = labels[0]; $('#support-type-label').textContent = labels[2];
  $('#private-guidance').textContent = labels[7]; $('#diagnostics-title').textContent = labels[8]; $('#diagnostics-consent').textContent = labels[9];
  syncIntegration();
}
function syncIntegration() {
  const selected = proposalForm.elements.request_type.value, privateMode = privateRequest();
  if (selected === 'feature') proposalForm.elements.category.value = 'feature';
  if (selected === 'problem') proposalForm.elements.category.value = 'bug';
  if (selected === 'support') proposalForm.elements.category.value = 'issue';
  $('#private-guidance').hidden = !privateMode;
  $('#submit-heading').textContent = privateMode || selected === 'feature' ? proposalForm.elements.request_type.selectedOptions[0].textContent : t('submit');
  proposalForm.querySelector('[data-t=caution]').hidden = privateMode;
  const sameProduct = proposalForm.elements.product.value === inboundProduct;
  const details = sameProduct ? [products[inboundProduct], inboundVersion, inboundEdition, inboundPlatform, inboundLang].filter(Boolean) : [];
  $('#integration-context').textContent = details.join(' · ');
  $('#integration-context').hidden = !params.has('product') || !sameProduct;
  $('#diagnostics-preview').hidden = !privateMode || !sameProduct || !inboundRuntime;
  $('#diagnostics-data').textContent = JSON.stringify({ product: products[inboundProduct], version: inboundVersion, edition: inboundEdition, platform: inboundPlatform, language: inboundLang, runtime: inboundRuntime, runtimeVersion: inboundRuntimeVersion }, null, 2);
  if ($('#diagnostics-preview').hidden) proposalForm.elements.diagnostics_consent.checked = false;
}
const voteDialog = $('#vote-dialog');
const confirmationDialog = $('#confirm-dialog');
const confirmationForm = $('#confirmation');
let currentStatus;
let entries = [];
let releases = [];
let loading = false;
let offset = 0;
let releaseOffset = 0;
let query = params.get('q') || '';
let voteID;
let challenge;
let captchaScript;
const captchaIDs = new Map();
const requestIDs = new WeakMap();

function make(tag, label, className) {
  const element = document.createElement(tag);
  if (label != null) element.textContent = label;
  if (className) element.className = className;
  return element;
}

function status(key, vars = {}) {
  currentStatus = key ? { key, vars } : undefined;
  $('#service-status').hidden = !key;
  $('#service-status').textContent = key ? t(key, vars) : '';
}

function link(text, href) {
  const anchor = make('a', text);
  anchor.href = href;
  return anchor;
}

const proposalURL = id => 'openlab.html?id=' + encodeURIComponent(id) + '#board';

function itemCard(entry, detail = false, releaseOnly = false) {
  const card = make('article', null, 'proposal-card');
  card.dataset.status = entry.status;
  if (detail) card.classList.add('proposal-detail');
  const translation = entry.translation;
  const title = translation?.title ?? entry.title;
  const heading = make('h3');
  if (detail) heading.textContent = title;
  else heading.append(link(title, proposalURL(entry.id)));
  const meta = make('div', null, 'meta');
  meta.append(make('span', [entry.id, t(entry.source)].join(' · '), 'proposal-identity'),
    make('span', t(entry.status), 'status-pill'));
  card.append(meta, heading);
  if (!releaseOnly) {
    const body = make('p', translation?.body ?? entry.body, 'body');
    body.dir = 'auto';
    body.lang = translation?.language ?? entry.language;
    heading.dir = 'auto';
    heading.lang = body.lang;
    const context = [products[entry.product], t(entry.category), entry.nickname].filter(Boolean).join(' · ');
    card.append(make('p', context, 'proposal-context'));
    if (detail) card.append(body);
    if (detail && translation) {
      const original = make('details');
      const originalBody = make('p', entry.title + '\n\n' + entry.body, 'body');
      originalBody.lang = entry.language;
      originalBody.dir = 'auto';
      original.append(make('summary', t('original')), originalBody);
      card.append(original);
    }
    const actions = make('div', null, 'proposal-actions');
    actions.append(make('span', t('votes') + ' ' + entry.votes, 'vote-count'));
    if (entry.duplicate_of) actions.append(link(t('canonical', { id: entry.duplicate_of }), proposalURL(entry.duplicate_of)));
    else {
      const vote = make('button', t('vote'));
      vote.type = 'button';
      vote.dataset.voteId = entry.id;
      vote.setAttribute('aria-label', t('voteFor', { id: entry.id }));
      vote.addEventListener('click', () => openVote(entry.id));
      actions.append(vote);
    }
    card.append(actions);
  }
  if (entry.status === 'Released' && entry.evidence && entry.version) {
    try {
      const url = new URL(entry.evidence);
      if (url.protocol === 'https:') {
        const evidence = link(t('evidence') + ' · ' + entry.version, url.href);
        evidence.rel = 'noreferrer';
        const line = make('p');
        line.append(evidence);
        card.append(line);
      }
    } catch { /* Invalid evidence is omitted. */ }
  }
  if (detail && entry.events?.length) {
    const history = make('section');
    history.append(make('h3', t('history')));
    const list = make('ol');
    const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium' });
    for (const event of entry.events) {
      if (!event.status && event.action !== 'reply') continue;
      const row = make('li');
      row.append(make('strong', date.format(new Date(event.created_at)) + ' · ' + t(event.status || 'reply')));
      if (event.message) row.append(make('p', event.message, 'body'));
      list.append(row);
    }
    history.append(list);
    card.append(history);
  }
  return card;
}

function render() {
  if (!configured) return;
  const activeVote = document.activeElement?.dataset.voteId;
  $('#results').replaceChildren(...(entries.length ? entries.map(entry => itemCard(entry, Boolean(id))) : [make('p', t('empty'))]));
  $('#releases').replaceChildren(...(releases.length ? releases.map(entry => itemCard(entry, false, true)) : [make('p', t('noReleases'))]));
  $('#pagination').hidden = Boolean(id) || (!offset && entries.length < 30);
  $('#prev').disabled = offset === 0;
  $('#next').disabled = entries.length < 30;
  $('#release-pagination').hidden = !releaseOffset && releases.length < 30;
  $('#release-prev').disabled = releaseOffset === 0;
  $('#release-next').disabled = releases.length < 30;
  if (activeVote) $('#results').querySelector('[data-vote-id="' + CSS.escape(activeVote) + '"]')?.focus({ preventScroll: true });
}

async function api(params, data) {
  const url = new URL(config.endpoint);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, data ? {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(15000)
  } : { signal: AbortSignal.timeout(15000) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'unavailable');
  return result;
}

let refreshNumber = 0;
async function refresh(quiet = false) {
  if (!configured || (quiet && loading)) return;
  if (quiet && (voteDialog.open || confirmationDialog.open || document.activeElement?.closest('#results a, #releases a'))) return;
  const number = ++refreshNumber;
  const nextParams = id ? { id, lang: language } : { q: query, lang: language, offset, status: statusFilter.value, product: productFilter.value };
  if (!quiet) status('loading');
  loading = true;
  try {
    const [nextEntries, nextReleases] = await Promise.all([
      api(nextParams), api({ lang: language, status: 'Released', offset: releaseOffset, product: productFilter.value })
    ]);
    if (number !== refreshNumber) return;
    if (!quiet || JSON.stringify([entries, releases]) !== JSON.stringify([nextEntries, nextReleases])) {
      entries = nextEntries;
      releases = nextReleases;
      render();
    }
    if (currentStatus?.key === 'loading' || currentStatus?.key === 'unavailable') status();
  } catch {
    if (!quiet && number === refreshNumber) status('unavailable');
  } finally { if (number === refreshNumber) loading = false; }
}

function report(error, local) {
  const key = ['captcha', 'limited', 'invalid', 'code', 'image', 'large'].includes(error.message) ? error.message : 'unavailable';
  if (local) local.textContent = t(key);
  else status(key);
}

function loadCaptcha() {
  if (!captchaScript) captchaScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = resolve;
    script.onerror = () => { captchaScript = null; script.remove(); reject(new Error('unavailable')); };
    document.head.append(script);
  });
  return captchaScript;
}

async function captcha(action) {
  await loadCaptcha();
  if (!captchaIDs.has(action)) {
    const widget = window.turnstile.render('#' + action + '-captcha', {
      sitekey: config.turnstileSiteKey, action, theme: 'dark', size: 'flexible'
    });
    captchaIDs.set(action, widget);
  }
  return captchaIDs.get(action);
}

async function openVote(id) {
  voteID = id;
  $('#vote-title').textContent = t('voteFor', { id });
  $('#vote-form [role=status]').textContent = '';
  voteDialog.showModal();
  try { await captcha('vote'); } catch (error) { report(error, $('#vote-form [role=status]')); }
}

async function image(file) {
  if (!file?.size) return '';
  if (file.size > 750000 || !['image/png', 'image/jpeg'].includes(file.type)) throw new Error('image');
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  return btoa(binary);
}

function start(form, action) {
  form.addEventListener('input', () => requestIDs.delete(form));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button.primary');
    const local = form.querySelector('[role=status]');
    let widget;
    button.disabled = true;
    try {
      widget = await captcha(action);
      const token = window.turnstile.getResponse(widget);
      if (!token) throw new Error('captcha');
      const fields = Object.fromEntries(new FormData(form));
      const request = action === 'submit'
        ? { ...fields, image: await image(fields.image), notify: fields.notify === 'on', product_version: fields.product === inboundProduct ? inboundVersion : '', source_language: fields.product === inboundProduct ? inboundLang : '', edition: fields.product === inboundProduct ? inboundEdition : '', platform: fields.product === inboundProduct ? inboundPlatform : '', diagnostics_consent: privateRequest() && !$('#diagnostics-preview').hidden && fields.diagnostics_consent === 'on', diagnostic_runtime: fields.diagnostics_consent === 'on' ? inboundRuntime : '', diagnostic_runtime_version: fields.diagnostics_consent === 'on' ? inboundRuntimeVersion : '' }
        : { email: fields.email, request: voteID };
      if (!requestIDs.has(form)) requestIDs.set(form, crypto.randomUUID());
      const result = await api({}, { ...request, action, id: requestIDs.get(form), captcha: token });
      requestIDs.delete(form);
      challenge = result.challenge;
      if (voteDialog.open) voteDialog.close();
      confirmationForm.reset();
      confirmationForm.querySelector('[role=status]').textContent = '';
      confirmationDialog.showModal();
    } catch (error) { report(error, local); }
    finally {
      if (widget != null && window.turnstile.getResponse(widget)) window.turnstile.reset(widget);
      button.disabled = false;
    }
  });
}

confirmationForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = confirmationForm.querySelector('button.primary');
  button.disabled = true;
  try {
    const result = await api({}, { action: 'confirm', challenge, code: confirmationForm.elements.code.value });
    confirmationDialog.close();
    if (result.purpose === 'submit') {
      proposalForm.reset();
      resetContentLanguage();
      configureIntegration(true);
    }
    status(result.purpose === 'submit' ? 'submitted' : 'voted', { id: result.id });
    $('#service-status').scrollIntoView({ block: 'center' });
    if (result.purpose === 'vote') await refresh(true);
  } catch (error) { report(error, confirmationForm.querySelector('[role=status]')); }
  finally { button.disabled = false; }
});

for (const close of document.querySelectorAll('dialog .close')) {
  close.addEventListener('click', () => close.closest('dialog').close());
}
$('#search').addEventListener('submit', event => {
  event.preventDefault();
  query = event.currentTarget.elements.query.value.trim();
  offset = 0;
  refresh();
});
productFilter.addEventListener('change', () => { offset = releaseOffset = 0; refresh(); });
proposalForm.elements.product.addEventListener('change', syncIntegration);
proposalForm.elements.request_type.addEventListener('change', syncIntegration);
statusFilter.addEventListener('change', () => { offset = 0; refresh(); });
$('#prev').addEventListener('click', () => { offset -= 30; refresh(); });
$('#next').addEventListener('click', () => { offset += 30; refresh(); });
$('#release-prev').addEventListener('click', () => { releaseOffset -= 30; refresh(); });
$('#release-next').addEventListener('click', () => { releaseOffset += 30; refresh(); });
function fillStatuses() {
  const value = statusFilter.value;
  statusFilter.replaceChildren(new Option(t('allStatuses'), ''), ...statuses.map(key => new Option(t(key), key)));
  statusFilter.value = value;
}
document.addEventListener('tdf-language', () => {
  fillStatuses();
  configureIntegration();
  if (currentStatus) status(currentStatus.key, currentStatus.vars);
  if (!contentLanguageChosen && !inboundLang && !proposalForm.elements.body.value) contentLanguage.value = language;
  if (voteDialog.open) $('#vote-title').textContent = t('voteFor', { id: voteID });
  refresh(true);
  render();
});

if (configured) {
  proposalForm.hidden = false;
  resetContentLanguage();
  configureIntegration(true);
  if (location.hash.startsWith('#submit&')) requestAnimationFrame(() => $('#submit').scrollIntoView());
  $('#search').hidden = Boolean(id);
  $('#search').elements.query.value = query;
  $('#back').hidden = !id;
  fillStatuses();
  start(proposalForm, 'submit');
  start($('#vote-form'), 'vote');
  const observer = new IntersectionObserver(records => {
    if (records.some(record => record.isIntersecting)) {
      observer.disconnect();
      captcha('submit').catch(error => report(error));
    }
  });
  observer.observe($('#submit-captcha'));
  const unsubscribe = new URLSearchParams(location.hash.slice(1)).get('unsubscribe');
  if (unsubscribe && id) {
    const section = $('#unsubscribe');
    section.hidden = false;
    const button = $('#unsubscribe-action');
    button.focus();
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await api({}, { action: 'unsubscribe', request: id, token: unsubscribe });
        history.replaceState(null, '', location.pathname + location.search);
        section.hidden = true;
        status('unsubscribed');
        $('#service-status').scrollIntoView({ block: 'center' });
      } catch (error) { report(error); }
      finally { button.disabled = false; }
    });
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(true); }, 30000);
} else {
  status('staging');
  $('#wall').hidden = $('#board').hidden = $('#submit').hidden = true;
  for (const button of document.querySelectorAll('.hero .button')) button.hidden = true;
  for (const anchor of document.querySelectorAll('.top nav a')) anchor.hidden = true;
}
