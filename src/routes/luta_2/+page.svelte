<script lang="ts">
  import "./style.css";
  import { onDestroy, onMount } from "svelte";

  import Frank from "../../lib/assets/personagens/frank.png";
  import FrankDano from "../../lib/assets/personagens/frankDano.png";
  import Nolan from "../../lib/assets/personagens/nolan.png";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import { player, frank } from "#lib/modules/personagens.svelte.ts";
  import { goto } from "$app/navigation";
  import {
    ativarMusica,
    pararMusica,
    iniciarSom,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "#lib/modules/musica.svelte.ts";
  import SomDano from "../../lib/assets/music/attack_sound.mp3";
  import BattleMusic from "../../lib/assets/music/BattleMusic.mp3";
  import DialogBattle from "../../lib/assets/music/DialogBattle.mp3";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  let musicaParada: boolean = false;
  let musicaDialogoAtiva: boolean = false;

  async function tocarMusicaBatalha() {
    musicaParada = false;
    musicaDialogoAtiva = false;
    await ativarMusica(BattleMusic, true);
  }

  function pararMusicaBatalha() {
    if (musicaParada) return;
    musicaParada = true;
    pararMusica();
  }

  async function tocarMusicaDialogoPosLuta() {
    if (musicaDialogoAtiva) return;
    musicaDialogoAtiva = true;
    musicaParada = false;
    pararMusica();
    await ativarMusica(DialogBattle, true);
  }

  function pararMusicaDialogoPosLuta() {
    if (!musicaDialogoAtiva) return;
    musicaDialogoAtiva = false;
    musicaParada = true;
    pararMusica();
  }

  onMount(() => {
    tocarMusicaBatalha();
  });

  onDestroy(() => {
    pararMusicaBatalha();
    pararMusicaDialogoPosLuta();
  });

  const attacks = player.ataques;
  const enemyAttacks = frank.ataques;

  let selected: number = $state(0);
  let levouHit: boolean = $state(false);
  let playerLevouHit: boolean = $state(false);
  let playerAtacando: boolean = $state(false);
  let frankAtacando: boolean = $state(false);
  let golpePesado: boolean = $state(false);
  let hitstopAtivo: boolean = $state(false);
  let turnoEmAndamento: boolean = $state(false);
  let danoEfeito: number | null = $state(null);
  let playerDamagePopup: number | null = $state(null);
  let battleLog: string = $state(
    "Frank bloqueia o seu caminho! Escolha seu golpe:",
  );

  let ocultarHudVitoria: boolean = $state(false);
  let transicaoMorteFrank: boolean = $state(false);
  let dialogoPosLutaAtivo: boolean = $state(false);
  let personagemDialogo: string = $state("");
  let textoDialogoPosLuta: string = $state("");
  let enterPosLuta: string = $state("");
  let avancarPosLuta: boolean = false;
  let transicaoFimAtiva: boolean = $state(false);
  let nolanDerrotado: boolean = $state(false);
  let frankCaindoNoFim: boolean = $state(false);

  const falasPosLuta = [
    {
      personagem: "FRANK",
      texto: "ANTES DE IR, TOMA UMA ÁGUA E DÁ UMA RESPIRADA. VOU RECUPERAR SEU FÔLEGO.",
    },
    {
      personagem: "FRANK",
      texto: "PRONTO, VIDA CHEIA DE NOVO. SE VAI ENCARAR O CHEFE, VAI INTEIRO.",
    },
  ];

  let hpColor = $derived(
    frank.vida > 50 ? "#2ecc71" : frank.vida > 20 ? "#f1c40f" : "#e74c3c",
  );

  let playerHpColor = $derived(
    (player.vida ?? 100) > 50
      ? "#2ecc71"
      : (player.vida ?? 100) > 20
        ? "#f1c40f"
        : "#e74c3c",
  );

  let modoAdrenalina = $derived(
    !dialogoPosLutaAtivo &&
      !ocultarHudVitoria &&
      ((player.vida ?? 100) <= 30 || frank.vida <= 30),
  );

  async function dispararHitstop(duracaoMs = 85) {
    hitstopAtivo = true;
    await intervalo(duracaoMs);
    hitstopAtivo = false;
  }

  function resetarStatusBatalha() {
    nolanDerrotado = false;
    frankCaindoNoFim = false;
    ocultarHudVitoria = false;
    transicaoMorteFrank = false;
    levouHit = false;
    playerLevouHit = false;
    danoEfeito = null;
    playerDamagePopup = null;
    turnoEmAndamento = false;
    golpePesado = false;
    hitstopAtivo = false;
  }

  async function iniciarDialogoPosLuta() {
    pararMusicaBatalha();
    await intervalo(450);
    await dispararHitstop(160);
    await intervalo(450);

    ocultarHudVitoria = true;
    transicaoMorteFrank = true;
    await intervalo(700);

    textoDialogoPosLuta = "";
    enterPosLuta = "";
    personagemDialogo = falasPosLuta[0].personagem;
    dialogoPosLutaAtivo = true;

    await tocarMusicaDialogoPosLuta();
    await intervalo(500);
    transicaoMorteFrank = false;

    for (const fala of falasPosLuta) {
      textoDialogoPosLuta = "";
      enterPosLuta = "";
      personagemDialogo = fala.personagem;
      iniciarSomDialogo();

      for (const char of fala.texto) {
        textoDialogoPosLuta += char;
        await intervalo(45);
      }

      await intervalo(100);
      pausarSomDialogo();

      enterPosLuta = "ENTER";
      avancarPosLuta = false;

      while (!avancarPosLuta) {
        await intervalo(20);
      }
    }

    enterPosLuta = "";
    dialogoPosLutaAtivo = false;

    await intervalo(1100);
    frankCaindoNoFim = true;
    await intervalo(450);

    transicaoFimAtiva = true;
    await intervalo(1600);

    pararMusicaDialogoPosLuta();
    resetarStatusBatalha();
    await goto("/office3");
  }

  async function atacar(index: number) {
    if (
      turnoEmAndamento ||
      dialogoPosLutaAtivo ||
      transicaoMorteFrank ||
      transicaoFimAtiva ||
      nolanDerrotado ||
      frank.vida <= 0 ||
      (player.vida ?? 100) <= 0
    ) {
      return;
    }

    turnoEmAndamento = true;
    selected = index;

    const attack = attacks[selected];
    golpePesado = (attack.dano ?? 0) >= 0.35;

    playerAtacando = true;
    await intervalo(320);

    const dano = Math.max(5, Math.floor(frank.vida * attack.dano));
    iniciarSom(SomDano, false);
    frank.vida = Math.max(0, frank.vida - dano);

    danoEfeito = dano;
    levouHit = true;

    await dispararHitstop(golpePesado ? 130 : 85);
    playerAtacando = false;

    if (frank.vida <= 0) {
      player.vida = 100;
      pararMusicaBatalha();
      battleLog = `Nolan usou ${attack.name}! FRANK foi NOCAUTEADO! Vida recuperada!`;

      await intervalo(1200);
      levouHit = false;
      danoEfeito = null;
      golpePesado = false;

      await iniciarDialogoPosLuta();
      return;
    }

    battleLog = golpePesado
      ? `Nolan usou ${attack.name}! (-${dano} HP)`
      : `Nolan usou ${attack.name}! ${attack.desc} (-${dano} HP)`;

    await intervalo(260);
    levouHit = false;
    danoEfeito = null;
    golpePesado = false;

    await intervalo(900);

    if ((player.vida ?? 100) <= 0 || nolanDerrotado) {
      turnoEmAndamento = false;
      return;
    }

    frankAtacando = true;
    const ataqueAleatorio =
      enemyAttacks[Math.floor(Math.random() * enemyAttacks.length)];
    const danoInimigo = Math.max(
      5,
      Math.floor((player.vida ?? 100) * ataqueAleatorio.dano),
    );

    await intervalo(480);
    iniciarSom(SomDano, false);

    const novaVidaPlayer = Math.max(0, (player.vida ?? 100) - danoInimigo);
    player.vida = novaVidaPlayer;

    playerDamagePopup = danoInimigo;
    playerLevouHit = true;

    await dispararHitstop(110);

    if (novaVidaPlayer <= 0) {
      pararMusicaBatalha();
      nolanDerrotado = true;
      battleLog = `Frank usou ${ataqueAleatorio.name}! Nolan foi derrotado... Game Over!`;
      await intervalo(1300);
      resetarStatusBatalha();
      await goto("/game_over");
      return;
    }

    battleLog = `Frank usou ${ataqueAleatorio.name}! ${ataqueAleatorio.desc} (-${danoInimigo} HP)`;

    await intervalo(520);
    frankAtacando = false;
    playerLevouHit = false;
    playerDamagePopup = null;
    turnoEmAndamento = false;
  }

  async function handleKeydown(e: KeyboardEvent) {
    if (transicaoFimAtiva || transicaoMorteFrank) return;

    if (dialogoPosLutaAtivo) {
      if (e.key === "Enter" && enterPosLuta === "ENTER") {
        e.preventDefault();
        await intervalo(700);
        avancarPosLuta = true;
      }
      return;
    }

    if (turnoEmAndamento || nolanDerrotado) return;

    switch (e.key) {
      case "ArrowRight":
      case "d":
        selected = selected % 2 === 0 ? selected + 1 : selected;
        break;
      case "ArrowLeft":
      case "a":
        selected = selected % 2 === 1 ? selected - 1 : selected;
        break;
      case "ArrowDown":
      case "s":
        selected = selected < 2 ? selected + 2 : selected;
        break;
      case "ArrowUp":
      case "w":
        selected = selected >= 2 ? selected - 2 : selected;
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        await atacar(selected);
        break;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if transicaoMorteFrank}
  <div class="transicao-morte-frank"></div>
{/if}

{#if dialogoPosLutaAtivo}
  <SkipDialog rota="/office3" />
  <div class="background-dialog">
    <div class="dialog-box">
      <p id="dialog-text">
        <strong id="personagem-name">{personagemDialogo}:</strong>
        {textoDialogoPosLuta}
      </p>
      <p id="enter-btn"><strong>{enterPosLuta}</strong></p>
    </div>
  </div>
{/if}

{#if transicaoFimAtiva}
  <div class="transicao-fim-batalha"></div>
{/if}

<div
  class="battle-arena"
  class:modo-apenas-dialogo={dialogoPosLutaAtivo}
  class:adrenalina={modoAdrenalina}
  class:hitstop={hitstopAtivo}
>
  <div class="arena-speedlines" aria-hidden="true"></div>
  <div class="arena-vignette" aria-hidden="true"></div>

  <div class="stage">
    {#if !dialogoPosLutaAtivo && !ocultarHudVitoria}
      <div class="rpg-box enemy-hud" class:hud-hit={levouHit}>
        <div class="hud-header">
          <span class="char-name">FRANK</span>
          {#if golpePesado && levouHit}
            <span class="tag-riff">GOLPE CRÍTICO!</span>
          {/if}
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>
          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {frank.vida}%; background-color: {hpColor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{frank.vida} / 100</div>
      </div>
    {/if}

    <div class="enemy-spot">
      {#if danoEfeito !== null}
        <span class="damage-number" class:damage-heavy={golpePesado}>
          -{danoEfeito}
        </span>
      {/if}

      <div
        class="frank-avatar"
        class:enemy-lunge={frankAtacando}
        class:idle={!frankAtacando && !levouHit && !frankCaindoNoFim}
      >
        <div class="slash-fx" class:active={levouHit} aria-hidden="true"></div>
        <img
          src={levouHit ? FrankDano : Frank}
          alt="Frank"
          class="sprite frank-sprite"
          class:shake={levouHit}
          class:defeated={frankCaindoNoFim}
        />
      </div>
    </div>

    <div class="player-spot" class:nolan-dialogo-pos-luta={dialogoPosLutaAtivo}>
      {#if playerDamagePopup !== null}
        <span class="damage-number player-damage damage-heavy">
          -{playerDamagePopup}
        </span>
      {/if}

      <div
        class="nolan-avatar"
        class:lunge={playerAtacando}
        class:shake={playerLevouHit}
        class:idle={!playerAtacando && !playerLevouHit}
      >
        <div
          class="slash-fx slash-player"
          class:active={playerLevouHit}
          aria-hidden="true"
        ></div>
        <img src={Nolan} alt="Nolan" class="sprite player-sprite" />
      </div>
    </div>

    {#if !dialogoPosLutaAtivo && !ocultarHudVitoria}
      <div
        class="rpg-box player-hud"
        class:hud-hit={playerLevouHit}
        class:hud-danger={(player.vida ?? 100) <= 30}
      >
        <div class="hud-header">
          <span class="char-name">NOLAN</span>
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>
          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {player.vida ??
                100}%; background-color: {playerHpColor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{player.vida ?? 100} / 100</div>
      </div>
    {/if}
  </div>

  {#if !dialogoPosLutaAtivo && !ocultarHudVitoria}
    <div class="bottom-panel">
      <div class="rpg-box dialog-box-fight">
        <p>{battleLog}</p>
      </div>

      <div class="rpg-box attack-menu">
        {#each attacks as attack, index}
          <button
            type="button"
            class="attack-btn"
            class:selected={selected === index}
            onclick={() => atacar(index)}
            onmouseenter={() => {
              if (!turnoEmAndamento && !dialogoPosLutaAtivo && !nolanDerrotado)
                selected = index;
            }}
            disabled={turnoEmAndamento ||
              dialogoPosLutaAtivo ||
              nolanDerrotado ||
              frank.vida <= 0 ||
              (player.vida ?? 100) <= 0}
          >
            <span class="cursor">▶</span>
            {attack.name}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>