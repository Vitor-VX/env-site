<script lang="ts">
  import {
    Heart,
    MailCheck,
    ShieldCheck,
    LockKeyhole,
    CreditCard,
    Zap,
    Sparkles,
    BadgeCheck,
  } from "lucide-svelte";
</script>

<section class="benefits">
  <div class="container">
    <div class="section-header">
      <span class="eyebrow">
        <Sparkles size={15} strokeWidth={2.2} />
        Miles de historias ya lo eligieron
      </span>

      <h2 class="section-title">
        ¿Por qué regalar con el
        <span>Sobre del Amor?</span>
      </h2>

      <p class="section-subtitle">
        Un detalle digital pensado para emocionar, personalizar y entregar en
        cuestión de minutos.
      </p>
    </div>

    <div class="benefits-grid">
      <article class="benefit-card">
        <div class="benefit-icon icon-romantic">
          <Heart size={32} strokeWidth={1.9} fill="currentColor" />
        </div>

        <span class="card-kicker">Hecho por ti</span>

        <h3>Una experiencia realmente personal</h3>

        <p>
          Crea un sobre único con sus fotos, un mensaje especial, el tiempo que
          llevan juntos y la canción que forma parte de vuestra historia.
        </p>

        <div class="card-detail">
          <BadgeCheck size={17} />
          <span>Personalizado de principio a fin</span>
        </div>
      </article>

      <article class="benefit-card featured">
        <span class="badge-tag">Acceso inmediato</span>

        <div class="benefit-icon icon-delivery">
          <MailCheck size={32} strokeWidth={1.9} />
        </div>

        <span class="card-kicker">Sin esperas</span>

        <h3>Recíbelo apenas se confirme tu compra</h3>

        <p>
          Una vez aprobado el pago, recibes el acceso en tu
          <strong>correo electrónico</strong> y en tu área de miembros de
          <strong>Hotmart</strong>, disponible cuando quieras.
        </p>

        <div class="card-detail">
          <Zap size={17} />
          <span>Entrega digital automática</span>
        </div>
      </article>

      <article class="benefit-card">
        <div class="benefit-icon icon-secure">
          <ShieldCheck size={32} strokeWidth={1.9} />
        </div>

        <span class="card-kicker">Compra protegida</span>

        <h3>Pago seguro para Latinoamérica</h3>

        <p>
          Compra de forma segura a través de Hotmart, con diferentes métodos de
          pago disponibles según tu país, como tarjetas, transferencias y
          opciones locales.
        </p>

        <div class="card-detail">
          <LockKeyhole size={17} />
          <span>Procesamiento seguro por Hotmart</span>
        </div>
      </article>
    </div>

    <div class="trust-strip">
      <div class="trust-item">
        <div class="trust-icon">
          <LockKeyhole size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>Compra protegida</strong>
          <span>Pago procesado de forma segura</span>
        </div>
      </div>

      <div class="trust-divider"></div>

      <div class="trust-item">
        <div class="trust-icon">
          <CreditCard size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>Métodos de pago locales</strong>
          <span>Opciones disponibles según tu país</span>
        </div>
      </div>

      <div class="trust-divider"></div>

      <div class="trust-item">
        <div class="trust-icon">
          <Zap size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>Acceso inmediato</strong>
          <span>Entrega digital después de la aprobación</span>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .benefits {
    position: relative;
    padding: 110px 0 90px;
    overflow: hidden;
    background: radial-gradient(
        circle at 50% 0%,
        rgba(255, 77, 109, 0.08),
        transparent 32%
      ),
      linear-gradient(180deg, #fffafa 0%, #ffffff 55%, #fff8f9 100%);
  }

  .benefits::before,
  .benefits::after {
    content: "";
    position: absolute;
    border-radius: 999px;
    pointer-events: none;
    filter: blur(2px);
  }

  .benefits::before {
    width: 420px;
    height: 420px;
    top: -230px;
    left: -180px;
    background: rgba(255, 77, 109, 0.045);
  }

  .benefits::after {
    width: 360px;
    height: 360px;
    right: -160px;
    bottom: -180px;
    background: rgba(201, 24, 74, 0.04);
  }

  .section-header {
    position: relative;
    z-index: 1;
    max-width: 780px;
    margin: 0 auto 58px;
    text-align: center;
  }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;

    padding: 8px 14px;
    margin-bottom: 18px;

    border: 1px solid #ffd4dc;
    border-radius: 999px;

    background: rgba(255, 255, 255, 0.84);

    color: #d91e4f;
    font-size: 0.76rem;
    font-weight: 800;
    letter-spacing: 0.13em;
    text-transform: uppercase;

    box-shadow: 0 8px 30px rgba(201, 24, 74, 0.06);
  }

  .section-title {
    margin: 0;

    font-family: "Poppins", sans-serif;
    font-size: clamp(2.3rem, 5vw, 3.8rem);
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -0.04em;

    color: #260b12;
  }

  .section-title span {
    display: block;
    margin-top: 5px;

    font-family: "Great Vibes", cursive;
    font-size: 1.18em;
    font-weight: 400;
    letter-spacing: 0;

    color: #e61e55;
  }

  .section-subtitle {
    max-width: 620px;
    margin: 20px auto 0;

    color: #7c6067;
    font-size: 1rem;
    line-height: 1.75;
  }

  .benefits-grid {
    position: relative;
    z-index: 1;

    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 22px;

    align-items: stretch;
  }

  .benefit-card {
    position: relative;

    display: flex;
    flex-direction: column;

    min-height: 420px;
    padding: 34px 30px 30px;

    overflow: hidden;

    border: 1px solid #f3e5e8;
    border-radius: 28px;

    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(255, 252, 253, 0.98) 100%
    );

    box-shadow:
      0 1px 2px rgba(40, 10, 18, 0.03),
      0 18px 55px rgba(98, 34, 48, 0.055);

    transition:
      transform 0.28s ease,
      box-shadow 0.28s ease,
      border-color 0.28s ease;
  }

  .benefit-card::before {
    content: "";
    position: absolute;
    width: 150px;
    height: 150px;
    top: -65px;
    right: -65px;

    border-radius: 50%;

    background: rgba(255, 77, 109, 0.045);
  }

  .benefit-card:hover {
    transform: translateY(-7px);
    border-color: #ffd1da;

    box-shadow:
      0 2px 4px rgba(40, 10, 18, 0.025),
      0 28px 70px rgba(201, 24, 74, 0.1);
  }

  .benefit-card.featured {
    border-color: #ffbdca;

    background: radial-gradient(
        circle at 80% 0%,
        rgba(255, 77, 109, 0.08),
        transparent 32%
      ),
      linear-gradient(180deg, #ffffff 0%, #fff8fa 100%);

    box-shadow: 0 22px 65px rgba(201, 24, 74, 0.105);
  }

  .badge-tag {
    position: absolute;
    top: 18px;
    right: 18px;

    padding: 7px 12px;

    border-radius: 999px;

    background: #fff0f4;

    color: #db1f51;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .benefit-icon {
    position: relative;
    z-index: 1;

    width: 64px;
    height: 64px;

    display: flex;
    align-items: center;
    justify-content: center;

    margin-bottom: 27px;

    border-radius: 19px;
  }

  .icon-romantic {
    background: linear-gradient(145deg, #fff1f5, #ffe2e9);

    color: #ed2558;
  }

  .icon-delivery {
    background: linear-gradient(145deg, #fff0f4, #ffdce5);

    color: #d91e4f;
  }

  .icon-secure {
    background: linear-gradient(145deg, #fff8e9, #fff0c9);

    color: #bd8b19;
  }

  .card-kicker {
    margin-bottom: 9px;

    color: #d72952;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }

  .benefit-card h3 {
    margin: 0 0 14px;

    font-family: "Poppins", sans-serif;
    color: #331017;
    font-size: 1.35rem;
    font-weight: 750;
    line-height: 1.3;
    letter-spacing: -0.025em;
  }

  .benefit-card p {
    margin: 0;

    color: #806168;
    font-size: 0.96rem;
    line-height: 1.75;
  }

  .benefit-card p strong {
    color: #4b2029;
    font-weight: 700;
  }

  .card-detail {
    display: flex;
    align-items: center;
    gap: 9px;

    margin-top: auto;
    padding-top: 25px;

    color: #b2294b;
    font-size: 0.82rem;
    font-weight: 650;
  }

  .trust-strip {
    position: relative;
    z-index: 1;

    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1fr;
    align-items: center;

    gap: 28px;

    max-width: 1020px;
    margin: 42px auto 0;
    padding: 22px 28px;

    border: 1px solid #f0e2e5;
    border-radius: 24px;

    background: rgba(255, 255, 255, 0.82);

    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);

    box-shadow: 0 14px 45px rgba(71, 28, 37, 0.05);
  }

  .trust-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .trust-icon {
    flex: 0 0 auto;

    width: 38px;
    height: 38px;

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: 12px;

    background: #fff0f4;
    color: #df2554;
  }

  .trust-item div:last-child {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .trust-item strong {
    color: #402028;
    font-size: 0.83rem;
    font-weight: 750;
  }

  .trust-item span {
    color: #9a7a81;
    font-size: 0.73rem;
    line-height: 1.35;
  }

  .trust-divider {
    width: 1px;
    height: 42px;

    background: #efe1e4;
  }

  @media (max-width: 900px) {
    .benefits-grid {
      grid-template-columns: 1fr;
      max-width: 620px;
      margin: 0 auto;
    }

    .benefit-card {
      min-height: auto;
    }

    .trust-strip {
      grid-template-columns: 1fr;
      gap: 16px;

      max-width: 620px;
      padding: 20px;
    }

    .trust-divider {
      width: 100%;
      height: 1px;
    }

    .trust-item {
      justify-content: flex-start;
    }
  }

  @media (max-width: 600px) {
    .benefits {
      padding: 72px 0 64px;
    }

    .section-header {
      margin-bottom: 40px;
      padding: 0 16px;
    }

    .section-title {
      font-size: 2.35rem;
    }

    .section-subtitle {
      font-size: 0.94rem;
    }

    .benefits-grid {
      gap: 16px;
      padding: 0 14px;
    }

    .benefit-card {
      padding: 28px 24px 26px;
      border-radius: 24px;
    }

    .benefit-card h3 {
      font-size: 1.2rem;
    }

    .trust-strip {
      margin: 30px 14px 0;
      border-radius: 20px;
    }
  }
</style>
