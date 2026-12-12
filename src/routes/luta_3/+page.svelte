<script lang="ts">
  import "./style.css";
  import { onDestroy, onMount } from "svelte";

  import Charles from "../../lib/assets/personagens/charles.png";
  import CharlesDano from "../../lib/assets/personagens/charlesDano.png";
  import Nolan from "../../lib/assets/personagens/nolan.png";
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import { player, charles } from "#lib/modules/personagens.svelte.ts";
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
  const enemyAttacks = charles.ataques;

  // estados da batalha
  let selected: number = $state(0);

  let levouHit: boolean = $state(false);
  let playerLevouHit: boolean = $state(false);

  let playerAtacando: boolean = $state(false);
  let charlesAtacando: boolean = $state(false);

  // efeitos de adrenalina / impacto (sem flash branco e sem tremor de tela)
  let golpePesado: boolean = $state(false);
  let hitstopAtivo: boolean = $state(false);

  // controla o bloqueio do HUD durante o turno inteiro
  let turnoEmAndamento: boolean = $state(false);

  let danoEfeito: number | null = $state(null);
  let playerDamagePopup: number | null = $state(null);

  let battleLog: string = $state(
    "Charles bloqueia o seu caminho! Escolha seu golpe:",
  );

  // diálogo pós-vitória, escolha final e transições (padrão da luta 2)
  let ocultarHudVitoria: boolean = $state(false);
  let transicaoMorteCharles: boolean = $state(false);
  let dialogoPosLutaAtivo: boolean = $state(false);
  let personagemDialogo: string = $state("");
  let textoDialogoPosLuta: string = $state("");
  let enterPosLuta: string = $state("");
  let avancarPosLuta: boolean = false;
  let transicaoFimAtiva: boolean = $state(false);
  let nolanDerrotado: boolean = $state(false);
  let charlesCaindoNoFim: boolean = $state(false);

  let mostrandoEscolhas: boolean = $state(false);
  let opcaoFinalSelecionada: number = $state(0);
  let rotaEscolhida: 1 | 2 | null = $state(null);

  const falasPosLuta = [
    {
      personagem: "CHARLES",
      texto: "...",
    },
    {
      personagem: "CHARLES",
      texto: "VOCÊ É TEIMOSO MESMO, NOLAN.",
    },
    {
      personagem: "NOLAN",
      texto: "EU JÁ DISSE: NÃO VOU FICAR PRESO NESSA EMPRESA PARA SEMPRE.",
    },
    {
      personagem: "CHARLES",
      texto: "ACHEI QUE ESTAVA LUTANDO SÓ PARA SAIR PELA PORTA.",
    },
    {
      personagem: "CHARLES",
      texto: "MAS VOCÊ AGUENTOU A PRESSÃO ATÉ O FIM.",
    },
    {
      personagem: "NOLAN",
      texto: "EU SÓ QUERO A MINHA LIBERDADE DE VOLTA.",
    },
    {
      personagem: "CHARLES",
      texto: "LIBERDADE... VOCÊ SABE QUANTO ESSE CARGO PAGA SE VOCÊ FICAR?",
    },
    {
      personagem: "CHARLES",
      texto: "EU ESTOU INDO EMBORA. VOU LARGAR ESSA CADEIRA DE VEZ.",
    },
    {
      personagem: "CHARLES",
      texto: "SE VOCÊ QUISER, PODE TOMAR O MEU LUGAR AGORA MESMO. VIRE O CHEFE.",
    },
    {
      personagem: "NOLAN",
      texto: "VIRAR O CHEFE NO SEU LUGAR...?",
    },
    {
      personagem: "CHARLES",
      texto: "ISSO MESMO. O SALÁRIO VAI DISPARAR, O PODER É TODO SEU.",
    },
    {
      personagem: "CHARLES",
      texto: "EM TROCA, VOCÊ VAI VIVER AQUI DENTRO E VAI SE AFASTAR DA FAMÍLIA.",
    },
    {
      personagem: "NOLAN",
      texto: "DINHEIRO... PODER... OU VOLTAR PARA CASA.",
    },
    {
      personagem: "CHARLES",
      texto: "A DECISÃO É SUA, NOLAN. O QUE VAI SER?",
    },
  ];

  // cores da barra de vida
  let hpColor = $derived(
    charles.vida > 50 ? "#2ecc71" : charles.vida > 20 ? "#f1c40f" : "#e74c3c",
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
      !mostrandoEscolhas &&
      ((player.vida ?? 100) <= 30 || charles.vida <= 30),
  );

  async function dispararHitstop(duracaoMs = 85) {
    hitstopAtivo = true;
    await intervalo(duracaoMs);
    hitstopAtivo = false;
  }

  function resetarStatusBatalha() {
    nolanDerrotado = false;
    charlesCaindoNoFim = false;
    ocultarHudVitoria = false;
    transicaoMorteCharles = false;
    mostrandoEscolhas = false;
    rotaEscolhida = null;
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

    await intervalo(1100);

    // 1. Esconde o HUD e inicia o fechamento da tela preta (sem abrir o diálogo ainda)
    ocultarHudVitoria = true;
    transicaoMorteCharles = true;

    // Espera a tela preta fechar bem antes de montar o diálogo
    await intervalo(700);

    // 2. Prepara a primeira fala já com a tela preta fechada por cima
    textoDialogoPosLuta = "";
    enterPosLuta = "";
    personagemDialogo = falasPosLuta[0].personagem;
    dialogoPosLutaAtivo = true;

    await tocarMusicaDialogoPosLuta();

    // Espera o resto da animação da tela preta abrir revelando o diálogo
    await intervalo(500);
    transicaoMorteCharles = false;

    for (let i = 0; i < falasPosLuta.length; i++) {
      textoDialogoPosLuta = "";
      enterPosLuta = "";
      personagemDialogo = falasPosLuta[i].personagem;
      iniciarSomDialogo();

      for (let j = 0; j < falasPosLuta[i].texto.length; j++) {
        textoDialogoPosLuta += falasPosLuta[i].texto[j];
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

    // Abre a escolha das duas rotas finais com o HUD oculto
    await intervalo(450);
    mostrandoEscolhas = true;
  }

  async function escolherRotaFinal(rota: 1 | 2) {
    if (rotaEscolhida !== null || transicaoFimAtiva) return;
    rotaEscolhida = rota;
    mostrandoEscolhas = false;

    await intervalo(500);

    if (rota === 2) {
      charlesCaindoNoFim = true;
      await intervalo(450);
    }

    transicaoFimAtiva = true;
    await intervalo(1600);

    const destino = rota === 1 ? "/final_1" : "/final_2";
    pararMusicaDialogoPosLuta();
    resetarStatusBatalha();
    await goto(destino);
  }

  // ataque do jogador
  async function atacar(index: number) {
    if (
      turnoEmAndamento ||
      dialogoPosLutaAtivo ||
      transicaoMorteCharles ||
      transicaoFimAtiva ||
      mostrandoEscolhas ||
      nolanDerrotado ||
      charles.vida <= 0 ||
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

    const danoBase = Math.floor(charles.vida * attack.dano);
    const dano = Math.max(5, danoBase);

    iniciarSom(SomDano, false);
    charles.vida = Math.max(0, charles.vida - dano);

    danoEfeito = dano;
    levouHit = true;

    await dispararHitstop(golpePesado ? 130 : 85);
    playerAtacando = false;

    if (charles.vida <= 0) {
      pararMusicaBatalha();
      battleLog = `Nolan usou ${attack.name}! CHARLES foi NOCAUTEADO!`;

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

    charlesAtacando = true;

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
      battleLog = `Charles usou ${ataqueAleatorio.name}! Nolan foi derrotado... Game Over!`;
      await intervalo(1300);
      resetarStatusBatalha();
      await goto("/game_over");
      return;
    }

    battleLog = `Charles usou ${ataqueAleatorio.name}! ${ataqueAleatorio.desc} (-${danoInimigo} HP)`;

    await intervalo(520);

    charlesAtacando = false;
    playerLevouHit = false;
    playerDamagePopup = null;
    turnoEmAndamento = false;
  }

  // comandos do teclado
  async function handleKeydown(e: KeyboardEvent) {
    if (transicaoFimAtiva || transicaoMorteCharles) return;

    if (dialogoPosLutaAtivo) {
      if (e.key === "Enter" && enterPosLuta === "ENTER") {
        e.preventDefault();
        await intervalo(700);
        avancarPosLuta = true;
      }
      return;
    }

    if (mostrandoEscolhas) {
      if (
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "ArrowLeft" ||
        e.key === "a"
      ) {
        opcaoFinalSelecionada = 0;
      } else if (
        e.key === "ArrowDown" ||
        e.key === "s" ||
        e.key === "ArrowRight" ||
        e.key === "d"
      ) {
        opcaoFinalSelecionada = 1;
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        await escolherRotaFinal(opcaoFinalSelecionada === 0 ? 1 : 2);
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

{#if transicaoMorteCharles}
  <div class="transicao-morte-charles"></div>
{/if}

{#if dialogoPosLutaAtivo}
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
  class:modo-apenas-dialogo={dialogoPosLutaAtivo || ocultarHudVitoria}
  class:adrenalina={modoAdrenalina}
  class:hitstop={hitstopAtivo}
>
  <div class="arena-speedlines" aria-hidden="true"></div>
  <div class="arena-vignette" aria-hidden="true"></div>

  <div class="stage">
    {#if !dialogoPosLutaAtivo && !ocultarHudVitoria}
      <div class="rpg-box enemy-hud" class:hud-hit={levouHit}>
        <div class="hud-header">
          <span class="char-name">CHARLES</span>
          {#if golpePesado && levouHit}
            <span class="tag-riff">GOLPE CRÍTICO!</span>
          {/if}
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>

          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {charles.vida}%; background-color: {hpColor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{charles.vida} / 100</div>
      </div>
    {/if}

    <div class="enemy-spot">
      {#if danoEfeito !== null}
        <span class="damage-number" class:damage-heavy={golpePesado}>
          -{danoEfeito}
        </span>
      {/if}

      <div
        class="charles-avatar"
        class:enemy-lunge={charlesAtacando}
        class:idle={!charlesAtacando && !levouHit && !charlesCaindoNoFim}
      >
        <div class="slash-fx" class:active={levouHit} aria-hidden="true"></div>
        <img
          src={levouHit ? CharlesDano : Charles}
          alt="Charles"
          class="sprite charles-sprite"
          class:shake={levouHit}
          class:defeated={charlesCaindoNoFim}
        />
      </div>
    </div>

    <div
      class="player-spot"
      class:nolan-dialogo-pos-luta={dialogoPosLutaAtivo || ocultarHudVitoria}
    >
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
              charles.vida <= 0 ||
              (player.vida ?? 100) <= 0}
          >
            <span class="cursor">▶</span>
            {attack.name}
          </button>
        {/each}
      </div>
    </div>
  {:else if mostrandoEscolhas}
    <div class="rpg-box choice-panel">
      <p class="choice-prompt">ESCOLHA O SEU DESTINO:</p>

      <div class="choice-buttons">
        <button
          type="button"
          class="choice-btn"
          class:selected={opcaoFinalSelecionada === 0}
          onmouseenter={() => (opcaoFinalSelecionada = 0)}
          onclick={() => escolherRotaFinal(1)}
        >
          <span class="cursor">▶</span>
          RECUSAR O CARGO
        </button>

        <button
          type="button"
          class="choice-btn boss-route"
          class:selected={opcaoFinalSelecionada === 1}
          onmouseenter={() => (opcaoFinalSelecionada = 1)}
          onclick={() => escolherRotaFinal(2)}
        >
          <span class="cursor">▶</span>
          ASSUMIR O LUGAR DE CHARLES
        </button>
      </div>
    </div>
  {/if}
</div>