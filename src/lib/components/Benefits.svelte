<script lang="ts">
  import {
    Mail,
    Music,
    Clock,
    Smartphone,
    Sparkles,
    LockKeyhole,
    Zap,
    Heart,
  } from "lucide-svelte";

  const benefitsList = [
    {
      icon: Mail,
      iconClass: "icon-envelope",
      kicker: "Experiencia Visual",
      title: "Diseño Único e Interactivo",
      description:
        "Combina vuestras fotos, palabras y recuerdos en una experiencia digital creada especialmente para esa persona.",
      detailIcon: Heart,
      detailText: "Sorpresa garantizada",
    },
    {
      icon: Music,
      iconClass: "icon-music",
      kicker: "Emoción Sonora",
      title: "Su Canción Especial",
      description:
        "Elige una canción especial para acompañar el momento y hacer que abrir el sobre se sienta todavía más vuestro.",
      detailIcon: Sparkles,
      detailText: "Reproducción automática",
      featured: true,
      badge: "Más especial",
    },
    {
      icon: Clock,
      iconClass: "icon-clock",
      kicker: "Cada Segundo Cuenta",
      title: "Contador de Tiempo Juntos",
      description:
        "Convierte vuestra fecha especial en un contador vivo que muestra cuánto tiempo lleváis compartiendo esta historia.",
      detailIcon: Heart,
      detailText: "Tiempo en vivo",
    },
    {
      icon: Smartphone,
      iconClass: "icon-mobile",
      kicker: "Para Siempre",
      title: "Acceso para Siempre",
      description:
        "Al terminar, recibes un enlace exclusivo para abrir tu Sobre del Amor cuando quieras y compartirlo con esa persona especial.",
      detailIcon: Zap,
      detailText: "Disponible 24/7",
    },
  ];
</script>

