<script lang="ts">
  import {
    Edit3,
    Send,
    CreditCard,
    Heart,
    Infinity,
    Calendar,
  } from "lucide-svelte";

  export let onStartCheckout: () => void;
</script>

<section class="how-it-works">
  <div class="container">
    <h2 class="text-center section-title">Cómo crear tu sorpresa</h2>

    <div class="steps">
      <!-- STEP 1 -->
      <div class="step">
        <div class="step-number">
          <Heart size={16} fill="white" />
          <span>1</span>
        </div>

        <div class="step-icon">
          <div class="icon-stack">
            <Calendar size={20} class="icon-sub" />
            <Infinity size={32} color="#ff4d6d" />
          </div>
        </div>

        <h3>Elige tu plan</h3>

        <p>
          Selecciona entre <b>Acceso por 2 años</b> o asegura tu historia para
          siempre con el plan <b>Vitalicio</b>.
        </p>
      </div>

      <div class="step-connector"></div>

      <!-- STEP 2 -->
      <div class="step">
        <div class="step-number">
          <Heart size={16} fill="white" />
          <span>2</span>
        </div>

        <div class="step-icon">
          <Edit3 size={32} color="#ff4d6d" />
        </div>

        <h3>Personaliza todo</h3>

        <p>
          Agrega tus fotos favoritas, escribe tu mensaje especial y elige la
          música que será la banda sonora de vuestro
          <b>Sobre del Amor</b>.
        </p>
      </div>

      <div class="step-connector"></div>

      <!-- STEP 3 -->
      <div class="step">
        <div class="step-number">
          <Heart size={16} fill="white" />
          <span>3</span>
        </div>

        <div class="step-icon">
          <CreditCard size={32} color="#ff4d6d" />
        </div>

        <h3>Realiza tu pago de forma segura</h3>

        <p>
          Elige entre los métodos de pago disponibles en tu país y finaliza tu
          compra de forma segura a través de <b>Hotmart</b>.
        </p>
      </div>

      <div class="step-connector"></div>

      <!-- STEP 4 -->
      <div class="step">
        <div class="step-number">
          <Heart size={16} fill="white" />
          <span>4</span>
        </div>

        <div class="step-icon">
          <Send size={32} color="#ff4d6d" />
        </div>

        <h3>Recibe tu acceso</h3>

        <p>
          Cuando tu pago sea aprobado, recibirás las instrucciones y el acceso a
          tu <b>Sobre del Amor</b> para personalizarlo y compartirlo con esa persona
          especial.
        </p>
      </div>
    </div>

    <div class="text-center mt-8">
      <button class="btn btn-primary btn-large" on:click={onStartCheckout}>
        Quiero crear mi sobre ahora
      </button>
    </div>
  </div>
</section>

