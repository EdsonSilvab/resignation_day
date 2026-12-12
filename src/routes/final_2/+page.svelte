<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import Final2Bg from "../../lib/assets/Final2.png";
  import FinalRuimMusic from "../../lib/assets/music/Final_ruim.mp3";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";
  import {
    ativarMusica,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "../../lib/modules/musica.svelte";

  let dialogos = [
    {
      personagem: "OLIVER",
      texto: "...",
    },
    {
      personagem: "OLIVER",
      texto: "NO FIM, NOLAN ASSUMIU O LUGAR DE CHARLES.",
    },
    {
      personagem: "OLIVER",
      texto: "ANTES, EU ACHAVA QUE FICAR AQUI ERA O MELHOR CAMINHO PRA ELE.",
    },
    {
      personagem: "OLIVER",
      texto: "ELE GANHOU DINHEIRO E PODER, MAS, VALEU A PENA?",
    },
    {
      personagem: "OLIVER",
      texto: "QUASE NINGUÉM VIA MAIS O NOLAN DE PERTO. A ROTINA ENGOLIU TUDO.",
    },
    {
      personagem: "OLIVER",
      texto: "A ESPOSA FICOU PREOCUPADA, A DISTÂNCIA CRESCIA EM CASA.",
    },
    {
      personagem: "OLIVER",
      texto: "A FILHA CONTINUAVA PERGUNTANDO PELO PAI.",
    },
    {
      personagem: "OLIVER",
      texto: "ELE FICOU COM O CARGO, MAS PERDEU A FAMÍLIA NO CAMINHO.",
    },
    {
      personagem: "OLIVER",
      texto: "EU SINTO FALTA DO CARA QUE ELE ERA ANTES.",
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
    await intervalo(1500);
    if (cenaEncerrada) return;

    // Corta para a tela preta com "FIM"
    mostrarTelaFim = true;

    // Espera na tela "FIM" e volta para o menu inicial mantendo a música
    await intervalo(4000);
    if (cenaEncerrada) return;

    await goto("/");
  }

  let removerListeners: (() => void) | undefined;

  onMount(() => {
    cenaEncerrada = false;
    void ativarMusica(FinalRuimMusic, true, 0.4);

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

<div class="final2-scene" style:background-image={`url("${Final2Bg}")`}>
  {#if mostrarTelaFim}
    <div class="tela-fim-triste">
      <span class="texto-fim">FIM</span>
      <span class="subtexto-fim">O PREÇO DA CADEIRA DO CHEFE</span>
    </div>
  {/if}
</div>