<section class="benefits">
  <div class="container">
    <!-- Cabeçalho da Seção -->
    <div class="section-header">
      <span class="eyebrow">
        <Sparkles size={15} strokeWidth={2.2} />
        Gratis, Personal y Especial
      </span>

      <h2 class="section-title">
        ¿Qué hace especial al
        <span>Sobre del Amor?</span>
      </h2>

      <p class="section-subtitle">
        No necesitas comprar un regalo caro para sorprender. Crea algo personal,
        emotivo y único usando vuestros propios recuerdos.
      </p>
    </div>
  </div>

  <!-- Carrossel Infinito com Deslocamento Suave -->
  <div class="marquee-wrapper">
    <div class="marquee-track">
      <!-- Repetimos a lista duas vezes no DOM para dar o efeito de loop infinito sem quebras -->
      {#each [1, 2] as _}
        {#each benefitsList as item}
          <article class="benefit-card" class:featured={item.featured}>
            {#if item.badge}
              <span class="badge-tag">{item.badge}</span>
            {/if}

            <div class="benefit-icon {item.iconClass}">
              <svelte:component this={item.icon} size={28} strokeWidth={2} />
            </div>

            <span class="card-kicker">{item.kicker}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <div class="card-detail">
              <svelte:component this={item.detailIcon} size={16} />
              <span>{item.detailText}</span>
            </div>
          </article>
        {/each}
      {/each}
    </div>
  </div>

  <!-- COMO CONSEGUIMOS MANTENERLO GRATIS -->
  <div class="container">
    <div class="trust-strip">
      <div class="trust-item">
        <div class="trust-icon">
          <Heart size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>100% gratis</strong>
          <span>No necesitas tarjeta ni realizar ningún pago</span>
        </div>
      </div>

      <div class="trust-divider"></div>

      <div class="trust-item">
        <div class="trust-icon">
          <Sparkles size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>Solo algunos anuncios</strong>
          <span
            >Algunas etapas pueden mostrar o abrir contenido patrocinado</span
          >
        </div>
      </div>

      <div class="trust-divider"></div>

      <div class="trust-item">
        <div class="trust-icon">
          <Zap size={18} strokeWidth={2} />
        </div>
        <div>
          <strong>Tú creas, nosotros lo mantenemos gratis</strong>
          <span>La publicidad ayuda a mantener disponible el servicio</span>
        </div>
      </div>
    </div>

    <p class="free-explanation">
      <LockKeyhole size={15} strokeWidth={2} />
      <span>
        No pagas con dinero. Para mantener el Sobre del Amor gratis, durante la
        creación podrás encontrar algunos anuncios o enlaces patrocinados.
      </span>
    </p>
  </div>
</section>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Great+Vibes&family=Poppins:wght@400;500;600;700;800&display=swap");

  .benefits {
    position: relative;
    padding: 75px 0 65px;
    overflow: hidden;
    background: radial-gradient(
        circle at 50% 0%,
        rgba(255, 77, 109, 0.08),
        transparent 40%
      ),
      linear-gradient(180deg, #fffafa 0%, #ffffff 55%, #fff8f9 100%);
    font-family: "Poppins", sans-serif;
  }

  .container {
    max-width: 1040px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .section-header {
    position: relative;
    z-index: 1;
    max-width: 720px;
    margin: 0 auto 35px;
    text-align: center;
  }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 16px;
    margin-bottom: 14px;
    border: 1px solid #ffd4dc;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.9);
    color: #d91e4f;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .section-title {
    margin: 0;
    color: #260b12;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.03em;
  }

  .section-title span {
    display: block;
    margin-top: 4px;
    font-family: "Great Vibes", cursive;
    font-size: 1.2em;
    font-weight: 400;
    color: #e61e55;
  }

  .section-subtitle {
    max-width: 580px;
    margin: 12px auto 0;
    color: #7c6067;
    font-size: 1rem;
    line-height: 1.5;
  }

  /* ESTRUTURA DO CARROSSEL INFINITO (MARQUEE) */
  .marquee-wrapper {
    width: 100%;
    overflow: hidden;
    position: relative;
    padding: 15px 0 25px;
    /* Máscara de transparência nas pontas para suavizar a transição */
    mask-image: linear-gradient(
      to right,
      transparent 0%,
      black 8%,
      black 92%,
      transparent 100%
    );
    -webkit-mask-image: linear-gradient(
      to right,
      transparent 0%,
      black 8%,
      black 92%,
      transparent 100%
    );
  }

  .marquee-track {
    display: flex;
    gap: 20px;
    width: max-content;
    /* Velocidade ajustada bem devagar (28 segundos) para permitir a leitura */
    animation: scroll-left 28s linear infinite;
  }

  /* Pausa a animação ao passar o mouse ou segurar com o dedo */
  .marquee-wrapper:hover .marquee-track {
    animation-play-state: paused;
  }

  @keyframes scroll-left {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }

  /* CARDS DO CARROSSEL */
  .benefit-card {
    position: relative;
    width: 310px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    padding: 26px 24px;
    border: 1px solid #f3e5e8;
    border-radius: 20px;
    background: #ffffff;
    box-shadow: 0 8px 25px rgba(98, 34, 48, 0.04);
    transition:
      transform 0.28s ease,
      border-color 0.28s ease;
  }

  .benefit-card:hover {
    transform: translateY(-4px);
    border-color: #ffd1da;
  }

  .benefit-card.featured {
    border-color: #ffbdca;
    background: linear-gradient(180deg, #ffffff 0%, #fff8fa 100%);
  }

  .badge-tag {
    position: absolute;
    top: 16px;
    right: 16px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #fff0f4;
    color: #db1f51;
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .benefit-icon {
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    border-radius: 14px;
  }

  .icon-envelope {
    background: #ffe2e9;
    color: #ed2558;
  }
  .icon-music {
    background: #ffdce5;
    color: #d91e4f;
  }
  .icon-clock {
    background: #ffe4cc;
    color: #e67e22;
  }
  .icon-mobile {
    background: #d0e5ff;
    color: #2563eb;
  }

  .card-kicker {
    margin-bottom: 6px;
    color: #d72952;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .benefit-card h3 {
    margin: 0 0 8px;
    color: #331017;
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.3;
  }

  .benefit-card p {
    margin: 0;
    color: #72525a;
    font-size: 0.88rem;
    line-height: 1.5;
    flex: 1;
  }

  .card-detail {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 18px;
    padding-top: 14px;
    border-top: 1px dashed #f5e1e5;
    color: #b2294b;
    font-size: 0.78rem;
    font-weight: 600;
  }

  /* TRUST STRIP */
  .trust-strip {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1fr;
    align-items: center;
    gap: 20px;
    max-width: 960px;
    margin: 25px auto 0;
    padding: 18px 24px;
    border: 1px solid #f0e2e5;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(10px);
    box-shadow: 0 10px 30px rgba(71, 28, 37, 0.04);
  }

  .trust-item {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .trust-icon {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: #fff0f4;
    color: #df2554;
    flex-shrink: 0;
  }

  .trust-item div {
    display: flex;
    flex-direction: column;
  }

  .trust-item strong {
    color: #402028;
    font-size: 0.82rem;
    font-weight: 700;
  }

  .trust-item span {
    color: #9a7a81;
    font-size: 0.72rem;
  }

  .trust-divider {
    width: 1px;
    height: 36px;
    background: #efe1e4;
  }

  .free-explanation {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    max-width: 760px;
    margin: 14px auto 0;
    color: #8f737a;
    font-size: 0.72rem;
    font-weight: 500;
    line-height: 1.5;
    text-align: center;
  }

  .free-explanation :global(svg) {
    flex-shrink: 0;
    color: #d92e53;
  }

  @media (max-width: 820px) {
    .trust-strip {
      grid-template-columns: 1fr;
      gap: 14px;
      padding: 18px;
    }

    .trust-divider {
      width: 100%;
      height: 1px;
    }

    .free-explanation {
      align-items: flex-start;
      padding: 0 6px;
      font-size: 0.68rem;
      text-align: left;
    }
  }
</style>
