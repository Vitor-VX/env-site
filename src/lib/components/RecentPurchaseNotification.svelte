<script lang="ts">
    import { onDestroy, onMount } from "svelte";
    import { CheckCircle2, Heart, X } from "lucide-svelte";
    import { fade, fly } from "svelte/transition";

    const notifications = [
        // Colombia
        { name: "Valentina G.", city: "Bogotá" },
        { name: "Mariana C.", city: "Medellín" },
        { name: "Santiago M.", city: "Cali" },
        { name: "Andrés F.", city: "Barranquilla" },
        { name: "Daniela P.", city: "Cartagena" },
        { name: "Alejandro T.", city: "Bucaramanga" },
        { name: "Sofía L.", city: "Pereira" },
        { name: "Camilo R.", city: "Manizales" },
        { name: "Isabella H.", city: "Cúcuta" },
        { name: "Mateo B.", city: "Ibagué" },

        // Argentina
        { name: "Sofía M.", city: "Buenos Aires" },
        { name: "Joaquín V.", city: "Rosario" },
        { name: "Sebastián T.", city: "Córdoba" },
        { name: "Lucía B.", city: "Mendoza" },
        { name: "Nicolás P.", city: "La Plata" },
        { name: "Martina D.", city: "San Miguel de Tucumán" },
        { name: "Bautista R.", city: "Mar del Plata" },
        { name: "Camila F.", city: "Salta" },
        { name: "Tomas A.", city: "Santa Fe" },
        { name: "Delfina S.", city: "San Juan" },

        // Chile
        { name: "Lucas A.", city: "Santiago" },
        { name: "Benjamín C.", city: "Viña del Mar" },
        { name: "Antonia M.", city: "Valparaíso" },
        { name: "Matías S.", city: "Concepción" },
        { name: "Florencia K.", city: "Antofagasta" },
        { name: "Vicente L.", city: "La Serena" },
        { name: "Isidora O.", city: "Temuco" },
        { name: "Gabriel H.", city: "Rancagua" },
        { name: "Emilia N.", city: "Puerto Montt" },
        { name: "Maximiliano G.", city: "Talca" },

        // Perú
        { name: "Camila P.", city: "Lima" },
        { name: "Diego F.", city: "Arequipa" },
        { name: "Elena R.", city: "Trujillo" },
        { name: "Sebastián M.", city: "Chiclayo" },
        { name: "Valeria S.", city: "Piura" },
        { name: "Adrian L.", city: "Cusco" },
        { name: "Ximena V.", city: "Huancayo" },
        { name: "Leonardo T.", city: "Iquitos" },
        { name: "Aitana D.", city: "Tacna" },
        { name: "Rodrigo B.", city: "Pucallpa" },

        // México e LATAM
        { name: "Mateo R.", city: "Ciudad de México" },
        { name: "Gabriel S.", city: "Guadalajara" },
        { name: "Regina K.", city: "Monterrey" },
        { name: "Isabella L.", city: "Montevideo" },
        { name: "Thiago N.", city: "San José" },
        { name: "Carlos E.", city: "Quito" },
        { name: "Andrea P.", city: "Guayaquil" },
        { name: "Samuel D.", city: "Asunción" },
        { name: "Natalia M.", city: "Puebla" },
        { name: "Emmanuel A.", city: "Querétaro" },
    ];
    
    const FIRST_DELAY = 4500;
    const INTERVAL = 20000;
    const DISPLAY_TIME = 3500;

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
                <CheckCircle2
                    class="verified-icon"
                    size={14}
                    aria-hidden="true"
                />
            </div>
            <p>Acabou de adquirir um Envelope do Amor</p>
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