<style>
  .how-it-works {
    padding: 100px 0;

    background: #ffffff;

    background-image: linear-gradient(#fff5f5 1px, transparent 1px),
      linear-gradient(90deg, #fff5f5 1px, transparent 1px);

    background-size: 40px 40px;
  }

  .section-title {
    font-family: "Great Vibes", cursive;

    color: #5e0b15;

    font-size: clamp(2.5rem, 8vw, 3.5rem);

    margin-bottom: 80px;

    line-height: 1.1;
  }

  .steps {
    display: flex;

    justify-content: space-between;
    align-items: flex-start;

    max-width: 1100px;

    margin: 0 auto;

    position: relative;
  }

  .step {
    flex: 1;

    text-align: center;

    position: relative;

    padding: 0 15px;

    z-index: 1;
  }

  .step-number {
    position: absolute;

    top: -15px;
    left: 62%;

    transform: translateX(-50%);

    background: #ff4d6d;
    color: white;

    padding: 8px 12px;

    border-radius: 20px;

    display: flex;
    align-items: center;

    gap: 5px;

    font-weight: 700;
    font-size: 10px;

    box-shadow: 0 4px 10px rgba(255, 77, 109, 0.3);

    z-index: 3;
  }

  .step-icon {
    background: #fff0f3;

    padding: 24px;

    border-radius: 24px;

    margin: 20px auto 24px;

    width: fit-content;

    height: 80px;

    display: flex;
    align-items: center;
    justify-content: center;

    border: 2px solid #feeafa;

    transition:
      transform 0.3s ease,
      background 0.3s ease,
      border-color 0.3s ease,
      box-shadow 0.3s ease;
  }

  .icon-stack {
    position: relative;

    display: flex;

    align-items: center;
    justify-content: center;
  }

  .icon-stack :global(.icon-sub) {
    position: absolute;

    top: -10px;
    right: -12px;

    color: #c9184a;

    padding: 3px;

    background: #ffffff;

    border-radius: 8px;

    box-shadow: 0 3px 8px rgba(201, 24, 74, 0.12);
  }

  .step:hover .step-icon {
    transform: translateY(-4px) rotate(-4deg);

    background: #ffe3e8;

    border-color: #ffccd5;

    box-shadow: 0 12px 26px rgba(201, 24, 74, 0.1);
  }

  .step-connector {
    height: 2px;

    flex: 1;

    margin-top: 65px;

    opacity: 0.65;

    background-image: linear-gradient(to right, #ffccd5 50%, transparent 50%);

    background-size: 10px 2px;
  }

  .step h3 {
    font-family: "Poppins", sans-serif;

    font-size: 1.15rem;

    color: #4a0e0e;

    font-weight: 700;

    margin-bottom: 12px;

    line-height: 1.35;
  }

  .step p {
    color: #8d5b5b;

    font-size: 0.95rem;

    line-height: 1.65;

    margin-bottom: 0;
  }

  .step p b {
    color: #5e2028;

    font-weight: 700;
  }

  .btn-large {
    padding: 20px 40px;

    font-size: 1.2rem;

    border-radius: 50px;

    background: linear-gradient(135deg, #ff4d6d 0%, #c9184a 100%);

    box-shadow: 0 10px 25px rgba(201, 24, 74, 0.3);

    color: white;

    border: none;

    cursor: pointer;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    gap: 12px;

    transition:
      transform 0.3s ease,
      box-shadow 0.3s ease;

    font-family: "Poppins", sans-serif;

    font-weight: 700;
  }

  .btn-large:hover {
    transform: translateY(-2px) scale(1.025);

    box-shadow: 0 15px 30px rgba(201, 24, 74, 0.4);
  }

  .btn-large:active {
    transform: scale(0.98);
  }

  @media (max-width: 992px) {
    .step-connector {
      display: none;
    }

    .steps {
      flex-wrap: wrap;

      justify-content: center;

      gap: 50px 30px;
    }

    .step {
      flex: 0 0 calc(50% - 30px);
    }
  }

  @media (max-width: 768px) {
    .how-it-works {
      padding: 60px 0;
    }

    .section-title {
      font-size: 2.4rem;

      margin-bottom: 50px;

      padding: 0 16px;
    }

    .steps {
      flex-direction: column;

      gap: 46px;

      padding: 0 18px;
    }

    .step {
      width: 100%;

      flex: none;

      padding: 0 12px;
    }

    .step-number {
      position: absolute;
      top: 10px;
      left: 88%;
      transform: translateX(-50%);
      margin: 0;
      display: flex;
    }

    .step-icon {
      margin-top: 0;

      height: 78px;

      padding: 20px;
    }

    .step h3 {
      font-size: 1.1rem;
    }

    .step p {
      max-width: 420px;

      margin-left: auto;
      margin-right: auto;

      font-size: 0.92rem;
    }

    .btn-large {
      width: calc(100% - 32px);

      max-width: 480px;

      padding: 17px 22px;

      font-size: 1rem;
    }
  }

  @media (max-width: 480px) {
    .how-it-works {
      padding: 52px 0;
    }

    .section-title {
      font-size: 2.15rem;

      margin-bottom: 42px;
    }

    .steps {
      gap: 40px;
    }

    .step-icon {
      width: 72px;

      height: 72px;

      padding: 18px;

      border-radius: 22px;
    }

    .step h3 {
      font-size: 1.05rem;
    }

    .step p {
      font-size: 0.9rem;

      line-height: 1.6;
    }
  }
</style>
