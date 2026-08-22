<script lang="ts">
  import { onMount } from "svelte";

  import {
    Mail,
    Heart,
    Calendar,
    Check,
    ImageIcon,
    Sparkles,
    Type,
    Music,
    Trash2,
    Youtube,
    Lock,
    ChevronRight,
    MessageCircleHeart,
    PlayCircle,
    Unlock,
    Gift,
    CircleCheck,
    LoaderCircle,
  } from "lucide-svelte";

  import {
    checkoutStore,
    products,
    selectProduct,
    updatePersonData,
  } from "$lib/stores/checkoutStore";

  import { track } from "$lib/track/meta";

  import { fade, slide } from "svelte/transition";

  export let onNext: () => void;

  /* =========================================================
     CONFIGURAÇÃO
  ========================================================= */

  const DRAFT_STORAGE_KEY = "envelope-do-amor-draft";

  /*
   * YANDEX REWARDED
   *
   * A Yandex exige um bloco Rewarded separado para Desktop
   * e outro para Mobile/Touch.
   *
   * Depois de criar os dois blocos no painel da Yandex,
   * substitua os IDs abaixo pelos seus IDs reais.
   *
   * Exemplo:
   * R-A-123456-10 = desktop
   * R-A-123456-11 = mobile
   */
  const YANDEX_REWARDED_DESKTOP_BLOCK_ID = "R-A-SEU_ID-DESKTOP";
  const YANDEX_REWARDED_TOUCH_BLOCK_ID = "R-A-SEU_ID-MOBILE";

  const YANDEX_LOADER_SRC = "https://yandex.ru/ads/system/context.js";

  const TOTAL_UNLOCKS = 6;

  /*
   * unlockStage:
   *
   * 0 = nada desbloqueado
   * 1 = título
   * 2 = fotos
   * 3 = mensagem
   * 4 = contador
   * 5 = música
   * 6 = anúncio final concluído / gerar link
   */

  let unlockStage = 0;

  let unlockBusy = false;
  let unlockError = "";

  /* =========================================================
     CLIENTE
  ========================================================= */

  let customerData = {
    name: "",
    whatsapp: "",
    email: "",
  };

  /* =========================================================
     YOUTUBE
  ========================================================= */

  let youtubeQuery = "";

  let youtubeResults: Array<{
    id: string;
    title: string;
    channel: string;
    thumbnail: string;
    url: string;
  }> = [];

  let isSearchingMusic = false;
  let youtubeError = "";

  /* =========================================================
     MENSAGENS PREDEFINIDAS
  ========================================================= */

  const presetMessages = [
    {
      id: "persona-favorita",

      title: "Para mi persona favorita",

      text: `Desde que llegaste a mi vida, muchas cosas empezaron a sentirse más bonitas. Gracias por cada sonrisa, cada abrazo y cada momento que hemos compartido.

No sé qué nos espera en el futuro, pero sí sé que quiero seguir creando recuerdos contigo y disfrutando cada etapa a tu lado.

Este pequeño detalle es solo una forma de recordarte lo importante que eres para mí. Te elegiría una y otra vez.`,
    },

    {
      id: "gracias",

      title: "Gracias por estar conmigo",

      text: `Quiero aprovechar este momento para agradecerte por todo lo que hemos vivido juntos. Por estar en los días buenos, por acompañarme en los difíciles y por hacer especiales hasta los momentos más simples.

Tenerte en mi vida es uno de esos regalos que nunca quiero dejar de valorar.

Espero que sigamos compartiendo risas, sueños, aventuras y muchos recuerdos más.`,
    },

    {
      id: "encontrarte",

      title: "Qué bonito encontrarte",

      text: `Entre tantas personas y tantos caminos posibles, la vida hizo que coincidiéramos nosotros.

Desde entonces hemos construido momentos que guardo con muchísimo cariño. Tal vez nuestra historia no sea perfecta, pero es nuestra, y eso la hace increíblemente especial.

Gracias por llegar a mi vida y por convertir tantos días comunes en recuerdos que nunca quiero olvidar.`,
    },

    {
      id: "te-amo",

      title: "Te amo más de lo que imaginas",

      text: `A veces siento que las palabras no son suficientes para explicar todo lo que significas para mí.

Amo nuestras conversaciones, nuestras risas, nuestros pequeños momentos y hasta esas cosas simples que solo nosotros entendemos.

Quiero que recuerdes siempre que eres una persona muy especial en mi vida y que cada recuerdo contigo ocupa un lugar enorme en mi corazón.`,
    },

    {
      id: "futuro",

      title: "Por muchos momentos más",

      text: `Cuando pienso en nosotros, no recuerdo solamente los grandes momentos. También pienso en las conversaciones sin sentido, las risas inesperadas, los abrazos y todos esos pequeños detalles que hicieron nuestra historia especial.

Quiero seguir sumando recuerdos contigo, descubriendo lugares, viviendo nuevas experiencias y celebrando cada etapa que venga.

Que esto sea solo una pequeña parte de todo lo que todavía nos queda por vivir.`,
    },
  ];

  /* =========================================================
     STORE
  ========================================================= */

  $: ({
    selectedProduct,
    people,
    totalAmount,
    selectedExtras,
  } = $checkoutStore);

  /* =========================================================
     ESTADOS DERIVADOS
  ========================================================= */

  $: titleUnlocked = unlockStage >= 1;
  $: photosUnlocked = unlockStage >= 2;
  $: messageUnlocked = unlockStage >= 3;
  $: timerUnlocked = unlockStage >= 4;
  $: musicUnlocked = unlockStage >= 5;

  $: unlockProgress =
    Math.min(unlockStage, TOTAL_UNLOCKS) / TOTAL_UNLOCKS;

  /* =========================================================
     HELPERS
  ========================================================= */

  function handleDataUpdate(field: string, value: any) {
    updatePersonData(0, {
      [field]: value,
    });
  }

  function usePresetMessage(message: string) {
    if (!messageUnlocked) {
      return;
    }

    handleDataUpdate("message", message);
  }

  function handlePhotoUpload(index: number, e: Event) {
    if (!photosUnlocked) {
      return;
    }

    const target = e.target as HTMLInputElement;

    if (target.files && target.files[0]) {
      const reader = new FileReader();

      reader.onload = (event) => {
        const currentPhotos = [
          ...(people[0]?.photos || [null, null, null]),
        ];

        currentPhotos[index] =
          event.target?.result as string;

        handleDataUpdate(
          "photos",
          currentPhotos,
        );
      };

      reader.readAsDataURL(
        target.files[0],
      );
    }
  }

  function removePhoto(index: number) {
    if (!photosUnlocked) {
      return;
    }

    const currentPhotos = [
      ...(people[0]?.photos || [
        null,
        null,
        null,
      ]),
    ];

    currentPhotos[index] = "";

    handleDataUpdate(
      "photos",
      currentPhotos,
    );
  }

  function onlyNumbers(value: string) {
    return value.replace(/\D/g, "");
  }

  /* =========================================================
     YANDEX REWARDED ADS
  ========================================================= */

  type YandexPlatform = "desktop" | "touch";

  type YandexAdvManager = {
    render: (config: {
      blockId: string;
      type: "rewarded";
      platform: YandexPlatform;
      statId?: number;
      onRewarded: (isRewarded: boolean) => void;
      onError?: (data: unknown) => void;
    }) => void;
    getPlatform?: () => string;
  };

  type YandexWindow = Window & {
    yaContextCb?: Array<() => void>;
    Ya?: {
      Context?: {
        AdvManager?: YandexAdvManager;
      };
    };
  };

  function getYandexWindow() {
    return window as YandexWindow;
  }

  function ensureYandexLoader(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("Yandex Ads solo puede cargarse en el navegador."));
        return;
      }

      const yandexWindow = getYandexWindow();

      yandexWindow.yaContextCb = yandexWindow.yaContextCb || [];

      if (yandexWindow.Ya?.Context?.AdvManager) {
        resolve();
        return;
      }

      const existingScript = document.querySelector<HTMLScriptElement>(
        `script[src="${YANDEX_LOADER_SRC}"]`,
      );

      if (existingScript) {
        const timeout = window.setTimeout(() => {
          if (yandexWindow.Ya?.Context?.AdvManager) {
            resolve();
          } else {
            reject(
              new Error(
                "La publicidad todavía no está lista. Inténtalo nuevamente.",
              ),
            );
          }
        }, 5000);

        existingScript.addEventListener(
          "load",
          () => {
            window.clearTimeout(timeout);
            resolve();
          },
          { once: true },
        );

        existingScript.addEventListener(
          "error",
          () => {
            window.clearTimeout(timeout);
            reject(new Error("No pudimos cargar Yandex Ads."));
          },
          { once: true },
        );

        return;
      }

      const script = document.createElement("script");

      script.src = YANDEX_LOADER_SRC;
      script.async = true;
      script.dataset.yandexAdsLoader = "true";

      script.onload = () => resolve();

      script.onerror = () =>
        reject(
          new Error(
            "No pudimos cargar el sistema de anuncios. Comprueba tu conexión e inténtalo nuevamente.",
          ),
        );

      document.head.appendChild(script);
    });
  }

  function getRewardedPlacementStatId(placement: string) {
    const statIds: Record<string, number> = {
      unlock_title: 101,
      unlock_photos: 102,
      unlock_message: 103,
      unlock_timer: 104,
      unlock_music: 105,
      generate_envelope: 106,
    };

    return statIds[placement] ?? 199;
  }

  function getYandexPlatformAndBlock(): {
    platform: YandexPlatform;
    blockId: string;
  } {
    const yandexWindow = getYandexWindow();

    const detectedPlatform =
      yandexWindow.Ya?.Context?.AdvManager?.getPlatform?.();

    /*
     * A documentação da Yandex usa:
     * - "desktop" para desktop
     * - "touch" para mobile
     *
     * Se getPlatform() ainda não estiver disponível,
     * usamos largura + touch como fallback.
     */
    const isDesktop =
      detectedPlatform === "desktop" ||
      (!detectedPlatform &&
        window.matchMedia("(min-width: 769px)").matches &&
        navigator.maxTouchPoints === 0);

    if (isDesktop) {
      return {
        platform: "desktop",
        blockId: YANDEX_REWARDED_DESKTOP_BLOCK_ID,
      };
    }

    return {
      platform: "touch",
      blockId: YANDEX_REWARDED_TOUCH_BLOCK_ID,
    };
  }

  async function showRewardedAd(placement: string): Promise<void> {
    await ensureYandexLoader();

    const yandexWindow = getYandexWindow();

    if (!yandexWindow.yaContextCb) {
      yandexWindow.yaContextCb = [];
    }

    return new Promise((resolve, reject) => {
      let settled = false;

      const finishResolve = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      const finishReject = (message: string) => {
        if (settled) return;
        settled = true;
        reject(new Error(message));
      };

      yandexWindow.yaContextCb!.push(() => {
        try {
          const manager =
            yandexWindow.Ya?.Context?.AdvManager;

          if (!manager) {
            finishReject(
              "Yandex Ads todavía no está disponible. Inténtalo nuevamente.",
            );
            return;
          }

          const { platform, blockId } =
            getYandexPlatformAndBlock();

          if (
            !blockId ||
            blockId.includes("SEU_ID")
          ) {
            finishReject(
              "Configura los IDs Rewarded de Yandex antes de publicar.",
            );
            return;
          }

          manager.render({
            blockId,
            type: "rewarded",
            platform,
            statId: getRewardedPlacementStatId(placement),

            /*
             * Este callback es el punto crítico:
             * SOMENTE liberamos a etapa quando a Yandex
             * informa isRewarded === true.
             */
            onRewarded: (isRewarded: boolean) => {
              if (isRewarded) {
                finishResolve();
              } else {
                finishReject(
                  "Debes completar el anuncio para desbloquear esta etapa.",
                );
              }
            },

            onError: (data: unknown) => {
              console.error("Yandex rewarded error:", data);

              finishReject(
                "No encontramos un anuncio disponible ahora. Inténtalo nuevamente en unos segundos.",
              );
            },
          });
        } catch (error) {
          console.error("Yandex rewarded render error:", error);

          finishReject(
            error instanceof Error
              ? error.message
              : "No pudimos mostrar el anuncio.",
          );
        }
      });
    });
  }

  /*
   * Não existe preload manual necessário neste fluxo.
   * O loader da Yandex é carregado uma vez e cada anúncio
   * é solicitado somente após uma ação explícita do usuário.
   */

  /*
   * Mostra anúncio + somente depois
   * desbloqueia a próxima etapa.
   */
  async function unlockNextStage(
    expectedStage: number,
    placement: string,
  ) {
    if (unlockBusy) {
      return;
    }

    /*
     * Impede clique em etapas fora de ordem.
     */
    if (
      unlockStage !==
      expectedStage - 1
    ) {
      return;
    }

    unlockBusy = true;
    unlockError = "";

    try {
      await showRewardedAd(
        placement,
      );

      unlockStage =
        expectedStage;

      saveDraftToLocalStorage();

      track("ad_unlock", {
        provider: "yandex",
        stage: expectedStage,
        placement,
      });
    } catch (error) {
      console.error(
        "Yandex rewarded error:",
        error,
      );

      unlockError =
        error instanceof Error
          ? error.message
          : "No pudimos mostrar el anuncio. Inténtalo nuevamente.";
    } finally {
      unlockBusy = false;
    }
  }

  /* =========================================================
     YOUTUBE
  ========================================================= */

  async function searchYoutubeMusic() {
    if (!musicUnlocked) {
      return;
    }

    const query =
      youtubeQuery.trim();

    if (!query) {
      youtubeResults = [];

      youtubeError =
        "Escribe el nombre de una canción para buscar.";

      return;
    }

    isSearchingMusic = true;

    youtubeError = "";

    try {
      const response =
        await fetch(
          `/api/youtube/search?q=${encodeURIComponent(
            query,
          )}`,
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "No pudimos buscar canciones en YouTube.",
        );
      }

      youtubeResults = (
        data.items || []
      ).map((item: any) => ({
        id: item.id || "",

        title:
          item.title ||
          "Canción sin título",

        channel:
          item.channel ||
          "YouTube",

        thumbnail:
          item.thumbnail ||
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80",

        url: item.url || "",
      }));

      if (
        !youtubeResults.length
      ) {
        youtubeError =
          "No encontramos ninguna canción con esa búsqueda.";
      }
    } catch (error) {
      youtubeError =
        error instanceof Error
          ? error.message
          : "No pudimos buscar canciones en YouTube.";

      youtubeResults = [];
    } finally {
      isSearchingMusic = false;
    }
  }

  function selectYoutubeMusic(
    video: {
      id: string;
      title: string;
      url: string;
    },
  ) {
    if (!musicUnlocked) {
      return;
    }

    handleDataUpdate(
      "musicUrl",
      video.url,
    );

    handleDataUpdate(
      "musicName",
      video.title,
    );

    youtubeQuery =
      video.title;

    youtubeResults = [];

    youtubeError = "";
  }

  /* =========================================================
     DRAFT
  ========================================================= */

  function saveDraftToLocalStorage() {
    if (
      typeof window ===
      "undefined"
    ) {
      return;
    }

    const payload = {
      selectedProductId:
        selectedProduct?.id ??
        null,

      selectedProductHotmartCheckoutId:
        selectedProduct?.hotmartCheckoutUrl ??
        null,

      person:
        people[0] ?? null,

      extras:
        selectedExtras,

      totalAmount,

      customerData,

      unlockStage,

      savedAt:
        new Date().toISOString(),
    };

    localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify(payload),
    );
  }

  function restoreDraftFromLocalStorage() {
    if (
      typeof window ===
      "undefined"
    ) {
      return;
    }

    const raw =
      localStorage.getItem(
        DRAFT_STORAGE_KEY,
      );

    if (!raw) {
      return;
    }

    try {
      const draft =
        JSON.parse(raw);

      if (
        draft.selectedProductId
      ) {
        const product =
          products.find(
            (item) =>
              item.id ===
              draft.selectedProductId,
          );

        if (product) {
          selectProduct(product);
        }
      }

      if (draft.person) {
        updatePersonData(
          0,
          draft.person,
        );
      }

      if (
        draft.customerData
      ) {
        customerData = {
          ...customerData,
          ...draft.customerData,
        };
      }

      if (
        typeof draft.unlockStage ===
        "number"
      ) {
        unlockStage = Math.min(
          Math.max(
            draft.unlockStage,
            0,
          ),
          5,
        );
      }

      if (
        Array.isArray(
          draft.extras,
        )
      ) {
        checkoutStore.update(
          (state) => ({
            ...state,

            selectedExtras:
              state.selectedExtras.map(
                (extra) => {
                  const saved =
                    draft.extras.find(
                      (
                        item: any,
                      ) =>
                        item.id ===
                        extra.id,
                    );

                  return saved
                    ? {
                        ...extra,

                        selected:
                          Boolean(
                            saved.selected,
                          ),
                      }
                    : extra;
                },
              ),
          }),
        );
      }
    } catch (error) {
      console.error(
        "No se pudo restaurar el borrador:",
        error,
      );
    }
  }

  onMount(() => {
    restoreDraftFromLocalStorage();

    /*
     * Carrega somente a biblioteca da Yandex.
     * O Rewarded em si continua sendo chamado
     * apenas quando o usuário toca em "Ver anuncio".
     */
    ensureYandexLoader().catch((error) => {
      console.warn("Yandex Ads loader:", error);
    });
  });

  $: if (
    selectedProduct ||
    people.length ||
    selectedExtras.length ||
    totalAmount > 0 ||
    customerData.email ||
    unlockStage > 0
  ) {
    saveDraftToLocalStorage();
  }

  /* =========================================================
     SUPABASE
  ========================================================= */

  async function saveEnvelopeToSupabase(
    payload: Record<
      string,
      unknown
    >,
  ) {
    const response =
      await fetch(
        "/api/supabase/save",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Accept:
              "application/json",
          },

          body: JSON.stringify(
            payload,
          ),
        },
      );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data?.error ||
          "No se pudo guardar el sobre.",
      );
    }

    return data;
  }

  /* =========================================================
     VALIDAÇÃO
  ========================================================= */

  function validateEnvelope() {
    const p =
      people[0];

    if (!p?.title?.trim()) {
      alert(
        "Escribe el título de tu sorpresa.",
      );

      return false;
    }

    const photos =
      Array.isArray(p?.photos)
        ? p.photos.filter(Boolean)
        : [];

    if (!photos.length) {
      alert(
        "Añade al menos una foto especial.",
      );

      return false;
    }

    if (
      !p?.message?.trim()
    ) {
      alert(
        "Escribe tu mensaje romántico.",
      );

      return false;
    }

    if (
      !p?.sender?.trim()
    ) {
      alert(
        "Escribe cómo quieres firmar tu mensaje.",
      );

      return false;
    }

    if (
      !customerData.email.trim()
    ) {
      alert(
        "Ingresa el correo que utilizarás para acceder a tu sobre.",
      );

      return false;
    }

    if (
      p?.showTimer &&
      !p?.startDate
    ) {
      alert(
        "Selecciona la fecha de inicio de vuestra relación.",
      );

      return false;
    }

    if (p?.hasMusic) {
      if (
        !p.musicUrl ||
        p.musicUrl.trim() === ""
      ) {
        alert(
          "Selecciona una canción o ingresa un enlace de YouTube.",
        );

        return false;
      }

      if (
        !p.musicUrl.startsWith(
          "https://",
        )
      ) {
        alert(
          "Ingresa un enlace válido de YouTube.",
        );

        return false;
      }

      if (
        !p.musicUrl.includes(
          "youtube.com",
        ) &&
        !p.musicUrl.includes(
          "youtu.be",
        )
      ) {
        alert(
          "El enlace debe pertenecer a YouTube.",
        );

        return false;
      }
    }

    return true;
  }

  /* =========================================================
     ANÚNCIO FINAL + GERAÇÃO
  ========================================================= */

  async function handleGenerateClick() {
    if (unlockBusy) {
      return;
    }

    if (unlockStage < 5) {
      unlockError =
        "Completa todos los desbloqueos antes de generar tu regalo.";

      return;
    }

    /*
     * Valida ANTES do anúncio final.
     *
     * Assim a pessoa não assiste o anúncio
     * e depois descobre que esqueceu um campo.
     */
    if (!validateEnvelope()) {
      return;
    }

    unlockBusy = true;
    unlockError = "";

    try {
      await showRewardedAd(
        "generate_envelope",
      );

      unlockStage = 6;

      await handleSubmit();
    } catch (error) {
      console.error(
        "Final rewarded ad error:",
        error,
      );

      unlockError =
        error instanceof Error
          ? error.message
          : "No pudimos completar el anuncio. Inténtalo nuevamente.";
    } finally {
      unlockBusy = false;
    }
  }

  /* =========================================================
     SUBMIT
  ========================================================= */

  async function handleSubmit() {
    const p =
      people[0];

    const payload = {
      hotmart_checkout_id:
        selectedProduct?.hotmartCheckoutUrl ||
        selectedProduct?.id ||
        null,

      plan_id:
        selectedProduct?.id ||
        null,

      plan_name:
        selectedProduct?.name ||
        "Sobre del Amor",

      /*
       * Agora o produto está sendo
       * monetizado por anúncios.
       */
      monetization_type:
        "yandex_rewarded_ads",

      rewarded_ads_completed:
        TOTAL_UNLOCKS,

      customer: {
        name:
          customerData.name.trim() ||
          null,

        email:
          customerData.email
            .trim()
            .toLowerCase(),

        whatsapp:
          customerData.whatsapp
            ? onlyNumbers(
                customerData.whatsapp,
              )
            : null,
      },

      title:
        p?.title || "",

      message:
        p?.message || "",

      sender:
        p?.sender || "",

      show_timer:
        Boolean(
          p?.showTimer,
        ),

      start_date:
        p?.startDate || null,

      has_music:
        Boolean(
          p?.hasMusic,
        ),

      music_name:
        p?.musicName || null,

      music_url:
        p?.musicUrl || null,

      photos:
        Array.isArray(
          p?.photos,
        )
          ? p.photos.filter(
              Boolean,
            )
          : [],

      created_at:
        new Date().toISOString(),
    };

    track("generate_envelope", {
      monetization:
        "yandex_rewarded_ads",

      ads_completed:
        TOTAL_UNLOCKS,
    });

    try {
      const saved =
        await saveEnvelopeToSupabase(
          payload,
        );

      console.log(
        "Envelope guardado:",
        saved,
      );

      localStorage.setItem(
        "envelope-customer-email",
        customerData.email
          .trim()
          .toLowerCase(),
      );

      localStorage.removeItem(
        DRAFT_STORAGE_KEY,
      );

      onNext();
    } catch (error) {
      /*
       * Se o backend falhar, voltamos para 5.
       *
       * OBS:
       * Isso significa que a pessoa verá o anúncio
       * final novamente. Se quiser evitar isso,
       * persista "finalAdWatched" separadamente.
       */
      unlockStage = 5;

      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "No pudimos generar tu sobre. Inténtalo nuevamente.",
      );
    }
  }
