<script lang="ts">
  import { onMount } from "svelte";
  import { PUBLIC_MONETAG_ZONE_ID } from "$env/dynamic/public";

  export let label = "Publicidad";
  export let className = "";

  let adHost: HTMLDivElement;

  onMount(() => {
    if (!PUBLIC_MONETAG_ZONE_ID || !adHost) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://fpyf8.com/88/tag.min.js";
    script.dataset.zone = PUBLIC_MONETAG_ZONE_ID;
    script.dataset.cfasync = "false";
    adHost.appendChild(script);
  });
</script>

<div class={`monetag-slot ${className}`} bind:this={adHost} aria-label={label}>
  {#if !PUBLIC_MONETAG_ZONE_ID}
    <span>{label}</span>
  {/if}
</div>

<style>
  .monetag-slot {
    min-height: 90px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: #a47c85;
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
</style>
