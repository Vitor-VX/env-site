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
    Gift,
    PlayCircle,
    HandHeart,
    BadgeDollarSign,
    Trophy,
    LockKeyhole,
  } from "lucide-svelte";

  type Envelope = {
    id: string;
    public_slug: string;
    title: string;
    photos: string[];
    plan: string | null;
    created_at: string;
    status: string | null;
  };

  const INTRO_STORAGE_KEY = "sobre-del-amor-support-intro-seen";

  const supportAudioUrl = "https://fl.botsync.online/envelope-es/audio_p_ptbr.mp3";

  const contributionUrl = "https://pay.hotmart.com/D107226088Q";

  /*
   * IMPORTANTE:
   * Use apenas uma causa real/verificável.
   * Preencha estes dados com informações verdadeiras antes de publicar.
   */
  const causeName = "Causa solidaria verificada";
  const causeDescription =
    "Estamos destinando parte do apoio recebido a uma iniciativa solidária real. Consulte os detalhes antes de contribuir.";
  const causeDetailsUrl = "/causa";

  let envelopes: Envelope[] = [];
  let email = "";

  let isLoading = true;
  let errorMessage = "";
  let copied = "";

  let showSupportIntro = true;
  let introAudioEnded = false;
  let introAudioStarted = false;
  let introAudioProgress = 0;
  let introAudioRemaining = 0;
  let showContributionOffer = false;

  let introStorageKey = "";

  const contributionOriginalValue = "14,90";
  const contributionValue = "4,90";

  function getIntroStorageKey(userEmail: string) {
    return `${INTRO_STORAGE_KEY}:${userEmail.trim().toLowerCase()}`;
  }

  onMount(async () => {
    const savedEmail = localStorage.getItem("envelope-customer-email");

    if (!savedEmail) {
      goto("/cliente/login");
      return;
    }

    email = savedEmail;

    /*
     * Salva o status por e-mail.
     * Assim, se duas pessoas diferentes usarem o mesmo navegador,
     * cada conta escuta a mensagem apenas uma vez.
     */
    introStorageKey = getIntroStorageKey(savedEmail);

    const alreadyListened = localStorage.getItem(introStorageKey) === "true";

    if (alreadyListened) {
      showSupportIntro = false;
      introAudioEnded = true;
      introAudioProgress = 100;
      showContributionOffer = true;
    }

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
          result.error ?? "Não foi possível carregar seus envelopes neste momento.";
        return;
      }

      envelopes = result.envelopes ?? [];
    } catch (error) {
      console.error(error);
      errorMessage =
        "Ocorreu um problema ao carregar seus envelopes. Tente novamente.";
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

    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  function handleAudioTimeUpdate(event: Event) {
    const audio = event.currentTarget as HTMLAudioElement;

    introAudioStarted = true;

    if (!audio.duration || !Number.isFinite(audio.duration)) {
      introAudioProgress = 0;
      introAudioRemaining = 0;
      return;
    }

    introAudioProgress = Math.min(
      100,
      Math.max(0, (audio.currentTime / audio.duration) * 100),
    );

    introAudioRemaining = Math.max(
      0,
      Math.ceil(audio.duration - audio.currentTime),
    );

    /*
     * A oferta só aparece nos últimos 5 segundos.
     * Assim, a pessoa primeiro escuta a mensagem e só depois
     * vê o valor da contribuição.
     */
    if (introAudioRemaining <= 5) {
      showContributionOffer = true;
    }
  }

  function handleAudioEnded() {
    introAudioEnded = true;
    introAudioProgress = 100;
    introAudioRemaining = 0;
    showContributionOffer = true;

    /*
     * Consideramos a mensagem como "ouvida" no momento em que
     * o áudio chega ao final. A partir daqui, este usuário não
     * verá novamente o modal neste navegador.
     */
    if (typeof window !== "undefined" && introStorageKey) {
      localStorage.setItem(introStorageKey, "true");
    }
  }

  function continueToDashboard() {
    if (!introAudioEnded) return;

    showSupportIntro = false;

    if (typeof window !== "undefined" && introStorageKey) {
      localStorage.setItem(introStorageKey, "true");
    }
  }

  function openContribution() {
    if (
      !contributionUrl ||
      contributionUrl === "COLE_AQUI_SEU_LINK_DE_CONTRIBUICAO"
    ) {
      alert("Configure primeiro o link de contribuição.");
      return;
    }

    window.open(contributionUrl, "_blank", "noopener,noreferrer");
  }

  async function logout() {
    localStorage.removeItem("envelope-customer-email");
    localStorage.removeItem("envelope-customer-data");

    goto("/cliente/login");
  }
</script>

<svelte:head>
  <title>Meus envelopes | Envelope do Amor</title>

  <meta
    name="description"
    content="Acesse, administre e compartilhe seus Envelopes do Amor."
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

{#if showSupportIntro}
  <div
    class="support-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="support-title"
  >
    <div class="support-modal audio-modal">
      <div class="support-top compact">
        <div class="support-brand">
          <div class="support-brand-icon">
            <Heart size={18} strokeWidth={1.8} fill="currentColor" />
          </div>

          <div>
            <strong>Envelope do Amor</strong>
            <span>Uma mensagem rápida antes de continuar</span>
          </div>
        </div>

        <div class:unlocked={introAudioEnded} class="video-lock-status">
          {#if introAudioEnded}
            <CheckCircle2 size={15} strokeWidth={2.2} />
            <span>Listo</span>
          {:else}
            <LockKeyhole size={15} strokeWidth={2} />
            <span>Ouça o áudio</span>
          {/if}
        </div>
      </div>

      <div class="audio-content">
        <div class="audio-copy">
          <span class="support-eyebrow">
            <Sparkles size={13} strokeWidth={2.2} />
            SEU PRESENTE JÁ ESTÁ PRONTO
          </span>

          <h1 id="support-title">
            Entregamos seu Envelope primeiro.
            <span>Agora queremos contar algo em 38 segundos.</span>
          </h1>

          <p class="support-intro">
            Seu Envelope do Amor já está pronto e é completamente seu. Antes de
            continuar, queremos contar brevemente por que este projeto nasceu
            e por que é tão importante para nós continuar levando-o a mais pessoas.
          </p>

          <!-- <div class="cause-card">
            <div class="cause-icon">
              <HandHeart size={20} strokeWidth={2} />
            </div>

            <div>
              <span class="cause-label">CAUSA APOYADA</span>
              <strong>{causeName}</strong>
              <p>{causeDescription}</p>

              <a
                href={causeDetailsUrl}
                target="_blank"
                rel="noreferrer"
                class="cause-link"
              >
                Ver detalles de la causa
                <ExternalLink size={13} strokeWidth={2} />
              </a>
            </div>
          </div> -->
        </div>

        <div class="audio-panel">
          <div class="audio-card">
            <div class="audio-card-icon">
              <PlayCircle size={25} strokeWidth={1.9} />
            </div>

            <div class="audio-card-copy">
              <span>MENSAGEM DE 38 SEGUNDOS</span>
              <strong>Temos algo importante para contar</strong>
              <small>
                É uma mensagem breve. Quando terminar, você poderá continuar
                normalmente.
              </small>
            </div>

            <audio
              class="support-audio"
              controls
              preload="metadata"
              on:timeupdate={handleAudioTimeUpdate}
              on:ended={handleAudioEnded}
            >
              <source src={supportAudioUrl} type="audio/mpeg" />
              Seu navegador não consegue reproduzir este áudio.
            </audio>

            <div class="audio-progress-area">
              <div class="video-progress-copy">
                <span>
                  {#if introAudioEnded}
                    Áudio concluído
                  {:else if introAudioStarted}
                    {introAudioRemaining > 0
                      ? `Ouvindo · ${introAudioRemaining}s restantes`
                      : "Ouvindo..."}
                  {:else}
                    Reproduza o áudio
                  {/if}
                </span>

                <strong>{Math.round(introAudioProgress)}%</strong>
              </div>

              <div
                class="video-progress-track"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={Math.round(introAudioProgress)}
              >
                <div
                  class="video-progress-fill"
                  style={`width: ${introAudioProgress}%`}
                ></div>
              </div>
            </div>
          </div>

          <div class="support-actions">
            {#if showContributionOffer}
              <div class="contribution-offer" class:completed={introAudioEnded}>
                <div class="offer-shine"></div>

                <div class="offer-topline">
                  <span class="offer-kicker">
                    <HandHeart size={14} strokeWidth={2.2} />
                    SE PUDER, AJUDE-NOS
                  </span>

                  <span class="offer-badge">APOIO VOLUNTÁRIO</span>
                </div>

                <div class="offer-main">
                  <div class="offer-copy">
                    <strong>Ajude-nos a manter este projeto vivo</strong>

                    <p>
                      Seu Envelope já foi entregue. Se você gostou deste projeto,
                      pode apoiá-lo com uma contribuição simbólica.
                    </p>
                  </div>

                  <div class="offer-price">
                    <span class="offer-old"
                      >US$ {contributionOriginalValue}</span
                    >

                    <div class="offer-current">
                      <span>US$</span>
                      <strong>{contributionValue}</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  class="contribution-button final-offer-button"
                  on:click={openContribution}
                >
                  <BadgeDollarSign size={18} strokeWidth={2.1} />

                  <span>
                    <strong>Quero apoiar com US$ {contributionValue}</strong>
                    <small>Contribuição voluntária · Pagamento único</small>
                  </span>

                  <ExternalLink size={15} strokeWidth={2} />
                </button>

                <p class="offer-reassurance">
                  <ShieldCheck size={13} strokeWidth={2} />
                  Seu acesso não depende desta contribuição.
                </p>
              </div>
            {:else}
              <div class="offer-placeholder">
                <Sparkles size={15} strokeWidth={2} />

                <span>
                  Ouça esta breve mensagem até o final. Em alguns segundos você
                  poderá continuar com seu Envelope.
                </span>
              </div>
            {/if}

            <button
              type="button"
              class:ready={introAudioEnded}
              class="continue-button"
              disabled={!introAudioEnded}
              on:click={continueToDashboard}
            >
              {#if introAudioEnded}
                <CheckCircle2 size={18} strokeWidth={2.2} />
                Continuar para meus envelopes
              {:else}
                <LockKeyhole size={18} strokeWidth={2} />
                Ouça o áudio para continuar
              {/if}
            </button>

            <p class="continue-note">
              A contribuição é opcional. Seu Envelope já foi criado e continuará
              disponível mesmo que você não contribua.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}

<main class="dashboard">
  <div class="background-glow glow-one"></div>
  <div class="background-glow glow-two"></div>

  <header class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand">
        <div class="brand-icon">
          <Heart size={19} strokeWidth={1.8} fill="currentColor" />
        </div>

        <span>Envelope do Amor</span>
      </a>

      <button class="logout" type="button" on:click={logout}>
        <LogOut size={16} strokeWidth={1.9} />

        <span>Sair</span>
      </button>
    </div>
  </header>

  <section class="content">
    <div class="heading">
      <div class="heading-content">
        <span class="eyebrow">
          <Sparkles size={13} strokeWidth={2} />
          Meu espaço
        </span>

        <h1>
          Meus <span>envelopes</span>
        </h1>

        <p class="heading-description">
          Aqui você encontrará todas as lembranças que criou com o Envelope do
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

    {#if isLoading}
      <div class="state-card">
        <div class="state-icon loading-icon">
          <LoaderCircle size={24} strokeWidth={1.8} />
        </div>

        <div>
          <strong>Carregando seus envelopes</strong>
          <p>Estamos buscando todas as suas lembranças...</p>
        </div>
      </div>
    {:else if errorMessage}
      <div class="state-card error-state">
        <div class="state-icon">
          <Heart size={22} strokeWidth={1.8} />
        </div>

        <div>
          <strong>Não foi possível carregar seus envelopes</strong>
          <p>{errorMessage}</p>
        </div>
      </div>
    {:else if envelopes.length === 0}
      <div class="empty-state">
        <div class="empty-illustration">
          <Heart size={30} strokeWidth={1.6} fill="currentColor" />
        </div>

        <span class="empty-eyebrow"> Ainda está vazio </span>

        <h2>Seus envelopes aparecerão aqui</h2>

        <p>
          Quando terminar de criar seu presente, você poderá encontrar e
          compartilhar seus Envelopes do Amor aqui.
        </p>

        <a href="/" class="empty-action">
          Criar um Envelope do Amor
          <ExternalLink size={16} />
        </a>
      </div>
    {:else}
      <div class="envelope-grid">
        {#each envelopes as envelope}
          <article
            class:pending-card={isPending(envelope)}
            class="envelope-card"
          >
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
                  Em preparação
                </div>
              {:else}
                <div class="status-badge ready">
                  <CheckCircle2 size={13} strokeWidth={2.2} />
                  Disponível
                </div>
              {/if}
            </div>

            <div class="card-body">
              <div class="card-meta">
                <span>{envelope.plan ?? "Envelope do Amor"}</span>

                {#if envelope.created_at}
                  <span class="meta-dot"></span>
                  <span>{formatDate(envelope.created_at)}</span>
                {/if}
              </div>

              <h2>{envelope.title}</h2>

              {#if isPending(envelope)}
                <div class="pending-box">
                  <div class="pending-icon">
                    <PackageCheck size={21} strokeWidth={1.8} />
                  </div>

                  <div>
                    <strong> Estamos preparando seu envelope </strong>

                    <p>
                      Seu pedido já está conosco. Estamos preparando seu
                      Envelope do Amor, que aparecerá aqui quando estiver
                      pronto.
                    </p>
                  </div>
                </div>

                <div class="pending-progress">
                  <div class="progress-header">
                    <span>Preparando sua lembrança</span>
                    <span class="progress-status"> Em andamento </span>
                  </div>

                  <div class="progress-track">
                    <div class="progress-bar"></div>
                  </div>
                </div>
              {:else}
                <div class="ready-message">
                  <ShieldCheck size={15} strokeWidth={2} />
                  <span> Seu envelope está pronto para compartilhar. </span>
                </div>

                <div class="actions">
                  <a
                    class="primary"
                    href={`/envelope/${envelope.public_slug}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={16} strokeWidth={2} />
                    Abrir envelope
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

    <section
      class="dashboard-support-card dashboard-support-bottom"
      aria-label="Apoiar o Envelope do Amor"
    >
      <div class="dashboard-support-icon">
        <HandHeart size={24} strokeWidth={1.9} />
      </div>

      <div class="dashboard-support-copy">
        <span class="dashboard-support-eyebrow">
          AJUDE A MANTER ESTE PROJETO
        </span>

        <h2>Seu Envelope já é seu. Se puder, ajude-nos a continuar.</h2>

        <p>
          Se esta experiência significou algo para você, emocionou seu parceiro
          ou simplesmente acredita que o Envelope do Amor merece continuar
          existindo, seu apoio nos ajuda a manter o projeto ativo e chegar a
          mais pessoas gratuitamente.
        </p>

        <div class="dashboard-support-trust">
          <ShieldCheck size={14} strokeWidth={2} />
          <span>Contribuição totalmente voluntária</span>
        </div>
      </div>

      <div class="dashboard-support-action">
        <div class="dashboard-support-price">
          <span>VOCÊ PODE AJUDAR COM</span>

          <div>
            <small>US$</small>
            <strong>{contributionValue}</strong>
          </div>
        </div>

        <button
          type="button"
          class="dashboard-support-button"
          on:click={openContribution}
        >
          <BadgeDollarSign size={17} strokeWidth={2.1} />

          <span>Quero apoiar o projeto</span>

          <ExternalLink size={14} strokeWidth={2} />
        </button>

        <small class="dashboard-support-note">
          Seu acesso e seus envelopes não dependem desta ajuda.
        </small>
      </div>
    </section>
  </section>
</main>

{#if !showSupportIntro}
  <button
    type="button"
    class="floating-support-button"
    on:click={openContribution}
    aria-label="Ajudar a manter o Envelope do Amor"
    title="Ajudar o projeto"
  >
    <span aria-hidden="true">🫶</span>
  </button>
{/if}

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

  .support-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 22px;
    overflow-y: auto;
    background: radial-gradient(
        circle at 15% 10%,
        rgba(255, 121, 154, 0.17),
        transparent 28%
      ),
      rgba(32, 11, 18, 0.82);
    backdrop-filter: blur(13px);
    -webkit-backdrop-filter: blur(13px);
  }

  .support-modal {
    width: min(1120px, 100%);
    max-height: calc(100svh - 44px);
    overflow-y: auto;
    border: 1px solid rgba(255, 255, 255, 0.52);
    border-radius: 28px;
    background: #fffafa;
    box-shadow: 0 34px 90px rgba(30, 8, 15, 0.32);
  }

  .support-top {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 70px;
    padding: 13px 20px;
    border-bottom: 1px solid #f0dfe4;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
  }

  .support-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .support-brand-icon {
    width: 37px;
    height: 37px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    color: #fff;
    background: linear-gradient(135deg, #f0426c, #c9184a);
  }

  .support-brand > div:last-child {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .support-brand strong {
    color: #401721;
    font-size: 0.8rem;
    font-weight: 800;
  }

  .support-brand span {
    color: #9a7a82;
    font-size: 0.62rem;
  }

  .video-lock-status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    border: 1px solid #efdde2;
    border-radius: 10px;
    color: #956e78;
    background: #fff8fa;
    font-size: 0.66rem;
    font-weight: 700;
  }

  .video-lock-status.unlocked {
    border-color: #caead7;
    color: #3f7657;
    background: #f2fbf5;
  }

  .support-content {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(390px, 1.05fr);
    gap: 38px;
    padding: 40px;
  }

  .support-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 15px;
    color: #d62956;
    font-size: 0.64rem;
    font-weight: 800;
    letter-spacing: 0.1em;
  }

  .support-copy h1 {
    max-width: 550px;
    margin: 0 0 17px;
    color: #35131b;
    font-size: clamp(2rem, 4.5vw, 3.2rem);
    font-weight: 800;
    line-height: 1.04;
    letter-spacing: -0.055em;
  }

  .support-copy h1 span {
    display: block;
    margin-top: 6px;
    color: #c9184a;
  }

  .support-intro {
    max-width: 580px;
    margin: 0 0 25px;
    color: #80636b;
    font-family: "Roboto", sans-serif;
    font-size: 0.9rem;
    line-height: 1.7;
  }

  .support-points {
    display: grid;
    gap: 10px;
  }

  .support-point {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    padding: 13px;
    border: 1px solid #f0e1e5;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.72);
  }

  .support-point-icon {
    width: 35px;
    height: 35px;
    flex: 0 0 35px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    color: #d92e58;
    background: #fff0f4;
  }

  .support-point strong {
    display: block;
    margin-bottom: 3px;
    color: #4b2630;
    font-size: 0.76rem;
    font-weight: 800;
  }

  .support-point span {
    display: block;
    color: #92747c;
    font-size: 0.68rem;
    line-height: 1.5;
  }

  .legal-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 16px;
    padding: 11px 12px;
    border-radius: 12px;
    color: #91757c;
    background: #faf3f5;
    font-size: 0.64rem;
    line-height: 1.5;
  }

  .video-card {
    overflow: hidden;
    border: 1px solid #ecdce1;
    border-radius: 21px;
    background: #ffffff;
    box-shadow: 0 17px 44px rgba(92, 24, 44, 0.09);
  }

  .video-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding: 15px 17px;
    border-bottom: 1px solid #eee1e5;
    color: #c82b54;
    background: #fff;
  }

  .video-card-head > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .video-card-head span {
    color: #c82b54;
    font-size: 0.58rem;
    font-weight: 800;
    letter-spacing: 0.09em;
  }

  .video-card-head strong {
    color: #42232b;
    font-size: 0.75rem;
  }

  .support-video-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #170b0f;
  }

  .support-video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #170b0f;
  }

  .video-progress-area {
    padding: 14px 16px 16px;
  }

  .video-progress-copy {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 8px;
    color: #92767d;
    font-size: 0.65rem;
    font-weight: 600;
  }

  .video-progress-copy strong {
    color: #cc2d56;
    font-size: 0.66rem;
  }

  .video-progress-track {
    height: 6px;
    overflow: hidden;
    border-radius: 999px;
    background: #f1e4e7;
  }

  .video-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #f25173, #c9184a);
    transition: width 0.2s linear;
  }

  .support-actions {
    display: grid;
    gap: 10px;
    margin-top: 15px;
  }

  .contribution-button {
    min-height: 56px;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 11px 15px;
    border: 1px solid #ed3157;
    border-radius: 14px;
    color: #fff;
    background: linear-gradient(135deg, #f44768, #c9184a);
    box-shadow: 0 10px 24px rgba(201, 24, 74, 0.2);
    text-align: left;
    cursor: pointer;
  }

  .contribution-button span {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .contribution-button strong {
    font-size: 0.8rem;
    font-weight: 800;
  }

  .contribution-button small {
    color: rgba(255, 255, 255, 0.78);
    font-size: 0.6rem;
  }

  .rules-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 4px 0;
    color: #a45d70;
    font-size: 0.63rem;
    font-weight: 650;
    text-decoration: none;
  }

  .continue-button {
    min-height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 15px;
    border: 1px solid #eadde0;
    border-radius: 13px;
    color: #a28d92;
    background: #f4eff0;
    font-size: 0.76rem;
    font-weight: 750;
    cursor: not-allowed;
  }

  .continue-button.ready {
    border-color: #d7e7dd;
    color: #376a4d;
    background: #eff9f3;
    cursor: pointer;
  }

  .continue-note {
    margin: 0;
    color: #9b8389;
    font-size: 0.6rem;
    line-height: 1.5;
    text-align: center;
  }

  /* =========================================================
     DASHBOARD SUPPORT CARD
  ========================================================= */

  .dashboard-support-card {
    position: relative;

    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;

    gap: 18px;

    margin: 38px 0 0;
    padding: 20px 22px;

    overflow: hidden;

    border: 1px solid #efccd5;
    border-radius: 20px;

    background: radial-gradient(
        circle at 100% 0%,
        rgba(255, 220, 228, 0.66),
        transparent 34%
      ),
      linear-gradient(135deg, #fffefe 0%, #fff6f8 100%);

    box-shadow: 0 14px 38px rgba(107, 29, 50, 0.07);
  }

  .dashboard-support-card::after {
    content: "";

    position: absolute;
    top: -70px;
    right: -48px;

    width: 160px;
    height: 160px;

    border-radius: 50%;

    background: rgba(236, 63, 103, 0.055);

    pointer-events: none;
  }

  .dashboard-support-icon {
    position: relative;
    z-index: 1;

    width: 52px;
    height: 52px;

    display: grid;
    place-items: center;

    flex: 0 0 auto;

    border: 1px solid #f3ced7;
    border-radius: 16px;

    color: #d42c56;

    background: #fff0f4;
  }

  .dashboard-support-copy {
    position: relative;
    z-index: 1;

    min-width: 0;
  }

  .dashboard-support-eyebrow {
    display: block;

    margin-bottom: 5px;

    color: #cf3157;

    font-size: 0.57rem;
    font-weight: 800;

    letter-spacing: 0.09em;
  }

  .dashboard-support-copy h2 {
    margin: 0 0 6px;

    color: #431e28;

    font-size: 1rem;
    font-weight: 800;

    line-height: 1.3;
    letter-spacing: -0.025em;
  }

  .dashboard-support-copy p {
    max-width: 650px;

    margin: 0;

    color: #886b73;

    font-family: "Roboto", sans-serif;

    font-size: 0.72rem;

    line-height: 1.55;
  }

  .dashboard-support-trust {
    display: inline-flex;
    align-items: center;

    gap: 5px;

    margin-top: 8px;

    color: #65806f;

    font-size: 0.62rem;
    font-weight: 650;
  }

  .dashboard-support-action {
    position: relative;
    z-index: 1;

    min-width: 220px;

    display: flex;
    flex-direction: column;
    align-items: stretch;

    gap: 7px;
  }

  .dashboard-support-price {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 12px;
  }

  .dashboard-support-price > span {
    color: #a07f87;

    font-size: 0.54rem;
    font-weight: 800;

    letter-spacing: 0.08em;
  }

  .dashboard-support-price > div {
    display: flex;
    align-items: flex-start;

    gap: 3px;

    color: #d42d57;
  }

  .dashboard-support-price small {
    margin-top: 3px;

    font-size: 0.6rem;
    font-weight: 800;
  }

  .dashboard-support-price strong {
    font-size: 1.35rem;
    font-weight: 800;

    line-height: 1;
    letter-spacing: -0.045em;
  }

  .dashboard-support-button {
    min-height: 44px;

    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;

    gap: 8px;

    padding: 10px 12px;

    border: 1px solid #dc3158;
    border-radius: 12px;

    color: #ffffff;

    background: linear-gradient(135deg, #ed4268, #c9184a);

    box-shadow: 0 8px 20px rgba(201, 24, 74, 0.18);

    font-size: 0.7rem;
    font-weight: 800;

    cursor: pointer;

    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease;
  }

  .dashboard-support-button:hover {
    transform: translateY(-1px);

    box-shadow: 0 11px 24px rgba(201, 24, 74, 0.23);
  }

  .dashboard-support-note {
    color: #9a7d85;

    font-size: 0.55rem;

    line-height: 1.4;

    text-align: center;
  }

  @media (max-width: 840px) {
    .dashboard-support-card {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .dashboard-support-action {
      grid-column: 1 / -1;

      width: 100%;
      min-width: 0;

      margin-top: 3px;
    }
  }

  @media (max-width: 600px) {
    .dashboard-support-card {
      grid-template-columns: 1fr;

      gap: 12px;

      margin: 28px 0 0;
      padding: 17px;

      border-radius: 17px;
    }

    .dashboard-support-icon {
      width: 43px;
      height: 43px;

      border-radius: 13px;
    }

    .dashboard-support-copy h2 {
      font-size: 0.92rem;
    }

    .dashboard-support-copy p {
      font-size: 0.68rem;
    }

    .dashboard-support-action {
      grid-column: auto;
    }

    .dashboard-support-price {
      margin-top: 2px;
    }
  }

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
  }

  .content {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 1160px;
    margin: 0 auto;
    padding: 68px 24px 80px;
  }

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

  .envelope-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 24px;
  }

  .envelope-card {
    min-width: 0;
    overflow: hidden;
    border: 1px solid #eedde2;
    border-radius: 22px;
    background: #ffffff;
    box-shadow: 0 14px 40px rgba(107, 29, 50, 0.065);
  }

  .pending-card {
    background: linear-gradient(180deg, #ffffff, #fffbf8);
  }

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

  .status-badge {
    position: absolute;
    top: 14px;
    left: 14px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 10px;
    border-radius: 999px;
    font-size: 0.64rem;
    font-weight: 800;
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

  .ready-message {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 16px;
    color: #588069;
    font-size: 0.66rem;
    font-weight: 600;
  }

  .actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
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
  }

  .primary {
    padding: 10px 14px;
    color: #ffffff;
    background: linear-gradient(135deg, #eb3765, #c9184a);
    box-shadow: 0 8px 18px rgba(201, 24, 74, 0.17);
  }

  .icon-action {
    width: 42px;
    padding: 0;
    color: #bd2450;
    background: #fff0f4;
  }

  .copy-action {
    grid-column: 1 / -1;
    padding: 10px 14px;
    color: #765c63;
    background: #faf5f6;
  }

  .copy-action.copied {
    color: #327254;
    background: #effaf3;
  }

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

  @media (max-width: 900px) {
    .support-content {
      grid-template-columns: 1fr;
      gap: 26px;
    }

    .support-video-column {
      max-width: 650px;
      margin: 0 auto;
      width: 100%;
    }
  }

  @media (max-width: 600px) {
    .support-overlay {
      align-items: flex-start;
      padding: 0;
    }

    .support-modal {
      min-height: 100svh;
      max-height: none;
      border: 0;
      border-radius: 0;
    }

    .support-top {
      min-height: 62px;
      padding: 10px 12px;
    }

    .support-brand span {
      display: none;
    }

    .video-lock-status {
      padding: 7px 8px;
      font-size: 0.58rem;
    }

    .support-content {
      padding: 25px 14px 35px;
    }

    .support-copy h1 {
      font-size: 2rem;
    }

    .support-intro {
      font-size: 0.82rem;
    }

    .support-point {
      padding: 11px;
    }

    .video-card {
      border-radius: 17px;
    }

    .contribution-button {
      min-height: 54px;
    }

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
  }

  /* =========================================================
     AUDIO SUPPORT MODAL
  ========================================================= */

  .audio-modal {
    width: min(920px, 100%);
  }

  .support-top.compact {
    min-height: 62px;
  }

  .audio-content {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(330px, 0.85fr);
    gap: 30px;
    padding: 32px;
  }

  .audio-copy {
    min-width: 0;
  }

  .audio-copy h1 {
    max-width: 520px;
    margin: 0 0 15px;
    color: #35131b;
    font-size: clamp(1.85rem, 4vw, 2.7rem);
    font-weight: 800;
    line-height: 1.07;
    letter-spacing: -0.05em;
  }

  .audio-copy h1 span {
    display: block;
    margin-top: 5px;
    color: #c9184a;
  }

  .audio-copy .support-intro strong {
    color: #c9184a;
    font-weight: 800;
  }

  .cause-card {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-top: 19px;
    padding: 14px;
    border: 1px solid #efdee3;
    border-radius: 15px;
    background: #fff7f9;
  }

  .cause-icon {
    width: 38px;
    height: 38px;
    flex: 0 0 38px;
    display: grid;
    place-items: center;
    border-radius: 11px;
    color: #d42d57;
    background: #ffeaf0;
  }

  .cause-card > div:last-child {
    min-width: 0;
  }

  .cause-label {
    display: block;
    margin-bottom: 3px;
    color: #cf3156;
    font-size: 0.56rem;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .cause-card strong {
    display: block;
    margin-bottom: 4px;
    color: #4a2630;
    font-size: 0.76rem;
  }

  .cause-card p {
    margin: 0 0 7px;
    color: #8d7077;
    font-size: 0.67rem;
    line-height: 1.5;
  }

  .cause-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #bf2d53;
    font-size: 0.62rem;
    font-weight: 700;
    text-decoration: none;
  }

  .audio-panel {
    min-width: 0;
  }

  .audio-card {
    padding: 19px;
    border: 1px solid #ecdce1;
    border-radius: 19px;
    background: #fff;
    box-shadow: 0 15px 38px rgba(92, 24, 44, 0.08);
  }

  .audio-card-icon {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    margin-bottom: 12px;
    border-radius: 15px;
    color: #d42d57;
    background: #fff0f4;
  }

  .audio-card-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    margin-bottom: 14px;
  }

  .audio-card-copy span {
    color: #cd3157;
    font-size: 0.56rem;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .audio-card-copy strong {
    color: #42232b;
    font-size: 0.86rem;
    line-height: 1.35;
  }

  .audio-card-copy small {
    color: #9a7e85;
    font-size: 0.64rem;
    line-height: 1.45;
  }

  .support-audio {
    display: block;
    width: 100%;
    height: 42px;
  }

  .audio-progress-area {
    margin-top: 13px;
  }

  @media (max-width: 760px) {
    .audio-content {
      grid-template-columns: 1fr;
      gap: 22px;
      padding: 24px 14px 30px;
    }

    .audio-copy h1 {
      font-size: 1.95rem;
    }

    .audio-panel {
      width: 100%;
    }
  }

  .offer-placeholder {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 12px 13px;
    border: 1px dashed #ead7dd;
    border-radius: 13px;
    color: #9b7d85;
    background: #fffafb;
    font-size: 0.66rem;
    line-height: 1.5;
  }

  .offer-placeholder :global(svg) {
    flex: 0 0 auto;
    margin-top: 1px;
    color: #d42d57;
  }

  .contribution-offer {
    position: relative;
    overflow: hidden;
    padding: 17px;
    border: 1px solid #f0c3cf;
    border-radius: 18px;
    background: radial-gradient(
        circle at 100% 0%,
        rgba(255, 218, 227, 0.75),
        transparent 38%
      ),
      linear-gradient(180deg, #fffefe 0%, #fff5f8 100%);
    box-shadow: 0 14px 34px rgba(126, 31, 57, 0.11);
    animation: offerRise 430ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  .contribution-offer.completed {
    border-color: #efb8c6;
  }

  @keyframes offerRise {
    from {
      opacity: 0;
      transform: translateY(26px) scale(0.985);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .offer-shine {
    position: absolute;
    top: -90px;
    right: -70px;
    width: 190px;
    height: 190px;
    border-radius: 50%;
    background: rgba(255, 205, 218, 0.32);
    filter: blur(10px);
    pointer-events: none;
  }

  .offer-topline {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 13px;
  }

  .offer-kicker {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #c92d54;
    font-size: 0.58rem;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .offer-badge {
    padding: 5px 8px;
    border: 1px solid #f1cbd4;
    border-radius: 999px;
    color: #bb4965;
    background: rgba(255, 255, 255, 0.76);
    font-size: 0.5rem;
    font-weight: 800;
    letter-spacing: 0.06em;
  }

  .offer-main {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 18px;
    margin-bottom: 14px;
  }

  .offer-copy strong {
    display: block;
    margin-bottom: 5px;
    color: #431e28;
    font-size: 0.86rem;
    font-weight: 800;
    line-height: 1.35;
  }

  .offer-copy p {
    margin: 0;
    color: #8d7078;
    font-size: 0.65rem;
    line-height: 1.5;
  }

  .offer-price {
    min-width: 105px;
    text-align: right;
  }

  .offer-old {
    display: block;
    margin-bottom: 2px;
    color: #b2939b;
    font-size: 0.62rem;
    font-weight: 600;
    text-decoration: line-through;
  }

  .offer-current {
    display: flex;
    align-items: flex-start;
    justify-content: flex-end;
    gap: 3px;
    color: #d52e57;
  }

  .offer-current span {
    margin-top: 4px;
    font-size: 0.62rem;
    font-weight: 800;
  }

  .offer-current strong {
    font-size: 1.75rem;
    font-weight: 800;
    line-height: 0.95;
    letter-spacing: -0.05em;
  }

  .final-offer-button {
    position: relative;
    z-index: 1;
    margin: 0;
  }

  .offer-reassurance {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    margin: 9px 0 0;
    color: #9b7d85;
    font-size: 0.59rem;
    text-align: center;
  }

  .offer-reassurance :global(svg) {
    color: #c73258;
  }

  @media (max-width: 520px) {
    .offer-main {
      grid-template-columns: 1fr;
      gap: 11px;
    }

    .offer-price {
      text-align: left;
    }

    .offer-current {
      justify-content: flex-start;
    }

    .offer-topline {
      align-items: flex-start;
    }

    .offer-badge {
      text-align: center;
    }
  }

  .dashboard-support-bottom {
    margin-top: 38px;
  }

  .floating-support-button {
    position: fixed;
    right: 22px;
    bottom: 22px;
    z-index: 1200;

    width: 58px;
    height: 58px;

    display: grid;
    place-items: center;

    padding: 0;

    border: 1px solid rgba(255, 255, 255, 0.72);
    border-radius: 999px;

    color: #ffffff;
    background: linear-gradient(135deg, #ed4268, #c9184a);

    box-shadow:
      0 14px 34px rgba(201, 24, 74, 0.32),
      0 4px 12px rgba(77, 18, 35, 0.16);

    cursor: pointer;

    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease;

    animation: supportFloatIn 0.4s ease both;
  }

  .floating-support-button span {
    display: block;
    font-size: 1.55rem;
    line-height: 1;
    transform: translateY(1px);
  }

  .floating-support-button:hover {
    transform: translateY(-3px) scale(1.04);

    box-shadow:
      0 18px 40px rgba(201, 24, 74, 0.38),
      0 5px 14px rgba(77, 18, 35, 0.18);
  }

  .floating-support-button:active {
    transform: translateY(0) scale(0.97);
  }

  .floating-support-button:focus-visible {
    outline: 3px solid rgba(201, 24, 74, 0.24);
    outline-offset: 4px;
  }

  @keyframes supportFloatIn {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.92);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @media (max-width: 600px) {
    .dashboard-support-bottom {
      margin-top: 28px;
    }

    .floating-support-button {
      right: 15px;
      bottom: 15px;

      width: 54px;
      height: 54px;
    }

    .floating-support-button span {
      font-size: 1.42rem;
    }

    .content {
      padding-bottom: 105px;
    }
  }
</style>
