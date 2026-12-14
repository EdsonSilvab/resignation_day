<script lang="ts">
  import "../../lib/styles/batalha.css";
  import { onDestroy, onMount } from "svelte";

  import FuncionarioSprite from "../../lib/assets/personagens/frank.png";
  import FuncionarioDanoSprite from "../../lib/assets/personagens/frankDano.png";
  import ProtagonistaSprite from "../../lib/assets/personagens/nolan.png";
  import FundoLuta from "../../lib/assets/luta2_bg.png"; // ajuste se o fundo do Frank tiver outro nome

  import SomDano from "../../lib/assets/music/attack_sound.mp3";
  import BattleMusic from "../../lib/assets/music/BattleMusic.mp3";
  import DialogBattle from "../../lib/assets/music/DialogBattle.mp3";

  import { player, frank } from "#lib/modules/personagens.svelte.ts";
  import { dialogo } from "../../lib/modules/dialogo.svelte";
  import { ControladorBatalha } from "../../lib/modules/batalha.svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  const batalha = new ControladorBatalha({
    protagonista: player,
    funcionario: frank,
    nomeProtagonista: "Nolan",
    nomeFuncionario: "Frank",
    musicaBatalha: BattleMusic,
    musicaDialogoPosLuta: DialogBattle,
    somDano: SomDano,
    dialogoPosVitoriaId: "luta_2_pos_vitoria",
    rotaSkipPosVitoria: "/office3",
    delayPosLutaMs: 700,
    onNocaute: () => {
      player.vida = 100;
      batalha.battleLog = "Nolan derrotou FRANK! Vida recuperada!";
    },
  });

  onMount(() => {
    void batalha.iniciarMusicaBatalha();
  });

  onDestroy(() => {
    batalha.encerrarTudo();
  });
</script>

<svelte:window onkeydown={(e) => void batalha.handleKeydown(e)} />

{#if batalha.transicaoMorteInimigo}
  <div class="transicao-morte-inimigo"></div>
{/if}

{#if dialogo.ativo}
  <SkipDialog rota="/office3" />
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

{#if batalha.transicaoFimAtiva}
  <div class="transicao-fim-batalha"></div>
{/if}

<div
  class="battle-arena"
  style="--battle-bg: url('{FundoLuta}');"
  class:modo-apenas-dialogo={dialogo.ativo}
  class:adrenalina={batalha.modoAdrenalina}
  class:hitstop={batalha.hitstopAtivo}
>
  <div class="arena-speedlines" aria-hidden="true"></div>
  <div class="arena-vignette" aria-hidden="true"></div>

  <div class="stage">
    {#if !dialogo.ativo && !batalha.ocultarHudVitoria}
      <div class="rpg-box enemy-hud" class:hud-hit={batalha.levouHit}>
        <div class="hud-header">
          <span class="char-name">{batalha.nomeFuncionario.toUpperCase()}</span>
          {#if batalha.golpePesado && batalha.levouHit}
            <span class="tag-riff">GOLPE CRÍTICO!</span>
          {/if}
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>
          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {frank.vida}%; background-color: {batalha.hpInimigoCor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{frank.vida} / 100</div>
      </div>
    {/if}

    <div class="enemy-spot">
      {#if batalha.danoEfeito !== null}
        <span class="damage-number" class:damage-heavy={batalha.golpePesado}>
          -{batalha.danoEfeito}
        </span>
      {/if}

      <div
        class="enemy-avatar"
        class:enemy-lunge={batalha.funcionarioAtacando}
        class:idle={!batalha.funcionarioAtacando &&
          !batalha.levouHit &&
          !batalha.funcionarioCaindoNoFim}
      >
        <div class="slash-fx" class:active={batalha.levouHit} aria-hidden="true"></div>
        <img
          src={batalha.levouHit ? FuncionarioDanoSprite : FuncionarioSprite}
          alt={batalha.nomeFuncionario}
          class="sprite enemy-sprite"
          class:shake={batalha.levouHit}
          class:defeated={batalha.funcionarioCaindoNoFim}
        />
      </div>
    </div>

    <div class="player-spot" class:dialogo-pos-luta={dialogo.ativo}>
      {#if batalha.playerDamagePopup !== null}
        <span class="damage-number player-damage damage-heavy">
          -{batalha.playerDamagePopup}
        </span>
      {/if}

      <div
        class="player-avatar"
        class:lunge={batalha.playerAtacando}
        class:shake={batalha.playerLevouHit}
        class:idle={!batalha.playerAtacando && !batalha.playerLevouHit}
      >
        <div
          class="slash-fx slash-player"
          class:active={batalha.playerLevouHit}
          aria-hidden="true"
        ></div>
        <img
          src={ProtagonistaSprite}
          alt={batalha.nomeProtagonista}
          class="sprite player-sprite"
        />
      </div>
    </div>

    {#if !dialogo.ativo && !batalha.ocultarHudVitoria}
      <div
        class="rpg-box player-hud"
        class:hud-hit={batalha.playerLevouHit}
        class:hud-danger={(player.vida ?? 100) <= 30}
      >
        <div class="hud-header">
          <span class="char-name">{batalha.nomeProtagonista.toUpperCase()}</span>
        </div>

        <div class="hp-container">
          <span class="hp-label">HP</span>
          <div class="hp-track">
            <div
              class="hp-fill"
              style="width: {player.vida ?? 100}%; background-color: {batalha.hpProtagonistaCor};"
            ></div>
          </div>
        </div>

        <div class="hp-numbers">{player.vida ?? 100} / 100</div>
      </div>
    {/if}
  </div>

  {#if !dialogo.ativo && !batalha.ocultarHudVitoria}
    <div class="bottom-panel">
      <div class="rpg-box dialog-box-fight">
        <p>{batalha.battleLog}</p>
      </div>

      <div class="rpg-box attack-menu">
        {#each player.ataques as attack, index}
          <button
            type="button"
            class="attack-btn"
            class:selected={batalha.selected === index}
            onclick={() => void batalha.atacar(index)}
            onmouseenter={() => {
              if (
                !batalha.turnoEmAndamento &&
                !dialogo.ativo &&
                !batalha.protagonistaDerrotado
              ) {
                batalha.selected = index;
              }
            }}
            disabled={batalha.turnoEmAndamento ||
              dialogo.ativo ||
              batalha.protagonistaDerrotado ||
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