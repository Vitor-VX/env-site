<script lang="ts">
  import {
    Eye,
    HandHeart,
    Heart,
    Play,
    Sparkles,
    Volume2,
    ShieldCheck,
    X,
  } from "lucide-svelte";

  import { fade, fly } from "svelte/transition";
  import RecentPurchaseNotification from "$lib/components/RecentPurchaseNotification.svelte";

  export let onStartCheckout: () => void;

  /*
   * =========================================================
   * VSL
   * =========================================================
   *
   * Coloque seu vídeo em:
   *
   * static/videos/sobre-del-amor-vsl.mp4
   *
   * No SvelteKit, tudo dentro da pasta `static`
   * pode ser chamado diretamente pela URL.
   */
  const vslVideo = "https://fl.botsync.online/envelope-es/a73e114c7993e24ec9e59a82f607ae94_1.mp4";

  /*
   * Você pode usar uma thumbnail personalizada.
   *
   * Exemplo:
   * static/images/vsl-cover.webp
   */
  const vslPoster = "https://fl.botsync.online/envelope-es/img_preview.png";

  /*
   * =========================================================
   * EXEMPLO INTERATIVO
   * =========================================================
   */

  const urlPreview = "https://envelopedoamor.shop/envelope/abcdfghj";

  let showPreview = false;
  let iframePreloaded = false;

  function handlePreload() {
    iframePreloaded = true;
  }

  function onOpenPreview() {
    iframePreloaded = true;
    showPreview = true;
  }

  function onClosePreview() {
    showPreview = false;
  }

  /*
   * =========================================================
   * CTA
   * =========================================================
   */

  function scrollToCheckout() {
    const target =
      document.querySelector("#checkout") ||
      document.querySelector("#how-it-works");

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      onStartCheckout();
    }
  }
</script>

<!-- =========================================================
     MODAL — EXEMPLO INTERATIVO
========================================================= -->

