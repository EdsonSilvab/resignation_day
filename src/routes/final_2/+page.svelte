<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import Final2Bg from "../../lib/assets/Final2.png";
  import FinalRuimMusic from "../../lib/assets/music/Final_ruim.mp3";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";
  import { ativarMusica, pausarSomDialogo } from "../../lib/modules/musica.svelte";
  import { dialogo } from "../../lib/modules/dialogo.svelte";

  const DELAY_ENTER_MS = 700;

  let mostrarTelaFim = $state(false);
  let cenaEncerrada = false;
  let removerListeners: (() => void) | undefined;

  onMount(() => {
    cenaEncerrada = false;
    void ativarMusica(FinalRuimMusic, true, 0.4);

    function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && dialogo.aguardandoEnter) {
        void dialogo.confirmarEnter(DELAY_ENTER_MS);
      }
    }

    window.addEventListener("keydown", pressionarEnter);

    void (async () => {
      await intervalo(900);
      if (cenaEncerrada) return;

      await dialogo.reproduzir("final_2", {
        velocidadeLetraMs: 50,
        delayConfirmarMs: DELAY_ENTER_MS,
        onFim: async (proximaRota) => {
          pausarSomDialogo();

          // Espera após o fim de todo o diálogo
          await intervalo(1500);
          if (cenaEncerrada) return;

          // Corta para a tela preta com "FIM"
          mostrarTelaFim = true;

          // Espera na tela "FIM" e volta para o menu inicial mantendo a música
          await intervalo(4000);
          if (cenaEncerrada) return;

          await goto(proximaRota ?? "/");
        },
      });
    })();

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
    };
  });

  onDestroy(() => {
    cenaEncerrada = true;
    dialogo.cancelar();
    pausarSomDialogo();
    removerListeners?.();
  });
</script>

{#if dialogo.ativo && !mostrarTelaFim}
  <div class="background-dialog">
    <div class="dialog-box">
      <p id="dialog-text">
        <strong id="personagem-name">{dialogo.personagem}:</strong>
        {dialogo.textoVisivel}
      </p>
      <p id="enter-btn">
        <strong>{dialogo.aguardandoEnter ? "ENTER" : ""}</strong>
      </p>
    </div>
  </div>
{/if}

<div class="final2-scene" style:background-image={`url("${Final2Bg}")`}>
  {#if mostrarTelaFim}
    <div class="tela-fim-triste">
      <span class="texto-fim">FIM</span>
      <span class="subtexto-fim">O PREÇO DA CADEIRA DO CHEFE</span>
    </div>
  {/if}
</div>