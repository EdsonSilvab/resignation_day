<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import Final1Bg from "../../lib/assets/Final1.png";
  import FinalBomMusic from "../../lib/assets/music/Final_bom.mp3";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";
  import {
    ativarMusica,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "../../lib/modules/musica.svelte";

  let dialogos = [
    {
      personagem: "NOLAN",
      texto: "...",
    },
    {
      personagem: "NOLAN",
      texto: "NO FIM DAS CONTAS, EU FIZ A MINHA ESCOLHA E VOLTEI PARA A FAMÍLIA.",
    },
    {
      personagem: "NOLAN",
      texto: "JÁ FAZEM DOIS MESES DESDE QUE SAÍ, E EU NÃO PODIA ESTAR MAIS FELIZ.",
    },
    {
      personagem: "NOLAN",
      texto: "ESTOU RECUPERANDO CADA MINUTO DE TEMPO PERDIDO COM A MINHA ESPOSA.",
    },
    {
      personagem: "NOLAN",
      texto: "A MINHA FILHA VOLTOU A TER O PAI POR PERTO TODOS OS DIAS.",
    },
    {
      personagem: "NOLAN",
      texto: "FINALMENTE EU SINTO QUE A MINHA VIDA É MINHA DE NOVO.",
    },
  ];

  let personagem = $state("");
  let continuarDialogo = false;
  let textoVisivel = $state("");
  let enter = $state("");
  let mostrarTelaFim = $state(false);
  let cenaEncerrada = false;

  async function iniciarDialogos() {
    await intervalo(900);

    for (let i = 0; i < dialogos.length; i++) {
      if (cenaEncerrada) return;

      textoVisivel = "";
      personagem = dialogos[i].personagem;

      iniciarSomDialogo();

      for (let j = 0; j < dialogos[i].texto.length; j++) {
        if (cenaEncerrada) return;
        textoVisivel += dialogos[i].texto[j];
        await intervalo(50);
      }

      await intervalo(100);
      pausarSomDialogo();

      await intervalo(500);
      enter = "ENTER";

      continuarDialogo = false;

      while (!continuarDialogo) {
        if (cenaEncerrada) return;
        await intervalo(20);
      }

      enter = "";
    }

    pausarSomDialogo();

    // Espera após o fim de todo o diálogo
    await intervalo(2000);
    if (cenaEncerrada) return;

    // Corta para a tela preta com "FIM"
    mostrarTelaFim = true;

    // Espera na tela "FIM" e volta para o menu inicial mantendo a música
    await intervalo(3000);
    if (cenaEncerrada) return;

    await goto("/");
  }

  let removerListeners: (() => void) | undefined;

  onMount(() => {
    cenaEncerrada = false;
    void ativarMusica(FinalBomMusic, true, 0.4);

    async function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && enter === "ENTER") {
        await intervalo(700);
        continuarDialogo = true;
      }
    }

    window.addEventListener("keydown", pressionarEnter);
    void iniciarDialogos();

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
    };
  });

  onDestroy(() => {
    cenaEncerrada = true;
    pausarSomDialogo();
    removerListeners?.();
  });
</script>

{#if personagem && !mostrarTelaFim}
  <div class="background-dialog">
    <div class="dialog-box">
      <p id="dialog-text">
        <strong id="personagem-name">{personagem}:</strong>
        {textoVisivel}
      </p>
      <p id="enter-btn"><strong>{enter}</strong></p>
    </div>
  </div>
{/if}

<div class="final1-scene" style:background-image={`url("${Final1Bg}")`}>
  {#if mostrarTelaFim}
    <div class="tela-fim-feliz">
      <span class="texto-fim">FIM</span>
      <span class="subtexto-fim">DE VOLTA PARA CASA</span>
    </div>
  {/if}
</div>