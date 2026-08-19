<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import {
    Check,
    ShieldCheck,
    Zap,
    Sparkles,
    Star,
    RefreshCw,
  } from "lucide-svelte";

  export let onStartCheckout: (planId: string) => void = () => {};

  let minutes = "10";
  let seconds = "00";
  let timerInterval: ReturnType<typeof setInterval> | undefined;

  function updateDisplay(totalSeconds: number) {
    const safeSeconds = Math.max(0, totalSeconds);

    const m = Math.floor(safeSeconds / 60);
    const s = Math.floor(safeSeconds % 60);

    minutes = m < 10 ? `0${m}` : `${m}`;
    seconds = s < 10 ? `0${s}` : `${s}`;
  }

  onMount(() => {
    const STORAGE_KEY = "sobre_amor_offer_deadline";
    const DURATION_MS = 10 * 60 * 1000;

    let deadline = localStorage.getItem(STORAGE_KEY);

    if (!deadline || isNaN(Number(deadline))) {
      deadline = (Date.now() + DURATION_MS).toString();
      localStorage.setItem(STORAGE_KEY, deadline);
    }

    let diffInSeconds = Math.floor((Number(deadline) - Date.now()) / 1000);

    /*
     * Se a oferta já expirou, reinicia o contador.
     * Se você quiser que a oferta desapareça depois dos
     * 10 minutos, podemos mudar essa lógica depois.
     */
    if (diffInSeconds <= 0) {
      deadline = (Date.now() + DURATION_MS).toString();
      localStorage.setItem(STORAGE_KEY, deadline);
      diffInSeconds = 10 * 60;
    }

    updateDisplay(diffInSeconds);

    timerInterval = setInterval(() => {
      diffInSeconds -= 1;

      if (diffInSeconds <= 0) {
        diffInSeconds = 0;

        if (timerInterval) {
          clearInterval(timerInterval);
        }
      }

      updateDisplay(diffInSeconds);
    }, 1000);
  });

  onDestroy(() => {
    if (timerInterval) {
      clearInterval(timerInterval);
    }
  });

  function handleCheckout(planId: string) {
    if (typeof onStartCheckout === "function") {
      onStartCheckout(planId);
    }
  }
</script>

