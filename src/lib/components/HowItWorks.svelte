<script lang="ts">
  import { Edit3, Send, Heart, Sparkles, ExternalLink } from "lucide-svelte";

  export let onStartCheckout: () => void;
</script>

<section class="how-it-works">
  <div class="container">
    <div class="section-header">
      <span class="eyebrow">
        <Sparkles size={14} strokeWidth={2.2} />
        Fácil, rápido e grátis
      </span>

      <h2 class="text-center section-title">Como criar sua surpresa</h2>

      <p class="section-subtitle">
        Você só precisa de alguns minutos para transformar suas lembranças em um
        presente digital único. Não precisa de cartão nem fazer qualquer pagamento.
      </p>
    </div>

    <div class="steps">
      <!-- STEP 1 -->
      <div class="step">
        <div class="step-number">
          <Heart size={16} fill="white" />
          <span>1</span>
        </div>

        <div class="step-icon">
          <Heart size={32} color="#ff4d6d" />
        </div>

        <h3>Comece grátis</h3>

        <p>
          Entre no criador e comece seu
          <b>Envelope do Amor</b> sem pagar nada e sem informar dados do cartão.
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

        <h3>Personalize sua história</h3>

        <p>
          Adicione suas fotos favoritas, escreva uma mensagem especial, escolha
          sua música e configure o contador do tempo que estão juntos.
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
          <ExternalLink size={32} color="#ff4d6d" />
        </div>

        <h3>Complete algumas etapas patrocinadas</h3>

        <p>
          Para manter o serviço <b>100% grátis</b>, algumas etapas podem
          abrir conteúdo ou ofertas patrocinadas. Sempre avisaremos antes.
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

        <h3>Crie e compartilhe sua surpresa</h3>

        <p>
          Quando terminar, gere seu link exclusivo e compartilhe com essa
          pessoa especial para que ela possa abrir seu
          <b>Envelope do Amor</b>.
        </p>
      </div>
    </div>

    <div class="sponsored-note">
      <Sparkles size={15} strokeWidth={2.2} />
      <span>
        Você não paga com dinheiro. A publicidade nos ajuda a manter esta
        experiência disponível gratuitamente.
      </span>
    </div>

    <div class="text-center mt-8">
      <button class="btn btn-primary btn-large" on:click={onStartCheckout}>
        <Heart size={19} strokeWidth={2.3} />
        Criar meu Envelope do Amor grátis
      </button>

      <p class="cta-note">Grátis · Sem cartão · Pronto em poucos minutos</p>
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

  .container {
    max-width: 1160px;

    margin: 0 auto;
    padding: 0 20px;
  }

  .section-header {
    max-width: 720px;

    margin: 0 auto 76px;

    text-align: center;
  }

  .eyebrow {
    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 7px;

    margin-bottom: 15px;
    padding: 7px 13px;

    border: 1px solid #ffd8e0;
    border-radius: 999px;

    background: rgba(255, 240, 244, 0.9);
    color: #d92e53;

    font-family: "Poppins", sans-serif;

    font-size: 0.68rem;
    font-weight: 800;

    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .section-title {
    font-family: "Great Vibes", cursive;

    color: #5e0b15;

    font-size: clamp(2.5rem, 8vw, 3.5rem);

    margin: 0 0 13px;

    line-height: 1.1;
  }

  .section-subtitle {
    max-width: 620px;

    margin: 0 auto;

    color: #8d686f;

    font-family: "Poppins", sans-serif;

    font-size: 0.94rem;

    line-height: 1.65;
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

    font-family: "Poppins", sans-serif;

    font-size: 0.95rem;

    line-height: 1.65;

    margin-bottom: 0;
  }

  .step p b {
    color: #5e2028;

    font-weight: 700;
  }

  .sponsored-note {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 8px;

    max-width: 720px;

    margin: 46px auto 0;
    padding: 13px 16px;

    border: 1px solid #f3dde2;
    border-radius: 14px;

    background: rgba(255, 250, 251, 0.92);

    color: #8f7077;

    font-family: "Poppins", sans-serif;

    font-size: 0.74rem;
    font-weight: 500;

    line-height: 1.5;

    text-align: center;
  }

  .sponsored-note :global(svg) {
    flex: 0 0 auto;

    color: #d92e53;
  }

  .mt-8 {
    margin-top: 30px;
  }

  .btn-large {
    padding: 20px 40px;

    font-size: 1.1rem;

    border-radius: 50px;

    background: linear-gradient(135deg, #ff4d6d 0%, #c9184a 100%);

    box-shadow: 0 10px 25px rgba(201, 24, 74, 0.3);

    color: white;

    border: none;

    cursor: pointer;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    gap: 10px;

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

  .cta-note {
    margin: 10px 0 0;

    color: #9a7f85;

    font-family: "Poppins", sans-serif;

    font-size: 0.68rem;
    font-weight: 550;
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

    .container {
      padding: 0 16px;
    }

    .section-header {
      margin-bottom: 50px;
    }

    .section-title {
      font-size: 2.4rem;

      margin-bottom: 12px;

      padding: 0 16px;
    }

    .section-subtitle {
      max-width: 430px;

      padding: 0 8px;

      font-size: 0.84rem;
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

    .sponsored-note {
      align-items: flex-start;

      margin-top: 38px;

      padding: 12px 14px;

      font-size: 0.69rem;

      text-align: left;
    }

    .btn-large {
      width: calc(100% - 32px);

      max-width: 480px;

      padding: 17px 22px;

      font-size: 0.95rem;
    }
  }

  @media (max-width: 480px) {
    .how-it-works {
      padding: 52px 0;
    }

    .section-title {
      font-size: 2.15rem;
    }

    .section-header {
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

    .cta-note {
      font-size: 0.63rem;
    }
  }
</style>
