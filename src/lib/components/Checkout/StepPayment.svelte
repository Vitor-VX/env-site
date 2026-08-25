<script lang="ts">
  import { onMount } from "svelte";
  import {
    CircleCheck as CheckCircle,
    Lock,
    ShieldCheck,
    CreditCard,
    AlertCircle,
  } from "lucide-svelte";

  import { checkoutStore } from "$lib/stores/checkoutStore";
  import { track } from "$lib/track/meta";

  export let onComplete: () => void;

  $: ({ selectedProduct, selectedExtras, customerData, totalAmount } =
    $checkoutStore);

  let hotmartOfferCode = "pl1z1luw";

  $: hotmartOfferCode = selectedProduct?.hotmartCheckoutId ?? "pl1z1luw";

  let checkoutMounted = false;
  let checkoutError = false;

  function loadHotmartScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("Window indisponível"));
        return;
      }

      if (window.checkoutElements) {
        resolve();
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://checkout.hotmart.com/lib/hotmart-checkout-elements.js"]',
      );

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve());

        existingScript.addEventListener("error", () => {
          reject(new Error("Falha ao carregar checkout Hotmart"));
        });

        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://checkout.hotmart.com/lib/hotmart-checkout-elements.js";

      script.async = true;

      script.onload = () => resolve();

      script.onerror = () => {
        reject(new Error("Falha ao carregar checkout Hotmart"));
      };

      document.head.appendChild(script);
    });
  }

  function mountHotmartCheckout() {
    if (checkoutMounted || !window.checkoutElements || !hotmartOfferCode) {
      return;
    }

    try {
      const elements = window.checkoutElements.init("inlineCheckout", {
        offer: hotmartOfferCode,
        locale: "pt-BR",

        prefilledInfo: {
          name: customerData?.name ?? "",
          email: customerData?.email ?? "",
        },
      });

      elements.mount("#inline_checkout");

      checkoutMounted = true;

      track("initiate_checkout", {
        value: totalAmount,
        currency: "USD",
      });
    } catch (error) {
      console.error("Erro ao iniciar checkout Hotmart:", error);

      checkoutError = true;
    }
  }

  onMount(async () => {
    try {
      await loadHotmartScript();

      requestAnimationFrame(() => {
        mountHotmartCheckout();
      });
    } catch (error) {
      console.error(error);

      checkoutError = true;
    }
  });
</script>