<section class="checkout-section" id="checkout">
  <div class="container">
    <!-- TIMER / OFERTA -->
    <div class="timer-card">
      <div class="timer-badge">
        <Sparkles size={13} strokeWidth={2.4} />
        <span>Descuento exclusivo</span>
      </div>

      <h2 class="timer-title">
        Oferta especial
        <span class="serif-italic">por tiempo limitado</span>
      </h2>

      <p class="timer-subtitle">
        Tu descuento del <strong>70%</strong> queda reservado durante
        <strong>10 minutos</strong>.
      </p>

      <div class="timer-display">
        <div class="timer-unit">
          <div class="timer-box">
            {minutes}
          </div>

          <span class="timer-label"> MINUTOS </span>
        </div>

        <span class="timer-dots"> : </span>

        <div class="timer-unit">
          <div class="timer-box">
            {seconds}
          </div>

          <span class="timer-label"> SEGUNDOS </span>
        </div>
      </div>

      <p class="timer-note">Después, el precio puede volver al valor normal.</p>
    </div>

    <!-- PLANOS -->
    <div class="pricing-grid">
      <!-- PLANO ESSENCIAL -->
      <article class="plan-card standard">
        <div class="plan-head">
          <span class="plan-eyebrow"> Esencial </span>

          <h3 class="plan-name">Plan Sobre Esencial</h3>

          <p class="plan-desc">
            Ideal para crear un detalle romántico, bonito y especial.
          </p>

          <div class="price-wrapper">
            <span class="old-price"> USD 14.90 </span>

            <div class="price-main">
              <span class="currency">USD</span>
              <span class="amount">4.90</span>
            </div>

            <span class="price-sub"> Pago único · Sin suscripción </span>
          </div>
        </div>

        <div class="divider"></div>

        <ul class="features-list">
          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span>
              <strong>1 Sobre Digital</strong> personalizado
            </span>
          </li>

          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Hasta 3 fotos especiales </span>
          </li>

          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Tu carta o mensaje romántico </span>
          </li>

          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Canción de fondo a elección </span>
          </li>

          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Contador de tiempo juntos </span>
          </li>

          <li>
            <div class="icon-check">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Acceso garantizado por 1 año </span>
          </li>
        </ul>

        <button
          type="button"
          class="btn-checkout secondary"
          on:click={() => handleCheckout("plan_esencial")}
        >
          Elegir Plan Esencial
        </button>
      </article>

      <!-- PLANO MEMORIA ETERNA -->
      <article class="plan-card featured">
        <div class="cro-badge">
          <Star size={12} strokeWidth={2.5} fill="currentColor" />

          <span>MÁS POPULAR</span>
        </div>

        <div class="plan-head">
          <span class="plan-eyebrow featured-eyebrow"> Mejor elección </span>

          <h3 class="plan-name">Plan Memoria Eterna</h3>

          <p class="plan-desc">
            La experiencia completa para guardar vuestro recuerdo para siempre.
          </p>

          <div class="price-wrapper">
            <span class="old-price"> USD 24.90 </span>

            <div class="price-main highlight">
              <span class="currency">USD</span>
              <span class="amount">7.90</span>
            </div>

            <span class="price-sub"> Pago único · Acceso para siempre </span>
          </div>
        </div>

        <div class="divider"></div>

        <ul class="features-list">
          <li class="highlight-item">
            <div class="icon-check fill">
              <Check size={12} strokeWidth={3} />
            </div>

            <span>
              <strong>Todo lo del Plan Esencial +</strong>
            </span>
          </li>

          <li>
            <div class="icon-check fill">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Enlace 100% personalizado </span>
          </li>

          <li>
            <div class="icon-check fill">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Fotos e imágenes en alta calidad </span>
          </li>

          <li>
            <div class="icon-check fill">
              <Check size={12} strokeWidth={3} />
            </div>

            <span>
              <strong>Acceso VITALICIO</strong>
            </span>
          </li>

          <li>
            <div class="icon-check fill">
              <Check size={12} strokeWidth={3} />
            </div>

            <span> Soporte prioritario por WhatsApp </span>
          </li>
        </ul>

        <button
          type="button"
          class="btn-checkout primary"
          on:click={() => handleCheckout("plan_eterna")}
        >
          Elegir Memoria Eterna
        </button>
      </article>
    </div>

    <!-- GARANTIAS -->
    <div class="trust-footer">
      <div class="trust-item">
        <ShieldCheck size={17} strokeWidth={2.2} class="trust-icon" />

        <span> Pago 100% seguro </span>
      </div>

      <div class="trust-dot"></div>

      <div class="trust-item">
        <Zap size={17} strokeWidth={2.2} class="trust-icon" />

        <span> Entrega inmediata </span>
      </div>

      <div class="trust-dot"></div>

      <div class="trust-item">
        <RefreshCw size={17} strokeWidth={2.2} class="trust-icon" />

        <span> Sin mensualidades </span>
      </div>
    </div>
  </div>
