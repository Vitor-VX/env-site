<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";

  import {
    Copy,
    ExternalLink,
    LogOut,
    QrCode,
    Heart,
    Clock3,
    CheckCircle2,
    Sparkles,
    ShieldCheck,
    Mail,
    PackageCheck,
    LoaderCircle,
  } from "lucide-svelte";

  type Envelope = {
    id: string;
    public_slug: string;
    title: string;
    photos: string[];
    plan: string | null;
    created_at: string;

    // IMPORTANTE
    status: string | null;
  };

  let envelopes: Envelope[] = [];
  let email = "";

  let isLoading = true;
  let errorMessage = "";
  let copied = "";

  onMount(async () => {
    const savedEmail = localStorage.getItem("envelope-customer-email");

    if (!savedEmail) {
      goto("/cliente/login");
      return;
    }

    email = savedEmail;

    try {
      const response = await fetch("/api/account/envelopes", {
        method: "POST",

        headers: {
          "content-type": "application/json",
        },

        body: JSON.stringify({
          email: savedEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        errorMessage =
          result.error ?? "No pudimos cargar tus sobres en este momento.";

        return;
      }

      envelopes = result.envelopes ?? [];
    } catch (error) {
      console.error(error);

      errorMessage =
        "Ocurrió un problema al cargar tus sobres. Inténtalo nuevamente.";
    } finally {
      isLoading = false;
    }
  });

  function envelopeUrl(slug: string) {
    return `${window.location.origin}/envelope/${slug}`;
  }

  function isPending(envelope: Envelope) {
    return envelope.status?.toUpperCase() === "PENDING";
  }

  async function copyLink(slug: string) {
    await navigator.clipboard.writeText(envelopeUrl(slug));

    copied = slug;

    setTimeout(() => {
      copied = "";
    }, 1800);
  }

  function formatDate(date: string) {
    if (!date) return "";

    return new Intl.DateTimeFormat("es-419", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  async function logout() {
    localStorage.removeItem("envelope-customer-email");

    localStorage.removeItem("envelope-customer-data");

    goto("/cliente/login");
  }
</script>

<svelte:head>
  <title>Mis sobres | Sobre del Amor</title>

  <meta
    name="description"
    content="Accede, administra y comparte tus Sobres del Amor."
  />

  <link rel="preconnect" href="https://fonts.googleapis.com" />

  <link
    rel="preconnect"
    href="https://fonts.gstatic.com"
    crossorigin="anonymous"
  />

  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Roboto:wght@400;500&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<main class="dashboard">
  <!-- DECORAÇÃO -->
  <div class="background-glow glow-one"></div>
  <div class="background-glow glow-two"></div>

  <!-- TOPBAR -->
  <header class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand">
        <div class="brand-icon">
          <Heart size={19} strokeWidth={1.8} fill="currentColor" />
        </div>

        <span>Sobre del Amor</span>
      </a>

      <button class="logout" type="button" on:click={logout}>
        <LogOut size={16} strokeWidth={1.9} />

        <span>Salir</span>
      </button>
    </div>
  </header>

  <!-- CONTENT -->
  <section class="content">
    <div class="heading">
      <div class="heading-content">
        <span class="eyebrow">
          <Sparkles size={13} strokeWidth={2} />

          Mi espacio
        </span>

        <h1>
          Mis <span>sobres</span>
        </h1>

        <p class="heading-description">
          Aquí encontrarás todos los recuerdos que has creado con Sobre del
          Amor.
        </p>

        <div class="customer-email">
          <Mail size={14} strokeWidth={1.9} />

          <span>{email}</span>
        </div>
      </div>

      <div class="heading-art">
        <div class="heart-decoration">
          <Heart size={32} strokeWidth={1.5} fill="currentColor" />
        </div>
      </div>
    </div>

    <!-- LOADING -->
    {#if isLoading}
      <div class="state-card">
        <div class="state-icon loading-icon">
          <LoaderCircle size={24} strokeWidth={1.8} />
        </div>

        <div>
          <strong>Cargando tus sobres</strong>

          <p>Estamos buscando todos tus recuerdos...</p>
        </div>
      </div>

      <!-- ERROR -->
    {:else if errorMessage}
      <div class="state-card error-state">
        <div class="state-icon">
          <Heart size={22} strokeWidth={1.8} />
        </div>

        <div>
          <strong>No pudimos cargar tus sobres</strong>

          <p>{errorMessage}</p>
        </div>
      </div>

      <!-- EMPTY -->
    {:else if envelopes.length === 0}
      <div class="empty-state">
        <div class="empty-illustration">
          <Heart size={30} strokeWidth={1.6} fill="currentColor" />
        </div>

        <span class="empty-eyebrow"> Todavía está vacío </span>

        <h2>Aquí aparecerán tus sobres</h2>

        <p>
          Cuando tengas una compra aprobada, podrás encontrar y compartir tus
          Sobres del Amor desde aquí.
        </p>

        <a href="/" class="empty-action">
          Crear un Sobre del Amor

          <ExternalLink size={16} />
        </a>
      </div>

      <!-- ENVELOPES -->
    {:else}
      <div class="envelope-grid">
        {#each envelopes as envelope}
          <article
            class:pending-card={isPending(envelope)}
            class="envelope-card"
          >
            <!-- CAPA -->
            <div class="cover-wrapper">
              {#if envelope.photos?.[0]}
                <img
                  src={envelope.photos[0]}
                  alt={envelope.title}
                  class="cover"
                />
              {:else}
                <div class="cover placeholder">
                  <Heart size={38} strokeWidth={1.5} fill="currentColor" />
                </div>
              {/if}

              <div class="cover-overlay"></div>

              {#if isPending(envelope)}
                <div class="status-badge pending">
                  <Clock3 size={13} strokeWidth={2} />

                  En preparación
                </div>
              {:else}
                <div class="status-badge ready">
                  <CheckCircle2 size={13} strokeWidth={2.2} />

                  Disponible
                </div>
              {/if}
            </div>

            <!-- BODY -->
            <div class="card-body">
              <div class="card-meta">
                <span>
                  {envelope.plan ?? "Sobre del Amor"}
                </span>

                {#if envelope.created_at}
                  <span class="meta-dot"></span>

                  <span>
                    {formatDate(envelope.created_at)}
                  </span>
                {/if}
              </div>

              <h2>{envelope.title}</h2>

              <!-- PENDING -->
              {#if isPending(envelope)}
                <div class="pending-box">
                  <div class="pending-icon">
                    <PackageCheck size={21} strokeWidth={1.8} />
                  </div>

                  <div>
                    <strong> Estamos preparando tu sobre </strong>

                    <p>
                      Tu pedido ya está con nosotros. Estamos preparando tu
                      Sobre del Amor y aparecerá disponible aquí cuando esté
                      listo.
                    </p>
                  </div>
                </div>

                <div class="pending-progress">
                  <div class="progress-header">
                    <span>Preparando tu recuerdo</span>

                    <span class="progress-status"> En proceso </span>
                  </div>

                  <div class="progress-track">
                    <div class="progress-bar"></div>
                  </div>
                </div>

                <!-- READY -->
              {:else}
                <div class="ready-message">
                  <ShieldCheck size={15} strokeWidth={2} />

                  <span> Tu sobre está listo para compartir. </span>
                </div>

                <div class="actions">
                  <a
                    class="primary"
                    href={`/envelope/${envelope.public_slug}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={16} strokeWidth={2} />

                    Abrir sobre
                  </a>

                  <a
                    class="icon-action"
                    href={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(
                      envelopeUrl(envelope.public_slug),
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Abrir código QR"
                    title="Código QR"
                  >
                    <QrCode size={18} strokeWidth={1.9} />
                  </a>

                  <button
                    class:copied={copied === envelope.public_slug}
                    class="copy-action"
                    type="button"
                    on:click={() => copyLink(envelope.public_slug)}
                  >
                    {#if copied === envelope.public_slug}
                      <CheckCircle2 size={16} strokeWidth={2} />

                      Copiado
                    {:else}
                      <Copy size={16} strokeWidth={1.9} />

                      Copiar link
                    {/if}
                  </button>
                </div>
              {/if}
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</main>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(html) {
    background: #fff8fa;
  }

  :global(body) {
    margin: 0;

    min-width: 320px;

    font-family: "Inter", sans-serif;

    background: #fff8fa;

    color: #31151c;
  }

  button,
  input,
  a {
    font-family: "Inter", sans-serif;
  }

  /* PAGE */

  .dashboard {
    position: relative;

    min-height: 100svh;

    overflow: hidden;

    background: radial-gradient(
        circle at 88% 5%,
        rgba(255, 204, 216, 0.42),
        transparent 25%
      ),
      radial-gradient(
        circle at 8% 75%,
        rgba(255, 225, 232, 0.4),
        transparent 30%
      ),
      linear-gradient(180deg, #fffafa 0%, #fff8fa 100%);
  }

  .background-glow {
    position: absolute;

    border-radius: 999px;

    pointer-events: none;

    filter: blur(30px);
  }

  .glow-one {
    width: 300px;
    height: 300px;

    top: 40px;
    right: -150px;

    background: rgba(227, 56, 98, 0.08);
  }

  .glow-two {
    width: 280px;
    height: 280px;

    bottom: 20%;
    left: -160px;

    background: rgba(246, 151, 178, 0.1);
  }

  /* TOPBAR */

  .topbar {
    position: relative;

    z-index: 10;

    width: 100%;

    border-bottom: 1px solid rgba(235, 212, 218, 0.85);

    background: rgba(255, 255, 255, 0.78);

    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  .topbar-inner {
    width: 100%;

    max-width: 1160px;

    min-height: 70px;

    margin: 0 auto;

    padding: 0 24px;

    display: flex;

    align-items: center;
    justify-content: space-between;
  }

  .brand {
    display: inline-flex;

    align-items: center;

    gap: 10px;

    color: #431822;

    font-size: 0.9rem;

    font-weight: 800;

    letter-spacing: -0.02em;

    text-decoration: none;
  }

  .brand-icon {
    width: 34px;
    height: 34px;

    display: flex;

    align-items: center;
    justify-content: center;

    border-radius: 11px;

    color: #ffffff;

    background: linear-gradient(135deg, #f0426c, #c9184a);

    box-shadow: 0 8px 18px rgba(201, 24, 74, 0.18);
  }

  .logout {
    min-height: 38px;

    display: flex;

    align-items: center;

    gap: 7px;

    padding: 8px 12px;

    border: 1px solid transparent;

    border-radius: 10px;

    color: #82676d;

    background: transparent;

    font-size: 0.76rem;

    font-weight: 600;

    cursor: pointer;

    transition:
      background 0.18s ease,
      color 0.18s ease,
      border-color 0.18s ease;
  }

  .logout:hover {
    color: #bd1d49;

    border-color: #f2dce2;

    background: #fff5f7;
  }

  /* CONTENT */

  .content {
    position: relative;

    z-index: 2;

    width: 100%;

    max-width: 1160px;

    margin: 0 auto;

    padding: 68px 24px 80px;
  }

  /* HEADER */

  .heading {
    min-height: 180px;

    display: flex;

    align-items: flex-end;
    justify-content: space-between;

    gap: 40px;

    margin-bottom: 36px;

    padding: 34px 38px;

    border: 1px solid rgba(240, 214, 221, 0.9);

    border-radius: 28px;

    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.9),
      rgba(255, 242, 246, 0.75)
    );

    box-shadow: 0 16px 50px rgba(107, 29, 50, 0.055);
  }

  .heading-content {
    min-width: 0;
  }

  .eyebrow {
    display: inline-flex;

    align-items: center;

    gap: 6px;

    color: #d32555;

    font-size: 0.68rem;

    font-weight: 800;

    letter-spacing: 0.1em;

    text-transform: uppercase;
  }

  h1 {
    margin: 10px 0 9px;

    color: #35131b;

    font-size: clamp(2.4rem, 6vw, 4rem);

    font-weight: 800;

    line-height: 0.98;

    letter-spacing: -0.06em;
  }

  h1 span {
    color: #c9184a;
  }

  .heading-description {
    max-width: 490px;

    margin: 0;

    color: #87666e;

    font-family: "Roboto", sans-serif;

    font-size: 0.9rem;

    line-height: 1.6;
  }

  .customer-email {
    width: fit-content;

    max-width: 100%;

    display: flex;

    align-items: center;

    gap: 6px;

    margin-top: 17px;

    padding: 7px 10px;

    border: 1px solid #f0dfe3;

    border-radius: 9px;

    color: #8b6c73;

    background: rgba(255, 255, 255, 0.7);

    font-size: 0.68rem;

    overflow: hidden;
  }

  .customer-email span {
    overflow: hidden;

    text-overflow: ellipsis;

    white-space: nowrap;
  }

  .heading-art {
    flex: 0 0 auto;
  }

  .heart-decoration {
    width: 80px;
    height: 80px;

    display: flex;

    align-items: center;
    justify-content: center;

    border: 1px solid rgba(246, 192, 207, 0.7);

    border-radius: 26px;

    color: #ee7694;

    background: linear-gradient(145deg, #fff2f6, #ffe7ee);

    transform: rotate(8deg);

    box-shadow: 0 14px 35px rgba(201, 24, 74, 0.1);
  }

  /* GRID */

  .envelope-grid {
    display: grid;

    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));

    gap: 24px;
  }

  /* CARD */

  .envelope-card {
    min-width: 0;

    overflow: hidden;

    border: 1px solid #eedde2;

    border-radius: 22px;

    background: #ffffff;

    box-shadow: 0 14px 40px rgba(107, 29, 50, 0.065);

    transition:
      transform 0.22s ease,
      box-shadow 0.22s ease,
      border-color 0.22s ease;
  }

  .envelope-card:hover {
    transform: translateY(-3px);

    border-color: #e7cbd3;

    box-shadow: 0 20px 50px rgba(107, 29, 50, 0.1);
  }

  .pending-card {
    background: linear-gradient(180deg, #ffffff, #fffbf8);
  }

  /* COVER */

  .cover-wrapper {
    position: relative;

    width: 100%;

    height: 195px;

    overflow: hidden;

    background: #fce7ed;
  }

  .cover {
    display: block;

    width: 100%;
    height: 100%;

    object-fit: cover;

    transition: transform 0.5s ease;
  }

  .envelope-card:hover .cover {
    transform: scale(1.025);
  }

  .placeholder {
    display: grid;

    place-items: center;

    color: #da3b64;

    background: radial-gradient(circle at 30% 25%, #ffe8ef, transparent 35%),
      linear-gradient(145deg, #fff5f7, #fce2e9);
  }

  .cover-overlay {
    position: absolute;

    inset: 0;

    background: linear-gradient(
      180deg,
      transparent 45%,
      rgba(49, 12, 22, 0.16)
    );

    pointer-events: none;
  }

  /* STATUS */

  .status-badge {
    position: absolute;

    top: 14px;
    left: 14px;

    display: inline-flex;

    align-items: center;

    gap: 6px;

    padding: 7px 10px;

    border-radius: 999px;

    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);

    font-size: 0.64rem;

    font-weight: 800;

    box-shadow: 0 5px 16px rgba(35, 14, 20, 0.09);
  }

  .status-badge.ready {
    color: #24714a;

    background: rgba(240, 253, 244, 0.93);

    border: 1px solid rgba(187, 247, 208, 0.95);
  }

  .status-badge.pending {
    color: #985d16;

    background: rgba(255, 249, 235, 0.94);

    border: 1px solid rgba(252, 225, 174, 0.95);
  }

  /* CARD BODY */

  .card-body {
    padding: 22px;
  }

  .card-meta {
    display: flex;

    align-items: center;

    flex-wrap: wrap;

    gap: 7px;

    color: #a1878e;

    font-size: 0.65rem;

    font-weight: 600;
  }

  .meta-dot {
    width: 3px;
    height: 3px;

    border-radius: 50%;

    background: #d8bcc3;
  }

  .card-body h2 {
    margin: 10px 0 18px;

    color: #39161f;

    font-size: 1.25rem;

    font-weight: 800;

    line-height: 1.25;

    letter-spacing: -0.035em;

    overflow-wrap: anywhere;
  }

  /* PENDING */

  .pending-box {
    display: flex;

    align-items: flex-start;

    gap: 11px;

    padding: 14px;

    border: 1px solid #f5e2c8;

    border-radius: 14px;

    background: #fffaf2;
  }

  .pending-icon {
    width: 35px;
    height: 35px;

    flex: 0 0 auto;

    display: flex;

    align-items: center;
    justify-content: center;

    border-radius: 10px;

    color: #b26f20;

    background: #fff0d6;
  }

  .pending-box strong {
    display: block;

    margin-bottom: 4px;

    color: #6d4418;

    font-size: 0.75rem;

    font-weight: 800;
  }

  .pending-box p {
    margin: 0;

    color: #8e6c45;

    font-family: "Roboto", sans-serif;

    font-size: 0.7rem;

    line-height: 1.5;
  }

  .pending-progress {
    margin-top: 16px;
  }

  .progress-header {
    display: flex;

    align-items: center;
    justify-content: space-between;

    gap: 12px;

    margin-bottom: 8px;

    color: #887278;

    font-size: 0.64rem;

    font-weight: 600;
  }

  .progress-status {
    color: #ad7025;

    font-weight: 700;
  }

  .progress-track {
    position: relative;

    height: 5px;

    overflow: hidden;

    border-radius: 99px;

    background: #f3e7dc;
  }

  .progress-bar {
    position: absolute;

    top: 0;
    bottom: 0;

    width: 45%;

    border-radius: 99px;

    background: linear-gradient(90deg, #e9a74f, #f4c77a);

    animation: pendingProgress 1.8s ease-in-out infinite;
  }

  @keyframes pendingProgress {
    0% {
      left: -45%;
    }

    100% {
      left: 100%;
    }
  }

  /* READY */

  .ready-message {
    display: flex;

    align-items: center;

    gap: 6px;

    margin-bottom: 16px;

    color: #588069;

    font-size: 0.66rem;

    font-weight: 600;
  }

  /* ACTIONS */

  .actions {
    display: grid;

    grid-template-columns:
      minmax(0, 1fr)
      auto;

    gap: 8px;
  }

  .actions a,
  .actions button {
    min-height: 42px;

    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 7px;

    border: 0;

    border-radius: 11px;

    font-size: 0.73rem;

    font-weight: 750;

    text-decoration: none;

    cursor: pointer;

    transition:
      transform 0.18s ease,
      background 0.18s ease,
      box-shadow 0.18s ease;
  }

  .primary {
    padding: 10px 14px;

    color: #ffffff;

    background: linear-gradient(135deg, #eb3765, #c9184a);

    box-shadow: 0 8px 18px rgba(201, 24, 74, 0.17);
  }

  .primary:hover {
    transform: translateY(-1px);

    box-shadow: 0 11px 24px rgba(201, 24, 74, 0.23);
  }

  .icon-action {
    width: 42px;

    padding: 0;

    color: #bd2450;

    background: #fff0f4;
  }

  .icon-action:hover {
    background: #ffe6ed;
  }

  .copy-action {
    grid-column: 1 / -1;

    padding: 10px 14px;

    color: #765c63;

    background: #faf5f6;
  }

  .copy-action:hover {
    background: #f6edef;
  }

  .copy-action.copied {
    color: #327254;

    background: #effaf3;
  }

  /* STATES */

  .state-card {
    display: flex;

    align-items: center;

    gap: 14px;

    padding: 22px;

    border: 1px solid #eedde2;

    border-radius: 18px;

    color: #725960;

    background: rgba(255, 255, 255, 0.75);
  }

  .state-icon {
    width: 42px;
    height: 42px;

    flex-shrink: 0;

    display: grid;

    place-items: center;

    border-radius: 13px;

    color: #d12554;

    background: #fff0f4;
  }

  .state-card strong {
    display: block;

    margin-bottom: 3px;

    color: #4d2730;

    font-size: 0.82rem;
  }

  .state-card p {
    margin: 0;

    color: #92757c;

    font-size: 0.73rem;
  }

  .loading-icon svg {
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .error-state {
    border-color: #fecdd3;

    background: #fff5f6;
  }

  .empty-state {
    max-width: 550px;

    margin: 20px auto 0;

    padding: 55px 30px;

    text-align: center;

    border: 1px solid #efdee3;

    border-radius: 25px;

    background: rgba(255, 255, 255, 0.75);

    box-shadow: 0 12px 38px rgba(107, 29, 50, 0.045);
  }

  .empty-illustration {
    width: 64px;
    height: 64px;

    display: grid;

    place-items: center;

    margin: 0 auto 18px;

    border-radius: 20px;

    color: #dc4770;

    background: linear-gradient(145deg, #fff1f5, #ffe3eb);
  }

  .empty-eyebrow {
    color: #c82955;

    font-size: 0.65rem;

    font-weight: 800;

    text-transform: uppercase;

    letter-spacing: 0.1em;
  }

  .empty-state h2 {
    margin: 8px 0 9px;

    color: #3a1720;

    font-size: 1.4rem;

    letter-spacing: -0.035em;
  }

  .empty-state p {
    max-width: 380px;

    margin: 0 auto 20px;

    color: #8b6c74;

    font-family: "Roboto", sans-serif;

    font-size: 0.8rem;

    line-height: 1.6;
  }

  .empty-action {
    display: inline-flex;

    align-items: center;

    gap: 7px;

    padding: 11px 15px;

    border-radius: 11px;

    color: #ffffff;

    background: #c9184a;

    font-size: 0.74rem;

    font-weight: 700;

    text-decoration: none;
  }

  /* TABLET */

  @media (max-width: 800px) {
    .content {
      padding-top: 42px;
    }

    .heading {
      min-height: auto;

      align-items: center;

      padding: 28px 26px;

      border-radius: 22px;
    }

    .heart-decoration {
      width: 65px;
      height: 65px;

      border-radius: 21px;
    }
  }

  /* MOBILE */

  @media (max-width: 600px) {
    .topbar-inner {
      min-height: 62px;

      padding: 0 15px;
    }

    .brand-icon {
      width: 31px;
      height: 31px;

      border-radius: 10px;
    }

    .brand {
      gap: 8px;

      font-size: 0.8rem;
    }

    .logout {
      padding: 7px 9px;
    }

    .logout span {
      display: none;
    }

    .content {
      padding: 28px 12px 55px;
    }

    .heading {
      position: relative;

      margin-bottom: 22px;

      padding: 24px 20px;

      border-radius: 19px;

      overflow: hidden;
    }

    .heading-art {
      position: absolute;

      top: 18px;
      right: 15px;

      opacity: 0.5;
    }

    .heart-decoration {
      width: 48px;
      height: 48px;

      border-radius: 16px;
    }

    .heart-decoration :global(svg) {
      width: 22px;
    }

    .heading-content {
      position: relative;

      z-index: 2;

      width: 100%;
    }

    h1 {
      margin-top: 8px;

      font-size: 2.4rem;
    }

    .heading-description {
      max-width: 85%;

      font-size: 0.8rem;
    }

    .customer-email {
      max-width: 85%;

      margin-top: 14px;
    }

    .envelope-grid {
      grid-template-columns: 1fr;

      gap: 17px;
    }

    .cover-wrapper {
      height: 180px;
    }

    .card-body {
      padding: 18px;
    }

    .card-body h2 {
      font-size: 1.15rem;

      margin-bottom: 15px;
    }

    .actions {
      grid-template-columns:
        minmax(0, 1fr)
        42px;
    }
  }

  /* CELULAR PEQUENO */

  @media (max-width: 380px) {
    .content {
      padding-left: 8px;
      padding-right: 8px;
    }

    .heading {
      padding: 21px 16px;

      border-radius: 17px;
    }

    h1 {
      font-size: 2.1rem;
    }

    .heading-description {
      max-width: 90%;

      font-size: 0.76rem;
    }

    .customer-email {
      max-width: 92%;
    }

    .envelope-card {
      border-radius: 18px;
    }

    .cover-wrapper {
      height: 165px;
    }

    .card-body {
      padding: 15px;
    }

    .pending-box {
      padding: 12px;
    }
  }
</style>
