<script lang="ts">
  import { onMount } from "svelte";
  import "./screenAlert.css";

  interface Props {
    titulo?: string;
    subtitulo?: string;
    toleranciaPx?: number;
    exigirFullscreenApi?: boolean;
  }

  let {
    titulo = "MODO JANELA DETECTADO",
    subtitulo = "ESTE JOGO SÓ RODA EM TELA CHEIA.",
    toleranciaPx = 24,
    exigirFullscreenApi = false,
  }: Props = $props();

  let precisaTelaCheia: boolean = $state(false);
  let tentandoFullscreen: boolean = $state(false);

  function verificarTela(): boolean {
    if (typeof window === "undefined") return false;

    const emFullscreenApi = Boolean(document.fullscreenElement);
    const larguraQuaseTotal = window.innerWidth >= window.screen.availWidth - toleranciaPx;
    const alturaQuaseTotal = window.innerHeight >= window.screen.availHeight - toleranciaPx;
    const estaMaximizadoOuCheio = larguraQuaseTotal && alturaQuaseTotal;

    if (exigirFullscreenApi) {
      return !emFullscreenApi;
    }

    return !(emFullscreenApi || estaMaximizadoOuCheio);
  }

  async function tentarEntrarEmTelaCheia() {
    if (tentandoFullscreen) return;
    tentandoFullscreen = true;
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignora caso o navegador bloqueie; F11 continua disponível
    } finally {
      precisaTelaCheia = verificarTela();
      tentandoFullscreen = false;
    }
  }

  onMount(() => {
    precisaTelaCheia = verificarTela();

    const aoRedimensionar = () => {
      precisaTelaCheia = verificarTela();
    };

    const bloquearTeclado = (e: KeyboardEvent) => {
      if (!precisaTelaCheia) return;
      if (e.key === "F11") return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    window.addEventListener("resize", aoRedimensionar);
    document.addEventListener("fullscreenchange", aoRedimensionar);
    window.addEventListener("keydown", bloquearTeclado, { capture: true });
    window.addEventListener("keypress", bloquearTeclado, { capture: true });
    window.addEventListener("keyup", bloquearTeclado, { capture: true });

    return () => {
      window.removeEventListener("resize", aoRedimensionar);
      document.removeEventListener("fullscreenchange", aoRedimensionar);
      window.removeEventListener("keydown", bloquearTeclado, { capture: true });
      window.removeEventListener("keypress", bloquearTeclado, { capture: true });
      window.removeEventListener("keyup", bloquearTeclado, { capture: true });
    };
  });
</script>

{#if precisaTelaCheia}
  <section
    class="avisoTelaOverlay"
    aria-label="Aviso de tela cheia obrigatória"
    aria-live="assertive"
  >
    <div class="avisoTelaPainel">
      <h1 class="avisoTelaTitulo">{titulo}</h1>
      <p class="avisoTelaSubtitulo">{subtitulo}</p>

      <p class="avisoTelaInstrucao">
        PRESSIONE <kbd class="avisoTelaTecla">F11</kbd> PARA ATIVAR A TELA CHEIA
      </p>

    </div>
  </section>
{/if}