<div class="step-payment">
  <button
    class="utmify-initiate-checkout"
    style="position: fixed; left: -99999px; top: -99999px; opacity: 0"
  >
  </button>
  <div class="content-wrapper">
    <!-- CHECKOUT -->
    <section class="payment-section">
      <div class="section-header">
        <span class="secure-label">
          <Lock size={13} strokeWidth={2.2} />
          Pago seguro
        </span>

        <h2>Finalize sua compra</h2>

        <p>Escolha seu método de pagamento e conclua seu pedido.</p>
      </div>

      <div class="checkout-card">
        {#if checkoutError}
          <div class="checkout-error">
            <AlertCircle size={20} />

            <div>
              <strong>Não foi possível carregar o pagamento</strong>

              <span> Intenta actualizar la página. </span>
            </div>
          </div>
        {:else}
          <div class="hotmart-wrapper">
            <div id="inline_checkout"></div>
          </div>
        {/if}

        <div class="checkout-footer">
          <ShieldCheck size={14} strokeWidth={2} />

          <span> Pago seguro procesado por Hotmart </span>
        </div>
      </div>
    </section>

    <!-- RESUMO -->
    <!-- <aside class="summary-side">
      <div class="order-summary">
        <h3>Resumen del pedido</h3>

        <div class="summary-details">
          <div class="summary-item">
            <span>Producto</span>

            <strong>
              {selectedProduct?.name}
            </strong>
          </div>

          {#if selectedExtras?.some((extra) => extra.selected)}
            {#each selectedExtras.filter((extra) => extra.selected) as extra}
              <div class="summary-item extra">
                <span>{extra.name}</span>

                <strong>
                  + ${extra.price.toFixed(2)}
                </strong>
              </div>
            {/each}
          {/if}
        </div>

        <div class="summary-divider"></div>

        <div class="summary-total">
          <span>Total</span>

          <strong>
            ${totalAmount.toFixed(2)} USD
          </strong>
        </div>

        <div class="summary-secure">
          <CheckCircle size={14} />
          Compra protegida
        </div>
      </div>
    </aside> -->
  </div>
</div>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Poppins:wght@400;500;600;700;800&display=swap");

  * {
    box-sizing: border-box;
  }

  .step-payment {
    width: 100%;

    max-width: 1080px;

    margin: 0 auto;

    padding: 10px clamp(12px, 3vw, 24px) 55px;

    overflow-x: hidden;
  }

  .content-wrapper {
    display: grid;

    grid-template-columns:
      minmax(0, 1.65fr)
      minmax(260px, 0.7fr);

    gap: 28px;

    align-items: start;

    width: 100%;

    min-width: 0;
  }

  .payment-section,
  .summary-side {
    width: 100%;

    min-width: 0;
  }

  /* HEADER */

  .section-header {
    margin-bottom: 18px;
  }

  .secure-label {
    display: inline-flex;

    align-items: center;

    gap: 5px;

    margin-bottom: 8px;

    color: #c9184a;

    font-size: 0.68rem;

    font-weight: 700;

    text-transform: uppercase;

    letter-spacing: 0.06em;
  }

  .section-header h2 {
    margin: 0 0 6px;

    font-family: "Playfair Display", serif;

    color: #4b101b;

    font-size: clamp(1.8rem, 4vw, 2.2rem);

    line-height: 1.12;
  }

  .section-header p {
    margin: 0;

    color: #916e76;

    font-size: 0.88rem;

    line-height: 1.5;
  }

  /* CHECKOUT */

  .checkout-card {
    width: 100%;

    min-width: 0;

    padding: 18px;

    border: 1px solid #f1e1e5;

    border-radius: 20px;

    background: #ffffff;

    box-shadow: 0 8px 30px rgba(91, 30, 48, 0.055);

    overflow: hidden;
  }

  .hotmart-wrapper {
    width: 100%;

    max-width: 100%;

    min-width: 0;

    overflow: hidden;

    border-radius: 12px;

    background: #ffffff;
  }

  #inline_checkout {
    width: 100%;

    max-width: 100%;

    min-width: 0;

    overflow: hidden;
  }

  #inline_checkout :global(iframe) {
    display: block;

    width: 100% !important;

    max-width: 100% !important;

    min-width: 0 !important;

    border: none !important;
  }

  /* CHECKOUT FOOTER */

  .checkout-footer {
    display: flex;

    align-items: center;

    justify-content: center;

    gap: 6px;

    margin-top: 14px;

    padding-top: 13px;

    border-top: 1px solid #f4e7ea;

    color: #8a6d74;

    font-size: 0.66rem;

    font-weight: 500;
  }

  .checkout-footer svg {
    color: #3d9462;
  }

  /* ERROR */

  .checkout-error {
    display: flex;

    align-items: flex-start;

    gap: 10px;

    padding: 15px;

    border: 1px solid #ffd0da;

    border-radius: 14px;

    background: #fff5f7;

    color: #b11f45;
  }

  .checkout-error svg {
    flex-shrink: 0;

    margin-top: 1px;
  }

  .checkout-error > div {
    display: flex;

    flex-direction: column;

    gap: 3px;
  }

  .checkout-error strong {
    font-size: 0.82rem;
  }

  .checkout-error span {
    color: #90616d;

    font-size: 0.72rem;
  }

  /* SUMMARY */

  .order-summary {
    position: sticky;

    top: 100px;

    width: 100%;

    padding: 20px;

    border: 1px solid #f0e1e4;

    border-radius: 18px;

    background: #ffffff;

    box-shadow: 0 8px 28px rgba(89, 28, 44, 0.05);
  }

  .order-summary h3 {
    margin: 0 0 18px;

    color: #421923;

    font-family: "Poppins", sans-serif;

    font-size: 0.96rem;

    font-weight: 700;
  }

  .summary-details {
    display: grid;

    gap: 12px;
  }

  .summary-item {
    display: flex;

    align-items: flex-start;

    justify-content: space-between;

    gap: 15px;

    color: #99777f;

    font-size: 0.72rem;

    line-height: 1.4;
  }

  .summary-item strong {
    max-width: 65%;

    color: #4a252d;

    text-align: right;

    font-weight: 600;

    overflow-wrap: anywhere;
  }

  .summary-item.extra {
    padding-top: 10px;

    border-top: 1px dashed #eee0e4;
  }

  .summary-divider {
    height: 1px;

    margin: 18px 0;

    background: #eee1e4;
  }

  .summary-total {
    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 12px;
  }

  .summary-total span {
    color: #4c252e;

    font-size: 0.76rem;

    font-weight: 600;
  }

  .summary-total strong {
    color: #c9184a;

    font-family: "Poppins", sans-serif;

    font-size: 1.15rem;

    font-weight: 800;

    white-space: nowrap;
  }

  .summary-secure {
    display: flex;

    align-items: center;

    gap: 6px;

    margin-top: 15px;

    padding-top: 13px;

    border-top: 1px solid #f2e5e8;

    color: #5d8f70;

    font-size: 0.65rem;

    font-weight: 600;
  }

  /* TABLET */

  @media (max-width: 850px) {
    .content-wrapper {
      grid-template-columns: minmax(0, 1fr);

      gap: 24px;
    }

    /*
      IMPORTANTE:
      resumo continua DEPOIS do checkout
    */

    .summary-side {
      order: initial;

      margin-top: 4px;
    }

    .order-summary {
      position: relative;

      top: auto;
    }
  }

  /* MOBILE */

  @media (max-width: 600px) {
    .step-payment {
      padding: 4px 10px 40px;
    }

    .content-wrapper {
      gap: 20px;
    }

    .section-header {
      margin-bottom: 14px;

      padding: 0 2px;
    }

    .secure-label {
      font-size: 0.62rem;

      margin-bottom: 6px;
    }

    .section-header h2 {
      font-size: 1.58rem;

      margin-bottom: 5px;
    }

    .section-header p {
      font-size: 0.8rem;
    }

    .checkout-card {
      padding: 12px;

      border-radius: 16px;

      box-shadow: 0 6px 20px rgba(91, 30, 48, 0.04);
    }

    .hotmart-wrapper {
      border-radius: 9px;
    }

    #inline_checkout,
    #inline_checkout :global(iframe) {
      width: 100% !important;

      max-width: 100% !important;

      min-width: 0 !important;
    }

    .checkout-footer {
      justify-content: center;

      margin-top: 10px;

      padding-top: 10px;

      font-size: 0.61rem;
    }

    .summary-side {
      margin-top: 3px;
    }

    .order-summary {
      padding: 16px;

      border-radius: 15px;

      box-shadow: 0 6px 20px rgba(89, 28, 44, 0.04);
    }

    .order-summary h3 {
      margin-bottom: 15px;

      font-size: 0.9rem;
    }

    .summary-item {
      font-size: 0.68rem;

      gap: 10px;
    }

    .summary-divider {
      margin: 15px 0;
    }

    .summary-total strong {
      font-size: 1.03rem;
    }

    .summary-secure {
      margin-top: 13px;

      padding-top: 11px;

      font-size: 0.61rem;
    }
  }

  /* CELULARES PEQUENOS */

  @media (max-width: 380px) {
    .step-payment {
      padding: 2px 7px 35px;
    }

    .section-header h2 {
      font-size: 1.45rem;
    }

    .section-header p {
      font-size: 0.75rem;
    }

    .checkout-card {
      padding: 9px;

      border-radius: 13px;
    }

    .checkout-footer {
      font-size: 0.57rem;
    }

    .order-summary {
      padding: 13px;

      border-radius: 13px;
    }

    .summary-item {
      font-size: 0.64rem;
    }

    .summary-total strong {
      font-size: 0.95rem;
    }
  }

  /* TELAS MUITO PEQUENAS */

  @media (max-width: 340px) {
    .step-payment {
      padding-left: 5px;
      padding-right: 5px;
    }

    .checkout-card {
      padding: 7px;
    }

    .section-header h2 {
      font-size: 1.36rem;
    }

    .checkout-footer span {
      font-size: 0.54rem;
    }

    .summary-total {
      gap: 6px;
    }

    .summary-total strong {
      font-size: 0.9rem;
    }
  }
</style>