{#if showPreview}
  <div
    class="modal-overlay"
    in:fade={{ duration: 150 }}
    out:fade={{ duration: 100 }}
    on:click={onClosePreview}
    on:keydown={(e) => e.key === "Escape" && onClosePreview()}
    role="button"
    tabindex="0"
  >
    <div
      class="modal-content"
      in:fly={{
        y: 20,
        duration: 200,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Ejemplo interactivo del Sobre del Amor"
      on:click={(e) => e.stopPropagation()}
      on:keydown={() => {}}
    >
      <!-- HEADER -->
      <div class="modal-header">
        <div class="header-info">
          <div class="modal-heart">
            <Heart size={15} fill="currentColor" />
          </div>

          <div>
            <strong>Ejemplo interactivo</strong>
            <span>Explora cómo se verá tu regalo</span>
          </div>
        </div>

        <button
          type="button"
          class="btn-close"
          on:click={onClosePreview}
          aria-label="Cerrar vista previa"
        >
          <X size={21} />
        </button>
      </div>

      <!-- IFRAME -->
      <div class="iframe-container">
        {#if iframePreloaded}
          <iframe
            src={urlPreview}
            title="Vista previa del Sobre del Amor"
            frameborder="0"
            allow="autoplay"
            loading="eager"
          ></iframe>
        {/if}
      </div>
    </div>
  </div>
{/if}

<!-- =========================================================
     HERO
========================================================= -->

<section class="hero">
  <RecentPurchaseNotification />

  <!-- ELEMENTOS DECORATIVOS -->
  <div class="hero-glow glow-one"></div>
  <div class="hero-glow glow-two"></div>

  <div class="floating-elements">
    <div class="f-heart h1">❤</div>
    <div class="f-heart h2">❤</div>
    <div class="f-heart h3">❤</div>
  </div>

  <div class="container">
    <div class="hero-content">
      <!-- BADGE -->
      <div class="badge">
        <Sparkles size={13} strokeWidth={2.4} />

        <span> Un regalo que nunca olvidará </span>
      </div>

      <!-- HEADLINE -->
      <h1 class="hero-title">
        Convierte tus recuerdos en

        <span class="title-romantic"> una sorpresa inolvidable </span>
      </h1>

      <!-- SUBHEADLINE -->
      <p class="hero-subtitle">
        Crea un <strong>Sobre del Amor personalizado</strong>
        con tus fotos, vuestra canción, un mensaje especial y el tiempo que lleváis
        juntos.
      </p>

      <!-- ===================================================
           VSL
      ==================================================== -->

      <div class="vsl-area">
        <div class="vsl-label">
          <span class="label-dot"></span>

          Mira cómo funciona en menos de 2 minutos
        </div>

        <div class="video-shell">
          <div class="video-topbar">
            <div class="video-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div class="video-top-title">Sobre del Amor</div>

            <div class="video-top-spacer"></div>
          </div>

          <div class="video-wrapper">
            <video
              class="vsl-video"
              controls
              playsinline
              preload="metadata"
              poster={vslPoster}
            >
              <source src={vslVideo} type="video/mp4" />

              Tu navegador no puede reproducir este video.
            </video>
          </div>
        </div>

        <!-- MICRO COPY -->
        <div class="video-helper">
          <Volume2 size={14} strokeWidth={2.2} />

          <span> Activa el sonido y descubre cómo crear tu sorpresa </span>
        </div>
      </div>

      <!-- ===================================================
           CTA
      ==================================================== -->

      <div class="cta-section">
        <button type="button" class="btn-primary" on:click={scrollToCheckout}>
          <HandHeart size={21} strokeWidth={2.3} />

          <span> Crear mi Sobre del Amor </span>
        </button>

        <div class="cta-note">
          <ShieldCheck size={14} strokeWidth={2.3} />

          <span> Pago único · Lo creas en pocos minutos </span>
        </div>

        <!-- DIVISOR -->
        <div class="example-divider">
          <span></span>

          <p>¿Quieres probarlo antes?</p>

          <span></span>
        </div>

        <!-- ÚNICO BOTÃO QUE ABRE O PREVIEW -->
        <button
          type="button"
          class="btn-example"
          on:click={onOpenPreview}
          on:mouseenter={handlePreload}
          on:focus={handlePreload}
        >
          <div class="example-icon">
            <Eye size={17} strokeWidth={2.2} />
          </div>

          <div class="example-copy">
            <strong> Ver ejemplo interactivo </strong>

            <span> Toca, abre el sobre y mira la experiencia real </span>
          </div>

          <span class="example-arrow"> → </span>
        </button>
      </div>
    </div>
  </div>
</section>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Great+Vibes&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

  :global(*) {
    box-sizing: border-box;
  }

  /* =========================================================
     HERO
  ========================================================= */

  .hero {
    position: relative;

    overflow: hidden;

    padding: 50px 20px 80px;

    background: linear-gradient(180deg, #fff8fa 0%, #ffffff 72%);

    color: #2d171c;

    text-align: center;

    font-family: "Plus Jakarta Sans", sans-serif;
  }

  .container {
    position: relative;
    z-index: 3;

    width: 100%;
    max-width: 900px;

    margin: 0 auto;
  }

  .hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* =========================================================
     GLOW DE FUNDO
  ========================================================= */

  .hero-glow {
    position: absolute;

    border-radius: 50%;

    pointer-events: none;

    filter: blur(10px);
  }

  .glow-one {
    top: -280px;
    left: 50%;

    width: 700px;
    height: 500px;

    transform: translateX(-50%);

    background: radial-gradient(
      circle,
      rgba(255, 77, 109, 0.11),
      rgba(255, 77, 109, 0)
    );
  }

  .glow-two {
    top: 450px;
    right: -300px;

    width: 600px;
    height: 600px;

    background: radial-gradient(
      circle,
      rgba(255, 204, 213, 0.13),
      transparent 68%
    );
  }

  /* =========================================================
     BADGE
  ========================================================= */

  .badge {
    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 7px;

    margin-bottom: 19px;

    padding: 7px 13px;

    border: 1px solid #ffd7df;
    border-radius: 999px;

    background: rgba(255, 240, 244, 0.85);
    color: #de3155;

    font-size: 0.7rem;
    font-weight: 800;

    letter-spacing: 0.055em;
    text-transform: uppercase;

    backdrop-filter: blur(5px);
  }

  /* =========================================================
     HEADLINE
  ========================================================= */

  .hero-title {
    max-width: 750px;

    margin: 0 auto 18px;

    color: #2b171c;

    font-family: "Plus Jakarta Sans", sans-serif;

    font-size: clamp(2.25rem, 5.5vw, 4rem);

    font-weight: 800;

    line-height: 1.08;
    letter-spacing: -0.055em;
  }

  .title-romantic {
    display: block;

    margin-top: 5px;

    color: #d92e53;

    font-family: "Great Vibes", cursive;

    font-size: 1.2em;
    font-weight: 400;

    letter-spacing: 0;

    line-height: 1.08;
  }

  .hero-subtitle {
    max-width: 650px;

    margin: 0 auto 36px;

    color: #745b61;

    font-size: 1rem;
    font-weight: 500;

    line-height: 1.7;
  }

  .hero-subtitle strong {
    color: #ca2d4f;

    font-weight: 750;
  }

  /* =========================================================
     VSL AREA
  ========================================================= */

  .vsl-area {
    width: 100%;
    max-width: 760px;

    margin: 0 auto 34px;
  }

  .vsl-label {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 8px;

    margin-bottom: 12px;

    color: #7a5d64;

    font-size: 0.77rem;
    font-weight: 650;
  }

  .label-dot {
    width: 7px;
    height: 7px;

    border-radius: 50%;

    background: #e9355a;

    box-shadow: 0 0 0 5px rgba(233, 53, 90, 0.1);
  }

  /* =========================================================
     VIDEO SHELL
  ========================================================= */

  .video-shell {
    width: 100%;

    overflow: hidden;

    border: 1px solid #eadde0;
    border-radius: 22px;

    background: #ffffff;

    box-shadow:
      0 3px 6px rgba(51, 20, 29, 0.025),
      0 20px 50px rgba(51, 20, 29, 0.1);
  }

  /* BARRINHA TIPO JANELA */
  .video-topbar {
    display: grid;

    grid-template-columns:
      1fr
      auto
      1fr;

    align-items: center;

    min-height: 41px;

    padding: 0 14px;

    border-bottom: 1px solid #eee5e7;

    background: #fff;
  }

  .video-dots {
    display: flex;

    align-items: center;

    gap: 5px;
  }

  .video-dots span {
    width: 7px;
    height: 7px;

    border-radius: 50%;

    background: #ded1d4;
  }

  .video-dots span:first-child {
    background: #f6b9c5;
  }

  .video-top-title {
    color: #8f777d;

    font-size: 0.67rem;
    font-weight: 650;

    letter-spacing: 0.02em;
  }

  .video-top-spacer {
    width: 100%;
  }

  /* =========================================================
     VIDEO
  ========================================================= */

  .video-wrapper {
    position: relative;

    width: 100%;

    overflow: hidden;

    background: #160b0e;

    /*
     * Se sua gravação for horizontal,
     * mantenha 16/9.
     *
     * Se gravou vertical para celular:
     * troque por 9/16 e limite o max-width.
     */
    aspect-ratio: 16 / 9;
  }

  .vsl-video {
    display: block;

    width: 100%;
    height: 100%;

    background: #160b0e;

    object-fit: contain;
  }

  .video-helper {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    margin-top: 12px;

    color: #9a8086;

    font-size: 0.72rem;
    font-weight: 550;
  }

  .video-helper :global(svg) {
    color: #d93558;
  }

  /* =========================================================
     CTA
  ========================================================= */

  .cta-section {
    display: flex;
    flex-direction: column;

    align-items: center;

    width: 100%;
    max-width: 560px;

    margin: 0 auto;
  }

  .btn-primary {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 9px;

    width: 100%;

    min-height: 58px;

    padding: 16px 28px;

    border: none;
    border-radius: 15px;

    background: linear-gradient(135deg, #f44768 0%, #d92e53 100%);

    color: #ffffff;

    box-shadow: 0 10px 25px rgba(217, 46, 83, 0.24);

    font-family: inherit;

    font-size: 1rem;
    font-weight: 750;

    cursor: pointer;

    transition:
      transform 180ms ease,
      box-shadow 180ms ease;
  }

  .btn-primary:hover {
    transform: translateY(-2px);

    box-shadow: 0 14px 30px rgba(217, 46, 83, 0.31);
  }

  .btn-primary:active {
    transform: translateY(0);
  }

  /* =========================================================
     NOTA DO CTA
  ========================================================= */

  .cta-note {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 5px;

    margin-top: 10px;

    color: #998086;

    font-size: 0.68rem;
    font-weight: 550;
  }

  .cta-note :global(svg) {
    color: #d63355;
  }

  /* =========================================================
     DIVISOR EXEMPLO
  ========================================================= */

  .example-divider {
    display: grid;

    grid-template-columns:
      1fr
      auto
      1fr;

    align-items: center;

    gap: 13px;

    width: 100%;

    margin: 27px 0 14px;
  }

  .example-divider span {
    height: 1px;

    background: linear-gradient(90deg, transparent, #eadde0);
  }

  .example-divider span:last-child {
    background: linear-gradient(90deg, #eadde0, transparent);
  }

  .example-divider p {
    margin: 0;

    color: #aa9298;

    font-size: 0.67rem;
    font-weight: 650;

    white-space: nowrap;
  }

  /* =========================================================
     BOTÃO DO EXEMPLO INTERATIVO
  ========================================================= */

  .btn-example {
    display: grid;

    grid-template-columns:
      auto
      1fr
      auto;

    align-items: center;

    gap: 12px;

    width: 100%;

    padding: 13px 15px;

    border: 1px solid #eadde0;
    border-radius: 14px;

    background: #fff;

    color: #3c252b;

    text-align: left;

    cursor: pointer;

    box-shadow: 0 5px 15px rgba(40, 17, 23, 0.025);

    transition:
      border-color 180ms ease,
      background 180ms ease,
      transform 180ms ease,
      box-shadow 180ms ease;
  }

  .btn-example:hover {
    transform: translateY(-1px);

    border-color: #efbdc8;

    background: #fffafb;

    box-shadow: 0 8px 20px rgba(40, 17, 23, 0.05);
  }

  .example-icon {
    display: flex;

    width: 38px;
    height: 38px;

    align-items: center;
    justify-content: center;

    flex-shrink: 0;

    border-radius: 11px;

    background: #fff0f3;
    color: #d92e53;
  }

  .example-copy {
    display: flex;
    flex-direction: column;

    gap: 2px;

    min-width: 0;
  }

  .example-copy strong {
    color: #3a2329;

    font-family: inherit;

    font-size: 0.78rem;
    font-weight: 750;
  }

  .example-copy span {
    color: #9a8288;

    font-family: inherit;

    font-size: 0.65rem;
    font-weight: 500;

    line-height: 1.4;
  }

  .example-arrow {
    color: #d92e53;

    font-size: 1.2rem;

    transition: transform 180ms ease;
  }

  .btn-example:hover .example-arrow {
    transform: translateX(3px);
  }

  /* =========================================================
     CORAÇÕES DECORATIVOS
  ========================================================= */

  .floating-elements {
    position: absolute;

    inset: 0;

    pointer-events: none;
  }

  .f-heart {
    position: absolute;

    color: #f4c6cf;

    opacity: 0.32;

    animation: float-heart 7s infinite ease-in-out;
  }

  .h1 {
    top: 15%;
    left: 5%;

    font-size: 1.7rem;
  }

  .h2 {
    top: 48%;
    right: 5%;

    font-size: 2rem;

    animation-delay: 2s;
  }

  .h3 {
    bottom: 12%;
    left: 9%;

    font-size: 1.2rem;

    animation-delay: 4s;
  }

  @keyframes float-heart {
    0%,
    100% {
      transform: translateY(0) rotate(-4deg);
    }

    50% {
      transform: translateY(-14px) rotate(5deg);
    }
  }

  /* =========================================================
     MODAL
  ========================================================= */

  .modal-overlay {
    position: fixed;

    inset: 0;

    z-index: 9999;

    display: flex;

    align-items: center;
    justify-content: center;

    padding: 16px;

    background: rgba(26, 12, 16, 0.76);

    backdrop-filter: blur(8px);
  }

  .modal-content {
    display: flex;
    flex-direction: column;

    width: 100%;
    max-width: 410px;

    height: min(88vh, 820px);

    overflow: hidden;

    border: 1px solid rgba(255, 255, 255, 0.15);

    border-radius: 22px;

    background: #ffffff;

    box-shadow: 0 30px 70px rgba(0, 0, 0, 0.4);
  }

  /* =========================================================
     HEADER MODAL
  ========================================================= */

  .modal-header {
    display: flex;

    align-items: center;
    justify-content: space-between;

    min-height: 62px;

    padding: 10px 13px 10px 15px;

    border-bottom: 1px solid #eee5e7;

    background: #ffffff;
  }

  .header-info {
    display: flex;

    align-items: center;

    gap: 9px;

    text-align: left;
  }

  .modal-heart {
    display: flex;

    width: 32px;
    height: 32px;

    align-items: center;
    justify-content: center;

    flex-shrink: 0;

    border-radius: 9px;

    background: #fff0f3;
    color: #d92e53;
  }

  .header-info > div:last-child {
    display: flex;
    flex-direction: column;

    gap: 1px;
  }

  .header-info strong {
    color: #3d252b;

    font-size: 0.76rem;
    font-weight: 750;
  }

  .header-info span {
    color: #998187;

    font-size: 0.61rem;
    font-weight: 500;
  }

  /* =========================================================
     FECHAR MODAL
  ========================================================= */

  .btn-close {
    display: flex;

    width: 36px;
    height: 36px;

    align-items: center;
    justify-content: center;

    flex-shrink: 0;

    padding: 0;

    border: none;
    border-radius: 10px;

    background: #f8f4f5;
    color: #836b71;

    cursor: pointer;

    transition:
      background 160ms ease,
      color 160ms ease;
  }

  .btn-close:hover {
    background: #f2e9eb;
    color: #2e1b20;
  }

  /* =========================================================
     IFRAME
  ========================================================= */

  .iframe-container {
    flex: 1;

    min-height: 0;

    background: #fafafa;
  }

  .iframe-container iframe {
    display: block;

    width: 100%;
    height: 100%;

    border: none;
  }

  /* =========================================================
     TABLET
  ========================================================= */

  @media (max-width: 800px) {
    .hero {
      padding-top: 42px;
    }

    .hero-title {
      max-width: 650px;
    }
  }

  /* =========================================================
     MOBILE
  ========================================================= */

  @media (max-width: 600px) {
    .hero {
      padding: 35px 15px 60px;
    }

    .badge {
      margin-bottom: 17px;

      padding: 6px 11px;

      font-size: 0.61rem;
    }

    .hero-title {
      max-width: 380px;

      margin-bottom: 15px;

      font-size: clamp(2rem, 10vw, 2.65rem);

      line-height: 1.06;
    }

    .title-romantic {
      margin-top: 6px;

      font-size: 1.18em;
    }

    .hero-subtitle {
      max-width: 390px;

      margin-bottom: 29px;

      font-size: 0.86rem;

      line-height: 1.65;
    }

    /* VSL */

    .vsl-area {
      margin-bottom: 29px;
    }

    .vsl-label {
      margin-bottom: 10px;

      font-size: 0.68rem;
    }

    .video-shell {
      border-radius: 16px;

      box-shadow: 0 12px 32px rgba(51, 20, 29, 0.1);
    }

    .video-topbar {
      min-height: 35px;

      padding: 0 11px;
    }

    .video-top-title {
      font-size: 0.59rem;
    }

    .video-dots span {
      width: 6px;
      height: 6px;
    }

    .video-helper {
      margin-top: 9px;

      font-size: 0.64rem;
    }

    /* CTA */

    .btn-primary {
      min-height: 55px;

      padding: 15px 20px;

      border-radius: 14px;

      font-size: 0.9rem;
    }

    .cta-note {
      font-size: 0.62rem;
    }

    .example-divider {
      margin-top: 24px;
    }

    .example-divider p {
      font-size: 0.61rem;
    }

    .btn-example {
      gap: 10px;

      padding: 12px;

      border-radius: 13px;
    }

    .example-icon {
      width: 36px;
      height: 36px;

      border-radius: 10px;
    }

    .example-copy strong {
      font-size: 0.74rem;
    }

    .example-copy span {
      font-size: 0.6rem;
    }

    /* MENOS DISTRAÇÕES */

    .f-heart {
      opacity: 0.2;
    }

    .h1 {
      left: 2%;
    }

    .h2 {
      right: 1%;
    }

    /* MODAL */

    .modal-overlay {
      padding: 10px;
    }

    .modal-content {
      max-width: 100%;

      height: 92vh;

      border-radius: 18px;
    }
  }

  /* =========================================================
     TELAS MUITO PEQUENAS
  ========================================================= */

  @media (max-width: 380px) {
    .hero {
      padding-left: 12px;
      padding-right: 12px;
    }

    .hero-title {
      font-size: 2rem;
    }

    .hero-subtitle {
      font-size: 0.81rem;
    }

    .btn-primary {
      font-size: 0.84rem;
    }

    .example-copy span {
      display: none;
    }
  }
</style>
