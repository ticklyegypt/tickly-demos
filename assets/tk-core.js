/* Tickly shared bits: business types and the live booking-page phone. */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ICONS = {
  padel: '<circle cx="10" cy="9" r="6"/><path d="M14.2 13.2 20 19"/><circle cx="19" cy="6" r="1.6" fill="currentColor"/>',
  gym: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  study: '<path d="M3 18h18M5 18V9h14v9M9 9V6h6v3"/>',
  clinic: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  salon: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5 20 18M8.5 15.5 20 6"/>',
  academy: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'
};
const icon = (k, size) => `<svg width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.padel}</svg>`;

// Each type: words for the page, the sample booking page, and the before/after story.
const TYPES = {
  padel: {
    color: '#1763a8', len: 90, demo: 'padel', page: 'padel',
    times: ['17:00','18:30','20:00','21:30','23:00'],
    ar: {label:'ملاعب بادل', short:'بادل', sample:'كورت 9', unit:'الملاعب', unit1:'ملعب', res:['ملعب 1','ملعب 2','ملعب 3'], resPh:'مثلاً: ملعب 1 بانورامي',
      h1:['ملاعبك بتتحجز', 'وانت نايم.'], lead:'اللاعيبة بيختاروا الملعب والساعة ويدفعوا العربون من الموبايل. وانت بتشوف الجدول كله مليان من غير ولا مكالمة.',
      ask:['فيه ملعب الساعة 9؟','لو 9 مش فاضي، 10 فاضي؟','الساعة ونص بكام؟','ممكن نحجز بكرة؟','فيه ملعب مغطّي؟','أنا جاي دلوقتي، فيه مكان؟','حد موجود؟ 😅'],
      done:['عمر حجز ملعب 2 · 9:00 م','مريم حجزت ملعب 1 · 10:30 م','كريم حجز ملعب 3 · 8:00 م','يوسف حجز ملعب 2 · 11:30 م','نور حجزت ملعب 1 · بكرة 7:00 م']},
    en: {label:'Padel courts', short:'Padel', sample:'Court 9', unit:'Courts', unit1:'court', res:['Court 1','Court 2','Court 3'], resPh:'e.g. Court 1, panoramic',
      h1:['Your courts get booked', 'while you sleep.'], lead:'Players pick a court and an hour and send the deposit from their phone. You see the whole grid fill up without a single call.',
      ask:['Is 9 free?','If not 9, is 10 free?','How much for 90 min?','Can we book tomorrow?','Any indoor court?','Coming now, any space?','Hello?? anyone there 😅'],
      done:['Omar booked Court 2 · 9:00 PM','Mariam booked Court 1 · 10:30 PM','Karim booked Court 3 · 8:00 PM','Youssef booked Court 2 · 11:30 PM','Nour booked Court 1 · tomorrow 7:00 PM']}
  },
  gym: {
    color: '#ff5b24', len: 60, demo: 'gym', page: 'gyms',
    times: ['07:00','09:00','18:00','19:00','20:00','21:00'],
    ar: {label:'جيم', short:'جيم', sample:'باور جيم', unit:'الكلاسات', unit1:'كلاس', res:['سبينينج','كروس فيت','يوجا'], resPh:'مثلاً: كروس فيت أو كوتش أحمد',
      h1:['الكلاسات بتتملى', 'من غير مكالمات.'], lead:'الأعضاء بيحجزوا مكانهم في الكلاس أو جلسة PT في ثانية. وانت شايف مين جاي، ومين اشتراكه قرّب يخلص.',
      ask:['كلاس السبينينج فيه مكان؟','الكوتش موجود الساعة 7؟','عايز أحجز PT','اشتراكي بيخلص امتى؟','الكلاس اتلغى؟','ممكن أجيب صاحبي؟','حد يرد بس 🙏'],
      done:['سلمى حجزت سبينينج · 7:00 م','أحمد حجز PT · 8:00 م','ليلى حجزت يوجا · 9:00 ص','مازن حجز كروس فيت · 7:00 م','هنا جدّدت الاشتراك الشهري']},
    en: {label:'Gym', short:'Gym', sample:'Power Gym', unit:'Classes', unit1:'class', res:['Spinning','CrossFit','Yoga'], resPh:'e.g. CrossFit or Coach Ahmed',
      h1:['Classes fill up', 'without phone calls.'], lead:'Members grab their spot in a class or a PT session in a second. You see who is coming and whose membership is running out.',
      ask:['Any spot in spinning?','Is the coach in at 7?','I want to book PT','When does my membership end?','Is the class cancelled?','Can I bring a friend?','Someone please reply 🙏'],
      done:['Salma booked Spinning · 7:00 PM','Ahmed booked PT · 8:00 PM','Laila booked Yoga · 9:00 AM','Mazen booked CrossFit · 7:00 PM','Hana renewed her monthly plan']}
  },
  study: {
    color: '#2f6b55', len: 60, demo: 'study', page: 'study-spaces',
    times: ['10:00','12:00','14:00','16:00','18:00','20:00'],
    ar: {label:'مكان مذاكرة أو كوورك', short:'مذاكرة', sample:'ذا ديسك', unit:'الكراسي والغرف', unit1:'كرسي أو غرفة', res:['القاعة الهادية','غرفة A','غرفة B'], resPh:'مثلاً: غرفة اجتماعات لـ 8',
      h1:['كل كرسي محجوز', 'قبل ما يوصلوا.'], lead:'الطلبة والفريلانسرز بيحجزوا كرسي أو غرفة بالساعة. وانت عارف القاعة هتبقى مليانة امتى من قبلها.',
      ask:['فيه أماكن دلوقتي؟','غرفة لـ 6 الساعة 4؟','الساعة بكام؟','فاتحين لحد امتى؟','ينفع أحجز للأسبوع كله؟','فيه شاحن عند الكرسي؟','رد بقى 😩'],
      done:['فريدة حجزت غرفة A · 4:00 م','مصطفى حجز كرسي · 2:00 م','جروب جامعة حجز غرفة B · 6:00 م','رنا حجزت كرسي · 10:00 ص','ياسين حجز باقة شهرية']},
    en: {label:'Study or coworking space', short:'Study', sample:'The Desk', unit:'Seats and rooms', unit1:'seat or room', res:['Silent hall','Room A','Room B'], resPh:'e.g. Meeting room for 8',
      h1:['Every seat is booked', 'before they arrive.'], lead:'Students and freelancers book a seat or a room by the hour. You know when the hall will be full before it happens.',
      ask:['Any seats now?','A room for 6 at 4?','How much an hour?','Open until when?','Can I book the whole week?','Is there a charger at the seat?','Please reply 😩'],
      done:['Farida booked Room A · 4:00 PM','Mostafa booked a seat · 2:00 PM','Uni group booked Room B · 6:00 PM','Rana booked a seat · 10:00 AM','Yassin took a monthly package']}
  },
  clinic: {
    color: '#0e7490', len: 30, demo: null, page: 'clinics',
    times: ['16:00','16:30','17:00','17:30','18:00','19:00'],
    ar: {label:'عيادة', short:'عيادة', sample:'عيادة الشفاء', unit:'الدكاترة والخدمات', unit1:'دكتور أو خدمة', res:['كشف','متابعة','استشارة'], resPh:'مثلاً: د. سلمى، كشف',
      h1:['مواعيد العيادة منظّمة،', 'والتليفون أهدى.'], lead:'المريض بيختار الدكتور والميعاد من الموبايل ويوصله تأكيد. والسكرتارية شايفة اليوم كله في شاشة واحدة.',
      ask:['الدكتور فيه النهارده؟','الكشف بكام؟','فيه ميعاد بعد 6؟','ممكن متابعة بكرة؟','الحجز بالدور ولا بالميعاد؟','العيادة فين بالظبط؟','بتصل ومحدش بيرد'],
      done:['حجز كشف · 4:30 م','حجز متابعة · 5:00 م','حجز استشارة · 6:00 م','حجز كشف · بكرة 4:00 م','إلغاء ميعاد واتملى تاني']},
    en: {label:'Clinic', short:'Clinic', sample:'Al Shifa Clinic', unit:'Doctors and services', unit1:'doctor or service', res:['Check-up','Follow-up','Consultation'], resPh:'e.g. Dr. Salma, check-up',
      h1:['Clinic appointments in order,', 'and a quieter phone.'], lead:'Patients pick the doctor and the time on their phone and get a confirmation. Reception sees the whole day on one screen.',
      ask:['Is the doctor in today?','How much is a check-up?','Any slot after 6?','Follow-up tomorrow?','First come or by appointment?','Where exactly is the clinic?',"I've been calling, no answer"],
      done:['Check-up booked · 4:30 PM','Follow-up booked · 5:00 PM','Consultation booked · 6:00 PM','Check-up booked · tomorrow 4:00 PM','A cancelled slot was booked again']}
  },
  salon: {
    color: '#9d3c6b', len: 45, demo: null, page: 'salons',
    times: ['12:00','13:00','15:00','17:00','19:00','21:00'],
    ar: {label:'صالون أو باربر', short:'صالون', sample:'ستايل باربر', unit:'الخدمات والكراسي', unit1:'خدمة', res:['قص شعر','دقن','صبغة'], resPh:'مثلاً: قص شعر مع حسن',
      h1:['الكراسي مليانة،', 'ومفيش طابور.'], lead:'العميل بيختار الخدمة والحلاق والميعاد، ويوصل في ميعاده. مفيش استنّى دورك ومفيش كرسي فاضي.',
      ask:['حسن موجود النهارده؟','فيه دور دلوقتي؟','القص والدقن بكام؟','ممكن الساعة 9؟','بتفتحوا الجمعة؟','لسه فيه مكان بليل؟','ده تالت مسدج 🙃'],
      done:['زياد حجز قص ودقن · 7:00 م','مالك حجز قص · 9:00 م','عمرو حجز دقن · 5:00 م','آدم حجز قص · بكرة 1:00 م','سيف حجز صبغة · 3:00 م']},
    en: {label:'Salon or barber', short:'Salon', sample:'Style Barber', unit:'Services and chairs', unit1:'service', res:['Haircut','Beard','Colour'], resPh:'e.g. Haircut with Hassan',
      h1:['Every chair busy,', 'no waiting line.'], lead:'Clients pick the service, the barber and the time, and arrive right on time. No waiting your turn and no empty chair.',
      ask:['Is Hassan in today?','Any wait right now?','Cut and beard, how much?','Can I come at 9?','Open on Friday?','Any space tonight?','Third message 🙃'],
      done:['Ziad booked cut + beard · 7:00 PM','Malek booked a cut · 9:00 PM','Amr booked a beard · 5:00 PM','Adam booked a cut · tomorrow 1:00 PM','Seif booked colour · 3:00 PM']}
  },
  academy: {
    color: '#6d28d9', len: 60, demo: null, page: 'academies',
    times: ['15:00','16:00','17:00','18:00','19:00'],
    ar: {label:'أكاديمية', short:'أكاديمية', sample:'أكاديمية النجوم', unit:'الكلاسات والمجموعات', unit1:'كلاس', res:['كورة تحت 12','سباحة','تنس'], resPh:'مثلاً: سباحة مبتدئين',
      h1:['كل كلاس وكل طفل', 'في ليستة واحدة.'], lead:'الأهالي بيسجّلوا ولادهم في المجموعة ويدفعوا الاشتراك. وانت شايف الحضور ومين لسه مدفعش.',
      ask:['فيه مكان في مجموعة السبت؟','ابني عنده 9 سنين ينفع؟','الاشتراك الشهري بكام؟','التمرين اتلغى النهارده؟','ممكن حصة تجربة؟','الكوتش مين؟','مستنية رد من امبارح'],
      done:['تسجيل جديد · سباحة السبت','تسجيل جديد · كورة تحت 12','حصة تجربة · تنس 5:00 م','تجديد اشتراك · سباحة','تسجيل جديد · تنس الثلاثاء']},
    en: {label:'Academy', short:'Academy', sample:'Stars Academy', unit:'Classes and groups', unit1:'class', res:['Football U12','Swimming','Tennis'], resPh:'e.g. Beginner swimming',
      h1:['Every class and every kid', 'in one list.'], lead:'Parents sign their kids up for a group and pay the fees. You see attendance and who has not paid yet.',
      ask:['Any space in the Saturday group?','My son is 9, is that OK?','How much a month?','Is practice cancelled today?','Can we try one class?','Who is the coach?','Waiting for a reply since yesterday'],
      done:['New sign-up · Saturday swimming','New sign-up · Football U12','Trial class · Tennis 5:00 PM','Renewal · Swimming','New sign-up · Tuesday tennis']}
  }
};
const ORDER = ['padel','gym','study','clinic','salon','academy'];

