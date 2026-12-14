<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import NolanSpriteImg from "../../lib/assets/personagens/nolanSprite.png";
  import CharlesSpriteImg from "../../lib/assets/personagens/charlesSprite.png";
  import MusicMenu from "../../lib/assets/music/music-menu.mp3";

  import { ativarMusica, pararMusica } from "../../lib/modules/musica.svelte";
  import { dialogo } from "../../lib/modules/dialogo.svelte";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import LifeBar from "../../lib/components/LifeBar.svelte";
  import ImgDicas from "../../lib/assets/Dicas01.png";

  import { player, charles } from "../../lib/modules/personagens.svelte";
  import { colisaoObj } from "../../lib/modules/colisoes.svelte";
  import { estado } from "../../lib/modules/interacoes.svelte";
  import {
    CONFIG_PADRAO,
    ControladorMovimento,
    type DirecaoSprite,
  } from "../../lib/modules/movimentacao.svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  // frennte da mesa
  const ALVO_X = 364;
  const ALVO_Y = 352;
  const POS_INICIAL_Y = 480;

  // Ritmo da cutscene 
  const ESPERA_INICIAL_MS = 1400;
  const PAUSA_CHEGADA_MS = 650;
  const VELOCIDADE_CUTSCENE = 0.85;
  const TEMPO_PASSO_MS = 260;
  const DELAY_ENTER_MS = 700;

  const movimento = new ControladorMovimento({
    spriteW: CONFIG_PADRAO.spriteW,
    spriteH: CONFIG_PADRAO.spriteH,
    paredeAltura: CONFIG_PADRAO.paredeAltura,
    margemLateral: CONFIG_PADRAO.margemLateral,
    passoPlayerMs: TEMPO_PASSO_MS,
    passoFuncMs: TEMPO_PASSO_MS,
    indicesInteracao: {
      bebedouro: null,
      cafeteira: null,
      papelDicas: null,
    },
  });

  let playerDiv: HTMLDivElement;
  let funcionarioDiv: HTMLDivElement;

  let playerHitbox: HTMLDivElement;
  let funcionarioHitbox: HTMLDivElement;
  let cenario: HTMLDivElement;

  // cutscene
  let horaInicioCena = 0;
  let cutsceneAtiva = true;
  let chegandoNoAlvo = false;
  let dialogoIniciado = false;
  let charlesVirouParaConversa = false;

  let rafPlayer = 0;
  let rafFunc = 0;
  let removerListeners: (() => void) | null = null;

  async function iniciarCutsceneDialogo() {
    if (dialogoIniciado) return;
    dialogoIniciado = true;
    await intervalo(PAUSA_CHEGADA_MS);

    charlesVirouParaConversa = true;
    movimento.funcDir = 0;
    movimento.funcFrame = 0;

    void dialogo.reproduzir("office_charles_pre_luta", {
      velocidadeLetraMs: 50,
      delayConfirmarMs: DELAY_ENTER_MS,
      onFim: async (proximaRota) => {
        dialogoIniciado = false;
        charlesVirouParaConversa = false;
        await intervalo(300);
        pararMusica();
        if (proximaRota) await goto(proximaRota);
      },
    });
  }

  function animarNolanAteCharles(): void {
    if (!playerDiv || !funcionarioDiv || !cenario) {
      rafPlayer = requestAnimationFrame(animarNolanAteCharles);
      return;
    }

    const agora = performance.now();
    let andou = false;

    if (cutsceneAtiva && !chegandoNoAlvo && !dialogoIniciado) {
      player.positionX = ALVO_X;
      movimento.playerDir = 3;

      if (agora - horaInicioCena >= ESPERA_INICIAL_MS) {
        const dy = ALVO_Y - player.positionY;

        if (Math.abs(dy) > VELOCIDADE_CUTSCENE) {
          player.positionY += Math.sign(dy) * VELOCIDADE_CUTSCENE;
          const novaDir: DirecaoSprite = dy > 0 ? 0 : 3;
          if (movimento.playerDir !== novaDir) movimento.playerDir = novaDir;
          andou = true;
        } else {
          player.positionY = ALVO_Y;
          cutsceneAtiva = false;
          chegandoNoAlvo = true;
          andou = false;

          movimento.playerDir = 3;
          movimento.funcFrame = 0;

          void iniciarCutsceneDialogo();
        }
      }
    }

    movimento.atualizarFramePlayer(andou, agora);
    movimento.aplicarZIndex(playerDiv, player.positionY);

    playerDiv.style.left = Math.round(player.positionX) + "px";
    playerDiv.style.top = Math.round(player.positionY) + "px";

    rafPlayer = requestAnimationFrame(animarNolanAteCharles);
  }

  function manterCharlesNaMesa(): void {
    if (!funcionarioDiv) {
      rafFunc = requestAnimationFrame(manterCharlesNaMesa);
      return;
    }

    movimento.funcDir = charlesVirouParaConversa || dialogo.ativo ? 0 : 3;
    movimento.funcFrame = 0;
    movimento.atualizarFrameFunc(false, performance.now());
    movimento.aplicarZIndex(funcionarioDiv, charles.positionY);

    funcionarioDiv.style.left = Math.round(charles.positionX) + "px";
    funcionarioDiv.style.top = Math.round(charles.positionY) + "px";

    rafFunc = requestAnimationFrame(manterCharlesNaMesa);
  }

  onMount(() => {
    void ativarMusica(MusicMenu, true, 0.35);

    movimento.resetarIA();
    horaInicioCena = performance.now();
    charlesVirouParaConversa = false;
    cutsceneAtiva = true;
    chegandoNoAlvo = false;
    dialogoIniciado = false;

    player.positionX = ALVO_X;
    player.positionY = POS_INICIAL_Y;
    movimento.playerDir = 3;

    charles.positionX = ALVO_X;
    charles.positionY = 280;
    movimento.funcDir = 3;

    if (playerDiv) {
      playerDiv.style.left = Math.round(player.positionX) + "px";
      playerDiv.style.top = Math.round(player.positionY) + "px";
    }
    if (funcionarioDiv) {
      funcionarioDiv.style.left = Math.round(charles.positionX) + "px";
      funcionarioDiv.style.top = Math.round(charles.positionY) + "px";
    }

    function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && dialogo.aguardandoEnter) {
        void dialogo.confirmarEnter(DELAY_ENTER_MS);
      }
    }

    window.addEventListener("keydown", pressionarEnter);
    rafPlayer = requestAnimationFrame(animarNolanAteCharles);
    rafFunc = requestAnimationFrame(manterCharlesNaMesa);

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
      cancelAnimationFrame(rafPlayer);
      cancelAnimationFrame(rafFunc);
    };
  });

  onDestroy(() => {
    dialogo.cancelar();
    pararMusica();
    if (removerListeners) removerListeners();
  });
