<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import NolanSpriteImg from "../../lib/assets/personagens/nolanSprite.png";
  import FrankSpriteImg from "../../lib/assets/personagens/frankSprite.png";
  import Office1 from "../../lib/assets/music/office1.mp3";
  import DialogBattle from "../../lib/assets/music/DialogBattle.mp3";

  import { ativarMusica, pararMusica } from "../../lib/modules/musica.svelte";
  import { dialogo } from "../../lib/modules/dialogo.svelte";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";
  import * as Input from "../../lib/modules/inputs.svelte";

  import { player, frank } from "../../lib/modules/personagens.svelte";
  import {
    CONFIG_PADRAO,
    ControladorMovimento,
  } from "../../lib/modules/movimentacao.svelte";
  import { colisaoObj } from "../../lib/modules/colisoes.svelte";
  import { estado } from "../../lib/modules/interacoes.svelte";

  import LifeBar from "../../lib/components/LifeBar.svelte";
  import ImgDicas from "../../lib/assets/Dicas01.png";
  import ButtonE from "../../lib/components/ButtonE.svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  const DELAY_ENTER_MS = 700;

  player.positionX = 320
  player.positionY = 120;


  const movimento = new ControladorMovimento({
    spriteW: CONFIG_PADRAO.spriteW,
    spriteH: CONFIG_PADRAO.spriteH,
    paredeAltura: CONFIG_PADRAO.paredeAltura,
    margemLateral: CONFIG_PADRAO.margemLateral,
    passoPlayerMs: CONFIG_PADRAO.passoPlayerMs,
    passoFuncMs: CONFIG_PADRAO.passoFuncMs,
    indicesInteracao: {
      bebedouro: 6,
      cafeteira: 11,
      papelDicas: null,
    },
  });

  let playerDiv: HTMLDivElement;
  let funcionarioDiv: HTMLDivElement;
  let playerHitbox: HTMLDivElement;
  let funcionarioHitbox: HTMLDivElement;
  let cenario: HTMLDivElement;

  let bebedouro: HTMLDivElement;
  let cafeteira: HTMLDivElement;

  let interagir = false;
  let buttonEventE = $state(false);
  let rafPlayer = 0;
  let rafFunc = 0;
  let removerListeners: (() => void) | null = null;

  function loopPlayer() {
    if (playerDiv && funcionarioDiv && cenario) {
      const res = movimento.moverPlayer({
        player: player,
        playerDiv: playerDiv,
        playerHitbox: playerHitbox,
        funcionarioHitbox: funcionarioHitbox,
        cenario: cenario,
        dialogoAtivo: dialogo.ativo,
        refs: {
          bebedouro: bebedouro,
          cafeteira: cafeteira,
          papelDicas: null,
          interagir: interagir,
        },
      });
      buttonEventE = res.buttonEventE;

      if (res.colisaoPersonagens !== "" && !dialogo.ativo && Input.buttonE) {
        void ativarMusica(DialogBattle, true);
        movimento.encararUmAoOutro(player, frank);

        void dialogo.reproduzir("office_frank_pre_luta", {
          velocidadeLetraMs: 50,
          delayConfirmarMs: DELAY_ENTER_MS,
          onFim: async (proximaRota) => {
            await intervalo(300);
            if (proximaRota) await goto(proximaRota);
          },
        });
      }
    }
    rafPlayer = requestAnimationFrame(loopPlayer);
  }

  function loopFuncionario() {
    if (playerDiv && funcionarioDiv && cenario) {
      movimento.moverFuncionario({
        funcionario: frank,
        funcionarioDiv: funcionarioDiv,
        funcionarioHitbox: funcionarioHitbox,
        playerHitbox: playerHitbox,
        cenario: cenario,
        dialogoAtivo: dialogo.ativo,
      });
    }
    rafFunc = requestAnimationFrame(loopFuncionario);
  }

  onMount(() => {
    void ativarMusica(Office1, true, 0.3);
    movimento.resetarIA();

    if (cenario) {
      movimento.limitarNaCena(player, cenario, playerHitbox);
      movimento.limitarNaCena(frank, cenario, funcionarioHitbox);
    }

    if (playerDiv) {
      playerDiv.style.left = Math.round(player.positionX) + "px";
      playerDiv.style.top = Math.round(player.positionY) + "px";
    }
    if (funcionarioDiv) {
      funcionarioDiv.style.left = Math.round(frank.positionX) + "px";
      funcionarioDiv.style.top = Math.round(frank.positionY) + "px";
    }

    function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && dialogo.aguardandoEnter) {
        void dialogo.confirmarEnter(DELAY_ENTER_MS);
      }
    }

    window.addEventListener("keydown", pressionarEnter);
    window.addEventListener("keydown", Input.pressionar);
    window.addEventListener("keyup", Input.soltar);

    rafPlayer = requestAnimationFrame(loopPlayer);
    rafFunc = requestAnimationFrame(loopFuncionario);

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
      window.removeEventListener("keydown", Input.pressionar);
      window.removeEventListener("keyup", Input.soltar);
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
  <SkipDialog rota="/luta_2" />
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

{#if buttonEventE && !dialogo.ativo}
  <ButtonE />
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
    style:background-image={`url("${FrankSpriteImg}")`}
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

  <div id="mesa1"><div class="colisao" bind:this={colisaoObj[1]}></div></div>
  <div id="cadeira1"><div class="colisao" bind:this={colisaoObj[2]}></div></div>
  <div id="mesa2"><div class="colisao" bind:this={colisaoObj[3]}></div></div>
  <div id="mesa3"><div class="colisao" bind:this={colisaoObj[4]}></div></div>
  <div id="mesa4"><div class="colisao" bind:this={colisaoObj[5]}></div></div>
  <div id="bebedouro" bind:this={bebedouro}>
    <div class="colisao" bind:this={colisaoObj[6]}></div>
  </div>
  <div id="planta1"><div class="colisao" bind:this={colisaoObj[7]}></div></div>
  <div id="impressora1">
    <div class="colisao" bind:this={colisaoObj[8]}></div>
  </div>
  <div id="impressora2">
    <div class="colisao" bind:this={colisaoObj[9]}></div>
  </div>
  <div id="cadeira2">
    <div class="colisao" bind:this={colisaoObj[10]}></div>
  </div>
  <div id="cafeteira" bind:this={cafeteira}>
    <div class="colisao" bind:this={colisaoObj[11]}></div>
  </div>
  <div id="lixeira"><div class="colisao" bind:this={colisaoObj[12]}></div></div>
  <div id="lixeira-verde">
    <div class="colisao" bind:this={colisaoObj[13]}></div>
  </div>
</div>