</section>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,600&display=swap");

  :global(*) {
    box-sizing: border-box;
  }

  .checkout-section {
    position: relative;

    padding: 72px 0 84px;

    background: radial-gradient(
        circle at 50% 0%,
        rgba(255, 232, 238, 0.7) 0%,
        rgba(255, 250, 251, 0) 36%
      ),
      #fffafb;

    font-family: "Plus Jakarta Sans", sans-serif;
    color: #29191d;
  }

  .container {
    width: 100%;
    max-width: 960px;

    margin: 0 auto;
    padding: 0 20px;
  }

  /* ==============================
     TIMER
  ============================== */

  .timer-card {
    width: 100%;
    max-width: 670px;

    margin: 0 auto 52px;

    text-align: center;
  }

  .timer-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    gap: 6px;

    margin-bottom: 14px;
    padding: 6px 12px;

    border: 1px solid #ffdce4;
    border-radius: 999px;

    background: #fff2f5;
    color: #e9365b;

    font-size: 0.67rem;
    font-weight: 800;

    text-transform: uppercase;
    letter-spacing: 0.075em;
  }

  .timer-title {
    max-width: 620px;

    margin: 0 auto 10px;

    color: #29191d;

    font-size: clamp(1.8rem, 4vw, 2.45rem);
    font-weight: 800;

    line-height: 1.15;
    letter-spacing: -0.04em;
  }

  .serif-italic {
    display: inline-block;

    margin-left: 4px;

    font-family: "Playfair Display", serif;
    font-style: italic;
    font-weight: 600;

    color: #ed3157;

    letter-spacing: -0.02em;
  }

  .timer-subtitle {
    max-width: 520px;

    margin: 0 auto 23px;

    color: #826a70;

    font-size: 0.9rem;
    line-height: 1.65;
  }

  .timer-subtitle strong {
    color: #e9365b;
    font-weight: 750;
  }

  .timer-display {
    display: flex;

    align-items: flex-start;
    justify-content: center;

    gap: 9px;
  }

  .timer-unit {
    display: flex;
    flex-direction: column;

    align-items: center;

    gap: 7px;
  }

  .timer-box {
    display: flex;

    width: 64px;
    height: 60px;

    align-items: center;
    justify-content: center;

    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 15px;

    background: #302024;
    color: #ffffff;

    box-shadow:
      0 2px 4px rgba(37, 20, 25, 0.04),
      0 10px 24px rgba(37, 20, 25, 0.12);

    font-size: 1.7rem;
    font-weight: 800;

    line-height: 1;
    letter-spacing: -0.045em;
  }

  .timer-dots {
    display: flex;

    height: 60px;

    align-items: center;

    color: #c9afb5;

    font-size: 1.55rem;
    font-weight: 800;
  }

  .timer-label {
    color: #a28b91;

    font-size: 0.58rem;
    font-weight: 800;

    letter-spacing: 0.1em;
  }

  .timer-note {
    margin: 14px 0 0;

    color: #ac969b;

    font-size: 0.7rem;
    font-weight: 500;
  }

  /* ==============================
     GRID DE PLANOS
  ============================== */

  .pricing-grid {
    display: grid;

    grid-template-columns: repeat(2, minmax(0, 1fr));

    gap: 18px;

    align-items: stretch;

    margin-bottom: 30px;
  }

  /* ==============================
     CARD
  ============================== */

  .plan-card {
    position: relative;

    display: flex;
    flex-direction: column;

    min-width: 0;

    padding: 30px;

    overflow: visible;

    border: 1px solid #eee3e6;
    border-radius: 22px;

    background: #ffffff;

    box-shadow:
      0 2px 4px rgba(42, 24, 29, 0.015),
      0 12px 30px rgba(42, 24, 29, 0.035);

    transition:
      transform 180ms ease,
      border-color 180ms ease,
      box-shadow 180ms ease;
  }

  .plan-card:hover {
    transform: translateY(-3px);

    box-shadow:
      0 3px 6px rgba(42, 24, 29, 0.025),
      0 18px 38px rgba(42, 24, 29, 0.065);
  }

  .plan-card.featured {
    border-color: #f0a2b2;

    box-shadow:
      0 2px 4px rgba(233, 54, 91, 0.025),
      0 16px 36px rgba(233, 54, 91, 0.08);
  }

  /* ==============================
     BADGE POPULAR
  ============================== */

  .cro-badge {
    position: absolute;

    top: -12px;
    left: 24px;

    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 5px;

    padding: 6px 11px;

    border-radius: 999px;

    background: #ed3157;
    color: #ffffff;

    box-shadow: 0 5px 14px rgba(237, 49, 87, 0.2);

    font-size: 0.62rem;
    font-weight: 800;

    letter-spacing: 0.055em;
  }

  /* ==============================
     CABEÇALHO DO PLANO
  ============================== */

  .plan-head {
    min-width: 0;
  }

  .plan-eyebrow {
    display: block;

    margin-bottom: 8px;

    color: #a0898f;

    font-size: 0.65rem;
    font-weight: 800;

    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .featured-eyebrow {
    color: #e9365b;
  }

  .plan-name {
    margin: 0 0 6px;

    color: #2a191d;

    font-size: 1.18rem;
    font-weight: 800;

    line-height: 1.25;
    letter-spacing: -0.025em;
  }

  .plan-desc {
    max-width: 330px;

    margin: 0 0 22px;

    color: #8d757b;

    font-size: 0.81rem;

    line-height: 1.55;
  }

  /* ==============================
     PREÇO
  ============================== */

  .price-wrapper {
    margin-bottom: 4px;
  }

  .old-price {
    display: block;

    margin-bottom: 7px;

    color: #b29ca1;

    font-size: 0.78rem;
    font-weight: 500;

    text-decoration: line-through;
  }

  .price-main {
    display: flex;

    align-items: flex-start;

    gap: 5px;

    margin-bottom: 8px;

    color: #27181c;
  }

  .price-main.highlight {
    color: #e9365b;
  }

  .price-main .currency {
    margin-top: 6px;

    font-size: 0.78rem;
    font-weight: 750;

    letter-spacing: -0.01em;
  }

  .price-main .amount {
    font-size: 2.85rem;
    font-weight: 800;

    line-height: 0.9;
    letter-spacing: -0.065em;
  }

  .price-sub {
    display: block;

    color: #998288;

    font-size: 0.7rem;
    font-weight: 500;

    line-height: 1.4;
  }

  /* ==============================
     DIVISOR
  ============================== */

  .divider {
    width: 100%;
    height: 1px;

    margin: 22px 0;

    background: #f0e6e8;
  }

  /* ==============================
     BENEFÍCIOS
  ============================== */

  .features-list {
    display: flex;
    flex-direction: column;

    flex-grow: 1;

    gap: 1px;

    margin: 0 0 26px;
    padding: 0;

    list-style: none;
  }

  .features-list li {
    display: flex;

    align-items: flex-start;

    gap: 10px;

    padding: 6px 0;

    color: #594348;

    font-size: 0.81rem;
    font-weight: 500;

    line-height: 1.45;
  }

  .features-list li strong {
    font-weight: 750;
  }

  .icon-check {
    display: flex;

    width: 19px;
    height: 19px;

    flex: 0 0 19px;

    align-items: center;
    justify-content: center;

    margin-top: 1px;

    border-radius: 999px;

    background: #fff0f3;
    color: #e9365b;
  }

  .icon-check.fill {
    background: #ed3157;
    color: #ffffff;
  }

  .highlight-item {
    color: #e9365b !important;
  }

  /* ==============================
     BOTÕES
  ============================== */

  .btn-checkout {
    display: flex;

    width: 100%;
    min-height: 50px;

    align-items: center;
    justify-content: center;

    padding: 13px 16px;

    border-radius: 13px;

    font-family: inherit;

    font-size: 0.86rem;
    font-weight: 750;

    line-height: 1.2;

    cursor: pointer;

    transition:
      transform 160ms ease,
      box-shadow 160ms ease,
      background 160ms ease,
      border-color 160ms ease;
  }

  .btn-checkout.primary {
    border: 1px solid #ed3157;

    background: #ed3157;
    color: #ffffff;

    box-shadow: 0 8px 20px rgba(237, 49, 87, 0.19);
  }

  .btn-checkout.primary:hover {
    transform: translateY(-1px);

    background: #e42950;
    border-color: #e42950;

    box-shadow: 0 11px 24px rgba(237, 49, 87, 0.25);
  }

  .btn-checkout.secondary {
    border: 1px solid #e9dfe1;

    background: #faf6f7;
    color: #49353a;
  }

  .btn-checkout.secondary:hover {
    transform: translateY(-1px);

    border-color: #dfd0d4;

    background: #f5edef;
  }

  .btn-checkout:active {
    transform: translateY(0);
  }

  /* ==============================
     TRUST FOOTER
  ============================== */

  .trust-footer {
    display: flex;

    align-items: center;
    justify-content: center;
    flex-wrap: wrap;

    gap: 8px 18px;

    max-width: 760px;

    margin: 0 auto;
    padding: 8px 0;
  }

  .trust-item {
    display: flex;

    align-items: center;

    gap: 7px;

    color: #897278;

    font-size: 0.74rem;
    font-weight: 650;
  }

  :global(.trust-icon) {
    color: #e9365b;
  }

  .trust-dot {
    width: 3px;
    height: 3px;

    border-radius: 999px;

    background: #d9c9cd;
  }

  /* ==============================
     TABLET
  ============================== */

  @media (max-width: 850px) {
    .plan-card {
      padding: 27px 24px;
    }
  }

  /* ==============================
     MOBILE
  ============================== */

  @media (max-width: 768px) {
    .checkout-section {
      padding: 54px 0 64px;

      background: radial-gradient(
          circle at 50% 0%,
          rgba(255, 232, 238, 0.7) 0%,
          rgba(255, 250, 251, 0) 24%
        ),
        #fffafb;
    }

    .container {
      padding: 0 16px;
    }

    .timer-card {
      max-width: 100%;

      margin-bottom: 42px;
    }

    .timer-badge {
      margin-bottom: 12px;

      font-size: 0.62rem;
    }

    .timer-title {
      max-width: 360px;

      font-size: 1.72rem;

      line-height: 1.18;
    }

    .serif-italic {
      display: block;

      margin-left: 0;
      margin-top: 2px;
    }

    .timer-subtitle {
      max-width: 360px;

      margin-bottom: 21px;

      font-size: 0.82rem;
    }

    .timer-box {
      width: 60px;
      height: 57px;

      border-radius: 14px;

      font-size: 1.58rem;
    }

    .timer-dots {
      height: 57px;
    }

    .pricing-grid {
      grid-template-columns: 1fr;

      gap: 27px;

      margin-bottom: 28px;
    }

    .plan-card {
      padding: 27px 22px 22px;

      border-radius: 19px;
    }

    .plan-card:hover {
      transform: none;
    }

    .plan-card.featured {
      margin-top: 4px;
    }

    .cro-badge {
      top: -11px;
      left: 20px;
    }

    .plan-name {
      font-size: 1.12rem;
    }

    .plan-desc {
      max-width: none;
    }

    .price-main .amount {
      font-size: 2.7rem;
    }

    .features-list {
      margin-bottom: 23px;
    }

    .features-list li {
      font-size: 0.8rem;
    }

    .trust-footer {
      display: grid;

      grid-template-columns: 1fr;

      gap: 11px;

      align-items: flex-start;

      max-width: max-content;

      padding-top: 3px;
    }

    .trust-dot {
      display: none;
    }
  }

  /* ==============================
     TELAS MUITO PEQUENAS
  ============================== */

  @media (max-width: 380px) {
    .container {
      padding: 0 13px;
    }

    .plan-card {
      padding: 25px 19px 20px;
    }

    .timer-title {
      font-size: 1.55rem;
    }

    .timer-box {
      width: 56px;
      height: 54px;

      font-size: 1.48rem;
    }

    .timer-dots {
      height: 54px;
    }

    .price-main .amount {
      font-size: 2.55rem;
    }
  }
</style>
