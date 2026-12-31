// Встраиваемый yard-picture. Для игры доступные воспоминания задаёт только вызывающий экран.
const artURL = new URL('art/', document.currentScript.src);
const pictureUrl = id => new URL(id + '.webp', artURL).href;
class YardPicture extends YardFrame {
  static get observedAttributes() { return ['scene']; }

  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.$ = selector => this.shadowRoot.querySelector(selector);
    this.shadowRoot.innerHTML = `<style>${css}</style>
      <div class="art"><div class="frame"><img draggable="false" alt="">
        <canvas aria-hidden="true"></canvas><div class="glow"></div><div class="spots"></div>
      </div></div>
      <div class="panel">
        <div class="toolbar"><strong></strong><button class="memory" hidden></button></div>
        <div class="labels"></div>
        <div class="detail" hidden><p aria-live="polite"></p>
          <div class="actions"><button class="cancel">К деталям</button><button class="act"></button></div>
        </div>
      </div>`;
    this.frame = this.$('.frame');
    this.stage = this.$('.art');
    this.done = new Set();
    this.media = matchMedia('(prefers-reduced-motion: reduce)');
    if (document.documentElement.dataset.motion === "off" || document.documentElement.dataset.quality === "low") {this.media={matches:true,addEventListener(){},removeEventListener(){}};this.shadowRoot.querySelector("style").textContent+="*{animation:none!important;transition:none!important}.frame.zoomed{transform:none}";}
    this.hide = () => this.effects();
    this.shadowRoot.addEventListener('click', event => {
      event.stopPropagation();
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.point != null) this.inspect(Number(button.dataset.point), button);
      else if (button.matches('.memory')) this.show(!this.past);
      else if (button.matches('.cancel')) this.resetDetail();
      else if (button.matches('.act')) this.act();
    });
  }

  connectedCallback() {
    this.vis = false;
    this.io = new IntersectionObserver(([entry]) => { this.vis = entry.isIntersecting; this.effects(); });
    this.io.observe(this);
    this.obs = new ResizeObserver(() => this.fit());
    this.obs.observe(this.stage);
    this.media.addEventListener('change', this.hide);
    document.addEventListener('visibilitychange', this.hide);
    this.load();
  }

  disconnectedCallback() {
    this.io.disconnect();
    this.obs.disconnect();
    this.media.removeEventListener('change', this.hide);
    document.removeEventListener('visibilitychange', this.hide);
    cancelAnimationFrame(this.raf);
  }

  attributeChangedCallback() { if (this.isConnected) this.load(); }

  load() {
    const id = this.getAttribute('scene');
    const config = this.config || demoPicture(id);
    if (!config) return;
    this.sceneId = config.id;
    this.i = config.number - 1;
    this.current = config.frame;
    this.memory = config.memory;
    this.greenMist = this.i === 1;
    this.effect = this.current.effect;
    this.done.clear();
    this.show(false);
    this.emit('scene');
  }

  show(past) {
    this.past = past;
    this.pick = -1;
    const frame = past ? this.memory : this.current;
    const img = this.$('img');
    img.onerror = () => {
      if (this.past) { this.memory = null; this.show(false); }
      else this.emit('error');
    };
    img.alt = frame.title;
    img.src = pictureUrl(past ? this.current.memory : this.sceneId);
    this.frame.classList.toggle('past', past);
    this.frame.style.setProperty('--x', frame.gloss[0] + '%');
    this.frame.style.setProperty('--y', frame.gloss[1] + '%');
    this.frame.style.setProperty('--flame', frame.effect === 'mist' ? '#9460ce75' : '#ffc16877');
    this.$('.memory').hidden = !this.memory;
    this.$('.memory').textContent = past ? 'К настоящему' : 'Вспомнить';
    this.$('strong').textContent = frame.title;
    this.$('.detail').hidden = true;
    this.$('.labels').hidden = past;
    this.$('.spots').replaceChildren();
    this.$('.labels').replaceChildren();
    if (!past) this.marks();
    this.fit();
    this.effects();
  }

  fit() {
    if (!this.current) return;
    const {clientWidth:w, clientHeight:h} = this.stage;
    const ratio = (this.past ? this.memory : this.current).square ? 1 : 2/3;
    const width = Math.min(w, h*ratio);
    this.frame.style.width = width + 'px';
    this.frame.style.height = width/ratio + 'px';
    const canvas = this.$('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(width/ratio);
  }

  marks() {
    this.current.points.forEach(([x,y,label], j) => {
      const pin = document.createElement('button');
      pin.className = 'mark';
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.style.setProperty('--delay', -j*.86 + 's');
      pin.setAttribute('aria-label', label);
      pin.title = label;
      pin.append(document.createElement('b'));
      this.$('.spots').append(pin);
      const chip = document.createElement('button');
      chip.textContent = label;
      this.$('.labels').append(chip);
      for (const button of [pin,chip]) {
        button.dataset.point = j;
        button.classList.toggle('done', this.done.has(j));
      }
    });
  }

  inspect(j, origin) {
    this.origin = origin;
    this.pick = j;
    this.frame.style.transformOrigin = this.current.points[j].slice(0,2).map(n=>n+"%").join(" ");
    this.frame.classList.add("zoomed");
    const point = this.current.points[j];
    this.$('.labels').hidden = true;
    this.$('.detail').hidden = false;
    this.$('.memory').hidden = true;
    this.$('strong').textContent = point[2];
    this.$('.spots').querySelectorAll('button').forEach((b,k) => b.classList.toggle('active', j === k));
    this.emit('inspect', {point:j, label:point[2]});
    this.detail();
  }

  detail() {
    const point = this.current.points[this.pick], done = this.done.has(this.pick);
    this.$('p').textContent = point[done ? 5 : 3];
    this.$('.act').hidden = done;
    this.$('.act').textContent = point[4];
    this.$(done ? '.cancel' : '.act').focus({preventScroll:true});
  }

  act() {
    const j = this.pick, point = this.current.points[j];
    if (!point || this.done.has(j)) return;
    this.done.add(j);
    this.illuminate(point);
    this.shadowRoot.querySelectorAll('[data-point="'+j+'"]').forEach(b => b.classList.add('done'));
    this.emit('action', {point:j, label:point[4], support:point[6] || null});
    this.detail();
  }

  resetDetail() {
    this.frame.classList.remove("zoomed");
    this.pick = -1;
    this.$('.labels').hidden = false;
    this.$('.detail').hidden = true;
    this.$('.memory').hidden = !this.memory;
    this.$('strong').textContent = this.current.title;
    this.$('.active')?.classList.remove('active');
    this.origin.focus({preventScroll:true});
  }
}
if (!customElements.get('yard-picture')) customElements.define('yard-picture', YardPicture);
