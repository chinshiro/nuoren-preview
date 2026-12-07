const roypowPreviewAssetsBase = new URL('./', document.currentScript.src);
window.roypowPreviewAsset = path => new URL(path, roypowPreviewAssetsBase).href;
// Static review mode also disables native anchor easing for consistent exports.
if (new URLSearchParams(location.search).has('still')) document.documentElement.style.scrollBehavior = 'auto';
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const dialog = $('#site-dialog');
let currentVoltage = '48';
let fitment = null;
let dialogTrigger = null;

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const emailLink = (subject, body = '') => `mailto:jerry.zhang@roypow.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const emailButton = (label, subject, body = '') => `<a class="button button-dark" href="${emailLink(subject, body)}">${label}</a>`;

function closeMenus() {
  $$('.nav-toggle').forEach(button => {
    button.setAttribute('aria-expanded', 'false');
    document.getElementById(button.getAttribute('aria-controls')).hidden = true;
  });
}
$$('.nav-toggle').forEach(button => button.addEventListener('click', event => {
  const opening = event.detail > 0 && matchMedia('(min-width:1181px) and (hover:hover)').matches ? true : button.getAttribute('aria-expanded') !== 'true';
  closeMenus();
  button.setAttribute('aria-expanded', String(opening));
  document.getElementById(button.getAttribute('aria-controls')).hidden = !opening;
}));
document.addEventListener('click', event => { if (!event.target.closest('.nav-group')) closeMenus(); });
document.addEventListener('focusin', event => { if (!event.target.closest('.nav-group')) closeMenus(); });

const mobileToggle = $('.mobile-toggle');
function closeMobile() {
  mobileToggle.setAttribute('aria-expanded', 'false');
  mobileToggle.setAttribute('aria-label', 'Open navigation');
  $('#mobile-menu').hidden = true;
  document.body.classList.remove('menu-open');
}
mobileToggle.addEventListener('click', () => {
  const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  $('#mobile-menu').style.top = `${$('#header').getBoundingClientRect().bottom}px`;
  $('#mobile-menu').hidden = !open;
  document.body.classList.toggle('menu-open', open);
});
window.addEventListener('resize', () => { if (mobileToggle.getAttribute('aria-expanded') === 'true') $('#mobile-menu').style.top = `${$('#header').getBoundingClientRect().bottom}px`; });
const desktopMedia = matchMedia('(min-width:1181px)');
desktopMedia.addEventListener('change', event => { if (event.matches) closeMobile(); });

const photos = [
  {file:'pt6000-three-quarter-cutout.png', caption:'THREE-QUARTER VIEW', alt:'ROYPOW Platinum PT6000 battery, three-quarter view'},
  {file:'pt6000-connections-cutout.png', caption:'CONNECTION PANEL', alt:'Connection end of the ROYPOW Platinum PT6000 battery'},
  {file:'pt6000-top-cutout.png', caption:'TOP VIEW', alt:'Top view of the ROYPOW Platinum PT6000, labeled 51.2V 120Ah LiFePO4'}
];
function setPhoto(index) {
  const photo = photos[index];
  $('#product-photo').src = window.roypowPreviewAsset(`assets/${photo.file}`);
  $('#product-photo').alt = photo.alt;
  $('#photo-caption').textContent = photo.caption;
  window.platinumProductMotion?.();
  $$('.gallery [data-photo]').forEach((button, i) => {
    button.classList.toggle('selected', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}
$$('[data-photo]').forEach(button => button.addEventListener('click', () => setPhoto(Number(button.dataset.photo))));

function selectVoltage(voltage) {
  currentVoltage = voltage;
  if (!$('#battery-panel')) { openDialog(voltage === '48' ? 'product' : 'quote'); return; }
  $$('.voltage-tabs button').forEach(button => {
    const selected = button.dataset.voltage === voltage;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  $('#battery-panel').setAttribute('aria-labelledby', `tab-${voltage}`);
  const is48 = voltage === '48';
  $('.product-photo-wrap').hidden = !is48;
  $('.gallery').hidden = !is48;
  $('#other-voltage-visual').hidden = is48;
  $('#product-specs').hidden = !is48;
  $('#visual-model').textContent = is48 ? 'PT6000' : `${voltage}V RANGE`;
  $('#voltage-outline').textContent = `${voltage}V`;
  $('#product-kicker').textContent = is48 ? 'THE PT6000' : `${voltage}V GOLF CART POWER`;
  $('#product-title').innerHTML = is48 ? 'PT6000.' : `${voltage}V batteries.`;
  $('#product-description').textContent = is48 ? '48V 120Ah lithium golf cart battery.' : `Ask our team about ${voltage}V specifications and installation for your cart.`;
  $('#product-details').textContent = is48 ? 'Discover PT6000' : `Discuss ${voltage}V options`;
  $('#product-details').dataset.dialog = is48 ? 'product' : 'quote';
  $('#product-inquiry').textContent = is48 ? 'Request product information' : 'Get help with compatibility';
  $('#product-note').textContent = is48 ? '48V class · 51.2V on the product label.' : 'Product specifications and fitment by inquiry.';
  $('#photo-caption').textContent = is48 ? photos[0].caption : 'PRODUCT INFORMATION BY INQUIRY';
  if (is48) setPhoto(0);
  window.ScrollTrigger?.refresh();
}
$$('[data-voltage]').forEach(button => button.addEventListener('click', event => { if(!$('#battery-panel')) event.preventDefault(); selectVoltage(button.dataset.voltage); closeMenus(); closeMobile(); }));
$$('.voltage-tabs [role=tab]').forEach((tab, index, tabs) => tab.addEventListener('keydown', event => {
  let next;
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next === undefined) return;
  event.preventDefault(); tabs[next].focus(); selectVoltage(tabs[next].dataset.voltage);
}));
$$('.system-accordion details').forEach(detail => detail.addEventListener('toggle', () => {
  if (detail.open) $$('.system-accordion details').forEach(other => { if (other !== detail) other.open = false; });
  window.ScrollTrigger?.refresh();
}));

const policyPage = (title, text) => ({kicker:'SERVICES / '+title.toUpperCase(),title,body:`<p>${text}</p><p>Contact our team for the applicable terms for your product and location.</p>${emailButton('Request policy information','ROYPOW Platinum — '+title+' inquiry','Product of interest:\nLocation:\nQuestions:\n')}`});
const pages = {
  cartfit: () => ({kicker:"CART COMPATIBILITY",title:"Find your fit.",body:`<form id="fitment-form" class="inquiry-fields"><label>Cart brand<select name="brand" required><option value="">Select your brand</option><option>Club Car</option><option>E-Z-GO</option><option>Yamaha</option><option>Other</option></select></label><label>Cart model<input name="model" placeholder="Enter your model" required autocomplete="off"></label><label>System voltage<select name="voltage" required><option value="">Select voltage</option><option value="36">36V</option><option value="48">48V</option><option value="72">72V</option><option value="Not sure">I am not sure</option></select></label><button class="button button-dark" type="submit">Review my cart</button></form>`}),
  batteries: () => ({kicker:"GOLF CART BATTERIES",title:"Find your battery.",body:`<p>Choose your cart’s system voltage.</p><div class="battery-options"><button class="button button-dark" data-voltage="48" data-dialog="product">PT6000 · 48V 120Ah</button><button class="text-link" data-dialog="quote" data-battery-inquiry="36">36V options</button><button class="text-link" data-dialog="quote" data-battery-inquiry="72">72V options</button></div>`}),
  payment: () => policyPage('Payment Methods','Discuss the payment arrangements for your business inquiry with our team.'),
  warranty: () => ({kicker:'12-YEAR WARRANTY',title:'12-year warranty.',body:`<p>Coverage, eligibility and exclusions will be defined in the final warranty policy.</p>${emailButton('Request warranty details','ROYPOW Platinum — 12-year warranty details')}`}),
  shipping: () => policyPage('Shipping Policy','Ask about delivery availability and shipping arrangements for your destination.'),
  returns: () => policyPage('Return Policy','Request the applicable return conditions before placing an order.'),
  blogs: () => ({kicker:'EXPLORE / BLOGS',title:'Battery stories & know-how.',body:`<p>Explore ROYPOW Platinum product stories and golf cart battery knowledge.</p>${emailButton('Ask for product information','ROYPOW Platinum — product knowledge inquiry')}`}),
  news: () => ({kicker:'EXPLORE / NEWS',title:'The latest from Platinum.',body:`<p>Contact our team for ROYPOW Platinum brand and product news.</p>${emailButton('Contact our team','ROYPOW Platinum — brand news inquiry')}`}),
  product: () => ({kicker:'PLATINUM SERIES / PT6000', title:'48V 120Ah.<br>Meet the PT6000.', body:`<div class="dialog-product-stage"><img data-product-cutout="true" class="dialog-product" src="${window.roypowPreviewAsset('assets/pt6000-front-angle-cutout.png')}" width="1586" height="992" alt="ROYPOW Platinum PT6000 enclosure and connection panel"></div><p>48V 120Ah Lithium Golf Cart Battery.</p><dl><div><dt>Model</dt><dd>PT6000</dd></div><div><dt>Voltage class</dt><dd>48V</dd></div><div><dt>Product label voltage</dt><dd>51.2V</dd></div><div><dt>Capacity</dt><dd>120Ah</dd></div><div><dt>Chemistry</dt><dd>LiFePO₄</dd></div></dl><details open><summary>Kit contents & accessories</summary><p>Ask our team to confirm the charger, display, mounting brackets and cables supplied for your selected product and cart.</p><button class="text-link" data-dialog="accessories">Review kit requirements</button></details><details><summary>Cart compatibility & installation</summary><p>Share the make, model, year, system voltage and battery-space dimensions. Electrical and mounting requirements need to be reviewed for your exact cart.</p><button class="text-link" data-dialog="installation">Installation inquiry</button></details><details><summary>Specifications & manuals</summary><p>Request the complete specification sheet, dimensions and installation manual for your application.</p><button class="text-link" data-dialog="documents">Request documents</button></details>${emailButton('Request PT6000 information','ROYPOW Platinum — PT6000 product inquiry','Please send the PT6000 specifications, confirmed kit contents and installation information.\n\nCart make/model:\nModel year:\nCurrent system voltage:\nCompany:\n')}`}),
  installation: () => ({kicker:'PT6000 / FITMENT & INSTALLATION',title:'Review your installation.',body:`<p>Bring these details to your installer or share them with our team.</p><ul class="check-list"><li>Cart make, model and year</li><li>Existing system voltage, controller and motor</li><li>Battery-space dimensions and mounting points</li><li>Charger connection, display and cable requirements</li></ul>${emailButton('Ask about installation','ROYPOW Platinum — installation review','Cart make/model:\nModel year:\nSystem voltage:\nBattery-space dimensions:\nController/motor:\nCharger connection:\nParts required:\n')}<p class="email-note">Compatibility and kit contents must be confirmed for the exact cart.</p>`}),
  documents: () => ({kicker:'PT6000 / PRODUCT DOCUMENTS',title:'The details for your upgrade.',body:`<p>Ask for the specification sheet, dimension drawing, confirmed kit list and English installation manual.</p>${emailButton('Request product documents','ROYPOW Platinum — PT6000 document request','Please share the PT6000 specification sheet, dimensions, kit list and English installation manual.\n\nCart make/model:\nCompany:\n')}`}),
  quote: () => ({kicker:`${currentVoltage}V BATTERY INQUIRY`, title:'Let’s talk about your cart.', body:`<p>Share your make, model, model year and current system voltage. We can review the battery and installation details with you.</p>${emailButton('Start an email inquiry',`ROYPOW Platinum — ${currentVoltage}V battery inquiry`,`I'm interested in ${currentVoltage}V battery options.\n\nCart make/model:\nModel year:\nCurrent system voltage:\nCompany:\nIntended use:\n`)}<p class="email-note">This opens your email app. Your inquiry is sent only when you send the email.</p>`}),
  fitment: () => ({kicker:'YOUR CART / YOUR UPGRADE',title:'Let’s check the details.',body:`<p class="fit-summary">${escapeHTML(fitment.brand)} · ${escapeHTML(fitment.model)} · ${escapeHTML(fitment.voltage === 'Not sure' ? 'Voltage to confirm' : `${fitment.voltage}V`)}</p><p>We’ll need to confirm your model year, battery space and existing system before recommending a battery or installation kit.</p><p>Send your cart details to our team for a compatibility review.</p>${emailButton('Email my cart details','ROYPOW Platinum — cart compatibility inquiry',`Please help review compatibility for my cart.\n\nBrand: ${fitment.brand}\nModel: ${fitment.model}\nSystem voltage: ${fitment.voltage}\nModel year:\nExisting controller/motor:\nCompany:\n`)}<p class="email-note">This opens an email draft. A compatible product has not yet been confirmed.</p>`}),
  accessories: () => ({kicker:'ACCESSORIES / CHARGERS',title:'Complete your battery setup.',body:`<p>A battery upgrade also calls for a closer look at charging, connectors and mounting requirements.</p><ul class="check-list"><li>Battery charger and charging connection</li><li>Display and monitoring options</li><li>Brackets, cables and installation parts</li></ul><p>Tell us about your cart to confirm the parts and kit contents for your application.</p>${emailButton('Ask about accessories','ROYPOW Platinum — accessories and charger inquiry','My cart make/model:\nBattery/system voltage:\nParts I need:\n')}`}),
  system: () => ({kicker:'BATTERY / CHARGER / CONTROLLER / MOTOR',title:'See your system as a whole.',body:`<p>Share the battery voltage, controller model, motor details and charging setup from your cart. Our team can use that information to discuss your proposed upgrade.</p>${emailButton('Discuss my system','ROYPOW Platinum — power system inquiry','Cart make/model:\nModel year:\nBattery voltage:\nController model:\nMotor details:\nCharger details:\n')}`}),
  partner: () => ({kicker:'BECOME A DEALER',title:'Become a ROYPOW Platinum dealer.',body:`<p>Do you sell, service or install golf cart products? Introduce your business and tell us where you would like to bring ROYPOW Platinum.</p><form id="partner-form" class="inquiry-fields"><label>Business name<input name="company" autocomplete="organization" required></label><label>Your name<input name="name" autocomplete="name" required></label><label>Business location<input name="location" placeholder="City, state" required></label><label>Tell us about your business<textarea name="message" placeholder="Sales, installations, fleet service…" required></textarea></label><button class="button button-dark" type="submit">Prepare dealer inquiry</button></form><p class="email-note">The next step opens an email draft for you to review and send.</p>`}),
  dealer: () => ({kicker:'FIND A DEALER',title:'Find a Dealer.',body:`<p>Tell us your city or ZIP code and the product you’re interested in. Contact our team to ask about dealer availability in your area.</p>${emailButton('Ask about a local dealer','ROYPOW Platinum — local dealer inquiry','City / ZIP code:\nCart make/model:\nProduct of interest:\n')}`}),
  range: () => ({kicker:'SERVICES / RANGE CALCULATOR',title:'Plan your driving range.',body:`<p>Start with your battery, seats and terrain.</p><form id="range-form" class="inquiry-fields"><label>Battery<select name="battery" required><option value="PT6000 / 48V 120Ah">PT6000 / 48V 120Ah</option><option value="36V / specifications to confirm">36V / ask for specifications</option><option value="72V / specifications to confirm">72V / ask for specifications</option></select></label><fieldset class="seat-options"><legend>Cart seats</legend><label><input type="radio" name="seats" value="2" checked><span>2 seats</span></label><label><input type="radio" name="seats" value="4"><span>4 seats</span></label><label><input type="radio" name="seats" value="6"><span>6 seats</span></label></fieldset><label>Terrain<select name="terrain"><option>Level paths</option><option>Hilly terrain</option><option>Muddy terrain</option><option>Mixed terrain</option></select></label><button type="submit" class="button button-dark">Review driving needs</button></form><div id="range-result" aria-live="polite" class="range-result"><p>Range estimate</p><strong>Awaiting verified range data</strong><span>This design preview does not calculate mileage.</span></div>`}),
  faq: () => ({kicker:'BATTERY KNOW-HOW',title:'A good place to start.',body:`<details open><summary>How do I choose a system voltage?</summary><p>Start by identifying your cart’s existing system voltage. Check the vehicle documentation and equipment labels, then review any proposed changes with a qualified installer.</p></details><details><summary>Is the PT6000 a 48V battery?</summary><p>PT6000 is presented in the 48V voltage class. The supplied product label lists 51.2V, 120Ah and LiFePO₄.</p></details><details><summary>Will a battery fit my cart?</summary><p>Fitment depends on your exact cart, available space and electrical setup. Share the make, model, year and system details for a review before selecting a product.</p></details><details><summary>What is included with the battery?</summary><p>Ask for the confirmed kit contents for your chosen product and cart. Chargers, displays and mounting requirements should be reviewed before installation.</p></details>${emailButton('Ask another question','ROYPOW Platinum — battery question')}`}),
  about: () => ({kicker:'ABOUT ROYPOW PLATINUM',title:'The Platinum series.',body:`<p>ROYPOW Platinum brings lithium battery options to golf cart owners, installers and fleets.</p><p>Explore the battery range, tell us about your application, or start a conversation about becoming a dealer.</p>${emailButton('Get in touch','ROYPOW Platinum — brand inquiry')}`}),
  contact: () => ({kicker:'CONTACT ROYPOW PLATINUM',title:'Contact our team.',body:`<p>Product questions, cart compatibility or a business opportunity — tell us what you have in mind.</p>${emailButton('Write to our team','ROYPOW Platinum — website inquiry')}<a class="dialog-secondary text-link" href="mailto:jerry.zhang@roypow.com">jerry.zhang@roypow.com</a>`}),
  journal: () => ({kicker:'EXPLORE / JOURNAL',title:'More to explore.',body:`<p>Stay in touch for ROYPOW Platinum product stories, battery know-how and brand news.</p>${emailButton('Ask for product updates','ROYPOW Platinum — product information request')}`}),
  support: () => ({kicker:'POLICIES & SUPPORT',title:'Get the details before you decide.',body:`<p>Contact our team for the current warranty terms, shipping availability, return conditions and payment options for your inquiry.</p><p>Terms can depend on the product, location and agreed order. Request the applicable documents before making your decision.</p>${emailButton('Request policy information','ROYPOW Platinum — policy information request','Please share the applicable warranty, shipping, return and payment policies for:\n\nProduct:\nLocation:\n')}`}),
  privacy: () => ({kicker:'PRIVACY',title:'Your inquiry, in your hands.',body:'<p>This local design preview does not submit form details to a server. Inquiry actions prepare an email draft in your email application for you to review and send.</p><p>The final store privacy policy will accompany the published website.</p>'}),
  account: () => ({kicker:'ACCOUNT',title:'Sign in to your account.',body:`<p>View orders, saved carts and product registrations from one place.</p><p class="email-note">Layout preview only. Sign-in connects to Shopify customer accounts on the live store.</p>`}),
  cart: () => ({kicker:'SHOPPING CART',title:'Your cart.',body:`<p>Your cart is empty.</p><p>Add a battery from the range to start an order.</p><p class="email-note">Layout preview only. Cart, pricing and checkout connect to Shopify on the live store.</p>`})
};
function openDialog(key) {
  const page = pages[key]?.();
  if (!page) return;
  if (!dialog.open) { const active = document.activeElement; dialogTrigger = active.closest('.nav-group')?.querySelector('.nav-toggle') || (active.closest('#mobile-menu') ? mobileToggle : active); }
  closeMenus(); closeMobile();
  $('#dialog-kicker').textContent = page.kicker;
  $('#dialog-title').innerHTML = page.title;
  $('#dialog-body').innerHTML = page.body;
  bindFitmentForm();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.dialog-close').focus({preventScroll:true});
  document.body.classList.add('modal-open');
  $('#range-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const battery = fields.get('battery'), seats = fields.get('seats'), terrain = fields.get('terrain');
    $('#range-result').innerHTML = `<p>Your driving needs</p><strong>${escapeHTML(battery)}</strong><span>${escapeHTML(seats)} seats · ${escapeHTML(terrain)}</span><p>Mileage will be available after the product range data and calculation method are confirmed.</p>${emailButton('Ask about range for this setup','ROYPOW Platinum — range inquiry',`Battery: ${battery}\nSeats: ${seats}\nTerrain: ${terrain}\nCart make/model:\nTypical passenger load:\n`)}<span class="email-note">Opens an email draft for you to review and send.</span>`;
  });
  $('#partner-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = `I'd like to discuss becoming a ROYPOW Platinum dealer.\n\nBusiness: ${fields.get('company')}\nContact: ${fields.get('name')}\nLocation: ${fields.get('location')}\n\n${fields.get('message')}`;
    window.location.href = emailLink('ROYPOW Platinum — dealer partnership inquiry', body);
  });
}
document.addEventListener('click', event => {
  const inquiry = event.target.closest('[data-battery-inquiry]');
  if(inquiry) currentVoltage = inquiry.dataset.batteryInquiry;
  const trigger = event.target.closest('[data-dialog]');
  if (trigger) { event.preventDefault(); openDialog(trigger.dataset.dialog); }
  const systemLink = event.target.closest('[data-system]');
  if (systemLink) { const panel = document.getElementById(`system-${systemLink.dataset.system}`); if (panel?.tagName === 'DETAILS') panel.open = true; }
  if (event.target.closest('a[href^="#"]')) { closeMenus(); closeMobile(); }
});
function bindFitmentForm() {
$('#fitment-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  fitment = {brand:fields.get('brand'),model:fields.get('model').trim(),voltage:fields.get('voltage')};
  if (!fitment.model) { event.currentTarget.elements.model.setCustomValidity('Please enter your cart model.'); event.currentTarget.elements.model.reportValidity(); return; }
  openDialog('fitment');
});
$('#fitment-form input[name=model]')?.addEventListener('input', event => event.target.setCustomValidity(''));
}
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); if (dialogTrigger?.isConnected && dialogTrigger.getClientRects().length) dialogTrigger.focus({preventScroll:true}); else if (mobileToggle.getClientRects().length) mobileToggle.focus({preventScroll:true}); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const expanded = $('.nav-toggle[aria-expanded=true]');
    closeMenus();
    if (expanded) expanded.focus();
    if (mobileToggle.getAttribute('aria-expanded') === 'true') { closeMobile(); mobileToggle.focus(); }
  }
  if (event.key === 'Tab' && mobileToggle.getAttribute('aria-expanded') === 'true') {
    const focusable = [mobileToggle, ...$$('#mobile-menu a, #mobile-menu button, #mobile-menu summary')].filter(el => el.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
