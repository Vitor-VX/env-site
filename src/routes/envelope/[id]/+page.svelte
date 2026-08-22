<script lang="ts">
    import {
        Sparkles,
        Image as ImageIcon,
        Play,
        Heart,
        X,
        Music,
        Clock3,
        PackageCheck,
        LoaderCircle,
    } from "lucide-svelte";

    import icon from "$lib/assets/ic_site.png";

    import { fade, fly } from "svelte/transition";
    import { onMount, onDestroy, tick } from "svelte";

    import { page } from "$app/stores";
    import { get } from "svelte/store";
    import { env } from "$env/dynamic/public";
    import MonetagBanner from "$lib/components/MonetagBanner.svelte";

    type EnvelopeData = {
        title: string;
        message: string;
        sender: string;
        photos: string[];

        status: string | null;

        showTimer: boolean;
        startDate: Date | null;

        hasMusic: boolean;
        musicUrl: string | null;
        musicName: string | null;
    };

    type Particle = {
        left: number;
        delay: number;
        size: number;
        duration: number;
    };

    let id = "";

    let formData: EnvelopeData | null = null;

    let isLoading = true;
    let notFound = false;

    let isOpen = false;
    let isOpening = false;

    let isPlaying = false;

    let currentPhotoIndex = 0;

    let player: any = null;

    let timeInterval: ReturnType<typeof setInterval> | null = null;
    let photoInterval: ReturnType<typeof setInterval> | null = null;

    let timeCounter = "";

    let particles: Particle[] = [];
    let contributionUrl = env.PUBLIC_CONTRIBUTION_URL || "";
    let showContribution = true;

    $: validPhotos =
        formData?.photos?.filter((photo: string) => Boolean(photo)) ?? [];

    $: isPending = formData?.status?.toUpperCase() === "PENDING";

    onMount(async () => {
        id = get(page).params.id ?? "";

        particles = Array.from({ length: 12 }, () => ({
            left: Math.random() * 100,
            delay: Math.random() * 9,
            size: 10 + Math.random() * 15,
            duration: 11 + Math.random() * 7,
        }));

        await getPage();

        /*
         * Só começa o carrossel se o envelope
         * já estiver disponível.
         */
        if (!isPending) {
            startPhotoCarousel();

            if (formData?.hasMusic && formData?.musicUrl) {
                /*
                 * Agora isLoading já virou false.
                 *
                 * Esperamos o Svelte colocar
                 * #youtube-player no DOM.
                 */
                await tick();

                await initYouTube();
            }
        }
    });

    onDestroy(() => {
        if (timeInterval) {
            clearInterval(timeInterval);
        }

        if (photoInterval) {
            clearInterval(photoInterval);
        }

        if (player?.destroy) {
            player.destroy();
        }
    });

    async function getPage() {
        try {
            isLoading = true;
            notFound = false;

            const request = await fetch(`/api/envelope/${id}`);

            if (!request.ok) {
                formData = null;
                notFound = true;
                return;
            }

            const response = await request.json();

            if (!response.public_slug && !response.id) {
                notFound = true;
                return;
            }

            formData = {
                title: response.title ?? "Una sorpresa para ti",

                message: response.message ?? "",

                sender: response.sender ?? "",

                photos: response.photos ?? [],

                /*
                 * STATUS VINDO DO SUPABASE
                 */
                status: response.status ?? null,

                showTimer: Boolean(response.show_counter),

                startDate: response.relationship_start_date
                    ? new Date(`${response.relationship_start_date}T00:00:00`)
                    : null,

                hasMusic: Boolean(response.has_music && response.music_url),

                musicUrl: response.music_url ?? null,

                musicName: response.music_name ?? "Nuestra canción",
            };

            /*
             * SE ESTÁ PENDING:
             *
             * Não inicia contador.
             * Não carrega YouTube.
             * Não mostra conteúdo.
             */
            if (formData.status?.toUpperCase() === "PENDING") {
                return;
            }

            if (formData.showTimer && formData.startDate) {
                startTimer();
            }
        } catch (error) {
            console.error("Error al cargar el sobre:", error);

            formData = null;
            notFound = true;
        } finally {
            isLoading = false;
        }
    }

    function startTimer() {
        if (!formData?.startDate) return;

        if (timeInterval) {
            clearInterval(timeInterval);
        }

        const update = () => {
            if (!formData?.startDate) return;

            const now = Date.now();

            const start = formData.startDate.getTime();

            const diff = Math.max(0, now - start);

            const yearMs = 1000 * 60 * 60 * 24 * 365.25;

            const monthMs = 1000 * 60 * 60 * 24 * 30.44;

            const dayMs = 1000 * 60 * 60 * 24;

            const hourMs = 1000 * 60 * 60;

            const minuteMs = 1000 * 60;

            const years = Math.floor(diff / yearMs);

            const months = Math.floor((diff % yearMs) / monthMs);

            const days = Math.floor((diff % monthMs) / dayMs);

            const hours = Math.floor((diff % dayMs) / hourMs);

            const minutes = Math.floor((diff % hourMs) / minuteMs);

            const seconds = Math.floor((diff % minuteMs) / 1000);

            timeCounter =
                `${years} años, ` +
                `${months} meses, ` +
                `${days} días, ` +
                `${hours} horas, ` +
                `${minutes} min y ` +
                `${seconds} seg`;
        };

        update();

        timeInterval = setInterval(update, 1000);
    }

    function startPhotoCarousel() {
        if (photoInterval) {
            clearInterval(photoInterval);
        }

        photoInterval = setInterval(() => {
            if (validPhotos.length > 1) {
                currentPhotoIndex =
                    (currentPhotoIndex + 1) % validPhotos.length;
            }
        }, 4500);
    }

    function getYoutubeId(url: string) {
        try {
            const parsed = new URL(url);

            if (parsed.hostname.includes("youtu.be")) {
                return parsed.pathname.replace("/", "").slice(0, 11);
            }

            if (parsed.pathname.includes("/shorts/")) {
                return parsed.pathname
                    .split("/shorts/")[1]
                    ?.split("/")[0]
                    ?.slice(0, 11);
            }

            const videoId = parsed.searchParams.get("v");

            if (videoId) {
                return videoId.slice(0, 11);
            }
        } catch {
            // fallback
        }

        const match = url.match(
            /^.*(youtu\.be\/|embed\/|watch\?v=|&v=)([^#&?]*).*/,
        );

        return match?.[2]?.length === 11 ? match[2] : null;
    }

    async function loadYouTubeApi() {
        if (typeof window === "undefined") {
            return;
        }

        if ((window as any).YT?.Player) {
            return;
        }

        await new Promise<void>((resolve, reject) => {
            const existing = document.querySelector(
                'script[src="https://www.youtube.com/iframe_api"]',
            );

            if (existing) {
                const waitForApi = setInterval(() => {
                    if ((window as any).YT?.Player) {
                        clearInterval(waitForApi);

                        resolve();
                    }
                }, 100);

                setTimeout(() => {
                    clearInterval(waitForApi);

                    if ((window as any).YT?.Player) {
                        resolve();
                    } else {
                        reject(new Error("YouTube API timeout"));
                    }
                }, 8000);

                return;
            }

            const previousCallback = (window as any).onYouTubeIframeAPIReady;

            (window as any).onYouTubeIframeAPIReady = () => {
                previousCallback?.();

                resolve();
            };

            const tag = document.createElement("script");

            tag.src = "https://www.youtube.com/iframe_api";

            tag.async = true;

            tag.onerror = () => reject(new Error("YouTube API error"));

            document.head.appendChild(tag);
        });
    }

    async function initYouTube() {
        /*
         * GARANTIA:
         * PENDING não carrega música.
         */
        if (isPending) return;

        if (!formData?.hasMusic || !formData.musicUrl) {
            return;
        }

        const videoId = getYoutubeId(formData.musicUrl);

        if (!videoId) return;

        await tick();

        try {
            await loadYouTubeApi();

            await tick();

            if (player?.destroy) {
                player.destroy();
            }

            player = new (window as any).YT.Player("youtube-player", {
                height: "1",
                width: "1",

                videoId,

                playerVars: {
                    autoplay: 0,
                    controls: 0,
                    playsinline: 1,
                    rel: 0,
                },

                events: {
                    onStateChange: (event: any) => {
                        isPlaying =
                            event.data ===
                            (window as any).YT.PlayerState.PLAYING;
                    },
                },
            });
        } catch (error) {
            console.error("No se pudo iniciar YouTube:", error);
        }
    }

    function toggleMusic() {
        if (!player || isPending) {
            return;
        }

        if (isPlaying) {
            player.pauseVideo();
        } else {
            player.playVideo();
        }
    }

    function handleOpen() {
        /*
         * IMPOSSÍVEL ABRIR ENQUANTO PENDING
         */
        if (isPending || isOpening || isOpen) {
            return;
        }

        isOpening = true;

        setTimeout(() => {
            isOpen = true;
            isOpening = false;

            if (formData?.hasMusic && player) {
                player.playVideo();
            }
        }, 1200);
    }

    function closeEnvelope() {
        player?.pauseVideo();

        isPlaying = false;

        isOpen = false;
        isOpening = false;
    }

    function dismissContribution() {
        showContribution = false;
    }
</script>

<svelte:head>
    <title>
        {formData?.title
            ? `${formData.title} | Sobre del Amor`
            : "Sobre del Amor"}
    </title>

    <link rel="icon" href={icon} />

    <link rel="preconnect" href="https://fonts.googleapis.com" />

    <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossorigin="anonymous"
    />

    <link
        href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;600;700&family=Great+Vibes&family=Inter:wght@400;500;600;700;800&family=Roboto:wght@400;500&display=swap"
        rel="stylesheet"
    />
</svelte:head>

<!-- =========================
     LOADING
========================= -->

{#if isLoading}
    <main class="loading-page">
        <div class="loading-logo">
            <Heart size={25} fill="currentColor" />
        </div>

        <span> Sobre del Amor </span>

        <div class="loading-line">
            <div></div>
        </div>
    </main>

    <!-- =========================
     NOT FOUND
========================= -->
{:else if notFound || !formData}
    <main class="not-found">
        <div class="not-found-icon">
            <Heart size={30} fill="currentColor" />
        </div>

        <h1>Este sobre no está disponible</h1>

        <p>
            Es posible que el enlace sea incorrecto o que este recuerdo ya no
            esté disponible.
        </p>
    </main>

    <!-- =========================
     PENDING
========================= -->
{:else if isPending}
    <main class="pending-page">
        <div class="pending-background-heart heart-a">
            <Heart size={90} fill="currentColor" />
        </div>

        <div class="pending-background-heart heart-b">
            <Heart size={55} fill="currentColor" />
        </div>

        <section class="pending-content">
            <div class="pending-brand">
                <div class="brand-heart">
                    <Heart size={18} fill="currentColor" />
                </div>

                <span> Sobre del Amor </span>
            </div>

            <div class="pending-illustration">
                <div class="pending-glow"></div>

                <div class="pending-envelope">
                    <div class="pending-envelope-flap"></div>

                    <div class="pending-envelope-body">
                        <Heart size={34} fill="currentColor" />
                    </div>

                    <div class="pending-sparkle sparkle-one">
                        <Sparkles size={17} />
                    </div>

                    <div class="pending-sparkle sparkle-two">
                        <Sparkles size={13} />
                    </div>
                </div>

                <div class="work-badge">
                    <LoaderCircle size={17} />

                    Preparando
                </div>
            </div>

            <div class="pending-copy">
                <span class="pending-eyebrow">
                    <Clock3 size={14} />

                    Tu sorpresa está en proceso
                </span>

                <h1>
                    Estamos preparando algo
                    <span>muy especial.</span>
                </h1>

                <p>
                    Este Sobre del Amor todavía está siendo preparado con todos
                    los detalles enviados por esa persona especial.
                </p>
            </div>

            <div class="pending-status-card">
                <div class="pending-status-icon">
                    <PackageCheck size={21} />
                </div>

                <div class="pending-status-text">
                    <strong> Tu recuerdo está siendo creado </strong>

                    <span>
                        Cuando esté listo, podrás abrirlo utilizando este mismo
                        enlace.
                    </span>
                </div>
            </div>

            <div class="pending-progress">
                <div class="progress-info">
                    <span> Preparando tu sorpresa </span>

                    <strong> En proceso </strong>
                </div>

                <div class="progress-track">
                    <div class="progress-bar"></div>
                </div>
            </div>

            <span class="pending-footer"> Vuelve un poco más tarde ❤️ </span>
        </section>
    </main>

    <!-- =========================
     READY
========================= -->
{:else}
    {#if formData.hasMusic}
        <div id="youtube-player" class="youtube-player"></div>
    {/if}

    <div class="floating-hearts" aria-hidden="true">
        {#each particles as particle}
            <div
                class="heart-particle"
                style="
          left: {particle.left}%;
          animation-delay: {particle.delay}s;
          animation-duration: {particle.duration}s;
        "
            >
                <Heart fill="currentColor" size={particle.size} />
            </div>
        {/each}
    </div>

    <main class="letter-viewer">
        {#if showContribution}
            <aside class="contribution-panel" aria-label="Contribución voluntaria">
                <button type="button" class="contribution-close" on:click={dismissContribution} aria-label="Cerrar">×</button>
                <span class="contribution-kicker">Tu acceso ya está liberado</span>
                <h2>Ayúdanos a llevar el amor más lejos</h2>
                <p>
                    Este sobre es gratuito. Si te gustó la experiencia, una contribución voluntaria de US$ 3,90 ayuda a mantener el proyecto.
                </p>
                <video class="contribution-video" controls playsinline preload="metadata">
                    <source src="/contribution-video.mp4" type="video/mp4" />
                    <track kind="captions" srclang="es" label="Español" />
                    Tu navegador no puede reproducir este video.
                </video>
                {#if contributionUrl}
                    <a class="contribution-button" href={contributionUrl} target="_blank" rel="noreferrer">Contribuir US$ 3,90</a>
                {:else}
                    <span class="contribution-placeholder">Configura PUBLIC_CONTRIBUTION_URL para activar el botón.</span>
                {/if}
            </aside>
        {/if}
        <MonetagBanner className="envelope-ad" />
        {#if !isOpen}
            <!-- =========================
           TELA INICIAL
      ========================= -->

            <section
                class="intro-screen"
                out:fade={{
                    duration: 300,
                }}
            >
                <div class="intro-brand">
                    <div class="brand-heart">
                        <Heart size={18} fill="currentColor" />
                    </div>

                    <span> Sobre del Amor </span>
                </div>

                <div class="intro-copy">
                    <span class="intro-eyebrow">
                        <Sparkles size={14} />

                        Una sorpresa llegó para ti
                    </span>

                    <h1>
                        Alguien convirtió sus
                        <span> sentimientos en un recuerdo. </span>
                    </h1>

                    <p>Hay algo muy especial esperando detrás de este sobre.</p>
                </div>

                <button
                    type="button"
                    class="envelope-container"
                    class:opening={isOpening}
                    disabled={isOpening}
                    on:click={handleOpen}
                    aria-label="Abrir mi sorpresa"
                >
                    <div class="envelope-glow"></div>

                    <div class="envelope">
                        <div class="envelope-back"></div>

                        <div class="letter-inside">
                            <div class="letter-preview">
                                <Heart size={20} fill="currentColor" />

                                <span> Una historia especial </span>
                            </div>
                        </div>

                        <div class="flap"></div>

                        <div class="pocket-left"></div>
                        <div class="pocket-right"></div>
                        <div class="pocket-bottom"></div>

                        <div class="seal">
                            <div class="seal-ring">
                                <Heart fill="currentColor" size={27} />
                            </div>
                        </div>

                        <div class="envelope-label">
                            <span> Una sorpresa para </span>

                            <strong>
                                {formData.title}
                            </strong>
                        </div>
                    </div>
                </button>

                {#if !isOpening}
                    <button
                        type="button"
                        class="open-button"
                        on:click={handleOpen}
                        in:fade
                    >
                        <Heart size={17} fill="currentColor" />

                        Abrir mi sorpresa
                    </button>

                    <span class="intro-hint">
                        Toca el sobre y descubre lo que prepararon para ti
                    </span>
                {:else}
                    <div class="opening-message">
                        <span class="opening-loader"></span>

                        Abriendo tu sorpresa...
                    </div>
                {/if}
            </section>
        {:else}
            <!-- =========================
           CADERNO / CARTA
      ========================= -->

            <section
                class="memory-section"
                in:fly={{
                    y: 40,
                    duration: 800,
                }}
            >
                <div class="memory-header">
                    <span>
                        <Heart size={14} fill="currentColor" />

                        Un recuerdo hecho con amor
                    </span>
                </div>

                <article class="memory-book">
                    <div class="book-cover">
                        <div class="notebook-page">
                            <div class="page-texture"></div>

                            <div class="page-lines"></div>

                            <div class="page-margin-red"></div>

                            <div class="page-spiral">
                                {#each Array(15) as _}
                                    <div class="spiral-hole"></div>
                                {/each}
                            </div>

                            <div class="notebook-content">
                                <div class="title-decoration">
                                    <span></span>

                                    <Heart size={12} fill="currentColor" />

                                    <span></span>
                                </div>

                                <h1 class="notebook-title">
                                    {formData.title}
                                </h1>

                                <div class="photo-area">
                                    <div class="tape tape-tl"></div>

                                    <div class="photo-frame">
                                        {#if validPhotos.length > 0}
                                            <div class="image-wrapper">
                                                {#each [validPhotos[currentPhotoIndex]] as src (currentPhotoIndex)}
                                                    <img
                                                        {src}
                                                        alt="Nuestro recuerdo"
                                                        in:fade={{
                                                            duration: 500,
                                                        }}
                                                    />
                                                {/each}
                                            </div>

                                            {#if validPhotos.length > 1}
                                                <div
                                                    class="carousel-indicators"
                                                >
                                                    {#each validPhotos as _, index}
                                                        <button
                                                            type="button"
                                                            class="dot"
                                                            class:active={index ===
                                                                currentPhotoIndex}
                                                            on:click={() =>
                                                                (currentPhotoIndex =
                                                                    index)}
                                                            aria-label={`Ver foto ${index + 1}`}
                                                        ></button>
                                                    {/each}
                                                </div>
                                            {/if}
                                        {:else}
                                            <div class="photo-placeholder">
                                                <ImageIcon size={38} />

                                                <span> Nuestro recuerdo </span>
                                            </div>
                                        {/if}

                                        <div class="polaroid-caption">
                                            Un momento para guardar siempre
                                        </div>
                                    </div>

                                    <div class="tape tape-br"></div>
                                </div>

                                {#if formData.message}
                                    <div class="message-container">
                                        <p class="notebook-message">
                                            {formData.message}
                                        </p>
                                    </div>
                                {/if}

                                {#if formData.showTimer && formData.startDate}
                                    <div class="timer-box">
                                        <Heart size={18} fill="currentColor" />

                                        <span class="timer-label">
                                            Nuestro tiempo juntos
                                        </span>

                                        <div class="timer-text">
                                            {timeCounter}
                                        </div>
                                    </div>
                                {/if}

                                {#if formData.sender}
                                    <div class="signature">
                                        <span class="signature-label">
                                            Con amor,
                                        </span>

                                        <span class="signature-name">
                                            {formData.sender}
                                        </span>
                                    </div>
                                {/if}

                                {#if formData.hasMusic}
                                    <button
                                        type="button"
                                        class="music-player"
                                        on:click={toggleMusic}
                                    >
                                        <div class="player-left">
                                            <div class="album-art">
                                                {#if validPhotos[0]}
                                                    <img
                                                        src={"https://fl.botsync.online/envelope-es/ic_site_ml.png"}
                                                        alt=""
                                                    />
                                                {:else}
                                                    <div
                                                        class="album-placeholder"
                                                    >
                                                        <Heart
                                                            size={18}
                                                            fill="currentColor"
                                                        />
                                                    </div>
                                                {/if}

                                                <div
                                                    class="player-icon-overlay"
                                                >
                                                    {#if isPlaying}
                                                        <div class="sound-bars">
                                                            <span></span>
                                                            <span></span>
                                                            <span></span>
                                                        </div>
                                                    {:else}
                                                        <Play
                                                            size={13}
                                                            fill="white"
                                                            color="white"
                                                        />
                                                    {/if}
                                                </div>
                                            </div>

                                            <div class="song-info">
                                                <span class="song-eyebrow">
                                                    Nuestra canción
                                                </span>

                                                <strong class="song-name">
                                                    {formData.musicName ??
                                                        "Nuestra canción"}
                                                </strong>
                                            </div>
                                        </div>

                                        <div class="player-right">
                                            <Music size={18} />
                                        </div>
                                    </button>
                                {/if}
                            </div>
                        </div>
                    </div>
                </article>

                <div class="memory-footer">
                    <span>
                        Hecho con amor en
                        <strong> Sobre del Amor </strong>
                    </span>
                </div>

                <button
                    type="button"
                    class="btn-close"
                    on:click={closeEnvelope}
                >
                    <X size={16} />

                    Cerrar recuerdo
                </button>
            </section>
        {/if}
    </main>
{/if}

<style>
    :global(*) {
        box-sizing: border-box;
    }

    :global(html),
    :global(body) {
        margin: 0;
        padding: 0;

        width: 100%;

        min-width: 320px;
        min-height: 100%;

        overflow-x: hidden;

        background: #fff8fa;

        color: #36141d;

        font-family: "Inter", sans-serif;
    }

    button {
        font-family: "Inter", sans-serif;
    }

    /* =====================================
     LOADING / NOT FOUND
  ===================================== */

    .loading-page,
    .not-found {
        width: 100%;

        min-height: 100svh;

        display: flex;

        flex-direction: column;

        align-items: center;
        justify-content: center;

        padding: 24px;

        text-align: center;

        background: radial-gradient(circle at 20% 15%, #ffe1e9, transparent 32%),
            linear-gradient(145deg, #fffafa, #fff4f7);
    }

    .loading-logo,
    .not-found-icon {
        width: 58px;
        height: 58px;

        display: grid;

        place-items: center;

        margin-bottom: 14px;

        border-radius: 19px;

        color: white;

        background: linear-gradient(135deg, #ef416d, #c9184a);

        box-shadow: 0 14px 30px rgba(201, 24, 74, 0.2);
    }

    .loading-page > span {
        color: #5c2533;

        font-size: 0.83rem;

        font-weight: 800;
    }

    .loading-line {
        width: 130px;

        height: 3px;

        overflow: hidden;

        margin-top: 18px;

        border-radius: 99px;

        background: #f2dce2;
    }

    .loading-line div {
        width: 45%;

        height: 100%;

        border-radius: inherit;

        background: #d52d59;

        animation: loadLine 1.2s ease-in-out infinite;
    }

    @keyframes loadLine {
        from {
            transform: translateX(-110%);
        }

        to {
            transform: translateX(300%);
        }
    }

    .not-found h1 {
        max-width: 420px;

        margin: 4px 0 10px;

        font-size: clamp(1.7rem, 5vw, 2.3rem);

        letter-spacing: -0.045em;
    }

    .not-found p {
        max-width: 380px;

        margin: 0;

        color: #896a72;

        font-family: "Roboto", sans-serif;

        font-size: 0.86rem;

        line-height: 1.6;
    }

    /* =====================================
     PENDING PAGE
  ===================================== */

    .pending-page {
        position: relative;

        width: 100%;

        min-height: 100svh;

        display: flex;

        align-items: center;
        justify-content: center;

        overflow: hidden;

        padding: 35px 18px;

        background: radial-gradient(
                circle at 15% 12%,
                rgba(255, 195, 210, 0.42),
                transparent 32%
            ),
            radial-gradient(
                circle at 88% 82%,
                rgba(250, 218, 228, 0.55),
                transparent 32%
            ),
            linear-gradient(145deg, #fffafa, #fff4f7);
    }

    .pending-background-heart {
        position: absolute;

        color: rgba(211, 50, 91, 0.06);

        pointer-events: none;
    }

    .heart-a {
        top: 9%;

        left: 7%;

        transform: rotate(-14deg);
    }

    .heart-b {
        right: 8%;

        bottom: 12%;

        transform: rotate(16deg);
    }

    .pending-content {
        position: relative;

        z-index: 2;

        width: min(100%, 520px);

        display: flex;

        flex-direction: column;

        align-items: center;

        text-align: center;
    }

    .pending-brand {
        display: inline-flex;

        align-items: center;

        gap: 9px;

        margin-bottom: 38px;

        color: #51202c;

        font-size: 0.75rem;

        font-weight: 800;
    }

    .brand-heart {
        width: 33px;
        height: 33px;

        display: grid;

        place-items: center;

        flex-shrink: 0;

        border-radius: 11px;

        color: white;

        background: linear-gradient(135deg, #f04470, #c9184a);

        box-shadow: 0 8px 18px rgba(201, 24, 74, 0.19);
    }

    .pending-illustration {
        position: relative;

        width: 185px;

        height: 145px;

        margin-bottom: 32px;
    }

    .pending-glow {
        position: absolute;

        width: 150px;

        height: 90px;

        left: 18px;

        bottom: -10px;

        border-radius: 50%;

        background: rgba(201, 24, 74, 0.15);

        filter: blur(32px);
    }

    .pending-envelope {
        position: absolute;

        top: 5px;

        left: 50%;

        width: 155px;

        height: 105px;

        transform: translateX(-50%) rotate(-2deg);

        filter: drop-shadow(0 17px 20px rgba(117, 29, 52, 0.16));
    }

    .pending-envelope-body {
        position: absolute;

        inset: 0;

        display: grid;

        place-items: center;

        padding-top: 22px;

        border: 1px solid #f0cfd8;

        border-radius: 6px 6px 14px 14px;

        color: #dd3b65;

        background: linear-gradient(145deg, #fff6f8, #ffe3e9);
    }

    .pending-envelope-flap {
        position: absolute;

        inset: 0 0 auto;

        height: 64px;

        z-index: 2;

        clip-path: polygon(0 0, 100% 0, 50% 100%);

        background: linear-gradient(150deg, #ffd5df, #f2b5c4);
    }

    .pending-sparkle {
        position: absolute;

        color: #db3a64;

        animation: sparklePulse 1.8s ease-in-out infinite;
    }

    .sparkle-one {
        top: 7px;

        right: -4px;
    }

    .sparkle-two {
        bottom: 25px;

        left: -6px;

        animation-delay: 0.6s;
    }

    @keyframes sparklePulse {
        0%,
        100% {
            opacity: 0.35;

            transform: scale(0.85);
        }

        50% {
            opacity: 1;

            transform: scale(1.15);
        }
    }

    .work-badge {
        position: absolute;

        left: 50%;

        bottom: 0;

        transform: translateX(-50%);

        display: inline-flex;

        align-items: center;

        gap: 6px;

        padding: 7px 11px;

        border: 1px solid #f2dbe1;

        border-radius: 999px;

        color: #ac4360;

        background: rgba(255, 255, 255, 0.92);

        font-size: 0.63rem;

        font-weight: 750;

        box-shadow: 0 7px 18px rgba(117, 29, 52, 0.08);
    }

    .work-badge svg {
        animation: pendingSpin 1.4s linear infinite;
    }

    @keyframes pendingSpin {
        to {
            transform: rotate(360deg);
        }
    }

    .pending-copy {
        max-width: 470px;
    }

    .pending-eyebrow {
        display: inline-flex;

        align-items: center;

        gap: 6px;

        margin-bottom: 13px;

        color: #ca2954;

        font-size: 0.65rem;

        font-weight: 800;

        letter-spacing: 0.09em;

        text-transform: uppercase;
    }

    .pending-copy h1 {
        margin: 0;

        color: #38151f;

        font-size: clamp(2.1rem, 7vw, 3.25rem);

        font-weight: 800;

        line-height: 1;

        letter-spacing: -0.06em;
    }

    .pending-copy h1 span {
        display: block;

        margin-top: 5px;

        color: #c9184a;
    }

    .pending-copy p {
        max-width: 390px;

        margin: 17px auto 0;

        color: #886970;

        font-family: "Roboto", sans-serif;

        font-size: 0.84rem;

        line-height: 1.65;
    }

    .pending-status-card {
        width: 100%;

        display: flex;

        align-items: flex-start;

        gap: 12px;

        margin-top: 29px;

        padding: 16px 17px;

        border: 1px solid #f1dce2;

        border-radius: 17px;

        text-align: left;

        background: rgba(255, 255, 255, 0.73);

        backdrop-filter: blur(12px);
    }

    .pending-status-icon {
        width: 39px;

        height: 39px;

        flex-shrink: 0;

        display: grid;

        place-items: center;

        border-radius: 12px;

        color: #c52f58;

        background: #fff0f4;
    }

    .pending-status-text {
        display: flex;

        flex-direction: column;

        gap: 4px;
    }

    .pending-status-text strong {
        color: #552530;

        font-size: 0.76rem;
    }

    .pending-status-text span {
        color: #92757c;

        font-family: "Roboto", sans-serif;

        font-size: 0.7rem;

        line-height: 1.5;
    }

    .pending-progress {
        width: 100%;

        margin-top: 18px;
    }

    .progress-info {
        display: flex;

        justify-content: space-between;

        gap: 10px;

        margin-bottom: 8px;

        color: #96737d;

        font-size: 0.63rem;
    }

    .progress-info strong {
        color: #c53259;
    }

    .progress-track {
        position: relative;

        width: 100%;

        height: 5px;

        overflow: hidden;

        border-radius: 999px;

        background: #f1dfe4;
    }

    .progress-bar {
        position: absolute;

        top: 0;

        left: -45%;

        width: 45%;

        height: 100%;

        border-radius: inherit;

        background: linear-gradient(90deg, #ed7896, #ca2754);

        animation: progressMove 1.7s ease-in-out infinite;
    }

    @keyframes progressMove {
        from {
            left: -45%;
        }

        to {
            left: 100%;
        }
    }

    .pending-footer {
        margin-top: 20px;

        color: #a1858b;

        font-size: 0.64rem;
    }

    /* =====================================
     YOUTUBE
  ===================================== */

    .youtube-player {
        position: fixed;

        width: 1px;
        height: 1px;

        top: -20px;
        left: -20px;

        opacity: 0;

        pointer-events: none;
    }

    /* =====================================
     MAIN BACKGROUND
  ===================================== */

    .letter-viewer {
        position: relative;

        width: 100%;

        min-height: 100svh;

        display: flex;

        flex-direction: column;

        align-items: center;
        justify-content: center;

        padding: 36px 16px;

        z-index: 1;

        background: radial-gradient(
                circle at 10% 12%,
                rgba(255, 196, 210, 0.36),
                transparent 30%
            ),
            radial-gradient(
                circle at 90% 84%,
                rgba(246, 211, 222, 0.48),
                transparent 32%
            ),
            linear-gradient(145deg, #fffafa 0%, #fff6f8 48%, #fffafb 100%);
    }

    /* =====================================
     FLOATING HEARTS
  ===================================== */

    .floating-hearts {
        position: fixed;

        inset: 0;

        overflow: hidden;

        pointer-events: none;

        z-index: 0;
    }

    .heart-particle {
        position: absolute;

        bottom: -60px;

        color: rgba(221, 75, 110, 0.2);

        opacity: 0;

        animation-name: floatUp;

        animation-timing-function: linear;

        animation-iteration-count: infinite;
    }

    @keyframes floatUp {
        0% {
            transform: translateY(0) rotate(0deg);

            opacity: 0;
        }

        16% {
            opacity: 0.35;
        }

        80% {
            opacity: 0.25;
        }

        100% {
            transform: translateY(-115vh) rotate(280deg);

            opacity: 0;
        }
    }

    /* =====================================
     INTRO
  ===================================== */

    .intro-screen {
        width: min(100%, 650px);

        display: flex;

        flex-direction: column;

        align-items: center;

        position: relative;

        text-align: center;

        z-index: 3;
    }

    .intro-brand {
        display: inline-flex;

        align-items: center;

        gap: 9px;

        margin-bottom: 34px;

        color: #51202c;

        font-size: 0.75rem;

        font-weight: 800;
    }

    .intro-copy {
        max-width: 570px;

        margin-bottom: 42px;
    }

    .intro-eyebrow {
        display: inline-flex;

        align-items: center;

        gap: 6px;

        margin-bottom: 14px;

        color: #d02957;

        font-size: 0.67rem;

        font-weight: 800;

        letter-spacing: 0.1em;

        text-transform: uppercase;
    }

    .intro-copy h1 {
        margin: 0;

        color: #37141d;

        font-size: clamp(2.15rem, 7vw, 3.75rem);

        font-weight: 800;

        line-height: 1;

        letter-spacing: -0.065em;
    }

    .intro-copy h1 span {
        display: block;

        margin-top: 6px;

        color: #c9184a;
    }

    .intro-copy p {
        max-width: 390px;

        margin: 18px auto 0;

        color: #8c6972;

        font-family: "Roboto", sans-serif;

        font-size: 0.88rem;

        line-height: 1.65;
    }

    /* =====================================
     ENVELOPE
  ===================================== */

    .envelope-container {
        position: relative;

        width: min(100%, 370px);

        height: 238px;

        display: block;

        padding: 0;

        border: 0;

        background: transparent;

        cursor: pointer;

        perspective: 1100px;
    }

    .envelope-container:disabled {
        cursor: default;
    }

    .envelope-glow {
        position: absolute;

        width: 90%;

        height: 72%;

        left: 5%;

        bottom: -8%;

        border-radius: 999px;

        background: rgba(205, 35, 79, 0.16);

        filter: blur(42px);

        opacity: 0.7;
    }

    .envelope {
        position: absolute;

        inset: 0;

        border-radius: 10px 10px 20px 20px;

        background: linear-gradient(145deg, #fff7f9, #ffe8ee);

        box-shadow:
            0 30px 70px rgba(114, 27, 50, 0.2),
            0 10px 25px rgba(114, 27, 50, 0.07);

        transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
    }

    .envelope-container:not(:disabled):hover .envelope {
        transform: translateY(-5px) rotate(-0.5deg);

        box-shadow:
            0 37px 82px rgba(114, 27, 50, 0.24),
            0 12px 28px rgba(114, 27, 50, 0.09);
    }

    .envelope-back {
        position: absolute;

        inset: 0;

        border: 1px solid #f3d7df;

        border-radius: 10px 10px 20px 20px;

        background: linear-gradient(145deg, #fffafa, #ffe9ee);
    }

    .letter-inside {
        position: absolute;

        width: 88%;

        height: 82%;

        left: 6%;

        bottom: 9%;

        z-index: 2;

        display: flex;

        align-items: flex-start;

        justify-content: center;

        padding-top: 26px;

        border-radius: 8px;

        background: linear-gradient(180deg, #ffffff, #fffafb);

        box-shadow: 0 7px 22px rgba(81, 28, 42, 0.07);

        transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .letter-preview {
        display: flex;

        align-items: center;

        gap: 7px;

        color: #cf2b58;

        font-family: "Great Vibes", cursive;

        font-size: 1.1rem;
    }

    .flap {
        position: absolute;

        inset: 0 0 auto;

        height: 58%;

        z-index: 8;

        clip-path: polygon(0 0, 100% 0, 50% 100%);

        background: linear-gradient(155deg, #ffd5de, #f4b8c7);

        transform-origin: top;

        transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pocket-left,
    .pocket-right,
    .pocket-bottom {
        position: absolute;

        inset: 0;

        z-index: 5;

        pointer-events: none;
    }

    .pocket-left {
        clip-path: polygon(0 0, 52% 55%, 0 100%);

        background: linear-gradient(140deg, #fff6f8, #ffe5ea);
    }

    .pocket-right {
        clip-path: polygon(100% 0, 48% 55%, 100% 100%);

        background: linear-gradient(220deg, #fff5f7, #ffe0e7);
    }

    .pocket-bottom {
        clip-path: polygon(0 100%, 50% 48%, 100% 100%);

        border-radius: 0 0 20px 20px;

        background: linear-gradient(180deg, #fff1f4, #ffe1e8);
    }

    .seal {
        position: absolute;

        top: 48%;

        left: 50%;

        z-index: 12;

        transform: translate(-50%, -50%);

        transition:
            opacity 0.25s ease,
            transform 0.35s ease;
    }

    .seal-ring {
        width: 62px;

        height: 62px;

        display: grid;

        place-items: center;

        border: 3px solid rgba(255, 255, 255, 0.48);

        border-radius: 50%;

        color: white;

        background: radial-gradient(
            circle at 30% 20%,
            #fa6386,
            #d52454 58%,
            #a90e37
        );

        box-shadow:
            0 10px 24px rgba(158, 20, 57, 0.32),
            inset 0 2px 4px rgba(255, 255, 255, 0.28);
    }

    .envelope-label {
        position: absolute;

        left: 50%;

        bottom: 18px;

        z-index: 10;

        width: 76%;

        transform: translateX(-50%);

        display: flex;

        flex-direction: column;

        gap: 1px;

        text-align: center;
    }

    .envelope-label span {
        color: #b58d97;

        font-size: 0.53rem;

        font-weight: 700;

        letter-spacing: 0.11em;

        text-transform: uppercase;
    }

    .envelope-label strong {
        overflow: hidden;

        color: #6c2638;

        font-family: "Dancing Script", cursive;

        font-size: 1.08rem;

        font-weight: 700;

        text-overflow: ellipsis;

        white-space: nowrap;
    }

    .opening .flap {
        transform: rotateX(180deg);

        z-index: 1;
    }

    .opening .letter-inside {
        transform: translateY(-105px);
    }

    .opening .seal {
        opacity: 0;

        transform: translate(-50%, -50%) scale(0.55);
    }

    /* =====================================
     OPEN BUTTON
  ===================================== */

    .open-button {
        min-height: 50px;

        display: inline-flex;

        align-items: center;

        justify-content: center;

        gap: 8px;

        margin-top: 38px;

        padding: 13px 23px;

        border: 0;

        border-radius: 999px;

        color: white;

        background: linear-gradient(135deg, #ed3d69, #c9184a);

        font-size: 0.8rem;

        font-weight: 800;

        cursor: pointer;

        box-shadow: 0 12px 28px rgba(201, 24, 74, 0.22);
    }

    .intro-hint {
        margin-top: 12px;

        color: #a08088;

        font-family: "Roboto", sans-serif;

        font-size: 0.64rem;
    }

    .opening-message {
        display: flex;

        align-items: center;

        gap: 8px;

        margin-top: 39px;

        color: #9e5b6d;

        font-size: 0.71rem;

        font-weight: 600;
    }

    .opening-loader {
        width: 14px;

        height: 14px;

        border: 2px solid #f4c7d2;

        border-top-color: #cf2452;

        border-radius: 50%;

        animation: spin 0.7s linear infinite;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }

    /* =====================================
     CADERNO
  ===================================== */

    .memory-section {
        width: 100%;

        max-width: 500px;

        display: flex;

        flex-direction: column;

        align-items: center;

        position: relative;

        z-index: 3;
    }

    .memory-header {
        margin-bottom: 15px;
    }

    .memory-header span {
        display: inline-flex;

        align-items: center;

        gap: 6px;

        color: #c52a54;

        font-size: 0.64rem;

        font-weight: 800;

        letter-spacing: 0.08em;

        text-transform: uppercase;
    }

    .memory-book {
        width: 100%;
    }

    /*
   * CAPA MAIS FORTE
   * PARA PARECER CADERNO
   */
    .book-cover {
        width: 100%;

        padding: 9px 8px 9px 9px;

        border-radius: 25px;

        background: linear-gradient(145deg, #651c31, #330913);

        box-shadow:
            0 30px 75px rgba(61, 5, 20, 0.26),
            0 10px 30px rgba(61, 5, 20, 0.14),
            inset 0 1px rgba(255, 255, 255, 0.08);
    }

    .notebook-page {
        position: relative;

        width: 100%;

        min-height: 580px;

        overflow: hidden;

        padding: 3rem 1.6rem 2.2rem 3.7rem;

        border-radius: 17px;

        /*
     * PAPEL LEVEMENTE AMARELADO
     */
        background: linear-gradient(180deg, #fffef9 0%, #fffdf7 100%);

        box-shadow: inset 0 0 30px rgba(95, 74, 53, 0.035);
    }

    .page-texture {
        position: absolute;

        inset: 0;

        pointer-events: none;

        opacity: 0.32;

        background: radial-gradient(
                circle at 24% 18%,
                rgba(245, 222, 203, 0.35),
                transparent 32%
            ),
            radial-gradient(
                circle at 82% 72%,
                rgba(248, 220, 224, 0.3),
                transparent 35%
            );
    }

    /*
   * LINHAS MAIS FORTES.
   *
   * Antes estavam muito suaves.
   * Agora parecem linhas reais de caderno.
   */
    .page-lines {
        position: absolute;

        inset: 0;

        z-index: 1;

        background-image: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 31px,
            rgba(137, 173, 196, 0.42) 31px,
            rgba(137, 173, 196, 0.42) 32px
        );

        pointer-events: none;
    }

    /*
   * MARGEM VERMELHA DO CADERNO
   */
    .page-margin-red {
        position: absolute;

        top: 0;

        bottom: 0;

        left: 48px;

        width: 1.5px;

        z-index: 2;

        background: rgba(227, 101, 118, 0.58);

        box-shadow: 3px 0 0 rgba(227, 101, 118, 0.08);
    }

    /*
   * ESPIRAL MAIS APARENTE
   */
    .page-spiral {
        position: absolute;

        top: 0;

        bottom: 0;

        left: 9px;

        z-index: 10;

        display: flex;

        flex-direction: column;

        justify-content: space-around;
    }

    .spiral-hole {
        position: relative;

        width: 11px;

        height: 11px;

        border: 2px solid #3d1721;

        border-radius: 50%;

        background: #f4eee8;

        box-shadow:
            inset 0 1px 2px rgba(0, 0, 0, 0.18),
            0 1px 1px rgba(0, 0, 0, 0.06);
    }

    .spiral-hole::before {
        content: "";

        position: absolute;

        width: 18px;

        height: 3px;

        top: 50%;

        left: -13px;

        transform: translateY(-50%);

        border-radius: 99px;

        background: linear-gradient(90deg, #2d0b15, #6c4550);
    }

    .notebook-content {
        position: relative;

        z-index: 5;

        width: 100%;

        display: flex;

        flex-direction: column;
    }

    .title-decoration {
        display: flex;

        align-items: center;

        justify-content: center;

        gap: 8px;

        margin-bottom: 5px;

        color: #d33863;
    }

    .title-decoration span {
        width: 30px;

        height: 1px;

        background: #e9c2ca;
    }

    .notebook-title {
        margin: 5px 0 12px;

        color: #3d1420;

        font-family: "Great Vibes", cursive;

        font-size: clamp(2rem, 7vw, 2.8rem);

        font-weight: 400;

        line-height: 1.16;

        text-align: center;

        overflow-wrap: anywhere;
    }

    /* =====================================
     PHOTO
  ===================================== */

    .photo-area {
        position: relative;

        width: 100%;

        max-width: 300px;

        margin: 1.3rem auto 2.3rem;

        transform: rotate(-1.25deg);
    }

    .photo-frame {
        position: relative;

        width: 100%;

        height: 380px;

        overflow: hidden;

        display: flex;

        flex-direction: column;

        padding: 9px 9px 31px;

        border: 1px solid #ded7d3;

        border-radius: 4px;

        background: #ffffff;

        box-shadow: 0 15px 35px rgba(67, 27, 37, 0.15);
    }

    .image-wrapper {
        width: 100%;

        flex: 1;

        min-height: 0;

        overflow: hidden;

        background: #f8f5f5;
    }

    .photo-frame img {
        display: block;

        width: 100%;

        height: 100%;

        object-fit: cover;

        border-radius: 2px;
    }

    .photo-placeholder {
        flex: 1;

        display: flex;

        flex-direction: column;

        align-items: center;

        justify-content: center;

        gap: 8px;

        color: #c895a2;

        background: #fff7f9;
    }

    .photo-placeholder span {
        font-size: 0.65rem;

        font-weight: 600;
    }

    .polaroid-caption {
        position: absolute;

        bottom: 8px;

        left: 0;

        width: 100%;

        color: #98767e;

        font-family: "Dancing Script", cursive;

        font-size: 0.72rem;

        text-align: center;
    }

    .tape {
        position: absolute;

        width: 62px;

        height: 22px;

        z-index: 8;

        background: rgba(216, 205, 178, 0.58);

        backdrop-filter: blur(2px);
    }

    .tape-tl {
        top: -8px;

        left: -17px;

        transform: rotate(-30deg);
    }

    .tape-br {
        right: -17px;

        bottom: -7px;

        transform: rotate(-31deg);
    }

    .carousel-indicators {
        position: absolute;

        left: 50%;

        bottom: 38px;

        transform: translateX(-50%);

        z-index: 6;

        display: flex;

        gap: 5px;
    }

    .dot {
        width: 6px;

        height: 6px;

        padding: 0;

        border: 0;

        border-radius: 50%;

        background: rgba(255, 255, 255, 0.65);

        box-shadow: 0 1px 5px rgba(0, 0, 0, 0.18);

        cursor: pointer;
    }

    .dot.active {
        width: 18px;

        border-radius: 99px;

        background: white;
    }

    /* =====================================
     MESSAGE
  ===================================== */

    .message-container {
        position: relative;

        margin: 0 0 1.8rem;

        padding: 10px 6px 6px;
    }

    .quote-heart {
        display: block;

        margin-bottom: 8px;

        color: #df6684;
    }

    .notebook-message {
        margin: 0;

        color: #3e1b25;

        font-family: "Dancing Script", cursive;

        font-size: 1.38rem;

        font-weight: 500;

        /*
     * 32px combina exatamente
     * com as linhas do caderno.
     */
        line-height: 32px;

        white-space: pre-wrap;

        overflow-wrap: anywhere;
    }

    /* =====================================
     TIMER
  ===================================== */

    .timer-box {
        display: flex;

        flex-direction: column;

        align-items: center;

        gap: 6px;

        margin: 0 0 1.8rem;

        padding: 18px 14px;

        border: 1px solid #f0d9df;

        border-radius: 18px;

        color: #d02b57;

        text-align: center;

        background: rgba(255, 247, 249, 0.92);

        backdrop-filter: blur(2px);
    }

    .timer-label {
        color: #a23c58;

        font-size: 0.62rem;

        font-weight: 800;

        letter-spacing: 0.09em;

        text-transform: uppercase;
    }

    .timer-text {
        max-width: 330px;

        color: #582634;

        font-size: 0.77rem;

        font-weight: 700;

        line-height: 1.5;
    }

    /* =====================================
     SIGNATURE
  ===================================== */

    .signature {
        display: flex;

        flex-direction: column;

        align-items: flex-end;

        margin: 5px 4px 10px;

        text-align: right;
    }

    .signature-label {
        color: #8f777d;

        font-family: "Roboto", sans-serif;

        font-size: 0.62rem;
    }

    .signature-name {
        margin-top: 2px;

        color: #451822;

        font-family: "Great Vibes", cursive;

        font-size: 2rem;

        line-height: 1.15;
    }

    /* =====================================
     MUSIC
  ===================================== */

    .music-player {
        width: 100%;

        display: flex;

        align-items: center;

        justify-content: space-between;

        gap: 12px;

        margin-top: 18px;

        padding: 10px 12px;

        border: 1px solid #ead8dd;

        border-radius: 16px;

        color: #552633;

        background: linear-gradient(135deg, #fff9fa, #fff0f4);

        cursor: pointer;

        box-shadow: 0 8px 22px rgba(117, 35, 57, 0.06);
    }

    .player-left {
        min-width: 0;

        display: flex;

        align-items: center;

        gap: 10px;
    }

    .album-art {
        position: relative;

        width: 43px;

        height: 43px;

        flex-shrink: 0;

        overflow: hidden;

        border-radius: 20px;

        background: #e9c4ce;
    }

    .album-art > img {
        width: 100%;

        height: 100%;

        object-fit: cover;
    }

    .album-placeholder {
        width: 100%;

        height: 100%;

        display: grid;

        place-items: center;

        color: white;

        background: linear-gradient(135deg, #e95578, #b91d49);
    }

    .player-icon-overlay {
        position: absolute;

        inset: 0;

        display: flex;

        align-items: center;

        justify-content: center;

        background: rgba(29, 5, 13, 0.26);
    }

    .song-info {
        min-width: 0;

        display: flex;

        flex-direction: column;

        align-items: flex-start;

        text-align: left;
    }

    .song-eyebrow {
        margin-bottom: 2px;

        color: #c14666;

        font-size: 0.54rem;

        font-weight: 800;

        letter-spacing: 0.07em;

        text-transform: uppercase;
    }

    .song-name {
        display: block;

        max-width: 220px;

        overflow: hidden;

        color: #51202d;

        font-size: 0.74rem;

        font-weight: 750;

        text-overflow: ellipsis;

        white-space: nowrap;
    }

    .player-right {
        flex-shrink: 0;

        color: #ce2b58;
    }

    .sound-bars {
        height: 12px;

        display: flex;

        align-items: flex-end;

        gap: 2px;
    }

    .sound-bars span {
        width: 2px;

        border-radius: 99px;

        background: white;

        animation: barAnim 0.75s ease-in-out infinite;
    }

    .sound-bars span:nth-child(2) {
        animation-delay: 0.15s;
    }

    .sound-bars span:nth-child(3) {
        animation-delay: 0.3s;
    }

    @keyframes barAnim {
        0%,
        100% {
            height: 4px;
        }

        50% {
            height: 12px;
        }
    }

    /* =====================================
     FOOTER
  ===================================== */

    .memory-footer {
        margin-top: 19px;

        color: #9b7b83;

        font-size: 0.61rem;

        text-align: center;
    }

    .memory-footer strong {
        color: #b53559;
    }

    .contribution-panel {
        position: relative;
        width: min(100%, 620px);
        margin: 0 auto 18px;
        padding: 22px 48px 22px 22px;
        border: 1px solid #efcbd5;
        border-radius: 18px;
        color: #51202c;
        background: rgba(255, 250, 251, 0.94);
        box-shadow: 0 12px 30px rgba(120, 38, 61, 0.1);
        text-align: left;
        z-index: 3;
    }

    .contribution-kicker {
        color: #b53559;
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
    }

    .contribution-panel h2 {
        margin: 5px 0 7px;
        color: #51202c;
        font-size: 1.25rem;
    }

    .contribution-panel p {
        margin: 0 0 14px;
        color: #77575f;
        font-size: 0.82rem;
        line-height: 1.55;
    }

    .contribution-button {
        display: inline-flex;
        padding: 10px 15px;
        border-radius: 999px;
        color: #fff;
        background: #c9184a;
        font-size: 0.78rem;
        font-weight: 800;
        text-decoration: none;
    }

    .contribution-video {
        display: block;
        width: min(100%, 360px);
        margin-bottom: 14px;
        border-radius: 10px;
        background: #2b1219;
    }

    .contribution-placeholder {
        color: #a47c85;
        font-size: 0.7rem;
    }

    .contribution-close {
        position: absolute;
        top: 10px;
        right: 12px;
        border: 0;
        color: #9b6974;
        background: transparent;
        font-size: 1.35rem;
        cursor: pointer;
    }

    .btn-close {
        min-height: 42px;

        display: inline-flex;

        align-items: center;

        justify-content: center;

        gap: 6px;

        margin-top: 14px;

        padding: 10px 17px;

        border: 1px solid #ebd8dd;

        border-radius: 999px;

        color: #77575f;

        background: rgba(255, 255, 255, 0.75);

        font-size: 0.7rem;

        font-weight: 700;

        cursor: pointer;

        backdrop-filter: blur(10px);
    }

    /* =====================================
     MOBILE
  ===================================== */

    @media (max-width: 600px) {
        .pending-page {
            padding: 24px 14px;
        }

        .pending-brand {
            margin-bottom: 28px;
        }

        .pending-illustration {
            transform: scale(0.92);

            margin-bottom: 24px;
        }

        .pending-copy h1 {
            font-size: 2.15rem;
        }

        .pending-copy p {
            max-width: 330px;

            font-size: 0.78rem;
        }

        .pending-status-card {
            padding: 14px;
        }

        .letter-viewer {
            padding: 26px 12px;
        }

        .intro-brand {
            margin-bottom: 27px;
        }

        .intro-copy {
            margin-bottom: 34px;
        }

        .intro-copy h1 {
            max-width: 390px;

            font-size: 2.2rem;
        }

        .intro-copy p {
            max-width: 320px;

            font-size: 0.8rem;
        }

        .envelope-container {
            width: min(88vw, 340px);

            height: 216px;
        }

        .seal-ring {
            width: 56px;

            height: 56px;
        }

        .open-button {
            margin-top: 31px;

            min-height: 48px;

            padding: 12px 20px;
        }

        .memory-section {
            max-width: 450px;
        }

        .book-cover {
            padding: 6px;

            border-radius: 21px;
        }

        .notebook-page {
            min-height: 520px;

            padding: 2.7rem 1.15rem 1.8rem 3.2rem;

            border-radius: 15px;
        }

        .page-margin-red {
            left: 41px;
        }

        .page-spiral {
            left: 7px;
        }

        .spiral-hole {
            width: 9px;

            height: 9px;
        }

        .spiral-hole::before {
            width: 15px;

            left: -11px;
        }

        .notebook-title {
            font-size: 2.25rem;
        }

        .photo-area {
            max-width: 275px;

            margin-top: 1rem;
        }

        .photo-frame {
            height: 355px;
        }

        .notebook-message {
            font-size: 1.28rem;

            line-height: 32px;
        }

        .timer-box {
            padding: 16px 11px;
        }

        .timer-text {
            font-size: 0.7rem;
        }

        .signature-name {
            font-size: 1.8rem;
        }
    }

    /* =====================================
     SMALL MOBILE
  ===================================== */

    @media (max-width: 380px) {
        .pending-content {
            width: 100%;
        }

        .pending-copy h1 {
            font-size: 1.9rem;
        }

        .pending-copy p {
            font-size: 0.75rem;
        }

        .pending-status-text span {
            font-size: 0.66rem;
        }

        .letter-viewer {
            padding: 20px 8px;
        }

        .intro-copy h1 {
            font-size: 1.92rem;
        }

        .intro-copy p {
            font-size: 0.75rem;
        }

        .intro-eyebrow {
            font-size: 0.61rem;
        }

        .envelope-container {
            width: 300px;

            max-width: 92vw;

            height: 192px;
        }

        .seal-ring {
            width: 51px;

            height: 51px;
        }

        .envelope-label {
            bottom: 14px;
        }

        .open-button {
            margin-top: 27px;

            min-height: 45px;

            padding: 11px 17px;

            font-size: 0.74rem;
        }

        .intro-hint {
            max-width: 280px;

            font-size: 0.59rem;
        }

        .book-cover {
            padding: 5px;

            border-radius: 18px;
        }

        .notebook-page {
            padding: 2.4rem 0.9rem 1.6rem 2.8rem;

            border-radius: 13px;
        }

        .page-margin-red {
            left: 36px;
        }

        .page-spiral {
            left: 5px;
        }

        .notebook-title {
            font-size: 2rem;
        }

        .photo-area {
            width: 96%;
        }

        .photo-frame {
            height: 330px;

            padding: 7px 7px 28px;
        }

        .notebook-message {
            font-size: 1.2rem;

            line-height: 32px;
        }

        .timer-label {
            font-size: 0.57rem;
        }

        .timer-text {
            font-size: 0.66rem;
        }

        .song-name {
            max-width: 165px;
        }
    }
</style>
