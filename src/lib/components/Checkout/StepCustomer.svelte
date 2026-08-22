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

  const DRAFT_STORAGE_KEY = "envelope-do-amor-draft";

  /* ===============================
     CLIENTE
  =============================== */

  let customerData = {
    name: "",
    whatsapp: "",
    email: "",
  };

  let unlockStage = 0;
  let unlockBusy = false;
  let unlockError = "";
  let videoFinished = false;

  /* ===============================
     YOUTUBE
  =============================== */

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

  /* ===============================
     MENSAJES PREDEFINIDOS
  =============================== */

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

  /* ===============================
     STORE
  =============================== */

  $: ({ selectedProduct, people, totalAmount, selectedExtras } =
    $checkoutStore);

  /* ===============================
     HELPERS
  =============================== */

  function handleDataUpdate(field: string, value: any) {
    updatePersonData(0, {
      [field]: value,
    });
  }

  function usePresetMessage(message: string) {
    handleDataUpdate("message", message);
  }

  function handlePhotoUpload(index: number, e: Event) {
    const target = e.target as HTMLInputElement;

    if (target.files && target.files[0]) {
      const reader = new FileReader();

      reader.onload = (event) => {
        const currentPhotos = [...(people[0]?.photos || [null, null, null])];

        currentPhotos[index] = event.target?.result as string;

        handleDataUpdate("photos", currentPhotos);
      };

      reader.readAsDataURL(target.files[0]);
    }
  }

  function removePhoto(index: number) {
    const currentPhotos = [...(people[0]?.photos || [null, null, null])];

    currentPhotos[index] = "";

    handleDataUpdate("photos", currentPhotos);
  }

  function onlyNumbers(value: string) {
    return value.replace(/\D/g, "");
  }

  /* ===============================
     YOUTUBE
  =============================== */

  async function searchYoutubeMusic() {
    const query = youtubeQuery.trim();

    if (!query) {
      youtubeResults = [];

      youtubeError = "Escribe el nombre de una canción para buscar.";

      return;
    }

    isSearchingMusic = true;

    youtubeError = "";

    try {
      const response = await fetch(
        `/api/youtube/search?q=${encodeURIComponent(query)}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "No pudimos buscar canciones en YouTube.",
        );
      }

      youtubeResults = (data.items || []).map((item: any) => ({
        id: item.id || "",

        title: item.title || "Canción sin título",

        channel: item.channel || "YouTube",

        thumbnail:
          item.thumbnail ||
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80",

        url: item.url || "",
      }));

      if (!youtubeResults.length) {
        youtubeError = "No encontramos ninguna canción con esa búsqueda.";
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

  function selectYoutubeMusic(video: {
    id: string;
    title: string;
    url: string;
  }) {
    handleDataUpdate("musicUrl", video.url);

    handleDataUpdate("musicName", video.title);

    youtubeQuery = video.title;

    youtubeResults = [];

    youtubeError = "";
  }

  /* ===============================
     DRAFT
  =============================== */

  function saveDraftToLocalStorage() {
    if (typeof window === "undefined") {
      return;
    }

    const payload = {
      selectedProductId: selectedProduct?.id ?? null,

      selectedProductHotmartCheckoutId:
        selectedProduct?.hotmartCheckoutUrl ?? null,

      person: people[0] ?? null,

      extras: selectedExtras,

      totalAmount,

      customerData,

      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
  }

  function restoreDraftFromLocalStorage() {
    if (typeof window === "undefined") {
      return;
    }

    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);

    if (!raw) return;

    try {
      const draft = JSON.parse(raw);

      if (draft.selectedProductId) {
        const product = products.find(
          (item) => item.id === draft.selectedProductId,
        );

        if (product) {
          selectProduct(product);
        }
      }

      if (draft.person) {
        updatePersonData(0, draft.person);
      }

      if (draft.customerData) {
        customerData = {
          ...customerData,
          ...draft.customerData,
        };
      }

      if (Array.isArray(draft.extras)) {
        checkoutStore.update((state) => ({
          ...state,

          selectedExtras: state.selectedExtras.map((extra) => {
            const saved = draft.extras.find(
              (item: any) => item.id === extra.id,
            );

            return saved
              ? {
                  ...extra,

                  selected: Boolean(saved.selected),
                }
              : extra;
          }),
        }));
      }
    } catch (error) {
      console.error("No se pudo restaurar el borrador:", error);
    }
  }

  onMount(() => {
    restoreDraftFromLocalStorage();
  });

  $: if (
    selectedProduct ||
    people.length ||
    selectedExtras.length ||
    totalAmount > 0 ||
    customerData.email
  ) {
    saveDraftToLocalStorage();
  }

  /* ===============================
     SUPABASE
  =============================== */

  async function saveEnvelopeToSupabase(payload: Record<string, unknown>) {
    const response = await fetch("/api/supabase/save", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || "No se pudo guardar el sobre.");
    }

    return data;
  }

  /* ===============================
     SUBMIT
  =============================== */

  async function handleCheckoutClick() {
    if (unlockStage < 4) {
      if (!videoFinished) {
        unlockError = "Termina el video para desbloquear esta etapa.";
        return;
      }

      unlockStage += 1;
      videoFinished = false;
      return;
    }

    await handleSubmit();
  }

  async function handleSubmit() {
    const p = people[0];

    if (!customerData.email.trim()) {
      alert("Ingresa el correo que utilizarás para acceder a tu sobre.");

      return;
    }

    if (!p?.title || !p?.message || !p?.sender) {
      alert("Completa el título, el mensaje y la firma antes de continuar.");

      return;
    }

    if (p.hasMusic) {
      if (!p.musicUrl || p.musicUrl.trim() === "") {
        alert("Selecciona una canción o ingresa un enlace de YouTube.");

        return;
      }

      if (!p.musicUrl.startsWith("https://")) {
        alert("Ingresa un enlace válido de YouTube.");

        return;
      }

      if (
        !p.musicUrl.includes("youtube.com") &&
        !p.musicUrl.includes("youtu.be")
      ) {
        alert("El enlace debe pertenecer a YouTube.");

        return;
      }
    }

    const payload = {
      hotmart_checkout_id:
        selectedProduct?.hotmartCheckoutUrl || selectedProduct?.id || null,

      plan_id: selectedProduct?.id || null,

      plan_name: selectedProduct?.name || null,

      total_amount: Number(totalAmount || 0),

      customer: {
        name: customerData.name.trim() || null,

        email: customerData.email.trim().toLowerCase(),

        whatsapp: customerData.whatsapp
          ? onlyNumbers(customerData.whatsapp)
          : null,
      },

      title: p?.title || "",

      message: p?.message || "",

      sender: p?.sender || "",

      show_timer: Boolean(p?.showTimer),

      start_date: p?.startDate || null,

      has_music: Boolean(p?.hasMusic),

      music_name: p?.musicName || null,

      music_url: p?.musicUrl || null,

      photos: Array.isArray(p?.photos) ? p.photos.filter(Boolean) : [],

      created_at: new Date().toISOString(),
    };

    track("initiate_checkout", {
      value: totalAmount,

      currency: "USD",
    });

    try {
      const saved = await saveEnvelopeToSupabase(payload);

      saveDraftToLocalStorage();

      localStorage.setItem(
        "envelope-customer-email",
        customerData.email.trim().toLowerCase(),
      );
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      alert("Tu sobre está listo. Guarda el enlace que aparecerá en tu cuenta.");
      onNext();
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "No pudimos continuar al pago.",
      );
    }
  }
</script>

<!-- ===============================
     DECORAÇÃO
=============================== -->

<div class="love-bg-decoration">
  <div class="floating-heart h1">❤</div>

  <div class="floating-heart h2">❤</div>

  <div class="floating-heart h3">❤</div>
</div>

<!-- ===============================
     PAGE
=============================== -->

<div class="step-customer">
  <div class="container">
    <div class="content-wrapper">
      <!-- =========================
           FORM
      ========================== -->

      <div class="form-section">
        <!-- HEADER -->

        <div class="section-header">
          <div class="header-icon-box">
            <Mail size={32} color="white" strokeWidth={1.5} />

            <div class="heart-badge">
              <Heart size={14} fill="white" />
            </div>
          </div>

          <div class="header-texts">
            <span class="pre-title"> Personaliza tu regalo </span>

            <h2>Tu Sobre del Amor</h2>

            <p>Convierte su historia en una experiencia digital inolvidable.</p>
          </div>
        </div>

        <!-- =========================
             FOTOS
        ========================== -->

          <fieldset class="unlock-fieldset" disabled={unlockStage < 1}>
          <div class="glass-card person-form">
          <h3 class="romantic-title">
            <ImageIcon size={22} />

            Fotos y título
          </h3>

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
              on:input={(e) => handleDataUpdate("title", e.currentTarget.value)}
            />
          </div>

          <div class="form-group">
            <label> Selecciona hasta 3 fotos especiales </label>

            <span class="field-help">
              Elige recuerdos que representen momentos importantes de su
              historia.
            </span>

            <div class="photo-grid">
              {#each Array(3) as _, i}
                <div class="photo-slot">
                  {#if people[0]?.photos?.[i]}
                    <div class="photo-preview" in:fade>
                      <img src={people[0].photos[i]} alt={`Foto ${i + 1}`} />

                      <button
                        type="button"
                        class="remove-btn"
                        on:click={() => removePhoto(i)}
                        aria-label="Eliminar foto"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  {:else}
                    <label class="upload-label">
                      <ImageIcon size={30} />

                      <strong> Agregar foto </strong>

                      <span> JPG, PNG o WEBP </span>

                      <input
                        type="file"
                        accept="image/*"
                        on:change={(e) => handlePhotoUpload(i, e)}
                      />
                    </label>
                  {/if}
                </div>
              {/each}
            </div>
          </div>
        </div>
        </fieldset>

        <!-- =========================
             MENSAJE
        ========================== -->

        <fieldset class="unlock-fieldset" disabled={unlockStage < 2}>
        <div class="glass-card person-form">
          <div class="message-section-header">
            <div>
              <h3 class="romantic-title">
                <MessageCircleHeart size={22} />

                Mensaje romántico
              </h3>

              <p class="section-description">
                Escribe algo con tus propias palabras o utiliza uno de nuestros
                mensajes.
              </p>
            </div>
          </div>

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
                handleDataUpdate("message", e.currentTarget.value)}
            ></textarea>

            <div class="message-bottom">
              <span> Puedes editar el mensaje cuando quieras. </span>

              <span class="message-counter">
                {(people[0]?.message || "").length}
                / 1500
              </span>
            </div>
          </div>

          <!-- MENSAJES PRONTOS -->

          <div class="preset-area">
            <div class="preset-heading">
              <span class="preset-eyebrow">
                <Sparkles size={13} />

                ¿Necesitas inspiración?
              </span>

              <h4>Elige un mensaje para empezar</h4>

              <p>
                Úsalo tal como está o personalízalo después para hacerlo todavía
                más especial.
              </p>
            </div>

            <div class="preset-messages">
              {#each presetMessages as preset}
                <article class="preset-card">
                  <div class="preset-card-top">
                    <div class="preset-icon">
                      <Heart size={15} fill="currentColor" />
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
                    on:click={() => usePresetMessage(preset.text)}
                  >
                    <Sparkles size={14} />

                    Usar este mensaje
                  </button>
                </article>
              {/each}
            </div>
          </div>

          <!-- ASSINATURA -->

          <div class="form-group signature-field">
            <label for="env-sender"> ¿Cómo quieres firmar tu mensaje? </label>

            <input
              id="env-sender"
              type="text"
              maxlength="100"
              placeholder="Ej.: Con todo mi amor, Juan"
              value={people[0]?.sender || ""}
              on:input={(e) =>
                handleDataUpdate("sender", e.currentTarget.value)}
            />
          </div>
        </div>
        </fieldset>

        <!-- =========================
             TOQUES MÁGICOS
        ========================== -->

        <fieldset class="unlock-fieldset" disabled={unlockStage < 2}>
        <div class="glass-card person-form">
          <h3 class="romantic-title">
            <Sparkles size={22} />

            Toques mágicos
          </h3>

          <!-- CONTADOR -->

          <div class="extra-option">
            <label class="custom-check-wrapper">
              <input
                type="checkbox"
                checked={people[0]?.showTimer || false}
                disabled={unlockStage < 3}
                on:change={(e) =>
                  handleDataUpdate("showTimer", e.currentTarget.checked)}
              />

              <div class="custom-check-box">
                <Check size={16} strokeWidth={4} />
              </div>

              <div class="text-info">
                <strong> Contador de tiempo juntos </strong>

                <span>
                  Muestra cuánto tiempo llevan compartiendo su historia.
                </span>
              </div>
            </label>

            {#if people[0]?.showTimer}
              <div class="conditional-input" transition:slide>
                <label>
                  <Calendar size={16} />

                  Fecha de inicio de la relación
                </label>

                <input
                  type="date"
                  value={people[0]?.startDate || ""}
                  disabled={unlockStage < 3}
                  on:change={(e) =>
                    handleDataUpdate("startDate", e.currentTarget.value)}
                />
              </div>
            {/if}
          </div>

          <div class="spacer-line"></div>

          <!-- MUSIC -->

          <div class="extra-option">
            <label class="custom-check-wrapper">
              <input
                type="checkbox"
                checked={people[0]?.hasMusic || false}
                on:change={(e) =>
                  handleDataUpdate("hasMusic", e.currentTarget.checked)}
              />

              <div class="custom-check-box">
                <Check size={16} strokeWidth={4} />
              </div>

              <div class="text-info">
                <strong> Nuestra canción especial </strong>

                <span>
                  Añade una canción de YouTube para acompañar la sorpresa.
                </span>
              </div>
            </label>

            {#if people[0]?.hasMusic}
              <!-- NOME -->

              <div class="conditional-input" transition:slide>
                <label>
                  <Music size={16} />

                  Nombre de la canción
                </label>

                <input
                  type="text"
                  placeholder="Ej.: Nuestra canción"
                  value={people[0]?.musicName || ""}
                  on:input={(e) => {
                    youtubeQuery = e.currentTarget.value;

                    handleDataUpdate("musicName", e.currentTarget.value);
                  }}
                />
              </div>

              <!-- BUSCA -->

              <div class="conditional-input" transition:slide>
                <label>
                  <Youtube size={16} />

                  Buscar canción en YouTube
                </label>

                <p class="conditional-description">
                  Escribe el nombre de la canción y selecciona el resultado
                  correcto.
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
                      <span class="spinner"></span>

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
                        on:click={() => selectYoutubeMusic(video)}
                      >
                        <img src={video.thumbnail} alt={video.title} />

                        <div class="youtube-result-copy">
                          <strong>
                            {video.title}
                          </strong>

                          <span>
                            {video.channel}
                          </span>
                        </div>

                        <div class="youtube-select-icon">
                          <ChevronRight size={17} />
                        </div>
                      </button>
                    {/each}
                  </div>
                {/if}
              </div>

              <!-- LINK -->

              <div class="conditional-input" transition:slide>
                <label>
                  <Youtube size={16} />

                  Enlace de YouTube
                </label>

                <input
                  type="url"
                  placeholder="Pega aquí el enlace de YouTube..."
                  value={people[0]?.musicUrl || ""}
                  on:input={(e) =>
                    handleDataUpdate("musicUrl", e.currentTarget.value)}
                />

                <span class="field-help small">
                  Si elegiste una canción arriba, este campo se completará
                  automáticamente.
                </span>
              </div>
            {/if}
          </div>
        </div>
        </fieldset>

        <!-- =========================
             EMAIL
        ========================== -->

        <div class="glass-card customer-section">
          <h3 class="romantic-title">
            <Mail size={22} />

            Correo para acceder a tu sobre
          </h3>

          <p class="customer-note">
            Utiliza un correo al que tengas acceso. Lo necesitarás para
            encontrar tus sobres después de la compra.
          </p>

          <div class="form-group customer-email-group">
            <label for="customer-email"> Tu correo electrónico </label>

            <div class="email-input-wrapper">
              <Mail size={18} class="email-icon" />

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

        <div class="unlock-panel">
          <div class="unlock-icon"><PlayCircle size={24} /></div>
          <div>
            <span class="unlock-kicker">Desbloqueo {Math.min(unlockStage + 1, 4)} de 4</span>
            <h3>
              {#if unlockStage === 0}Mira el primer anuncio para añadir tus fotos{:else if unlockStage === 1}Mira el segundo anuncio para escribir tu carta{:else if unlockStage === 2}Mira el tercer anuncio para activar el contador{:else if unlockStage === 3}Mira el último anuncio para generar tu enlace{:else}Todo listo para crear tu sobre{/if}
            </h3>
            <p>El anuncio mantiene este servicio gratuito. No se realizará ningún cobro.</p>
            {#if unlockStage < 4}
              <video
                class="unlock-video"
                controls
                playsinline
                preload="metadata"
                on:ended={() => (videoFinished = true)}
              >
                <source src={`/unlock-${unlockStage + 1}.mp4`} type="video/mp4" />
                <track kind="captions" srclang="es" label="Español" />
                Tu navegador no puede reproducir este video.
              </video>
            {/if}
            {#if unlockError}<span class="unlock-error">{unlockError}</span>{/if}
          </div>
        </div>

        <!-- CTA -->

        <button
          type="button"
          class="btn-purchase-love"
          on:click={handleCheckoutClick}
          disabled={unlockBusy || (unlockStage < 4 && !videoFinished)}
        >
          <Heart size={20} fill="white" />

          {#if unlockBusy}Preparando anuncio...{:else if unlockStage < 4}Desbloquear etapa{:else}Generar mi enlace gratis{/if}

          <ChevronRight size={20} />
        </button>

        <p class="purchase-help">
          Desbloqueos completados: {unlockStage} / 4
        </p>
      </div>

      <!-- =========================
           SUMMARY
      ========================== -->

      <aside class="summary-section">
        <div class="order-summary-card">
          <div class="envelope-edge"></div>

          <div class="summary-icon">
            <Heart size={20} fill="currentColor" />
          </div>

          <span class="summary-eyebrow"> Tu elección </span>

          <h3>Resumen del pedido</h3>

          <div class="summary-item">
            <span> Plan seleccionado </span>

            <span class="price-val">
              {selectedProduct?.name ?? "Sobre del Amor"}
            </span>
          </div>

          {#each selectedExtras.filter((extra) => extra.selected) as extra}
            <div class="summary-item extra-row" in:fade>
              <span>
                {extra.name}
              </span>

              <span class="price-val">
                + ${extra.price.toFixed(2)} USD
              </span>
            </div>
          {/each}

          <div class="summary-divider"></div>

          <div class="summary-total">
            <div class="total-label">
              <span> Total </span>

              <small> Métodos de pago disponibles según tu país </small>
            </div>

            <span class="total-amount">
              ${totalAmount.toFixed(2)}
              <small>USD</small>
            </span>
          </div>

          <div class="secure-badge">
            <Lock size={14} />

            Pago seguro y protegido
          </div>

          <div class="summary-note">
            <Sparkles size={15} />

            <span>
              Después del pago recibirás acceso a tu Sobre del Amor.
            </span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</div>

<style>
  .unlock-fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .unlock-fieldset:disabled {
    opacity: 0.48;
    pointer-events: none;
  }

  .unlock-panel {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 24px 0 14px;
    padding: 18px;
    border: 1px solid #f0c8d2;
    border-radius: 16px;
    background: linear-gradient(135deg, #fff7f8, #fff);
  }

  .unlock-icon {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    flex: 0 0 46px;
    border-radius: 50%;
    color: #fff;
    background: #c9184a;
  }

  .unlock-kicker {
    color: #c9184a;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .unlock-panel h3 {
    margin: 3px 0 4px;
    color: #4a0e0e;
    font-size: 1rem;
  }

  .unlock-panel p {
    margin: 0;
    font-size: 0.82rem;
  }

  .unlock-video {
    display: block;
    width: min(100%, 360px);
    margin-top: 12px;
    border-radius: 10px;
    background: #2b1219;
  }

  .unlock-error {
    display: block;
    margin-top: 8px;
    color: #b42318;
    font-size: 0.75rem;
  }

  @import url("https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;500;600;700;800&family=Poppins:wght@300;400;500;600;700&display=swap");

  :global(*) {
    box-sizing: border-box;
  }

  :root {
    --primary-love: #ff4d6d;
    --secondary-love: #c9184a;

    --bg-love: #fff8f9;

    --text-deep: #4a0e0e;
    --text-soft: #8d5b65;

    --border-love: #f6dce3;
  }

  .step-customer {
    position: relative;

    z-index: 2;

    min-height: 100vh;

    padding: 44px 0 70px;

    font-family: "Inter", sans-serif;
  }

  .container {
    width: 100%;

    max-width: 1200px;

    margin: 0 auto;

    padding: 0 20px;
  }

  /* ===============================
     BACKGROUND
  =============================== */

  .love-bg-decoration {
    position: fixed;

    inset: 0;

    z-index: 1;

    overflow: hidden;

    pointer-events: none;
  }

  .floating-heart {
    position: absolute;

    color: #ffccd5;

    font-size: 2.5rem;

    opacity: 0.32;

    animation: float 8s infinite ease-in-out;
  }

  .h1 {
    top: 5%;
    left: 3%;
  }

  .h2 {
    top: 75%;
    right: 4%;

    animation-delay: 2s;
  }

  .h3 {
    top: 40%;
    left: 85%;

    animation-delay: 4s;
  }

  @keyframes float {
    0%,
    100% {
      transform: translateY(0) rotate(0deg);
    }

    50% {
      transform: translateY(-30px) rotate(15deg);
    }
  }

  /* ===============================
     LAYOUT
  =============================== */

  .content-wrapper {
    display: grid;

    grid-template-columns:
      minmax(0, 1.8fr)
      minmax(300px, 1.2fr);

    align-items: start;

    gap: 40px;
  }

  .form-section,
  .summary-section {
    min-width: 0;
  }

  /* ===============================
     HEADER
  =============================== */

  .section-header {
    display: flex;

    align-items: center;

    gap: 20px;

    margin-bottom: 45px;
  }

  .header-icon-box {
    position: relative;

    width: 70px;
    height: 70px;

    flex-shrink: 0;

    display: flex;

    align-items: center;
    justify-content: center;

    border-radius: 22px;

    background: linear-gradient(
      135deg,
      var(--primary-love),
      var(--secondary-love)
    );

    box-shadow: 0 12px 28px rgba(201, 24, 74, 0.21);
  }

  .heart-badge {
    position: absolute;

    right: -5px;
    bottom: -5px;

    width: 28px;
    height: 28px;

    display: flex;

    align-items: center;
    justify-content: center;

    border: 3px solid white;

    border-radius: 50%;

    background: #ff8fa3;
  }

  .header-texts {
    display: flex;

    flex-direction: column;

    justify-content: center;

    gap: 7px;
  }

  .pre-title {
    color: var(--primary-love);

    font-size: 0.72rem;

    font-weight: 800;

    letter-spacing: 0.12em;

    text-transform: uppercase;
  }

  .section-header h2 {
    margin: 0;

    color: var(--text-deep);

    font-family: "Great Vibes", cursive;

    font-size: clamp(2.7rem, 6vw, 4.2rem);

    font-weight: 400;

    line-height: 0.95;
  }

  .section-header p {
    margin: 2px 0 0;

    color: var(--text-soft);

    font-size: 0.88rem;

    line-height: 1.55;
  }

  /* ===============================
     CARDS
  =============================== */

  .glass-card {
    margin-bottom: 24px;

    padding: 32px;

    border: 1px solid rgba(255, 77, 109, 0.15);

    border-radius: 28px;

    background: rgba(255, 255, 255, 0.93);

    box-shadow: 0 14px 40px rgba(74, 14, 14, 0.045);
  }

  .romantic-title {
    display: flex;

    align-items: center;

    gap: 10px;

    margin: 0 0 24px;

    color: var(--secondary-love);

    font-size: 1.05rem;

    font-weight: 750;

    letter-spacing: -0.02em;
  }

  /* ===============================
     INPUTS
  =============================== */

  .form-group {
    margin-bottom: 24px;
  }

  .form-group:last-child {
    margin-bottom: 0;
  }

  .form-group label,
  .conditional-input label {
    display: flex;

    align-items: center;

    gap: 7px;

    margin-bottom: 9px;

    color: #5e2a34;

    font-size: 0.79rem;

    font-weight: 700;
  }

  input,
  textarea {
    width: 100%;

    padding: 15px 17px;

    border: 1.5px solid #f2dfe4;

    border-radius: 15px;

    outline: none;

    color: #48232c;

    background: #fffdfd;

    font-family: "Inter", sans-serif;

    font-size: 0.88rem;

    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      background 0.2s ease;
  }

  textarea {
    min-height: 155px;

    resize: vertical;

    line-height: 1.6;
  }

  input::placeholder,
  textarea::placeholder {
    color: #b59aa1;
  }

  input:hover,
  textarea:hover {
    border-color: #eacbd3;
  }

  input:focus,
  textarea:focus {
    border-color: var(--primary-love);

    background: white;

    box-shadow: 0 0 0 4px rgba(255, 77, 109, 0.08);
  }

  .field-help {
    display: block;

    margin: -3px 0 13px;

    color: #a3838a;

    font-size: 0.68rem;

    line-height: 1.5;
  }

  .field-help.small {
    margin: 8px 2px 0;
  }

  /* ===============================
     PHOTOS
  =============================== */

  .photo-grid {
    display: grid;

    grid-template-columns: repeat(3, minmax(0, 1fr));

    gap: 12px;
  }

  .photo-slot {
    position: relative;

    min-width: 0;

    aspect-ratio: 1 / 1;

    overflow: hidden;

    border: 1.5px dashed #eebdca;

    border-radius: 18px;

    background: #fffafa;

    transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease;
  }

  .photo-slot:hover {
    transform: translateY(-2px);

    border-color: var(--primary-love);

    background: #fff6f8;
  }

  .upload-label {
    width: 100%;
    height: 100%;

    min-height: 140px;

    display: flex;

    flex-direction: column;

    align-items: center;
    justify-content: center;

    gap: 6px;

    padding: 18px;

    color: #c33c60;

    text-align: center;

    cursor: pointer;
  }

  .upload-label strong {
    color: #6d3945;

    font-size: 0.72rem;
  }

  .upload-label span {
    color: #aa8a91;

    font-size: 0.58rem;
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

    top: 9px;
    right: 9px;

    width: 29px;
    height: 29px;

    display: grid;

    place-items: center;

    padding: 0;

    border: 2px solid rgba(255, 255, 255, 0.8);

    border-radius: 50%;

    color: white;

    background: rgba(156, 18, 55, 0.86);

    cursor: pointer;

    backdrop-filter: blur(8px);
  }

  /* ===============================
     MESSAGE
  =============================== */

  .section-description {
    margin: -15px 0 25px;

    color: #956f78;

    font-size: 0.78rem;

    line-height: 1.55;
  }

  .message-bottom {
    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 15px;

    margin-top: 7px;

    color: #a5878e;

    font-size: 0.63rem;
  }

  .message-counter {
    flex-shrink: 0;

    color: #b15e74;

    font-weight: 700;
  }

  /* ===============================
     PRESET MESSAGES
  =============================== */

  .preset-area {
    margin: 4px 0 30px;

    padding-top: 25px;

    border-top: 1px solid #f4e2e6;
  }

  .preset-heading {
    margin-bottom: 17px;
  }

  .preset-eyebrow {
    display: inline-flex;

    align-items: center;

    gap: 6px;

    margin-bottom: 7px;

    color: var(--secondary-love);

    font-size: 0.65rem;

    font-weight: 800;

    letter-spacing: 0.08em;

    text-transform: uppercase;
  }

  .preset-heading h4 {
    margin: 0;

    color: var(--text-deep);

    font-size: 0.96rem;

    font-weight: 750;

    letter-spacing: -0.02em;
  }

  .preset-heading p {
    max-width: 520px;

    margin: 6px 0 0;

    color: #99777f;

    font-size: 0.71rem;

    line-height: 1.5;
  }

  .preset-messages {
    display: grid;

    grid-template-columns: repeat(2, minmax(0, 1fr));

    gap: 12px;
  }

  .preset-card {
    min-width: 0;

    display: flex;

    flex-direction: column;

    padding: 15px;

    border: 1px solid #f1dce2;

    border-radius: 17px;

    background: linear-gradient(145deg, #ffffff, #fff9fa);

    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .preset-card:hover {
    transform: translateY(-2px);

    border-color: #eab8c5;

    box-shadow: 0 9px 24px rgba(122, 27, 52, 0.07);
  }

  .preset-card-top {
    display: flex;

    align-items: center;

    gap: 8px;
  }

  .preset-icon {
    width: 29px;
    height: 29px;

    flex-shrink: 0;

    display: grid;

    place-items: center;

    border-radius: 9px;

    color: #d72e5a;

    background: #fff0f4;
  }

  .preset-card-top strong {
    color: #592432;

    font-size: 0.73rem;

    font-weight: 750;

    line-height: 1.25;
  }

  .preset-card > p {
    display: -webkit-box;

    overflow: hidden;

    margin: 12px 0 15px;

    color: #876870;

    font-family: "Poppins", sans-serif;

    font-size: 0.67rem;

    line-height: 1.58;

    -webkit-box-orient: vertical;

    -webkit-line-clamp: 5;
  }

  .use-message-btn {
    width: 100%;

    min-height: 38px;

    display: flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    margin-top: auto;

    padding: 9px 11px;

    border: 1px solid #f0cbd5;

    border-radius: 10px;

    color: #c22350;

    background: #fff3f6;

    font-family: "Inter", sans-serif;

    font-size: 0.65rem;

    font-weight: 750;

    cursor: pointer;

    transition:
      background 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease,
      transform 0.2s ease;
  }

  .use-message-btn:hover {
    transform: translateY(-1px);

    color: white;

    border-color: var(--secondary-love);

    background: var(--secondary-love);
  }

  .signature-field {
    margin-top: 5px;
  }

  /* ===============================
     EXTRAS
  =============================== */

  .extra-option {
    width: 100%;
  }

  .custom-check-wrapper {
    display: flex;

    align-items: center;

    gap: 13px;

    cursor: pointer;
  }

  .custom-check-wrapper > input {
    display: none;
  }

  .custom-check-box {
    width: 25px;
    height: 25px;

    flex-shrink: 0;

    display: flex;

    align-items: center;
    justify-content: center;

    border: 2px solid #efc2ce;

    border-radius: 8px;

    color: transparent;

    background: white;

    transition:
      background 0.2s ease,
      border-color 0.2s ease,
      color 0.2s ease,
      transform 0.2s ease;
  }

  .custom-check-wrapper input:checked + .custom-check-box {
    transform: scale(1.03);

    color: white;

    border-color: var(--primary-love);

    background: var(--primary-love);
  }

  .text-info {
    min-width: 0;

    display: flex;

    flex-direction: column;

    gap: 3px;
  }

  .text-info strong {
    color: var(--text-deep);

    font-size: 0.86rem;

    font-weight: 750;
  }

  .text-info span {
    color: #92737b;

    font-size: 0.72rem;

    line-height: 1.45;
  }

  .conditional-input {
    margin-top: 18px;

    padding: 17px;

    border: 1px solid #f3dfe4;

    border-radius: 16px;

    background: #fff9fa;
  }

  .conditional-description {
    margin: -3px 0 12px;

    color: #9a7b82;

    font-size: 0.67rem;

    line-height: 1.5;
  }

  .spacer-line {
    height: 1px;

    margin: 25px 0;

    background: #f3e1e5;
  }

  /* ===============================
     YOUTUBE
  =============================== */

  .youtube-search-row {
    display: flex;

    align-items: stretch;

    gap: 9px;
  }

  .youtube-search-row input {
    min-width: 0;

    flex: 1;
  }

  .youtube-search-btn {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 7px;

    min-width: 110px;

    padding: 0 18px;

    border: none;

    border-radius: 14px;

    color: white;

    background: linear-gradient(
      135deg,
      var(--primary-love),
      var(--secondary-love)
    );

    font-family: "Inter", sans-serif;

    font-size: 0.76rem;

    font-weight: 750;

    cursor: pointer;

    box-shadow: 0 7px 18px rgba(201, 24, 74, 0.17);

    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .youtube-search-btn:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .youtube-search-btn:disabled {
    opacity: 0.65;

    cursor: default;
  }

  .spinner {
    width: 14px;
    height: 14px;

    border: 2px solid rgba(255, 255, 255, 0.4);

    border-top-color: white;

    border-radius: 50%;

    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .youtube-error {
    margin: 11px 2px 0;

    color: var(--secondary-love);

    font-size: 0.71rem;

    font-weight: 600;

    line-height: 1.45;
  }

  .youtube-results {
    max-height: 320px;

    display: flex;

    flex-direction: column;

    gap: 8px;

    overflow-y: auto;

    margin-top: 14px;

    padding-right: 3px;
  }

  .youtube-results::-webkit-scrollbar {
    width: 5px;
  }

  .youtube-results::-webkit-scrollbar-thumb {
    border-radius: 10px;

    background: #efc4ce;
  }

  .youtube-result {
    width: 100%;

    display: flex;

    align-items: center;

    gap: 11px;

    padding: 9px;

    border: 1px solid #f2dfe4;

    border-radius: 14px;

    color: inherit;

    background: white;

    text-align: left;

    cursor: pointer;

    transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease;
  }

  .youtube-result:hover {
    transform: translateX(2px);

    border-color: var(--primary-love);

    background: #fff7f9;
  }

  .youtube-result img {
    width: 55px;
    height: 55px;

    flex-shrink: 0;

    object-fit: cover;

    border-radius: 10px;
  }

  .youtube-result-copy {
    min-width: 0;

    flex: 1;

    display: flex;

    flex-direction: column;

    gap: 3px;
  }

  .youtube-result-copy strong {
    overflow: hidden;

    color: var(--text-deep);

    font-size: 0.76rem;

    font-weight: 700;

    text-overflow: ellipsis;

    white-space: nowrap;
  }

  .youtube-result-copy span {
    overflow: hidden;

    color: #98777f;

    font-size: 0.64rem;

    text-overflow: ellipsis;

    white-space: nowrap;
  }

  .youtube-select-icon {
    flex-shrink: 0;

    display: flex;

    color: #c75d78;
  }

  /* ===============================
     CUSTOMER EMAIL
  =============================== */

  .customer-note {
    max-width: 570px;

    margin: -13px 0 23px;

    color: #92727a;

    font-size: 0.75rem;

    line-height: 1.55;
  }

  .customer-email-group {
    margin-bottom: 0;
  }

  .email-input-wrapper {
    position: relative;
  }

  .email-input-wrapper :global(.email-icon) {
    position: absolute;

    top: 50%;
    left: 16px;

    transform: translateY(-50%);

    color: #b27d8a;

    pointer-events: none;
  }

  .email-input-wrapper input {
    padding-left: 45px;
  }

  /* ===============================
     CTA
  =============================== */

  .btn-purchase-love {
    width: 100%;

    min-height: 62px;

    display: flex;

    align-items: center;
    justify-content: center;

    gap: 10px;

    padding: 17px 22px;

    border: none;

    border-radius: 18px;

    color: white;

    background: linear-gradient(
      135deg,
      var(--primary-love),
      var(--secondary-love)
    );

    font-family: "Inter", sans-serif;

    font-size: 0.95rem;

    font-weight: 800;

    cursor: pointer;

    box-shadow: 0 14px 34px rgba(201, 24, 74, 0.22);

    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .btn-purchase-love:hover {
    transform: translateY(-2px);

    box-shadow: 0 18px 40px rgba(201, 24, 74, 0.28);
  }

  .purchase-help {
    margin: 10px 0 0;

    color: #a18189;

    font-size: 0.63rem;

    text-align: center;
  }

  /* ===============================
     SUMMARY
  =============================== */

  .summary-section {
    position: sticky;

    top: 30px;
  }

  .order-summary-card {
    position: relative;

    overflow: hidden;

    padding: 41px 30px 30px;

    border: 1px solid #f3dfe4;

    border-radius: 27px;

    background: white;

    box-shadow: 0 18px 50px rgba(74, 14, 14, 0.06);
  }

  .envelope-edge {
    position: absolute;

    top: 0;
    left: 0;
    right: 0;

    height: 9px;

    background: repeating-linear-gradient(
      -45deg,
      #ff6681,
      #ff6681 12px,
      #fff 12px,
      #fff 24px
    );
  }

  .summary-icon {
    width: 42px;
    height: 42px;

    display: grid;

    place-items: center;

    margin: 0 auto 12px;

    border-radius: 13px;

    color: #d72d59;

    background: #fff0f4;
  }

  .summary-eyebrow {
    display: block;

    margin-bottom: 5px;

    color: var(--secondary-love);

    font-size: 0.61rem;

    font-weight: 800;

    letter-spacing: 0.1em;

    text-align: center;

    text-transform: uppercase;
  }

  .order-summary-card h3 {
    margin: 0 0 28px;

    color: var(--text-deep);

    font-size: 1.08rem;

    font-weight: 800;

    text-align: center;
  }

  .summary-item {
    display: flex;

    align-items: flex-start;
    justify-content: space-between;

    gap: 15px;

    margin-bottom: 17px;

    color: #70444e;

    font-size: 0.77rem;
  }

  .summary-item > span:first-child {
    color: #96757d;
  }

  .price-val {
    max-width: 55%;

    color: #54242f;

    font-weight: 700;

    text-align: right;
  }

  .extra-row {
    color: var(--secondary-love);
  }

  .summary-divider {
    height: 1px;

    margin: 22px 0;

    background: #f2e2e6;
  }

  .summary-total {
    display: flex;

    align-items: flex-end;

    justify-content: space-between;

    gap: 15px;

    margin-bottom: 24px;
  }

  .total-label span {
    display: block;

    margin-bottom: 4px;

    color: var(--text-deep);

    font-size: 0.92rem;

    font-weight: 750;
  }

  .total-label small {
    display: block;

    max-width: 165px;

    color: #997a82;

    font-size: 0.59rem;

    line-height: 1.45;
  }

  .total-amount {
    flex-shrink: 0;

    color: var(--secondary-love);

    font-size: 1.85rem;

    font-weight: 800;

    letter-spacing: -0.045em;
  }

  .total-amount small {
    font-size: 0.58rem;

    font-weight: 700;

    letter-spacing: 0;
  }

  .secure-badge {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 7px;

    padding: 12px;

    border: 1px solid #d8f3e2;

    border-radius: 13px;

    color: #287149;

    background: #f2fcf5;

    font-size: 0.68rem;

    font-weight: 700;
  }

  .summary-note {
    display: flex;

    align-items: flex-start;

    gap: 7px;

    margin-top: 14px;

    padding: 11px 12px;

    border-radius: 12px;

    color: #976679;

    background: #fff7f9;

    font-size: 0.63rem;

    line-height: 1.45;
  }

  .summary-note svg {
    flex-shrink: 0;

    color: #d03a61;
  }

  /* ===============================
     TABLET
  =============================== */

  @media (max-width: 1024px) {
    .content-wrapper {
      grid-template-columns: 1fr;

      gap: 28px;
    }

    .summary-section {
      position: relative;

      top: auto;

      order: initial;
    }

    .order-summary-card {
      padding: 37px 25px 26px;
    }
  }

  /* ===============================
     MOBILE
  =============================== */

  @media (max-width: 700px) {
    .preset-messages {
      grid-template-columns: 1fr;
    }

    .preset-card > p {
      -webkit-line-clamp: 4;
    }
  }

  @media (max-width: 600px) {
    .step-customer {
      padding: 24px 0 50px;
    }

    .container {
      padding: 0 11px;
    }

    .section-header {
      flex-direction: column;

      align-items: center;

      gap: 14px;

      margin-bottom: 30px;

      text-align: center;
    }

    .header-icon-box {
      width: 58px;
      height: 58px;

      border-radius: 18px;
    }

    .section-header h2 {
      font-size: 3rem;
    }

    .section-header p {
      max-width: 330px;

      font-size: 0.8rem;
    }

    .glass-card {
      padding: 23px 17px;

      border-radius: 22px;

      margin-bottom: 17px;
    }

    .romantic-title {
      font-size: 0.96rem;

      margin-bottom: 21px;
    }

    input,
    textarea {
      padding: 14px 14px;

      border-radius: 13px;

      font-size: 0.82rem;
    }

    textarea {
      min-height: 160px;
    }

    .photo-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));

      gap: 8px;
    }

    .photo-slot:last-child {
      grid-column: 1 / -1;

      width: 50%;

      justify-self: center;
    }

    .upload-label {
      min-height: 115px;

      padding: 12px;
    }

    .preset-card {
      padding: 14px;
    }

    .preset-card > p {
      font-size: 0.66rem;
    }

    .conditional-input {
      padding: 14px;

      border-radius: 14px;
    }

    .youtube-search-row {
      flex-direction: column;
    }

    .youtube-search-btn {
      min-height: 46px;

      padding: 12px 15px;
    }

    .youtube-result img {
      width: 50px;
      height: 50px;
    }

    .btn-purchase-love {
      min-height: 56px;

      padding: 15px 16px;

      border-radius: 16px;

      font-size: 0.82rem;
    }

    .summary-section {
      margin-top: 4px;
    }

    .order-summary-card {
      border-radius: 22px;
    }

    .total-amount {
      font-size: 1.65rem;
    }
  }

  /* ===============================
     SMALL MOBILE
  =============================== */

  @media (max-width: 380px) {
    .container {
      padding: 0 7px;
    }

    .glass-card {
      padding: 20px 14px;
    }

    .section-header h2 {
      font-size: 2.7rem;
    }

    .photo-grid {
      gap: 6px;
    }

    .message-bottom {
      align-items: flex-start;

      font-size: 0.58rem;
    }

    .preset-heading h4 {
      font-size: 0.9rem;
    }

    .preset-heading p {
      font-size: 0.66rem;
    }

    .text-info strong {
      font-size: 0.8rem;
    }

    .text-info span {
      font-size: 0.66rem;
    }

    .order-summary-card {
      padding: 35px 18px 22px;
    }

    .summary-total {
      align-items: center;
    }

    .total-amount {
      font-size: 1.45rem;
    }
  }
</style>
