<script lang="ts">
  import "./style.css";
  import { onDestroy, onMount } from "svelte";

  import Oliver from "../../lib/assets/personagens/oliver.png";
  import OliverDano from "../../lib/assets/personagens/oliverDano.png";
  import Nolan from "../../lib/assets/personagens/nolan.png";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import { player, oliver } from "#lib/modules/personagens.svelte.ts";
  import { goto } from "$app/navigation";
  import {
    ativarMusica,
    pararMusica,
    iniciarSom,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "../../lib/modules/musica.svelte";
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

  // ataques
  const attacks = player.ataques;
  const enemyAttacks = oliver.ataques;

  // estados da batalha
  let selected: number = $state(0);

  let levouHit: boolean = $state(false);
  let playerLevouHit: boolean = $state(false);

  let playerAtacando: boolean = $state(false);
  let oliverAtacando: boolean = $state(false);

  // efeitos de adrenalina / impacto (sem flash branco e sem tremor de tela)
  let golpePesado: boolean = $state(false);
  let hitstopAtivo: boolean = $state(false);

  // controla o bloqueio do HUD durante o turno inteiro
  let turnoEmAndamento: boolean = $state(false);

  let danoEfeito: number | null = $state(null);
  let playerDamagePopup: number | null = $state(null);

  let battleLog: string = $state(
    "Oliver bloqueia o seu caminho! Escolha seu golpe:",
  );

  // diálogo pós-vitória e transições
  let ocultarHudVitoria: boolean = $state(false);
  let transicaoMorteOliver: boolean = $state(false);
  let dialogoPosLutaAtivo: boolean = $state(false);
  let personagemDialogo: string = $state("");
  let textoDialogoPosLuta: string = $state("");
  let enterPosLuta: string = $state("");
  let avancarPosLuta: boolean = false;
  let transicaoFimAtiva: boolean = $state(false);
  let nolanDerrotado: boolean = $state(false);
  let oliverCaindoNoFim: boolean = $state(false);

  const falasPosLuta = [
    {
      personagem: "OLIVER",
      texto: "CARAMBA... VOCÊ REALMENTE NÃO BRINCOU EM SERVIÇO.",
    },
    {
      personagem: "OLIVER",
      texto: "CONFESSO QUE VOU SENTIR FALTA DE TER VOCÊ POR AQUI, CARA.",
    },
    {
      personagem: "OLIVER",
      texto: "GOSTARIA QUE VOCÊ FICASSE, MAS SEI QUE ESSA É UMA DECISÃO SUA.",
    },
    {
      personagem: "NOLAN",
      texto: "VALEU, OLIVER. TAMBÉM VOU SENTIR FALTA DE VOCÊ.",
    },
    {
      personagem: "OLIVER",
      texto: "ENTÃO... BOA SORTE NO PRÓXIMO ESCRITÓRIO!",
    },
    {
      personagem: "OLIVER",
      texto: "E TOMA CUIDADO COM O FRANK. OUVI DIZER QUE ELE NÃO É NADA FÁCIL.",
    },
    {
      personagem: "OLIVER",
      texto: "SE CUIDA, CARA. FOI BOM TRABALHAR COM VOCÊ.",
    },
  ];

  // cores da barra de vida
  let hpColor = $derived(
    oliver.vida > 50 ? "#2ecc71" : oliver.vida > 20 ? "#f1c40f" : "#e74c3c",
  );

  let playerHpColor = $derived(
    (player.vida ?? 100) > 50
      ? "#2ecc71"
      : (player.vida ?? 100) > 20
        ? "#f1c40f"
        : "#e74c3c",
  );

  // ativa pulso de tensão quando qualquer um está crítico
  let modoAdrenalina = $derived(
    !dialogoPosLutaAtivo &&
      !ocultarHudVitoria &&
      ((player.vida ?? 100) <= 30 || oliver.vida <= 30),
  );

  async function dispararHitstop(duracaoMs = 85) {
    hitstopAtivo = true;
    await intervalo(duracaoMs);
    hitstopAtivo = false;
  }

  function resetarStatusBatalha() {
    nolanDerrotado = false;
    oliverCaindoNoFim = false;
    ocultarHudVitoria = false;
    transicaoMorteOliver = false;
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

    // 1. Esconde o HUD e inicia o fechamento da tela preta (sem abrir o diálogo ainda)
    ocultarHudVitoria = true;
    transicaoMorteOliver = true;

    // Espera a tela preta fechar bem antes de montar o diálogo
    await intervalo(700);

    // 2. Prepara a primeira fala já com a tela preta fechada por cima
    textoDialogoPosLuta = "";
    enterPosLuta = "";
    personagemDialogo = falasPosLuta[0].personagem;
    dialogoPosLutaAtivo = true;

    // Inicia a música do diálogo em loop assim que ele começa
    await tocarMusicaDialogoPosLuta();

    // Espera o resto da animação da tela preta abrir revelando o diálogo
    await intervalo(500);
    transicaoMorteOliver = false;

    for (let i = 0; i < falasPosLuta.length; i++) {
      textoDialogoPosLuta = "";
      enterPosLuta = "";
      personagemDialogo = falasPosLuta[i].personagem;
      iniciarSomDialogo();

      for (let j = 0; j < falasPosLuta[i].texto.length; j++) {
        textoDialogoPosLuta += falasPosLuta[i].texto[j];
        await intervalo(42);
      }

      await intervalo(90);
      pausarSomDialogo();

      enterPosLuta = "ENTER";
      avancarPosLuta = false;

      while (!avancarPosLuta) {
        await intervalo(20);
      }
    }

    enterPosLuta = "";
    dialogoPosLutaAtivo = false;

    // Espera um pouco mais antes de iniciar a transição da tela preta
    await intervalo(950);

    oliverCaindoNoFim = true;
    await intervalo(450);

    transicaoFimAtiva = true;
    await intervalo(1600);

    // Só encerra o DialogBattle depois que o Oliver cair e a cena fechar
    pararMusicaDialogoPosLuta();
    resetarStatusBatalha();
    await goto("/office2");
  }

  // ataque do jogador
  async function atacar(index: number) {
    if (
      turnoEmAndamento ||
      dialogoPosLutaAtivo ||
      transicaoMorteOliver ||
      transicaoFimAtiva ||
      nolanDerrotado ||
      oliver.vida <= 0 ||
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

    const danoBase = Math.floor(oliver.vida * attack.dano);
    const dano = Math.max(5, danoBase);

    iniciarSom(SomDano, false);
    oliver.vida = Math.max(0, oliver.vida - dano);

    danoEfeito = dano;
    levouHit = true;

    await dispararHitstop(golpePesado ? 130 : 85);
    playerAtacando = false;

    if (oliver.vida <= 0) {
      pararMusicaBatalha();
      battleLog = `Nolan usou ${attack.name}! OLIVER foi NOCAUTEADO!`;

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

    oliverAtacando = true;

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
      battleLog = `Oliver usou ${ataqueAleatorio.name}! Nolan foi derrotado... Game Over!`;
      await intervalo(1300);
      resetarStatusBatalha();
      await goto("/game_over");
      return;
    }

    battleLog = `Oliver usou ${ataqueAleatorio.name}! ${ataqueAleatorio.desc} (-${danoInimigo} HP)`;

    await intervalo(520);

    oliverAtacando = false;
    playerLevouHit = false;
    playerDamagePopup = null;
    turnoEmAndamento = false;
  }

  // comandos do teclado
  async function handleKeydown(e: KeyboardEvent) {
    if (transicaoFimAtiva || transicaoMorteOliver) return;

    if (dialogoPosLutaAtivo) {
      if (e.key === "Enter" && enterPosLuta === "ENTER") {
        e.preventDefault();
        await intervalo(450);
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

{#if transicaoMorteOliver}
  <div class="transicao-morte-oliver"></div>
{/if}

{#if dialogoPosLutaAtivo}
  <SkipDialog rota="/office2" />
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
          <span class="char-name">OLIVER</span>
          {#if golpePesado && levouHit}
            <span class="tag-riff">GOLPE CRÍTICO!</span>
          {/if}
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>

          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {oliver.vida}%; background-color: {hpColor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{oliver.vida} / 100</div>
      </div>
    {/if}

    <div class="enemy-spot">
      {#if danoEfeito !== null}
        <span class="damage-number" class:damage-heavy={golpePesado}>
          -{danoEfeito}
        </span>
      {/if}

      <div
        class="oliver-avatar"
        class:enemy-lunge={oliverAtacando}
        class:idle={!oliverAtacando && !levouHit && !oliverCaindoNoFim}
      >
        <div class="slash-fx" class:active={levouHit} aria-hidden="true"></div>
        <img
          src={levouHit ? OliverDano : Oliver}
          alt="Oliver"
          class="sprite oliver-sprite"
          class:shake={levouHit}
          class:defeated={oliverCaindoNoFim}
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
              oliver.vida <= 0 ||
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