</script>

{#if estado.dicas}
  <div class="dicas"><img id="dica-img" src={ImgDicas} alt="Dicas" /></div>
{/if}

<LifeBar />

{#if dialogo.ativo}
  <SkipDialog rota="/luta_3" />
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

<div class="scene" bind:this={cenario}>
  <div
    class="player sprite-personagem"
    bind:this={playerDiv}
    style:background-image={`url("${NolanSpriteImg}")`}
    style:background-position={`${-movimento.playerFrame * 72}px ${-movimento.playerDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={movimento.playerDir === 0}
      class:esquerda={movimento.playerDir === 1}
      class:direita={movimento.playerDir === 2}
      class:cima={movimento.playerDir === 3}
      bind:this={playerHitbox}
    ></div>
  </div>

  <div
    class="funcionarios sprite-personagem"
    bind:this={funcionarioDiv}
    style:background-image={`url("${CharlesSpriteImg}")`}
    style:background-position={`${-movimento.funcFrame * 72}px ${-movimento.funcDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={movimento.funcDir === 0}
      class:esquerda={movimento.funcDir === 1}
      class:direita={movimento.funcDir === 2}
      class:cima={movimento.funcDir === 3}
      bind:this={funcionarioHitbox}
    ></div>
  </div>

  <div class="parede">
    <div class="colisao" bind:this={colisaoObj[0]}></div>
  </div>

  <div id="planta-fundo-esq">
    <div class="colisao" bind:this={colisaoObj[1]}></div>
  </div>
  <div id="armario-alto-esq">
    <div class="colisao" bind:this={colisaoObj[2]}></div>
  </div>
  <div id="estante-livros1">
    <div class="colisao" bind:this={colisaoObj[3]}></div>
  </div>
  <div id="estante-livros2">
    <div class="colisao" bind:this={colisaoObj[4]}></div>
  </div>
  <div id="estante-livros3">
    <div class="colisao" bind:this={colisaoObj[5]}></div>
  </div>
  <div id="armario-alto-dir">
    <div class="colisao" bind:this={colisaoObj[6]}></div>
  </div>
  <div id="cabideiro">
    <div class="colisao" bind:this={colisaoObj[7]}></div>
  </div>
  <div id="planta-fundo-dir">
    <div class="colisao" bind:this={colisaoObj[8]}></div>
  </div>

  <div id="cadeira-chefe">
    <div class="colisao" bind:this={colisaoObj[9]}></div>
  </div>
  <div id="mesa-chefe-l">
    <div class="colisao" bind:this={colisaoObj[10]}></div>
  </div>


  <div id="armario-madeira-esq">
    <div class="colisao" bind:this={colisaoObj[11]}></div>
  </div>
  <div id="armario-madeira-dir">
    <div class="colisao" bind:this={colisaoObj[12]}></div>
  </div>
  <div id="planta-frente-esq">
    <div class="colisao" bind:this={colisaoObj[13]}></div>
  </div>
  <div id="planta-frente-dir">
    <div class="colisao" bind:this={colisaoObj[14]}></div>
  </div>
</div>