</script>

<!-- =========================================================
     BACKGROUND
========================================================= -->

<div class="love-bg-decoration">
  <div class="floating-heart h1">
    ❤
  </div>

  <div class="floating-heart h2">
    ❤
  </div>

  <div class="floating-heart h3">
    ❤
  </div>
</div>

<!-- =========================================================
     PAGE
========================================================= -->

<div class="step-customer">
  <div class="container">
    <!-- HEADER -->

    <div class="section-header">
      <div class="header-icon-box">
        <Mail
          size={30}
          color="white"
          strokeWidth={1.5}
        />

        <div class="heart-badge">
          <Heart
            size={13}
            fill="white"
          />
        </div>
      </div>

      <div class="header-texts">
        <span class="pre-title">
          Crea tu regalo gratis
        </span>

        <h2>
          Tu Sobre del Amor
        </h2>

        <p>
          Personaliza cada parte de tu sorpresa.
          Solo tienes que ver un anuncio corto para
          desbloquear cada paso.
        </p>
      </div>
    </div>

    <!-- =====================================================
         PROGRESS
    ====================================================== -->

    <div class="unlock-progress-card">
      <div class="progress-top">
        <div>
          <span class="progress-eyebrow">
            Tu progreso
          </span>

          <strong>
            {Math.min(unlockStage, TOTAL_UNLOCKS)}
            de
            {TOTAL_UNLOCKS}
            pasos completados
          </strong>
        </div>

        <span class="progress-percent">
          {Math.round(unlockProgress * 100)}%
        </span>
      </div>

      <div class="progress-track">
        <div
          class="progress-value"
          style={`width: ${unlockProgress * 100}%`}
        ></div>
      </div>

      <div class="progress-steps">
        <span class:done={titleUnlocked}>
          Título
        </span>

        <span class:done={photosUnlocked}>
          Fotos
        </span>

        <span class:done={messageUnlocked}>
          Mensaje
        </span>

        <span class:done={timerUnlocked}>
          Contador
        </span>

        <span class:done={musicUnlocked}>
          Música
        </span>

        <span class:done={unlockStage >= 6}>
          Crear
        </span>
      </div>
    </div>

    {#if unlockError}
      <div
        class="global-unlock-error"
        transition:fade
      >
        {unlockError}
      </div>
    {/if}

    <div class="content-wrapper">
      <div class="form-section">

        <!-- =================================================
             1. TÍTULO
        ================================================== -->

        <div
          class:locked-card={!titleUnlocked}
          class="glass-card feature-card"
        >
          <div class="feature-heading">
            <div class="feature-icon">
              <Type size={20} />
            </div>

            <div>
              <span class="step-number">
                Paso 1
              </span>

              <h3>
                Título de la sorpresa
              </h3>

              <p>
                Ponle un título especial a vuestro regalo.
              </p>
            </div>

            {#if titleUnlocked}
              <div class="unlocked-badge">
                <CircleCheck size={14} />
                Desbloqueado
              </div>
            {/if}
          </div>

          {#if titleUnlocked}
            <div
              class="feature-content"
              transition:slide
            >
              <div class="form-group">
                <label for="env-title">
                  ¿Cuál será el título de la sorpresa?
                </label>

                <input
                  id="env-title"
                  type="text"
                  maxlength="100"
                  placeholder="Ej.: Para el amor de mi vida"
                  value={people[0]?.title || ""}
                  on:input={(e) =>
                    handleDataUpdate(
                      "title",
                      e.currentTarget.value,
                    )}
                />
              </div>
            </div>
          {:else}
            <UnlockBox
              title="Desbloquea tu título"
              description="Mira un anuncio corto y personaliza el título de tu regalo."
              busy={unlockBusy}
              onUnlock={() =>
                unlockNextStage(
                  1,
                  "unlock_title",
                )}
            />
          {/if}
        </div>

        <!-- =================================================
             2. FOTOS
        ================================================== -->

        <div
          class:locked-card={!photosUnlocked}
          class="glass-card feature-card"
        >
          <div class="feature-heading">
            <div class="feature-icon">
              <ImageIcon size={20} />
            </div>

            <div>
              <span class="step-number">
                Paso 2
              </span>

              <h3>
                Vuestras fotos
              </h3>

              <p>
                Añade hasta tres recuerdos especiales.
              </p>
            </div>

            {#if photosUnlocked}
              <div class="unlocked-badge">
                <CircleCheck size={14} />
                Desbloqueado
              </div>
            {/if}
          </div>

          {#if photosUnlocked}
            <div
              class="feature-content"
              transition:slide
            >
              <div class="form-group">
                <label>
                  Selecciona hasta 3 fotos especiales
                </label>

                <span class="field-help">
                  Elige recuerdos que representen momentos
                  importantes de vuestra historia.
                </span>

                <div class="photo-grid">
                  {#each Array(3) as _, i}
                    <div class="photo-slot">
                      {#if people[0]?.photos?.[i]}
                        <div
                          class="photo-preview"
                          in:fade
                        >
                          <img
                            src={people[0].photos[i]}
                            alt={`Foto ${i + 1}`}
                          />

                          <button
                            type="button"
                            class="remove-btn"
                            on:click={() =>
                              removePhoto(i)}
                            aria-label="Eliminar foto"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      {:else}
                        <label class="upload-label">
                          <ImageIcon size={28} />

                          <strong>
                            Agregar foto
                          </strong>

                          <span>
                            JPG, PNG o WEBP
                          </span>

                          <input
                            type="file"
                            accept="image/*"
                            on:change={(e) =>
                              handlePhotoUpload(
                                i,
                                e,
                              )}
                          />
                        </label>
                      {/if}
                    </div>
                  {/each}
                </div>
              </div>
            </div>
          {:else if unlockStage === 1}
            <UnlockBox
              title="Desbloquea tus fotos"
              description="Mira otro anuncio corto para añadir hasta 3 fotos."
              busy={unlockBusy}
              onUnlock={() =>
                unlockNextStage(
                  2,
                  "unlock_photos",
                )}
            />
          {:else}
            <WaitingBox text="Primero desbloquea el título." />
          {/if}
        </div>

        <!-- =================================================
             3. MENSAJE
        ================================================== -->

        <div
          class:locked-card={!messageUnlocked}
          class="glass-card feature-card"
        >
          <div class="feature-heading">
            <div class="feature-icon">
              <MessageCircleHeart size={20} />
            </div>

            <div>
              <span class="step-number">
                Paso 3
              </span>

              <h3>
                Mensaje romántico
              </h3>

              <p>
                Escribe todo lo que quieres decirle.
              </p>
            </div>

            {#if messageUnlocked}
              <div class="unlocked-badge">
                <CircleCheck size={14} />
                Desbloqueado
              </div>
            {/if}
          </div>

          {#if messageUnlocked}
            <div
              class="feature-content"
              transition:slide
            >
              <div class="form-group">
                <label for="env-msg">
                  ¿Qué quieres decirle a esa persona especial?
                </label>

                <textarea
                  id="env-msg"
                  rows="7"
                  maxlength="1500"
                  placeholder="Escribe aquí todo lo que quieres expresar..."
                  value={people[0]?.message || ""}
                  on:input={(e) =>
                    handleDataUpdate(
                      "message",
                      e.currentTarget.value,
                    )}
                ></textarea>

                <div class="message-bottom">
                  <span>
                    Puedes editarlo cuando quieras.
                  </span>

                  <span class="message-counter">
                    {(people[0]?.message || "").length}
                    / 1500
                  </span>
                </div>
              </div>

              <!-- PRESETS -->

              <div class="preset-area">
                <div class="preset-heading">
                  <span class="preset-eyebrow">
                    <Sparkles size={13} />

                    ¿Necesitas inspiración?
                  </span>

                  <h4>
                    Elige un mensaje para empezar
                  </h4>

                  <p>
                    Puedes utilizarlo tal como está o
                    personalizarlo después.
                  </p>
                </div>

                <div class="preset-messages">
                  {#each presetMessages as preset}
                    <article class="preset-card">
                      <div class="preset-card-top">
                        <div class="preset-icon">
                          <Heart
                            size={15}
                            fill="currentColor"
                          />
                        </div>

                        <strong>
                          {preset.title}
                        </strong>
                      </div>

                      <p>
                        {preset.text}
                      </p>

                      <button
                        type="button"
                        class="use-message-btn"
                        on:click={() =>
                          usePresetMessage(
                            preset.text,
                          )}
                      >
                        <Sparkles size={14} />

                        Usar este mensaje
                      </button>
                    </article>
                  {/each}
                </div>
              </div>

              <div class="form-group">
                <label for="env-sender">
                  ¿Cómo quieres firmar tu mensaje?
                </label>

                <input
                  id="env-sender"
                  type="text"
                  maxlength="100"
                  placeholder="Ej.: Con todo mi amor, María"
                  value={people[0]?.sender || ""}
                  on:input={(e) =>
                    handleDataUpdate(
                      "sender",
                      e.currentTarget.value,
                    )}
                />
              </div>
            </div>
          {:else if unlockStage === 2}
            <UnlockBox
              title="Desbloquea tu mensaje"
              description="Mira un anuncio corto para escribir vuestra carta."
              busy={unlockBusy}
              onUnlock={() =>
                unlockNextStage(
                  3,
                  "unlock_message",
                )}
            />
          {:else}
            <WaitingBox text="Completa primero los pasos anteriores." />
          {/if}
        </div>

        <!-- =================================================
             4. CONTADOR
        ================================================== -->

        <div
          class:locked-card={!timerUnlocked}
          class="glass-card feature-card"
        >
          <div class="feature-heading">
            <div class="feature-icon">
              <Calendar size={20} />
            </div>

            <div>
              <span class="step-number">
                Paso 4
              </span>

              <h3>
                Tiempo juntos
              </h3>

              <p>
                Muestra cuánto tiempo lleva vuestra historia.
              </p>
            </div>

            {#if timerUnlocked}
              <div class="unlocked-badge">
                <CircleCheck size={14} />
                Desbloqueado
              </div>
            {/if}
          </div>

          {#if timerUnlocked}
            <div
              class="feature-content"
              transition:slide
            >
              <div class="extra-option">
                <label class="custom-check-wrapper">
                  <input
                    type="checkbox"
                    checked={people[0]?.showTimer || false}
                    on:change={(e) =>
                      handleDataUpdate(
                        "showTimer",
                        e.currentTarget.checked,
                      )}
                  />

                  <div class="custom-check-box">
                    <Check
                      size={16}
                      strokeWidth={4}
                    />
                  </div>

                  <div class="text-info">
                    <strong>
                      Activar contador de tiempo juntos
                    </strong>

                    <span>
                      Mostraremos años, meses, días y tiempo
                      desde vuestra fecha especial.
                    </span>
                  </div>
                </label>

                {#if people[0]?.showTimer}
                  <div
                    class="conditional-input"
                    transition:slide
                  >
                    <label>
                      <Calendar size={16} />

                      Fecha de inicio de la relación
                    </label>

                    <input
                      type="date"
                      value={people[0]?.startDate || ""}
                      on:change={(e) =>
                        handleDataUpdate(
                          "startDate",
                          e.currentTarget.value,
                        )}
                    />
                  </div>
                {/if}
              </div>
            </div>
          {:else if unlockStage === 3}
            <UnlockBox
              title="Desbloquea vuestro contador"
              description="Mira un anuncio corto para añadir el contador de tiempo juntos."
              busy={unlockBusy}
              onUnlock={() =>
                unlockNextStage(
                  4,
                  "unlock_timer",
                )}
            />
          {:else}
            <WaitingBox text="Completa primero los pasos anteriores." />
          {/if}
        </div>

        <!-- =================================================
             5. MÚSICA
        ================================================== -->

        <div
          class:locked-card={!musicUnlocked}
          class="glass-card feature-card"
        >
          <div class="feature-heading">
            <div class="feature-icon">
              <Music size={20} />
            </div>

            <div>
              <span class="step-number">
                Paso 5
              </span>

              <h3>
                Vuestra canción
              </h3>

              <p>
                Haz que vuestra canción suene al abrir el regalo.
              </p>
            </div>

            {#if musicUnlocked}
              <div class="unlocked-badge">
                <CircleCheck size={14} />
                Desbloqueado
              </div>
            {/if}
          </div>

          {#if musicUnlocked}
            <div
              class="feature-content"
              transition:slide
            >
              <div class="extra-option">
                <label class="custom-check-wrapper">
                  <input
                    type="checkbox"
                    checked={people[0]?.hasMusic || false}
                    on:change={(e) =>
                      handleDataUpdate(
                        "hasMusic",
                        e.currentTarget.checked,
                      )}
                  />

                  <div class="custom-check-box">
                    <Check
                      size={16}
                      strokeWidth={4}
                    />
                  </div>

                  <div class="text-info">
                    <strong>
                      Añadir nuestra canción especial
                    </strong>

                    <span>
                      Busca una canción de YouTube para
                      acompañar vuestra sorpresa.
                    </span>
                  </div>
                </label>

                {#if people[0]?.hasMusic}
                  <div
                    class="conditional-input"
                    transition:slide
                  >
                    <label>
                      <Music size={16} />

                      Nombre de la canción
                    </label>

                    <input
                      type="text"
                      placeholder="Ej.: Nuestra canción"
                      value={people[0]?.musicName || ""}
                      on:input={(e) => {
                        youtubeQuery =
                          e.currentTarget.value;

                        handleDataUpdate(
                          "musicName",
                          e.currentTarget.value,
                        );
                      }}
                    />
                  </div>

                  <div
                    class="conditional-input"
                    transition:slide
                  >
                    <label>
                      <Youtube size={16} />

                      Buscar canción en YouTube
                    </label>

                    <p class="conditional-description">
                      Escribe el nombre de la canción
                      y selecciona el resultado correcto.
                    </p>

                    <div class="youtube-search-row">
                      <input
                        type="text"
                        placeholder="Escribe el nombre de la canción"
                        bind:value={youtubeQuery}
                        on:keydown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();

                            searchYoutubeMusic();
                          }
                        }}
                      />

                      <button
                        type="button"
                        class="youtube-search-btn"
                        on:click={searchYoutubeMusic}
                        disabled={isSearchingMusic}
                      >
                        {#if isSearchingMusic}
                          <LoaderCircle
                            size={16}
                            class="spin"
                          />

                          Buscando...
                        {:else}
                          <Youtube size={16} />

                          Buscar
                        {/if}
                      </button>
                    </div>

                    {#if youtubeError}
                      <p class="youtube-error">
                        {youtubeError}
                      </p>
                    {/if}

                    {#if youtubeResults.length > 0}
                      <div class="youtube-results">
                        {#each youtubeResults as video}
                          <button
                            type="button"
                            class="youtube-result"
                            on:click={() =>
                              selectYoutubeMusic(
                                video,
                              )}
                          >
                            <img
                              src={video.thumbnail}
                              alt={video.title}
                            />

                            <div class="youtube-result-copy">
                              <strong>
                                {video.title}
                              </strong>

                              <span>
                                {video.channel}
                              </span>
                            </div>

                            <ChevronRight size={17} />
                          </button>
                        {/each}
                      </div>
                    {/if}
                  </div>

                  <div
                    class="conditional-input"
                    transition:slide
                  >
                    <label>
                      <Youtube size={16} />

                      Enlace de YouTube
                    </label>

                    <input
                      type="url"
                      placeholder="Pega aquí el enlace..."
                      value={people[0]?.musicUrl || ""}
                      on:input={(e) =>
                        handleDataUpdate(
                          "musicUrl",
                          e.currentTarget.value,
                        )}
                    />

                    <span class="field-help small">
                      Si eliges una canción arriba,
                      este campo se completa automáticamente.
                    </span>
                  </div>
                {/if}
              </div>
            </div>
          {:else if unlockStage === 4}
            <UnlockBox
              title="Desbloquea vuestra canción"
              description="Mira un anuncio corto para añadir música a vuestra sorpresa."
              busy={unlockBusy}
              onUnlock={() =>
                unlockNextStage(
                  5,
                  "unlock_music",
                )}
            />
          {:else}
            <WaitingBox text="Completa primero los pasos anteriores." />
          {/if}
        </div>

        <!-- =================================================
             EMAIL — NÃO TEM ANÚNCIO
        ================================================== -->

        <div class="glass-card customer-section">
          <div class="feature-heading simple">
            <div class="feature-icon">
              <Mail size={20} />
            </div>

            <div>
              <span class="step-number">
                Tu acceso
              </span>

              <h3>
                Correo electrónico
              </h3>

              <p>
                Te servirá para encontrar tus sobres más adelante.
              </p>
            </div>

            <span class="free-badge">
              Sin anuncio
            </span>
          </div>

          <div class="form-group customer-email-group">
            <label for="customer-email">
              Tu correo electrónico
            </label>

            <div class="email-input-wrapper">
              <Mail
                size={18}
                class="email-icon"
              />

              <input
                id="customer-email"
                type="email"
                bind:value={customerData.email}
                placeholder="tu@email.com"
                autocomplete="email"
                required
              />
            </div>
          </div>
        </div>

        <!-- =================================================
             FINAL
        ================================================== -->

        <div
          class:ready={musicUnlocked}
          class="final-card"
        >
          <div class="final-icon">
            <Gift size={27} />
          </div>

          <div class="final-copy">
            <span>
              Último paso
            </span>

            <h3>
              Genera tu regalo 💌
            </h3>

            <p>
              Mira un último anuncio para crear tu
              Sobre del Amor y generar tu enlace.
            </p>
          </div>

          {#if musicUnlocked}
            <button
              type="button"
              class="btn-generate"
              on:click={handleGenerateClick}
              disabled={unlockBusy}
            >
              {#if unlockBusy}
                <LoaderCircle
                  size={19}
                  class="spin"
                />

                Preparando...
              {:else}
                <PlayCircle size={19} />

                Ver anuncio y generar mi enlace

                <ChevronRight size={18} />
              {/if}
            </button>
          {:else}
            <div class="final-locked">
              <Lock size={16} />

              Completa los pasos anteriores
            </div>
          {/if}

          <small>
            No se realizará ningún cobro.
          </small>
        </div>
      </div>

      <!-- ===================================================
           SIDEBAR
      ==================================================== -->

      <aside class="summary-section">
        <div class="summary-card">
          <div class="envelope-edge"></div>

          <div class="summary-icon">
            <Heart
              size={20}
              fill="currentColor"
            />
          </div>

          <span class="summary-eyebrow">
            Tu regalo
          </span>

          <h3>
            Sobre del Amor
          </h3>

          <p class="summary-intro">
            Personaliza tu sorpresa paso a paso.
            Los anuncios ayudan a mantener el servicio gratuito.
          </p>

          <div class="summary-progress-list">
            <div class:complete={titleUnlocked}>
              {#if titleUnlocked}
                <Check size={15} />
              {:else}
                <Lock size={14} />
              {/if}

              <span>
                Título personalizado
              </span>
            </div>

            <div class:complete={photosUnlocked}>
              {#if photosUnlocked}
                <Check size={15} />
              {:else}
                <Lock size={14} />
              {/if}

              <span>
                Hasta 3 fotos
              </span>
            </div>

            <div class:complete={messageUnlocked}>
              {#if messageUnlocked}
                <Check size={15} />
              {:else}
                <Lock size={14} />
              {/if}

              <span>
                Mensaje romántico
              </span>
            </div>

            <div class:complete={timerUnlocked}>
              {#if timerUnlocked}
                <Check size={15} />
              {:else}
                <Lock size={14} />
              {/if}

              <span>
                Contador de tiempo
              </span>
            </div>

            <div class:complete={musicUnlocked}>
              {#if musicUnlocked}
                <Check size={15} />
              {:else}
                <Lock size={14} />
              {/if}

              <span>
                Canción especial
              </span>
            </div>
          </div>

          <div class="summary-divider"></div>

          <div class="free-summary">
            <span>Precio</span>

            <strong>
              GRATIS
            </strong>
          </div>

          <div class="ad-supported">
            <PlayCircle size={15} />

            <span>
              Financiado con anuncios
            </span>
          </div>

          <div class="summary-note">
            <Sparkles size={15} />

            <span>
              Solo desbloqueas lo que quieres crear.
              Tu progreso se guarda automáticamente.
            </span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</div>

<!-- =========================================================
     COMPONENTES LOCAÍS
========================================================= -->
<!-- 
{#await UnlockBox(
  title: string,
  description: string,
  busy: boolean,
  onUnlock: () => void,
)}
  <div class="unlock-box">
    <div class="unlock-box-icon">
      <PlayCircle size={23} />
    </div>

    <div class="unlock-box-copy">
      <span>
        Desbloqueo gratuito
      </span>

      <strong>
        {title}
      </strong>

      <p>
        {description}
      </p>
    </div>

    <button
      type="button"
      class="watch-ad-btn"
      on:click={onUnlock}
      disabled={busy}
    >
      {#if busy}
        <LoaderCircle
          size={16}
          class="spin"
        />

        Cargando...
      {:else}
        <PlayCircle size={16} />

        Ver anuncio
      {/if}
    </button>
  </div>
{/snippet} -->
<!-- 
{#snippet WaitingBox(text: string)}
  <div class="waiting-box">
    <Lock size={18} />

    <span>
      {text}
    </span>
  </div>
{/snippet} -->

<style>
  @import url("https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&display=swap");

  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
  }

  :root {
    --love: #f43f61;
    --love-dark: #c9184a;
    --love-soft: #fff0f4;
    --deep: #43131d;
    --soft: #8c6770;
    --border: #f0dce1;
    --green: #23865d;
  }

  .step-customer {
    position: relative;
    z-index: 2;

    min-height: 100vh;

    padding: 46px 0 80px;

    background:
      radial-gradient(
        circle at 10% 0%,
        rgba(255, 220, 228, 0.4),
        transparent 34%
      ),
      radial-gradient(
        circle at 90% 40%,
        rgba(255, 231, 237, 0.45),
        transparent 30%
      ),
      #fffafb;

    font-family: "Inter", sans-serif;
  }

  .container {
    width: 100%;
    max-width: 1180px;

    margin: 0 auto;
    padding: 0 20px;
  }

  /* BACKGROUND */

  .love-bg-decoration {
    position: fixed;
    inset: 0;

    z-index: 1;

    overflow: hidden;

    pointer-events: none;
  }

  .floating-heart {
    position: absolute;

    color: #f7cbd5;

    font-size: 2rem;

    opacity: 0.25;

    animation:
      float-heart 8s
      infinite ease-in-out;
  }

  .h1 {
    top: 9%;
    left: 4%;
  }

  .h2 {
    top: 72%;
    right: 4%;

    animation-delay: 2s;
  }

  .h3 {
    top: 42%;
    right: 8%;

    animation-delay: 4s;
  }

  @keyframes float-heart {
    0%,
    100% {
      transform:
        translateY(0)
        rotate(0);
    }

    50% {
      transform:
        translateY(-22px)
        rotate(12deg);
    }
  }

  /* HEADER */

  .section-header {
    display: flex;

    align-items: center;

    gap: 19px;

    max-width: 760px;

    margin-bottom: 27px;
  }

  .header-icon-box {
    position: relative;

    display: grid;
    place-items: center;

    width: 66px;
    height: 66px;

    flex: 0 0 66px;

    border-radius: 20px;

    background:
      linear-gradient(
        135deg,
        #ff5b78,
        #cb1749
      );

    box-shadow:
      0 12px 28px
      rgba(201, 24, 74, 0.2);
  }

  .heart-badge {
    position: absolute;

    right: -5px;
    bottom: -5px;

    display: grid;
    place-items: center;

    width: 27px;
    height: 27px;

    border: 3px solid #fff;
    border-radius: 50%;

    background: #ff8ba1;
  }

  .header-texts {
    display: flex;
    flex-direction: column;

    gap: 5px;
  }

  .pre-title {
    color: var(--love);

    font-size: 0.68rem;
    font-weight: 800;

    letter-spacing: 0.11em;

    text-transform: uppercase;
  }

  .section-header h2 {
    margin: 0;

    color: var(--deep);

    font-family:
      "Great Vibes",
      cursive;

    font-size: clamp(
      2.7rem,
      6vw,
      4rem
    );

    font-weight: 400;

    line-height: 0.95;
  }

  .section-header p {
    max-width: 570px;

    margin: 3px 0 0;

    color: var(--soft);

    font-size: 0.83rem;

    line-height: 1.55;
  }

  /* PROGRESS */

  .unlock-progress-card {
    max-width: 760px;

    margin-bottom: 32px;
    padding: 18px 20px;

    border: 1px solid #eedde1;
    border-radius: 18px;

    background:
      rgba(255, 255, 255, 0.88);

    box-shadow:
      0 10px 30px
      rgba(80, 21, 36, 0.04);
  }

  .progress-top {
    display: flex;

    align-items: center;
    justify-content: space-between;

    gap: 15px;
  }

  .progress-top > div {
    display: flex;
    flex-direction: column;

    gap: 3px;
  }

  .progress-eyebrow {
    color: var(--love-dark);

    font-size: 0.61rem;
    font-weight: 800;

    letter-spacing: 0.08em;

    text-transform: uppercase;
  }

  .progress-top strong {
    color: #543039;

    font-size: 0.78rem;
  }

  .progress-percent {
    color: var(--love-dark);

    font-size: 0.75rem;
    font-weight: 800;
  }

  .progress-track {
    height: 7px;

    margin: 13px 0 11px;

    overflow: hidden;

    border-radius: 999px;

    background: #f3e7ea;
  }

  .progress-value {
    height: 100%;

    border-radius: inherit;

    background:
      linear-gradient(
        90deg,
        #ff6680,
        #c9184a
      );

    transition:
      width 0.4s ease;
  }

  .progress-steps {
    display: flex;

    justify-content: space-between;

    gap: 6px;
  }

  .progress-steps span {
    color: #aa8d94;

    font-size: 0.57rem;
    font-weight: 650;
  }

  .progress-steps span.done {
    color: #b9234d;
  }

  .global-unlock-error {
    max-width: 760px;

    margin: -17px 0 24px;
    padding: 11px 14px;

    border: 1px solid #fecaca;
    border-radius: 12px;

    background: #fff4f4;
    color: #b42318;

    font-size: 0.73rem;

    line-height: 1.45;
  }

  /* LAYOUT */

  .content-wrapper {
    display: grid;

    grid-template-columns:
      minmax(0, 1.75fr)
      minmax(290px, 0.85fr);

    align-items: start;

    gap: 34px;
  }

  .form-section,
  .summary-section {
    min-width: 0;
  }

  /* CARD */

  .glass-card {
    margin-bottom: 17px;
    padding: 25px;

    border: 1px solid
      rgba(227, 190, 200, 0.7);

    border-radius: 21px;

    background:
      rgba(255, 255, 255, 0.94);

    box-shadow:
      0 10px 32px
      rgba(67, 19, 29, 0.035);
  }

  .feature-card {
    transition:
      border-color 0.2s,
      box-shadow 0.2s,
      opacity 0.2s;
  }

  .feature-card.locked-card {
    background:
      rgba(255, 252, 253, 0.86);

    border-color: #eee3e6;
  }

  .feature-heading {
    display: grid;

    grid-template-columns:
      auto
      1fr
      auto;

    align-items: center;

    gap: 12px;
  }

  .feature-heading.simple {
    margin-bottom: 23px;
  }

  .feature-icon {
    display: grid;
    place-items: center;

    width: 42px;
    height: 42px;

    flex-shrink: 0;

    border-radius: 12px;

    background: #fff0f4;
    color: #d32955;
  }

  .feature-heading h3 {
    margin: 2px 0;

    color: #4a202b;

    font-size: 0.94rem;
    font-weight: 780;
  }

  .feature-heading p {
    margin: 0;

    color: #96757d;

    font-size: 0.69rem;

    line-height: 1.4;
  }

  .step-number {
    display: block;

    color: #c5365a;

    font-size: 0.57rem;
    font-weight: 800;

    letter-spacing: 0.08em;

    text-transform: uppercase;
  }

  .unlocked-badge,
  .free-badge {
    display: inline-flex;

    align-items: center;

    gap: 5px;

    padding: 5px 8px;

    border-radius: 999px;

    background: #effaf3;
    color: #278254;

    font-size: 0.57rem;
    font-weight: 750;

    white-space: nowrap;
  }

  .free-badge {
    background: #f3f0ff;
    color: #6f56b3;
  }

  .feature-content {
    margin-top: 24px;
    padding-top: 22px;

    border-top:
      1px solid #f2e6e9;
  }

  /* UNLOCK BOX */

  .unlock-box {
    display: grid;

    grid-template-columns:
      auto
      1fr
      auto;

    align-items: center;

    gap: 13px;

    margin-top: 21px;
    padding: 15px;

    border: 1px solid #eedce1;
    border-radius: 15px;

    background:
      linear-gradient(
        135deg,
        #fff8fa,
        #fff
      );
  }

  .unlock-box-icon {
    display: grid;
    place-items: center;

    width: 43px;
    height: 43px;

    border-radius: 50%;

    background: #fff0f4;
    color: #d52b56;
  }

  .unlock-box-copy {
    display: flex;
    flex-direction: column;

    gap: 2px;
  }

  .unlock-box-copy > span {
    color: #ce3157;

    font-size: 0.55rem;
    font-weight: 800;

    letter-spacing: 0.08em;

    text-transform: uppercase;
  }

  .unlock-box-copy strong {
    color: #522630;

    font-size: 0.77rem;
  }

  .unlock-box-copy p {
    margin: 1px 0 0;

    color: #97777f;

    font-size: 0.63rem;

    line-height: 1.4;
  }

  .watch-ad-btn {
    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    min-height: 39px;

    padding: 10px 13px;

    border: none;
    border-radius: 11px;

    background:
      linear-gradient(
        135deg,
        #f54b6b,
        #c9184a
      );

    color: white;

    font-family: inherit;

    font-size: 0.65rem;
    font-weight: 750;

    cursor: pointer;

    box-shadow:
      0 7px 17px
      rgba(201, 24, 74, 0.17);
  }

  .watch-ad-btn:disabled {
    opacity: 0.65;

    cursor: wait;
  }

  .waiting-box {
    display: flex;

    align-items: center;

    gap: 8px;

    margin-top: 20px;
    padding: 13px 14px;

    border-radius: 12px;

    background: #f8f5f6;
    color: #a78e94;

    font-size: 0.67rem;
    font-weight: 600;
  }

  /* INPUTS */

  .form-group {
    margin-bottom: 23px;
  }

  .form-group:last-child {
    margin-bottom: 0;
  }

  .form-group label,
  .conditional-input label {
    display: flex;

    align-items: center;

    gap: 7px;

    margin-bottom: 8px;

    color: #5d303b;

    font-size: 0.75rem;
    font-weight: 700;
  }

  input,
  textarea {
    width: 100%;

    padding: 14px 15px;

    border: 1.5px solid #eedde1;
    border-radius: 13px;

    outline: none;

    background: #fffefe;
    color: #45242d;

    font-family: inherit;

    font-size: 0.82rem;

    transition:
      border 0.2s,
      box-shadow 0.2s;
  }

  textarea {
    min-height: 150px;

    resize: vertical;

    line-height: 1.6;
  }

  input:focus,
  textarea:focus {
    border-color: #f05271;

    box-shadow:
      0 0 0 4px
      rgba(240, 82, 113, 0.08);
  }

  input::placeholder,
  textarea::placeholder {
    color: #b79ea4;
  }

  .field-help {
    display: block;

    margin: -2px 0 12px;

    color: #a2858c;

    font-size: 0.64rem;

    line-height: 1.45;
  }

  .field-help.small {
    margin: 7px 0 0;
  }

  /* PHOTOS */

  .photo-grid {
    display: grid;

    grid-template-columns:
      repeat(
        3,
        minmax(0, 1fr)
      );

    gap: 10px;
  }

  .photo-slot {
    position: relative;

    aspect-ratio: 1;

    overflow: hidden;

    border:
      1.5px dashed #eab7c4;

    border-radius: 16px;

    background: #fffafb;
  }

  .upload-label {
    display: flex;
    flex-direction: column;

    align-items: center;
    justify-content: center;

    width: 100%;
    height: 100%;
    min-height: 130px;

    gap: 5px;

    padding: 12px;

    color: #c33a5e;

    text-align: center;

    cursor: pointer;
  }

  .upload-label strong {
    color: #693944;

    font-size: 0.67rem;
  }

  .upload-label span {
    color: #ad9097;

    font-size: 0.54rem;
  }

  .upload-label input {
    display: none;
  }

  .photo-preview {
    position: relative;

    width: 100%;
    height: 100%;
  }

  .photo-preview img {
    display: block;

    width: 100%;
    height: 100%;

    object-fit: cover;
  }

  .remove-btn {
    position: absolute;

    top: 7px;
    right: 7px;

    display: grid;
    place-items: center;

    width: 29px;
    height: 29px;

    padding: 0;

    border:
      2px solid rgba(
        255,
        255,
        255,
        0.8
      );

    border-radius: 50%;

    background:
      rgba(
        138,
        23,
        53,
        0.88
      );

    color: #fff;

    cursor: pointer;
  }

  /* MESSAGE */

  .message-bottom {
    display: flex;

    justify-content: space-between;

    gap: 10px;

    margin-top: 7px;

    color: #a48990;

    font-size: 0.6rem;
  }

  .message-counter {
    flex-shrink: 0;

    color: #b65a72;

    font-weight: 700;
  }

  .preset-area {
    margin: 4px 0 27px;
    padding-top: 23px;

    border-top:
      1px solid #f1e3e7;
  }

  .preset-heading {
    margin-bottom: 15px;
  }

  .preset-eyebrow {
    display: inline-flex;

    align-items: center;

    gap: 5px;

    margin-bottom: 5px;

    color: #bf2850;

    font-size: 0.6rem;
    font-weight: 800;

    letter-spacing: 0.07em;

    text-transform: uppercase;
  }

  .preset-heading h4 {
    margin: 0;

    color: #552730;

    font-size: 0.88rem;
  }

  .preset-heading p {
    margin: 5px 0 0;

    color: #96767e;

    font-size: 0.66rem;
  }

  .preset-messages {
    display: grid;

    grid-template-columns:
      repeat(
        2,
        minmax(0, 1fr)
      );

    gap: 10px;
  }

  .preset-card {
    display: flex;
    flex-direction: column;

    min-width: 0;

    padding: 14px;

    border: 1px solid #eedce1;
    border-radius: 15px;

    background: #fffafb;
  }

  .preset-card-top {
    display: flex;

    align-items: center;

    gap: 7px;
  }

  .preset-icon {
    display: grid;
    place-items: center;

    width: 28px;
    height: 28px;

    flex: 0 0 28px;

    border-radius: 8px;

    background: #fff0f4;
    color: #d62e58;
  }

  .preset-card-top strong {
    color: #592b35;

    font-size: 0.68rem;
  }

  .preset-card > p {
    display: -webkit-box;

    overflow: hidden;

    margin: 10px 0 13px;

    color: #866970;

    font-family:
      "Poppins",
      sans-serif;

    font-size: 0.62rem;

    line-height: 1.55;

    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
  }

  .use-message-btn {
    width: 100%;

    margin-top: auto;
    padding: 9px;

    border: 1px solid #efc9d3;
    border-radius: 9px;

    background: #fff2f5;
    color: #c3234d;

    font-family: inherit;

    font-size: 0.61rem;
    font-weight: 750;

    cursor: pointer;
  }

  /* OPTIONS */

  .custom-check-wrapper {
    display: flex;

    align-items: center;

    gap: 12px;

    cursor: pointer;
  }

  .custom-check-wrapper > input {
    display: none;
  }

  .custom-check-box {
    display: flex;

    align-items: center;
    justify-content: center;

    width: 24px;
    height: 24px;

    flex: 0 0 24px;

    border:
      2px solid #ebc3cd;

    border-radius: 7px;

    background: #fff;
    color: transparent;

    transition: 0.2s;
  }

  .custom-check-wrapper input:checked +
    .custom-check-box {
    border-color: var(--love);

    background: var(--love);
    color: #fff;
  }

  .text-info {
    display: flex;
    flex-direction: column;

    gap: 3px;
  }

  .text-info strong {
    color: #512832;

    font-size: 0.79rem;
  }

  .text-info span {
    color: #93747c;

    font-size: 0.67rem;

    line-height: 1.4;
  }

  .conditional-input {
    margin-top: 16px;
    padding: 15px;

    border: 1px solid #efdee2;
    border-radius: 14px;

    background: #fffafb;
  }

  .conditional-description {
    margin: -2px 0 11px;

    color: #987a81;

    font-size: 0.63rem;
  }

  /* YOUTUBE */

  .youtube-search-row {
    display: flex;

    gap: 8px;
  }

  .youtube-search-row input {
    min-width: 0;

    flex: 1;
  }

  .youtube-search-btn {
    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    min-width: 105px;

    padding: 0 14px;

    border: none;
    border-radius: 12px;

    background:
      linear-gradient(
        135deg,
        #f54c6c,
        #c9184a
      );

    color: white;

    font-family: inherit;

    font-size: 0.68rem;
    font-weight: 750;

    cursor: pointer;
  }

  .youtube-search-btn:disabled {
    opacity: 0.65;
  }

  .youtube-error {
    margin: 9px 0 0;

    color: #b42318;

    font-size: 0.65rem;
  }

  .youtube-results {
    display: flex;
    flex-direction: column;

    gap: 7px;

    max-height: 290px;

    margin-top: 12px;

    overflow-y: auto;
  }

  .youtube-result {
    display: flex;

    align-items: center;

    gap: 9px;

    width: 100%;

    padding: 8px;

    border: 1px solid #eedfe2;
    border-radius: 12px;

    background: #fff;
    color: inherit;

    text-align: left;

    cursor: pointer;
  }

  .youtube-result img {
    width: 50px;
    height: 50px;

    flex: 0 0 50px;

    border-radius: 9px;

    object-fit: cover;
  }

  .youtube-result-copy {
    display: flex;
    flex: 1;
    flex-direction: column;

    min-width: 0;

    gap: 2px;
  }

  .youtube-result-copy strong,
  .youtube-result-copy span {
    overflow: hidden;

    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .youtube-result-copy strong {
    color: #522a33;

    font-size: 0.7rem;
  }

  .youtube-result-copy span {
    color: #9c7f86;

    font-size: 0.6rem;
  }

  /* EMAIL */

  .email-input-wrapper {
    position: relative;
  }

  .email-input-wrapper :global(.email-icon) {
    position: absolute;

    top: 50%;
    left: 14px;

    transform:
      translateY(-50%);

    color: #ae7886;

    pointer-events: none;
  }

  .email-input-wrapper input {
    padding-left: 42px;
  }

  /* FINAL */

  .final-card {
    display: flex;
    flex-direction: column;

    align-items: center;

    margin-top: 20px;
    padding: 27px 24px;

    border:
      1px solid #eadde0;

    border-radius: 22px;

    background: #fff;

    text-align: center;

    box-shadow:
      0 14px 36px
      rgba(66, 20, 31, 0.045);
  }

  .final-card.ready {
    border-color: #efbcc8;

    background:
      linear-gradient(
        145deg,
        #fff,
        #fff8fa
      );
  }

  .final-icon {
    display: grid;
    place-items: center;

    width: 55px;
    height: 55px;

    margin-bottom: 12px;

    border-radius: 17px;

    background: #fff0f4;
    color: #d42d57;
  }

  .final-copy > span {
    color: #c92e55;

    font-size: 0.59rem;
    font-weight: 800;

    letter-spacing: 0.09em;

    text-transform: uppercase;
  }

  .final-copy h3 {
    margin: 5px 0;

    color: #4a202b;

    font-size: 1.16rem;
  }

  .final-copy p {
    max-width: 450px;

    margin: 0 auto 18px;

    color: #92737b;

    font-size: 0.72rem;

    line-height: 1.5;
  }

  .btn-generate {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 8px;

    width: 100%;
    max-width: 470px;

    min-height: 55px;

    padding: 14px 18px;

    border: none;
    border-radius: 14px;

    background:
      linear-gradient(
        135deg,
        #ff4d6d,
        #c9184a
      );

    color: white;

    font-family: inherit;

    font-size: 0.78rem;
    font-weight: 800;

    cursor: pointer;

    box-shadow:
      0 11px 28px
      rgba(201, 24, 74, 0.23);
  }

  .btn-generate:disabled {
    opacity: 0.7;
  }

  .final-card small {
    margin-top: 9px;

    color: #aa8e95;

    font-size: 0.58rem;
  }

  .final-locked {
    display: flex;

    align-items: center;

    gap: 6px;

    padding: 11px 14px;

    border-radius: 10px;

    background: #f5f2f3;
    color: #9e858b;

    font-size: 0.67rem;
    font-weight: 650;
  }

  /* SIDEBAR */

  .summary-section {
    position: sticky;

    top: 25px;
  }

  .summary-card {
    position: relative;

    overflow: hidden;

    padding: 38px 27px 27px;

    border: 1px solid #eedfe3;
    border-radius: 23px;

    background: #fff;

    box-shadow:
      0 18px 46px
      rgba(74, 14, 14, 0.055);
  }

  .envelope-edge {
    position: absolute;

    top: 0;
    right: 0;
    left: 0;

    height: 8px;

    background:
      repeating-linear-gradient(
        -45deg,
        #ff6681,
        #ff6681 11px,
        #fff 11px,
        #fff 22px
      );
  }

  .summary-icon {
    display: grid;
    place-items: center;

    width: 42px;
    height: 42px;

    margin: 0 auto 10px;

    border-radius: 12px;

    background: #fff0f4;
    color: #d42d58;
  }

  .summary-eyebrow {
    display: block;

    color: #c22951;

    font-size: 0.58rem;
    font-weight: 800;

    letter-spacing: 0.09em;

    text-align: center;
    text-transform: uppercase;
  }

  .summary-card h3 {
    margin: 4px 0 8px;

    color: #4b222c;

    font-size: 1.05rem;

    text-align: center;
  }

  .summary-intro {
    margin: 0 0 20px;

    color: #91737b;

    font-size: 0.66rem;

    line-height: 1.5;

    text-align: center;
  }

  .summary-progress-list {
    display: flex;
    flex-direction: column;

    gap: 7px;
  }

  .summary-progress-list > div {
    display: flex;

    align-items: center;

    gap: 8px;

    min-height: 36px;

    padding: 9px 10px;

    border-radius: 10px;

    background: #f8f5f6;
    color: #a28b91;

    font-size: 0.66rem;
    font-weight: 650;
  }

  .summary-progress-list > div.complete {
    background: #f0faf4;
    color: #347455;
  }

  .summary-divider {
    height: 1px;

    margin: 20px 0;

    background: #efe3e6;
  }

  .free-summary {
    display: flex;

    align-items: center;
    justify-content: space-between;
  }

  .free-summary span {
    color: #8f737a;

    font-size: 0.7rem;
  }

  .free-summary strong {
    color: #268457;

    font-size: 1.3rem;
    font-weight: 800;
  }

  .ad-supported {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    margin-top: 13px;
    padding: 10px;

    border-radius: 11px;

    background: #fff5f7;
    color: #bc3155;

    font-size: 0.64rem;
    font-weight: 700;
  }

  .summary-note {
    display: flex;

    align-items: flex-start;

    gap: 7px;

    margin-top: 12px;
    padding: 11px;

    border-radius: 11px;

    background: #fffafb;
    color: #987780;

    font-size: 0.6rem;

    line-height: 1.45;
  }

  .summary-note :global(svg) {
    flex: 0 0 auto;

    color: #cf3b60;
  }

  /* SPINNER */

  :global(.spin) {
    animation:
      spin 0.8s linear
      infinite;
  }

  @keyframes spin {
    to {
      transform:
        rotate(360deg);
    }
  }

  /* TABLET */

  @media (
    max-width: 1024px
  ) {
    .content-wrapper {
      grid-template-columns: 1fr;
    }

    .summary-section {
      position: static;
    }

    .summary-card {
      max-width: 650px;

      margin: 0 auto;
    }
  }

  /* MOBILE */

  @media (
    max-width: 650px
  ) {
    .step-customer {
      padding:
        26px 0 55px;
    }

    .container {
      padding: 0 12px;
    }

    .section-header {
      flex-direction: column;

      gap: 13px;

      margin-bottom: 23px;

      text-align: center;
    }

    .header-icon-box {
      width: 58px;
      height: 58px;

      flex-basis: 58px;

      border-radius: 17px;
    }

    .section-header h2 {
      font-size: 3rem;
    }

    .section-header p {
      max-width: 360px;

      font-size: 0.76rem;
    }

    .unlock-progress-card {
      padding: 16px 14px;
    }

    .progress-steps span {
      font-size: 0.49rem;
    }

    .glass-card {
      margin-bottom: 14px;
      padding: 19px 15px;

      border-radius: 18px;
    }

    .feature-heading {
      grid-template-columns:
        auto
        1fr;
    }

    .unlocked-badge,
    .free-badge {
      grid-column: 1 / -1;

      justify-self: start;

      margin-left: 54px;
    }

    .feature-icon {
      width: 41px;
      height: 41px;
    }

    .feature-heading h3 {
      font-size: 0.87rem;
    }

    .feature-heading p {
      font-size: 0.64rem;
    }

    .feature-content {
      margin-top: 19px;
      padding-top: 18px;
    }

    .unlock-box {
      grid-template-columns:
        auto
        1fr;

      padding: 13px;
    }

    .watch-ad-btn {
      grid-column: 1 / -1;

      width: 100%;

      min-height: 44px;
    }

    .photo-grid {
      grid-template-columns:
        repeat(
          2,
          minmax(0, 1fr)
        );

      gap: 8px;
    }

    .photo-slot:last-child {
      grid-column: 1 / -1;

      width: 50%;

      justify-self: center;
    }

    .upload-label {
      min-height: 110px;
    }

    .preset-messages {
      grid-template-columns: 1fr;
    }

    .youtube-search-row {
      flex-direction: column;
    }

    .youtube-search-btn {
      min-height: 45px;
    }

    .final-card {
      padding: 23px 15px;
    }

    .btn-generate {
      min-height: 53px;

      padding: 13px;

      font-size: 0.72rem;
    }
  }

  @media (
    max-width: 380px
  ) {
    .progress-steps {
      display: none;
    }

    .section-header h2 {
      font-size: 2.7rem;
    }

    .glass-card {
      padding: 17px 13px;
    }

    .unlocked-badge,
    .free-badge {
      margin-left: 0;
    }
  }
</style>