function lum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0;
  const n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
const okColor = c => /^#[0-9a-f]{6}$/i.test(c || '');
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function fmtTime(t, lang) {
  const [h, m] = t.split(':').map(Number), h12 = ((h + 11) % 12) + 1;
  const ap = lang === 'ar' ? (h < 12 ? 'ص' : 'م') : (h < 12 ? 'AM' : 'PM');
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}
function days(lang) {
  const out = [], now = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(now.getTime() + i * 864e5);
    let top;
    if (i === 0) top = lang === 'ar' ? 'النهارده' : 'Today';
    else if (i === 1) top = lang === 'ar' ? 'بكرة' : 'Tmrw';
    else top = d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {weekday: 'short'});
    out.push({top, num: d.getDate()});
  }
  return out;
}
const LOGO_RX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/* Draw a booking page inside a phone. host keeps its own tap state in host._tk. */
function phone(host, st, lang) {
  const T = TYPES[st.type] || TYPES.padel, W = T[lang] || T.en;
  const prev = host._tk || {};
  const key = [st.type, lang, (st.resources || []).join('|')].join('#');
  const ui = prev.key === key ? prev : {key, day: 0, res: 0, slot: -1, booked: {}};
  host._tk = ui;
  const name = String(st.name || '').trim() || W.sample;
  const col = okColor(st.color) ? st.color : T.color;
  const fg = lum(col) > .55 ? '#15171c' : '#ffffff';
  const res = (st.resources || []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 8);
  const list = res.length ? res : W.res;
  if (ui.res >= list.length) ui.res = 0;
  const sub = (String(st.area || '').trim() || W.label) + ' · ' + (lang === 'ar' ? 'احجز أونلاين' : 'Book online');
  const logo = st.logo && LOGO_RX.test(st.logo) ? `<img src="${st.logo}" alt="">` : esc(Array.from(name)[0] || 'T').toUpperCase();
  const dl = days(lang);
  const slots = T.times.map((t, i) => {
    const k = ui.day + '|' + ui.res + '|' + i;
    const taken = ui.booked[k] || (hash(name + '|' + list[ui.res] + '|' + ui.day + '|' + t) % 100) < 34;
    return `<button type="button" class="tkp-s${taken ? ' x' : ''}${ui.slot === i ? ' on' : ''}" data-s="${i}"${taken ? ' disabled' : ''}>${fmtTime(t, lang)}</button>`;
  }).join('');
  const len = +st.len || T.len;
  const lenTxt = lang === 'ar' ? `${len} دقيقة` : `${len} min`;
  const pick = ui.slot >= 0 ? `${esc(list[ui.res])} · ${fmtTime(T.times[ui.slot], lang)}` : (lang === 'ar' ? 'اختار ميعاد' : 'Pick a time');
  host.innerHTML = `<div class="tkp" style="--c:${col};--cf:${fg}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang}">
  <div class="tkp-sb" aria-hidden="true"><span>9:41</span><i></i></div>
  <div class="tkp-hd"><div class="tkp-lg">${logo}</div><div class="tkp-nm"><b>${esc(name)}</b><small>${esc(sub)}</small></div></div>
  <div class="tkp-body">
    <div class="tkp-days">${dl.map((d, i) => `<button type="button" class="tkp-d${ui.day === i ? ' on' : ''}" data-d="${i}"><small>${esc(d.top)}</small><b>${d.num}</b></button>`).join('')}</div>
    <div class="tkp-res">${list.map((r, i) => `<button type="button" class="tkp-r${ui.res === i ? ' on' : ''}" data-r="${i}">${esc(r)}</button>`).join('')}</div>
    <div class="tkp-lbl">${lang === 'ar' ? 'المواعيد المتاحة' : 'Available times'} <span>${lenTxt}</span></div>
    <div class="tkp-grid">${slots}</div>
  </div>
  <div class="tkp-ft"><div class="tkp-pick">${pick}</div><button type="button" class="tkp-book"${ui.slot < 0 ? ' disabled' : ''}>${lang === 'ar' ? 'احجز' : 'Book'}</button></div>
  <div class="tkp-ok${ui.ok ? ' show' : ''}" aria-live="polite"><div><span class="tkp-tick">✓</span><b>${lang === 'ar' ? 'تم الحجز!' : 'Booked!'}</b><small>${lang === 'ar' ? 'التأكيد وصل على واتساب' : 'Confirmation sent on WhatsApp'}</small></div></div>
  <div class="tkp-by">${lang === 'ar' ? 'الحجز عن طريق' : 'Booking by'} <b>tickly</b></div>
</div>`;
  if (!host._tkBound) {
    host._tkBound = true;
    host.addEventListener('click', e => {
      const u = host._tk, b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.d != null) { u.day = +b.dataset.d; u.slot = -1; }
      else if (b.dataset.r != null) { u.res = +b.dataset.r; u.slot = -1; }
      else if (b.dataset.s != null) { u.slot = +b.dataset.s; }
      else if (b.classList.contains('tkp-book')) {
        u.booked[u.day + '|' + u.res + '|' + u.slot] = 1; u.slot = -1; u.ok = 1;
        clearTimeout(u.t); u.t = setTimeout(() => { u.ok = 0; host._redraw && host._redraw(); }, 2200);
      } else return;
      host._redraw && host._redraw();
    });
  }
  host._redraw = () => phone(host, host._st, host._lang);
  host._st = st; host._lang = lang;
}

window.TK = {TYPES, ORDER, icon, phone, esc, okColor, fmtTime, LOGO_RX};
})();
