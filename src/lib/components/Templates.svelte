<script lang="ts">
  import {
    Check,
    ShieldCheck,
    Zap,
    Sparkles,
    Heart,
    BadgeCheck,
    ExternalLink,
  } from "lucide-svelte";

  export let onStartCheckout: () => void = () => {};

  function handleStart() {
    if (typeof onStartCheckout === "function") {
      onStartCheckout();
    }
  }
</script>

<section class="checkout-section" id="checkout">
  <div class="container">
    <!-- CABEÇALHO -->
    <div class="free-header">
      <div class="free-badge">
        <Sparkles size={14} strokeWidth={2.4} />
        <span>100% GRATIS</span>
      </div>

      <h2 class="section-title">
        Crea tu Sobre del Amor
        <span class="serif-italic">sin pagar dinero</span>
      </h2>

      <p class="section-subtitle">
        Personaliza tu regalo completo con fotos, mensaje, música y vuestro
        contador. Para mantener el servicio gratuito, durante la creación
        aparecerán algunas experiencias patrocinadas.
      </p>
    </div>

    <!-- CARD PRINCIPAL -->
    <article class="free-card">
      <div class="card-glow"></div>

      <div class="card-top">
        <div>
          <span class="plan-eyebrow">TODO INCLUIDO</span>
          <h3 class="plan-name">Sobre del Amor Gratis</h3>

          <p class="plan-desc">
            Crea una sorpresa digital completa, personalizada y lista para
            compartir con esa persona especial.
          </p>
        </div>

        <div class="price-box">
          <span class="price-label">Tu precio</span>
          <strong>GRATIS</strong>
          <small>Sin tarjeta · Sin suscripción</small>
        </div>
      </div>

      <div class="divider"></div>

      <div class="card-grid">
        <div>
          <span class="content-label">INCLUYE</span>

          <ul class="features-list">
            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span><strong>1 Sobre Digital</strong> personalizado</span>
            </li>

            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Hasta 3 fotos especiales</span>
            </li>

            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Tu carta o mensaje romántico</span>
            </li>

            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Vuestra canción especial</span>
            </li>

            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Contador del tiempo que lleváis juntos</span>
            </li>

            <li>
              <div class="icon-check">
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Enlace exclusivo para compartir</span>
            </li>
          </ul>
        </div>

        <div class="how-free-box">
          <div class="how-free-icon">
            <Heart size={22} strokeWidth={2.2} />
          </div>

          <span class="content-label">¿CÓMO PUEDE SER GRATIS?</span>

          <h4>No pagas con dinero</h4>

          <p>
            Algunas etapas pueden abrir una oferta o contenido patrocinado. Esa
            publicidad nos ayuda a mantener el Sobre del Amor disponible
            gratuitamente.
          </p>

          <div class="sponsored-note">
            <ExternalLink size={15} strokeWidth={2} />
            <span>
              Siempre te avisaremos cuando una etapa pueda abrir contenido
              patrocinado.
            </span>
          </div>
        </div>
      </div>

      <button type="button" class="btn-checkout primary" on:click={handleStart}>
        <Heart size={19} strokeWidth={2.4} />
        Crear mi Sobre del Amor gratis
      </button>

      <p class="button-note">
        Empieza ahora · No necesitas tarjeta · Lo creas en pocos minutos
      </p>
    </article>

    <!-- CONFIANÇA -->
    <div class="trust-footer">
      <div class="trust-item">
        <ShieldCheck size={17} strokeWidth={2.2} class="trust-icon" />
        <span>Sin pagos</span>
      </div>

      <div class="trust-dot"></div>

      <div class="trust-item">
        <BadgeCheck size={17} strokeWidth={2.2} class="trust-icon" />
        <span>Personalización completa</span>
      </div>

      <div class="trust-dot"></div>

      <div class="trust-item">
        <Zap size={17} strokeWidth={2.2} class="trust-icon" />
        <span>Listo en pocos minutos</span>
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
        rgba(255, 232, 238, 0.78) 0%,
        rgba(255, 250, 251, 0) 38%
      ),
      #fffafb;
    color: #29191d;
    font-family: "Plus Jakarta Sans", sans-serif;
  }

  .container {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 0 20px;
  }

  /* ==============================
     CABEÇALHO
  ============================== */

  .free-header {
    max-width: 720px;
    margin: 0 auto 40px;
    text-align: center;
  }

  .free-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-bottom: 14px;
    padding: 7px 13px;
    border: 1px solid #ffd8e0;
    border-radius: 999px;
    background: #fff1f5;
    color: #e9365b;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .section-title {
    max-width: 670px;
    margin: 0 auto 12px;
    color: #29191d;
    font-size: clamp(2rem, 4.6vw, 3rem);
    font-weight: 800;
    line-height: 1.13;
    letter-spacing: -0.045em;
  }

  .serif-italic {
    display: block;
    margin-top: 3px;
    color: #ed3157;
    font-family: "Playfair Display", serif;
    font-style: italic;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .section-subtitle {
    max-width: 620px;
    margin: 0 auto;
    color: #826a70;
    font-size: 0.94rem;
    line-height: 1.7;
  }

  /* ==============================
     CARD GRATUITO
  ============================== */

  .free-card {
    position: relative;
    overflow: hidden;
    max-width: 860px;
    margin: 0 auto 28px;
    padding: 34px;
    border: 1px solid #efc9d2;
    border-radius: 25px;
    background: rgba(255, 255, 255, 0.96);
    box-shadow:
      0 2px 5px rgba(45, 22, 28, 0.02),
      0 20px 50px rgba(105, 36, 52, 0.08);
  }

  .card-glow {
    position: absolute;
    top: -160px;
    right: -150px;
    width: 360px;
    height: 360px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 213, 223, 0.48),
      transparent 69%
    );
    pointer-events: none;
  }

  .card-top {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 30px;
  }

  .plan-eyebrow,
  .content-label {
    display: block;
    margin-bottom: 8px;
    color: #e9365b;
    font-size: 0.65rem;
    font-weight: 800;
    letter-spacing: 0.09em;
  }

  .plan-name {
    margin: 0 0 8px;
    color: #2a191d;
    font-size: 1.45rem;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .plan-desc {
    max-width: 500px;
    margin: 0;
    color: #8d757b;
    font-size: 0.84rem;
    line-height: 1.6;
  }

  .price-box {
    display: flex;
    min-width: 190px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 19px 22px;
    border: 1px solid #ffd8e0;
    border-radius: 18px;
    background: linear-gradient(180deg, #fff8fa, #fff1f5);
    text-align: center;
  }

  .price-label {
    margin-bottom: 3px;
    color: #a1848b;
    font-size: 0.65rem;
    font-weight: 700;
  }

  .price-box strong {
    color: #e9365b;
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: -0.05em;
  }

  .price-box small {
    margin-top: 2px;
    color: #9b8288;
    font-size: 0.62rem;
    font-weight: 550;
  }

  .divider {
    width: 100%;
    height: 1px;
    margin: 28px 0;
    background: #f0e6e8;
  }

  .card-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(280px, 0.8fr);
    gap: 35px;
    align-items: stretch;
  }

  /* ==============================
     BENEFÍCIOS
  ============================== */

  .features-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .features-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 6px 0;
    color: #594348;
    font-size: 0.82rem;
    font-weight: 500;
    line-height: 1.45;
  }

  .features-list li strong {
    font-weight: 750;
  }

  .icon-check {
    display: flex;
    width: 20px;
    height: 20px;
    flex: 0 0 20px;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
    border-radius: 999px;
    background: #fff0f3;
    color: #e9365b;
  }

  /* ==============================
     EXPLICAÇÃO DOS ANÚNCIOS
  ============================== */

  .how-free-box {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 23px;
    border: 1px solid #f1e2e6;
    border-radius: 18px;
    background: #fffafb;
  }

  .how-free-icon {
    display: flex;
    width: 43px;
    height: 43px;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
    border-radius: 13px;
    background: #fff0f4;
    color: #e9365b;
  }

  .how-free-box h4 {
    margin: 0 0 8px;
    color: #382126;
    font-size: 1rem;
    font-weight: 800;
  }

  .how-free-box p {
    margin: 0;
    color: #80676d;
    font-size: 0.78rem;
    line-height: 1.65;
  }

  .sponsored-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 14px;
    padding-top: 13px;
    border-top: 1px dashed #efdde1;
    color: #987b82;
    font-size: 0.68rem;
    line-height: 1.5;
  }

  .sponsored-note :global(svg) {
    flex: 0 0 auto;
    margin-top: 1px;
    color: #d83256;
  }

  /* ==============================
     CTA
  ============================== */

  .btn-checkout {
    display: flex;
    width: 100%;
    min-height: 57px;
    align-items: center;
    justify-content: center;
    gap: 9px;
    margin-top: 29px;
    padding: 15px 20px;
    border-radius: 14px;
    font-family: inherit;
    font-size: 0.94rem;
    font-weight: 800;
    line-height: 1.2;
    cursor: pointer;
    transition:
      transform 160ms ease,
      box-shadow 160ms ease,
      background 160ms ease;
  }

  .btn-checkout.primary {
    border: 1px solid #ed3157;
    background: linear-gradient(135deg, #f44768 0%, #d92e53 100%);
    color: #ffffff;
    box-shadow: 0 10px 24px rgba(237, 49, 87, 0.22);
  }

  .btn-checkout.primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 14px 30px rgba(237, 49, 87, 0.28);
  }

  .btn-checkout:active {
    transform: translateY(0);
  }

  .button-note {
    margin: 10px 0 0;
    color: #998086;
    font-size: 0.68rem;
    font-weight: 550;
    text-align: center;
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
     TABLET / MOBILE
  ============================== */

  @media (max-width: 768px) {
    .checkout-section {
      padding: 54px 0 64px;
    }

    .container {
      padding: 0 16px;
    }

    .free-header {
      margin-bottom: 31px;
    }

    .section-title {
      max-width: 390px;
      font-size: 2rem;
    }

    .section-subtitle {
      max-width: 420px;
      font-size: 0.84rem;
    }

    .free-card {
      padding: 26px 21px 23px;
      border-radius: 21px;
    }

    .card-top {
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .price-box {
      width: 100%;
      min-width: 0;
      align-items: flex-start;
      padding: 16px 18px;
      text-align: left;
    }

    .card-grid {
      grid-template-columns: 1fr;
      gap: 25px;
    }

    .how-free-box {
      padding: 19px;
    }

    .btn-checkout {
      margin-top: 24px;
      min-height: 55px;
      font-size: 0.88rem;
    }

    .trust-footer {
      display: grid;
      grid-template-columns: 1fr;
      gap: 11px;
      max-width: max-content;
      align-items: flex-start;
      padding-top: 3px;
    }

    .trust-dot {
      display: none;
    }
  }

  @media (max-width: 380px) {
    .container {
      padding: 0 13px;
    }

    .section-title {
      font-size: 1.75rem;
    }

    .free-card {
      padding: 23px 17px 20px;
    }

    .price-box strong {
      font-size: 1.8rem;
    }
  }
</style>
