<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { CheckCircle2, Heart, X } from "lucide-svelte";
  import { fade, fly } from "svelte/transition";

  const notifications = [
    { name: "Sofía M.", city: "Buenos Aires" },
    { name: "Mateo R.", city: "Ciudad de México" },
    { name: "Valentina G.", city: "Bogotá" },
    { name: "Lucas A.", city: "Santiago" },
    { name: "Camila P.", city: "Lima" },
  ];

  const FIRST_DELAY = 4500;
  const INTERVAL = 20000;
  const DISPLAY_TIME = 7500;

  let activeNotification: (typeof notifications)[number] | null = null;
  let notificationIndex = 0;
  let showNotification = false;
  let firstTimeout: ReturnType<typeof setTimeout>;
  let interval: ReturnType<typeof setInterval>;
  let dismissTimeout: ReturnType<typeof setTimeout>;

  function displayNextNotification() {
    activeNotification = notifications[notificationIndex];
    notificationIndex = (notificationIndex + 1) % notifications.length;
    showNotification = true;

    clearTimeout(dismissTimeout);
    dismissTimeout = setTimeout(() => {
      showNotification = false;
    }, DISPLAY_TIME);
  }

  function dismissNotification() {
    showNotification = false;
    clearTimeout(dismissTimeout);
  }

  onMount(() => {
    firstTimeout = setTimeout(() => {
      displayNextNotification();
      interval = setInterval(displayNextNotification, INTERVAL);
    }, FIRST_DELAY);
  });

  onDestroy(() => {
    clearTimeout(firstTimeout);
    clearInterval(interval);
    clearTimeout(dismissTimeout);
  });
</script>

{#if showNotification && activeNotification}
  <aside
    class="purchase-notification"
    in:fly={{ x: -24, duration: 450 }}
    out:fade={{ duration: 220 }}
    aria-live="polite"
    aria-label="Notificación de compra reciente"
  >
    <div class="notification-icon" aria-hidden="true">
      <Heart size={17} fill="currentColor" />
    </div>

    <div class="notification-copy">
      <div class="notification-heading">
        <strong>{activeNotification.name}</strong>
        <CheckCircle2 class="verified-icon" size={14} aria-hidden="true" />
      </div>
      <p>Acaba de adquirir un Sobre del Amor</p>
      <span>Desde {activeNotification.city} · Hace un momento</span>
    </div>

    <button
      type="button"
      class="notification-close"
      on:click={dismissNotification}
      aria-label="Cerrar notificación"
    >
      <X size={15} />
    </button>
  </aside>
{/if}

<style>
  .purchase-notification {
    position: fixed;
    z-index: 900;
    left: 22px;
    bottom: 24px;
    width: min(360px, calc(100vw - 44px));
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 16px 14px 14px;
    border: 1px solid rgba(255, 255, 255, 0.88);
    border-radius: 18px;
    background: rgba(255, 250, 251, 0.96);
    box-shadow: 0 14px 38px rgba(104, 18, 46, 0.2);
    color: #3c1824;
    font-family: "Plus Jakarta Sans", sans-serif;
    backdrop-filter: blur(14px);
  }

  .notification-icon {
    display: grid;
    flex: 0 0 36px;
    width: 36px;
    height: 36px;
    place-items: center;
    border-radius: 12px;
    background: #ffe2e9;
    color: #d92857;
  }

  .notification-copy {
    min-width: 0;
    padding-right: 8px;
  }

  .notification-heading {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 3px;
    color: #5d1c31;
    font-size: 0.83rem;
  }

  .verified-icon {
    color: #31a36a;
  }

  .notification-copy p,
  .notification-copy span {
    display: block;
    margin: 0;
    line-height: 1.35;
  }

  .notification-copy p {
    color: #5f3a46;
    font-size: 0.76rem;
  }

  .notification-copy span {
    margin-top: 4px;
    color: #a17e88;
    font-size: 0.66rem;
  }

  .notification-close {
    display: grid;
    flex: 0 0 22px;
    width: 22px;
    height: 22px;
    margin: -3px -7px 0 0;
    padding: 0;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #a17e88;
    cursor: pointer;
  }

  .notification-close:hover {
    background: #ffe8ed;
    color: #d92857;
  }

  @media (max-width: 600px) {
    .purchase-notification {
      right: 14px;
      bottom: 14px;
      left: 14px;
      width: auto;
    }
  }
</style>
