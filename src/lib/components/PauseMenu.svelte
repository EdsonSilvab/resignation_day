<script module lang="ts">
  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  let _pauseAtivo: boolean = $state(false);

  export function estaPausado(): boolean {
    return _pauseAtivo;
  }

  export async function aguardarDespausar(): Promise<void> {
    while (_pauseAtivo) {
      await intervalo(50);
    }
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import {
    alternarMusicaNoPause,
    getVolumeMusica,
    isMusicaLiberada,
    isMusicaTocando,
    silenciarSonsPause,
  } from "../modules/musica.svelte";
  import "./pauseMenu.css";

  interface Props {
    musicaPadrao?: string;
  }

  let { musicaPadrao = "" }: Props = $props();

  let painelEl: HTMLDivElement | undefined = $state();
  let musicaAtiva: boolean = $state(false);
  let selecionado: number = $state(0);

  const rotasBloqueadas = ["/", "/sobre"];

  let rotaBloqueada = $derived.by(() => {
    const caminho = page.url.pathname;
    if (caminho === "/") return true;
    const normalizado = caminho.replace(/\/+$/, "") || "/";
    return rotasBloqueadas.includes(normalizado);
  });

  $effect(() => {
    if (rotaBloqueada) {
      _pauseAtivo = false;
    }
  });

  $effect(() => {
    const pausado = _pauseAtivo && !rotaBloqueada;
    silenciarSonsPause(pausado);

    if (pausado) {
      musicaAtiva =
        isMusicaLiberada() && isMusicaTocando() && getVolumeMusica() > 0;
    }
  });

  async function alternarMusica() {
    musicaAtiva = await alternarMusicaNoPause(musicaPadrao || undefined, true);
  }

  async function voltarAoMenu() {
    _pauseAtivo = false;
    silenciarSonsPause(false);
    await goto("/");
  }

  function bloquearEventoForaDoPainel(e: Event, alvo: EventTarget | null) {
    if (!_pauseAtivo || rotaBloqueada) return;
    if (painelEl && alvo instanceof Node && painelEl.contains(alvo)) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  onMount(() => {
    musicaAtiva =
      isMusicaLiberada() && isMusicaTocando() && getVolumeMusica() > 0;

    const aoPressionarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (rotaBloqueada) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        _pauseAtivo = !_pauseAtivo;
        selecionado = 0;
        return;
      }

      if (!_pauseAtivo) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (e.repeat) return;

      if (
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "ArrowLeft" ||
        e.key === "a"
      ) {
        selecionado = 0;
      } else if (
        e.key === "ArrowDown" ||
        e.key === "s" ||
        e.key === "ArrowRight" ||
        e.key === "d"
      ) {
        selecionado = 1;
      } else if (e.key === "Enter" || e.key === " ") {
        if (selecionado === 0) {
          void alternarMusica();
        } else {
          void voltarAoMenu();
        }
      }
    };

    const bloquearOutrasTeclas = (e: KeyboardEvent) => {
      if (!_pauseAtivo || rotaBloqueada) return;
      if (e.key === "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    const aoClicarFora = (e: Event) => {
      bloquearEventoForaDoPainel(e, e.target);
    };

    window.addEventListener("keydown", aoPressionarTecla, { capture: true });
    window.addEventListener("keypress", bloquearOutrasTeclas, { capture: true });
    window.addEventListener("keyup", bloquearOutrasTeclas, { capture: true });

    window.addEventListener("pointerdown", aoClicarFora, { capture: true });
    window.addEventListener("mousedown", aoClicarFora, { capture: true });
    window.addEventListener("click", aoClicarFora, { capture: true });
    window.addEventListener("wheel", aoClicarFora, {
      capture: true,
      passive: false,
    });

    return () => {
      _pauseAtivo = false;
      silenciarSonsPause(false);
      window.removeEventListener("keydown", aoPressionarTecla, { capture: true });
      window.removeEventListener("keypress", bloquearOutrasTeclas, {
        capture: true,
      });
      window.removeEventListener("keyup", bloquearOutrasTeclas, { capture: true });

      window.removeEventListener("pointerdown", aoClicarFora, { capture: true });
      window.removeEventListener("mousedown", aoClicarFora, { capture: true });
      window.removeEventListener("click", aoClicarFora, { capture: true });
      window.removeEventListener("wheel", aoClicarFora, { capture: true });
    };
  });
</script>

{#if _pauseAtivo && !rotaBloqueada}
  <section class="pauseOverlay" aria-label="Menu de pausa">
    <div class="pausePainel" bind:this={painelEl}>
      <h1 class="pauseTitulo">PAUSE</h1>

      <div class="pauseBotoes">
        <button
          type="button"
          class="pauseBotao"
          class:ativo={selecionado === 0}
          onmouseenter={() => (selecionado = 0)}
          onclick={() => void alternarMusica()}
        >
          <span class="pauseCursor">▶</span>
          {musicaAtiva ? "PAUSAR MÚSICA" : "ATIVAR MÚSICA"}
        </button>

        <button
          type="button"
          class="pauseBotao"
          class:ativo={selecionado === 1}
          onmouseenter={() => (selecionado = 1)}
          onclick={() => void voltarAoMenu()}
        >
          <span class="pauseCursor">▶</span>
          VOLTAR PARA O MENU
        </button>
      </div>
    </div>
  </section>
{/if}