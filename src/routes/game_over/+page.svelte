<script lang="ts">
  import { onMount } from "svelte";
  import "./style.css";

  interface OpcaoGameOver {
    rotulo: string;
    atalho: string;
    rota: string;
  }

  interface Props {
    titulo?: string;
    subtitulo?: string;
    aoSelecionar?: (rota: string) => void;
  }

  let {
    titulo = "GAME OVER",
    subtitulo = "VOCÊ NÃO CONSEGUIU A DEMISSÃO.",
    aoSelecionar,
  }: Props = $props();

  const opcoes: OpcaoGameOver[] = [
    { rotulo: "MENU", atalho: "1", rota: "/" },
    { rotulo: "NOVA TENTATIVA", atalho: "2", rota: "/office" },
  ];

  let indiceSelecionado: number = $state(0);
  let indiceConfirmado: number | null = $state(null);

  function irParaRota(rota: string, indice: number) {
    if (indiceConfirmado !== null) return;
    indiceSelecionado = indice;
    indiceConfirmado = indice;
    aoSelecionar?.(rota);
    window.location.assign(rota);
  }

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (indiceConfirmado !== null) return;

      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        indiceSelecionado = (indiceSelecionado + 1) % opcoes.length;
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        indiceSelecionado = (indiceSelecionado - 1 + opcoes.length) % opcoes.length;
      } else if (e.key === "1") {
        e.preventDefault();
        irParaRota(opcoes[0].rota, 0);
      } else if (e.key === "2") {
        e.preventDefault();
        irParaRota(opcoes[1].rota, 1);
      } else if (e.key === "Enter" || e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) {
          const atual = opcoes[indiceSelecionado];
          irParaRota(atual.rota, indiceSelecionado);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  });
</script>

<section class="gameOverScreen" aria-label="Tela de Game Over">
  <div class="gameOverPainel">
    <header class="gameOverCabecalho">
      <h1 class="gameOverTitulo">{titulo}</h1>
      <p class="gameOverSubtitulo">{subtitulo}</p>
    </header>

    <div class="gameOverOpcoes" role="menu">
      {#each opcoes as opcao, indice}
        <button
          type="button"
          class="gameOverBtn"
          class:selecionado={indiceSelecionado === indice}
          data-confirmado={indiceConfirmado === indice ? "" : undefined}
          disabled={indiceConfirmado !== null}
          onmouseenter={() => {
            if (indiceConfirmado === null) indiceSelecionado = indice;
          }}
          onclick={() => irParaRota(opcao.rota, indice)}
        >
          <span class="gameOverSeta">▶</span>
          <span class="gameOverRotulo">{opcao.rotulo}</span>
          <span class="gameOverAtalho">{opcao.atalho}</span>
        </button>
      {/each}
    </div>

    <footer class="gameOverDica">
      <span>[W/S ou SETAS] MOVER</span>
      <span>[ENTER / ESPAÇO] CONFIRMAR</span>
    </footer>
  </div>
</section>