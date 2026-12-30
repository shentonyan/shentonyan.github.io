(() => {
  'use strict';
  let serial = 0;

  // The drawings represent choices, not recorded flights or measured street data.
  function flight(id) {
    const perspective = Array.from({ length: 19 }, (_, i) => {
      const x = (i - 9) * 46;
      return 'M' + (205 + x) + ' 118L' + (205 + 3.15 * x) + ' 245';
    }).join('');
    const propellers = [[-17,-6],[17,-6],[-19,6],[19,6]].map(([x,y]) =>
      `<g transform="translate(${x} ${y})">
         <rect x="-1.8" y="-4" width="3.6" height="6" rx="1" fill="#282828"/>
         <ellipse cy="-4" rx="9.4" ry="2.9" fill="#fff" fill-opacity=".57" stroke="#fff" stroke-width=".85"/>
         <ellipse cy="-4" rx="9" ry="2.4" fill="none" stroke="#222" stroke-width=".9"/>
         <path d="M-8 -4h16" stroke="#161616" stroke-width="1.4"/>
       </g>`).join('');
    return `
      <defs>
        <linearGradient id="${id}-floor" x2="0" y2="1">
          <stop stop-color="var(--rt-floor)"/><stop offset="1" stop-color="var(--rt-wall)"/>
        </linearGradient>
        <linearGradient id="${id}-spill" x2="0" y2="1">
          <stop stop-color="#fff" stop-opacity=".94"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${id}-shade" x2="0" y2="1">
          <stop stop-color="#171717"/><stop offset="1" stop-color="#404040"/>
        </linearGradient>
        <radialGradient id="${id}-lamp" cx=".5" cy=".2" r=".82">
          <stop stop-color="#fff"/><stop offset="1" stop-color="#e0e0e0"/>
        </radialGradient>
      </defs>
      <path fill="var(--rt-wall)" d="M-200 -120H610V245H-200Z"/>
      <path fill="var(--rt-floor)" d="M-200 -120H610V-34L386 12H24L-200 -34Z"/>
      <path fill="url(#${id}-floor)" d="M-200 118H610V245H-200Z"/>
      <g stroke="currentColor" stroke-width=".8" opacity=".19" fill="none">
        <path d="M-200 118H610 M-200 130H610 M-200 148H610 M-200 179H610 M-200 226H610 ${perspective}"/>
        <path d="M24 12V118M386 12V118M24 12H386M205 12V118M-200 113H610"/>
      </g>
      <g fill="none" stroke-linejoin="round">
        <path d="M74 118V25H146V118M264 118V25H336V118" stroke="currentColor" opacity=".42" stroke-width="3"/>
        <path d="M74 118V25H146V118M264 118V25H336V118" stroke="var(--rt-wall)" stroke-width="1.6"/>
      </g>
      <path fill="url(#${id}-lamp)" d="M75 26H145V118H75Z"/>
      <path fill="url(#${id}-shade)" d="M265 26H335V118H265Z"/>
      <path fill="#000" opacity=".16" d="M75 26L83 35V108L75 118ZM145 26L137 35V108L145 118ZM265 26L273 35V108L265 118ZM335 26L327 35V108L335 118Z"/>
      <path fill="#fff" opacity=".11" d="M265 118L273 108H327L335 118Z"/>
      <path fill="#fff" d="M75 118L83 108H137L145 118Z"/>
      <path fill="url(#${id}-spill)" d="M75 118H145L104 193H-53Z"/>
      <path fill="#000" opacity=".08" d="M265 118H335L327 110H273Z"/>
      <g stroke-width="1.3" fill="none" stroke-linecap="round">
        <path stroke="#999" d="M110 27V42M300 27V42"/>
        <path fill="#777" stroke="#777" d="M108 41H112L117 47H103ZM298 41H302L307 47H293Z"/>
        <path stroke="#aaa" d="M110 52V57M102 51L99 55M118 51L121 55"/>
      </g>
      <g fill="none" stroke="currentColor" opacity=".22" stroke-width=".8">
        <path d="M35 39h21m-21 4h21m-21 4h21m-21 4h21m298-12h21m-21 4h21m-21 4h21m-21 4h21"/>
        <path d="M165 62h7v9h-7zM238 62h7v9h-7z"/>
      </g>
      <ellipse cx="205" cy="149" rx="14" ry="4" fill="none" stroke="currentColor" opacity=".44"/>
      <ellipse cx="205" cy="149" rx="4" ry="1.6" fill="currentColor"/>
      ${[110,300].map((x,i) => `
        <g class="rt-choice" data-choice="${i}">
          <path d="M205 149C205 119 ${x} 132 ${x} 83" stroke="var(--rt-paper)" opacity=".65" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>
          <path d="M205 149C205 119 ${x} 132 ${x} 83" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="2 5"/>
          <g transform="translate(${x} 83)">
            <g class="rt-drone" style="--rt-x:${205-x}px;--rt-bank:${i ? 9 : -9}deg">
              <ellipse cy="18" rx="16" ry="2" fill="#000" opacity=".12"/>
              <path d="M-17 -6L19 6M17 -6L-19 6" stroke="white" stroke-width="4.3"/>
              <path d="M-17 -6L19 6M17 -6L-19 6" stroke="#232323" stroke-width="3.2"/>
              ${propellers}
              <path d="M-4 3L-7 10H-11M4 3L7 10H11" fill="none" stroke="#777" stroke-width="2"/>
              <rect x="-10" y="-5" width="20" height="11" rx="5.5" fill="#262626" stroke="#fff" stroke-width="1.6"/>
              <circle cy=".5" r="3.2" fill="#fff"/><circle cy=".5" r="1.9" fill="#555"/>
            </g>
          </g>
        </g>`).join('')}`;
  }

  function cycling(id) {
    // All three choices connect the same pair of stops on this imaginary grid.
    const routes = [
      'M48 84H362',
      'M48 84H150Q155 84 155 79V57Q155 52 160 52H247Q252 52 252 57V79Q252 84 257 84H362',
      'M48 84H95Q100 84 100 89V130Q100 135 105 135H305Q310 135 310 130V89Q310 84 315 84H362'
    ];
    const xs = [-223,-173,-110,-65,1,48,100,155,202,252,310,362,424,471,528,605,689];
    const ys = [-121,-78,-24,12,52,84,135,166,212,265];
    const blocks = [];
    ys.slice(1).forEach((y,j) => xs.slice(1).forEach((x,i) => {
      const [l,t] = [xs[i]+4,ys[j]+4];
      const [w,h] = [x-l-4,y-t-4];
      const park = (j === 2 && i === 5) || (j === 6 && i === 9) || (j === 5 && i === 8);
      blocks.push(`<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="3" opacity="${park ? '.19' : '.085'}" fill="${park ? 'url(#'+id+'-park)' : 'currentColor'}"/>`);
      if (park) return;
      const cut = 12 + (i*5+j*7)%11;
      blocks.push(`<path fill="none" stroke="currentColor" opacity=".085" stroke-width="3.6" d="M${l+5} ${t+h-5}v-${h-10}h${cut} M${x-9} ${t+5}v${h-10}h-${w-cut-14}"/>`);
    }));
    return `
      <defs>
        <pattern id="${id}-park" patternUnits="userSpaceOnUse" width="4" height="4">
          <path d="M0 4L4 0" stroke="currentColor" stroke-width="1.3"/>
        </pattern>
        <pattern id="${id}-air" patternUnits="userSpaceOnUse" width="4" height="4">
          <circle cx="1" cy="1" r=".95" fill="currentColor"/>
        </pattern>
        <radialGradient id="${id}-haze">
          <stop stop-color="white"/><stop offset=".55" stop-color="white" stop-opacity=".64"/><stop offset="1" stop-color="white" stop-opacity="0"/>
        </radialGradient>
        <mask id="${id}-mask"><ellipse cx="204" cy="84" rx="119" ry="44" fill="url(#${id}-haze)"/></mask>
      </defs>
      <g transform="rotate(-10 205 84)">
        ${blocks.join('')}
        <ellipse cx="204" cy="84" rx="119" ry="44" fill="url(#${id}-air)" mask="url(#${id}-mask)" opacity=".55"/>
        <g stroke="currentColor" fill="none" stroke-width="1.6" stroke-dasharray="3 4" opacity=".34">
          ${routes.map(d => `<path d="${d}"/>`).join('')}
        </g>
        ${routes.map((d,i) => `
          <g class="rt-choice" data-choice="${i}">
            <path d="${d}" stroke="var(--rt-paper)" stroke-width="6" fill="none"/>
            <path class="rt-ride" d="${d}" pathLength="1" stroke="currentColor" stroke-width="3.4" fill="none"/>
          </g>`).join('')}
        <g fill="var(--rt-paper)" stroke="currentColor" stroke-width="2.8">
          <circle cx="48" cy="84" r="5.5"/>
          <circle cx="362" cy="84" r="5.5"/>
        </g>
        <circle cx="362" cy="84" r="2" fill="currentColor"/>
        <g transform="translate(202 101) rotate(10)">
          <rect x="-18" y="-9" width="36" height="17" rx="3" fill="var(--rt-paper)" opacity=".93"/>
          <text text-anchor="middle" y="3.7" font-size="11" fill="currentColor">PM₂.₅</text>
        </g>
        ${[84,52,135].map((y,i)=>`
          <g class="rt-choice" data-choice="${i}" transform="translate(${i === 2 ? 254 : 202} ${y}) rotate(10)">
            <g class="rt-bike" transform="translate(0 -20)">
              <path d="M-14 0a14 14 0 1 1 28 0C14 9 4 14 0 20C-4 14 -14 9 -14 0Z" fill="currentColor" stroke="var(--rt-paper)" stroke-width="1.4"/>
              <g stroke="var(--rt-paper)" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="-6" cy="2" r="3.6"/><circle cx="6" cy="2" r="3.6"/>
                <path d="M-6 2l4 -6 2 6h-6m6 0 4-6h-6l-1-2m-2 0h4M6 2L3 -7h3"/>
              </g>
            </g>
          </g>`).join('')}
      </g>`;
  }

  window.mountRoutes = (container, slug, zh) => {
    const air = slug === 'RoomFlight-JEPA';
    if (!air && slug !== 'ExpoRide') return;
    const id = 'route-lab-' + (++serial);
    const labels = air
      ? (zh ? ['去亮灯房间', '去关灯房间'] : ['Lit room', 'Dark room'])
      : (zh ? ['用时最短', '折中路线', '暴露最低'] : ['Fastest', 'Balanced', 'Low exposure']);
    const status = air
      ? (zh ? ['目标在左侧', '目标在右侧'] : ['“去亮灯房间” · Left', '“去关灯房间” · Right'])
      : (zh ? ['用时短 · 暴露高', '用时与暴露适中', '用时长 · 暴露低']
            : ['Short ride · High exposure', 'Moderate time and exposure', 'Long ride · Low exposure']);
    const lab = document.createElement('div');
    lab.className = 'route-lab';
    const title = air ? (zh ? '切换飞行口令' : 'Choose a Mandarin command')
                      : (zh ? '切换骑行路线' : 'Choose a cycling route');
    lab.innerHTML = `
      <div class="rt-scene"><svg viewBox="0 0 410 168" aria-hidden="true" focusable="false">
        ${air ? flight(id) : cycling(id)}
      </svg></div>
      <div class="rt-controls" role="group" aria-label="${title}">
        ${labels.map(label => `<button type="button">${label}</button>`).join('')}
      </div>
      <div class="rt-note"><span>${zh ? '交互示意' : 'Illustration'}</span><output aria-live="polite"></output></div>`;
    const buttons = lab.querySelectorAll('button');
    const marks = lab.querySelectorAll('[data-choice]');
    const output = lab.querySelector('output');
    function choose(index) {
      buttons.forEach((el,i) => el.setAttribute('aria-pressed',String(i === index)));
      marks.forEach(el => el.classList.toggle('rt-on',Number(el.dataset.choice) === index));
      output.textContent = status[index];
    }
    buttons.forEach((el,i) => el.addEventListener('click', () => choose(i)));
    choose(0);
    container.replaceChildren(lab);
  };
})();
