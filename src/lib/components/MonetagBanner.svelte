<script lang="ts">
    import { onMount } from "svelte";
    import { PUBLIC_MONETAG_ZONE_ID } from "$env/static/public";

    export let label = "Publicidad";
    export let className = "";
</script>

<head>
    <script>
        (function (s) {
            (s.dataset.zone = "11627701"),
                (s.src = "https://nap5k.com/tag.min.js");
        })(
            [document.documentElement, document.body]
                .filter(Boolean)
                .pop()
                .appendChild(document.createElement("script")),
        );
    </script> 
</head>

<!-- <div class={`monetag-slot ${className}`} bind:this={adHost} aria-label={label}>
    {#if !PUBLIC_MONETAG_ZONE_ID}
        <span>{label}</span>
    {/if}
</div> -->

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
