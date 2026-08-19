<script lang="ts">
  import { goto } from "$app/navigation";
  import {
    Heart,
    Mail,
    ArrowRight,
    ShieldCheck,
    Sparkles,
    ArrowLeft,
  } from "lucide-svelte";

  let email = "";
  let isLoading = false;
  let errorMessage = "";
  let successMessage = "";

  async function handleLogin() {
    errorMessage = "";
    successMessage = "";
    isLoading = true;

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const response = await fetch("/api/account/envelopes", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        errorMessage =
          "No encontramos una compra aprobada asociada a este correo.";
        return;
      }

      localStorage.setItem("envelope-customer-email", normalizedEmail);

      localStorage.setItem(
        "envelope-customer-data",
        JSON.stringify(result.envelopes ?? []),
      );

      goto("/cliente");
    } catch (error) {
      console.error(error);

      errorMessage = "No pudimos acceder a tu cuenta. Inténtalo nuevamente.";
    } finally {
      isLoading = false;
    }
  }
</script>

<svelte:head>
  <title>Área del cliente | Sobre del Amor</title>

  <meta
    name="description"
    content="Accede a tus Sobres del Amor utilizando el correo de tu compra."
  />

  <link rel="preconnect" href="https://fonts.googleapis.com" />

  <link
    rel="preconnect"
    href="https://fonts.gstatic.com"
    crossorigin="anonymous"
  />

  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Roboto:wght@400;500;700&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<main class="auth-page">
  <div class="background-decoration glow-left"></div>
  <div class="background-decoration glow-right"></div>

  <div class="floating-heart floating-heart-one">
    <Heart size={18} fill="currentColor" />
  </div>

  <div class="floating-heart floating-heart-two">
    <Heart size={12} fill="currentColor" />
  </div>

  <section class="auth-card">
    <div class="brand">
      <div class="brand-icon">
        <Heart size={24} strokeWidth={1.8} fill="currentColor" />
      </div>

      <div class="brand-copy">
        <strong>Sobre del Amor</strong>
        <span>Tu historia, siempre contigo</span>
      </div>
    </div>

    <div class="auth-content">
      <div class="eyebrow">
        <Sparkles size={13} strokeWidth={2} />
        <span>Área exclusiva</span>
      </div>

      <h1>
        Vuelve a tus
        <span>momentos especiales</span>
      </h1>

      <p class="subtitle">
        Ingresa el correo utilizado en tu compra para acceder a todos tus Sobres
        del Amor.
      </p>

      <form on:submit|preventDefault={handleLogin}>
        <div class="field">
          <label for="email"> Correo electrónico </label>

          <div class="input-container">
            <Mail size={18} strokeWidth={1.8} class="input-icon" />

            <input
              id="email"
              type="email"
              bind:value={email}
              required
              autocomplete="email"
              placeholder="tu@email.com"
            />
          </div>
        </div>

        {#if errorMessage}
          <div class="feedback error" role="alert">
            {errorMessage}
          </div>
        {/if}

        {#if successMessage}
          <div class="feedback success">
            {successMessage}
          </div>
        {/if}

        <button
          type="submit"
          class="login-button"
          disabled={isLoading || !email.trim()}
        >
          <span>
            {isLoading ? "Buscando tus sobres..." : "Acceder a mis sobres"}
          </span>

          {#if isLoading}
            <span class="spinner"></span>
          {:else}
            <ArrowRight size={18} strokeWidth={2.2} />
          {/if}
        </button>
      </form>

      <div class="secure-message">
        <ShieldCheck size={14} strokeWidth={2} />

        <span> Acceso privado vinculado a tu compra </span>
      </div>

      <a href="/" class="back-link">
        <ArrowLeft size={14} strokeWidth={2} />
        Volver al inicio
      </a>
    </div>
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

    color: #32161d;
  }

  .auth-page {
    position: relative;

    min-height: 100svh;

    display: flex;

    align-items: center;
    justify-content: center;

    padding: 32px 20px;

    overflow: hidden;

    background: radial-gradient(
        circle at 14% 12%,
        rgba(255, 191, 203, 0.38),
        transparent 32%
      ),
      radial-gradient(
        circle at 85% 88%,
        rgba(246, 203, 219, 0.42),
        transparent 34%
      ),
      linear-gradient(145deg, #fffafa 0%, #fff6f8 45%, #fffafb 100%);
  }

  .background-decoration {
    position: absolute;

    border-radius: 999px;

    pointer-events: none;

    filter: blur(20px);
  }

  .glow-left {
    width: 300px;
    height: 300px;

    top: -130px;
    left: -120px;

    background: rgba(246, 105, 138, 0.12);
  }

  .glow-right {
    width: 350px;
    height: 350px;

    right: -160px;
    bottom: -160px;

    background: rgba(219, 39, 119, 0.1);
  }

  .floating-heart {
    position: absolute;

    color: rgba(213, 50, 89, 0.12);

    pointer-events: none;
  }

  .floating-heart-one {
    top: 17%;
    right: 14%;

    transform: rotate(14deg);
  }

  .floating-heart-two {
    bottom: 17%;
    left: 13%;

    transform: rotate(-12deg);
  }

  .auth-card {
    position: relative;

    z-index: 2;

    width: min(100%, 470px);

    padding: 10px;

    border: 1px solid rgba(236, 205, 213, 0.78);

    border-radius: 30px;

    background: rgba(255, 255, 255, 0.82);

    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);

    box-shadow:
      0 30px 80px rgba(107, 29, 50, 0.1),
      0 8px 30px rgba(107, 29, 50, 0.04);
  }

  .brand {
    display: flex;

    align-items: center;

    gap: 13px;

    padding: 17px 18px;

    border-radius: 21px;

    border: 1px solid rgba(241, 217, 224, 0.9);

    background: linear-gradient(
      135deg,
      rgba(255, 250, 251, 0.96),
      rgba(255, 241, 245, 0.94)
    );
  }

  .brand-icon {
    width: 46px;
    height: 46px;

    flex-shrink: 0;

    display: flex;

    align-items: center;
    justify-content: center;

    border-radius: 14px;

    color: white;

    background: linear-gradient(135deg, #f04470 0%, #c8174a 100%);

    box-shadow: 0 9px 22px rgba(201, 24, 74, 0.2);
  }

  .brand-copy {
    display: flex;

    flex-direction: column;

    gap: 2px;

    min-width: 0;
  }

  .brand-copy strong {
    color: #481823;

    font-family: "Inter", sans-serif;

    font-size: 0.95rem;

    font-weight: 800;

    letter-spacing: -0.02em;
  }

  .brand-copy span {
    color: #9b747e;

    font-family: "Roboto", sans-serif;

    font-size: 0.68rem;

    font-weight: 400;
  }

  .auth-content {
    padding: 34px 30px 24px;
  }

  .eyebrow {
    display: inline-flex;

    align-items: center;

    gap: 6px;

    margin-bottom: 12px;

    color: #d52255;

    font-size: 0.68rem;

    font-weight: 800;

    text-transform: uppercase;

    letter-spacing: 0.1em;
  }

  h1 {
    margin: 0;

    color: #38141d;

    font-family: "Inter", sans-serif;

    font-size: clamp(2rem, 6vw, 2.75rem);

    font-weight: 800;

    line-height: 1.02;

    letter-spacing: -0.055em;
  }

  h1 span {
    display: block;

    color: #cb1d4f;
  }

  .subtitle {
    max-width: 360px;

    margin: 16px 0 0;

    color: #89666f;

    font-family: "Roboto", sans-serif;

    font-size: 0.9rem;

    line-height: 1.65;
  }

  form {
    display: grid;

    gap: 13px;

    margin-top: 29px;
  }

  .field {
    display: grid;

    gap: 8px;
  }

  label {
    color: #56323b;

    font-family: "Inter", sans-serif;

    font-size: 0.76rem;

    font-weight: 700;
  }

  .input-container {
    position: relative;

    width: 100%;
  }

  .input-container :global(.input-icon) {
    position: absolute;

    top: 50%;
    left: 16px;

    transform: translateY(-50%);

    color: #b78b96;

    pointer-events: none;
  }

  input {
    width: 100%;

    height: 54px;

    padding: 0 16px 0 46px;

    border: 1px solid #ead4da;

    border-radius: 14px;

    outline: none;

    color: #3d1d25;

    background: #ffffff;

    font-family: "Inter", sans-serif;

    font-size: 0.88rem;

    transition:
      border-color 0.18s ease,
      box-shadow 0.18s ease,
      background 0.18s ease;
  }

  input::placeholder {
    color: #b7a1a7;
  }

  input:hover {
    border-color: #dfbcc5;
  }

  input:focus {
    border-color: #df496e;

    box-shadow: 0 0 0 4px rgba(223, 73, 110, 0.09);
  }

  .login-button {
    width: 100%;

    min-height: 54px;

    display: flex;

    align-items: center;
    justify-content: center;

    gap: 8px;

    margin-top: 3px;

    padding: 14px 18px;

    border: 0;

    border-radius: 14px;

    color: white;

    background: linear-gradient(135deg, #eb3765 0%, #c9184a 100%);

    font-family: "Inter", sans-serif;

    font-size: 0.85rem;

    font-weight: 800;

    cursor: pointer;

    box-shadow: 0 11px 25px rgba(201, 24, 74, 0.2);

    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease,
      opacity 0.18s ease;
  }

  .login-button:hover:not(:disabled) {
    transform: translateY(-1px);

    box-shadow: 0 15px 30px rgba(201, 24, 74, 0.25);
  }

  .login-button:active:not(:disabled) {
    transform: scale(0.99);
  }

  .login-button:disabled {
    opacity: 0.55;

    cursor: not-allowed;

    box-shadow: none;
  }

  .spinner {
    width: 16px;
    height: 16px;

    border: 2px solid rgba(255, 255, 255, 0.38);

    border-top-color: #fff;

    border-radius: 50%;

    animation: spin 0.65s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .feedback {
    margin: 0;

    padding: 11px 12px;

    border-radius: 10px;

    font-family: "Roboto", sans-serif;

    font-size: 0.73rem;

    line-height: 1.45;
  }

  .feedback.error {
    color: #9f1239;

    border: 1px solid #fecdd3;

    background: #fff1f2;
  }

  .feedback.success {
    color: #166534;

    border: 1px solid #bbf7d0;

    background: #f0fdf4;
  }

  .secure-message {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 6px;

    margin-top: 17px;

    color: #947981;

    font-family: "Roboto", sans-serif;

    font-size: 0.65rem;
  }

  .secure-message svg {
    color: #4d9a70;

    flex-shrink: 0;
  }

  .back-link {
    width: fit-content;

    display: flex;

    align-items: center;
    justify-content: center;

    gap: 5px;

    margin: 20px auto 0;

    color: #92737b;

    font-family: "Inter", sans-serif;

    font-size: 0.71rem;

    font-weight: 600;

    text-decoration: none;

    transition:
      color 0.18s ease,
      transform 0.18s ease;
  }

  .back-link:hover {
    color: #c9184a;

    transform: translateX(-2px);
  }

  @media (max-width: 520px) {
    .auth-page {
      padding: 16px 11px;
    }

    .auth-card {
      padding: 8px;

      border-radius: 24px;
    }

    .brand {
      padding: 14px;

      border-radius: 18px;
    }

    .brand-icon {
      width: 42px;
      height: 42px;

      border-radius: 13px;
    }

    .brand-copy strong {
      font-size: 0.9rem;
    }

    .brand-copy span {
      font-size: 0.64rem;
    }

    .auth-content {
      padding: 28px 18px 20px;
    }

    h1 {
      font-size: 1.95rem;
    }

    .subtitle {
      font-size: 0.82rem;
    }

    form {
      margin-top: 24px;
    }

    input,
    .login-button {
      min-height: 52px;
    }
  }

  @media (max-width: 380px) {
    .auth-page {
      padding: 10px 7px;
    }

    .auth-card {
      border-radius: 20px;
    }

    .auth-content {
      padding: 24px 14px 18px;
    }

    h1 {
      font-size: 1.75rem;
    }

    .subtitle {
      font-size: 0.77rem;
    }

    input {
      height: 50px;

      font-size: 0.82rem;
    }

    .login-button {
      min-height: 50px;

      font-size: 0.8rem;
    }
  }
</style>
