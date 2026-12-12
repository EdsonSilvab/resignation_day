<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import MusicMenu from "../lib/assets/music/music-menu.mp3";
  import {
    ativarMusica,
    isMusicaFinalAtiva,
    isMusicaLiberada,
    setMusicaLiberada,
  } from "../lib/modules/musica.svelte";
  import SoundBtn from "../lib/assets/icons/sound-btn.png";
  import "./style.css";

  // 0 = Jogar, 1 = Sobre, 2 = Botão de Som
  let selecionado: number = $state(0);
  // Começa desativado por padrão
  let somAtivo: boolean = $state(false);

  async function alternarSomMenu(): Promise<void> {
    if (!somAtivo) {
      somAtivo = true;
      setMusicaLiberada(true);

      if (!isMusicaFinalAtiva()) {
        await ativarMusica(MusicMenu, true);
      }
    } else {
      somAtivo = false;
      setMusicaLiberada(false);
    }
  }

  function executarAcao(indice: number): void {
    if (indice === 0) {
      goto("/inicio");
    } else if (indice === 1) {
      goto("/sobre");
    } else if (indice === 2) {
      void alternarSomMenu();
    }
  }

  onMount(() => {
    somAtivo = isMusicaLiberada();

    function aoPressionarTecla(e: KeyboardEvent): void {
      const tecla = e.key.toLowerCase();

      if (e.key === "ArrowDown" || tecla === "s") {
        e.preventDefault();
        selecionado = (selecionado + 1) % 3;
      } else if (e.key === "ArrowUp" || tecla === "w") {
        e.preventDefault();
        selecionado = (selecionado - 1 + 3) % 3;
      } else if (e.key === "ArrowLeft" || tecla === "a") {
        e.preventDefault();
        selecionado = 2;
      } else if (e.key === "ArrowRight" || tecla === "d") {
        e.preventDefault();
        if (selecionado === 2) selecionado = 0;
      } else if (e.key === "Enter" || e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) {
          executarAcao(selecionado);
        }
      }
    }

    window.addEventListener("keydown", aoPressionarTecla);

    return () => {
      window.removeEventListener("keydown", aoPressionarTecla);
    };
  });
</script>

<div class="background">
  <div class="options" role="menu" aria-label="Menu principal">
    <a
      href="/inicio"
      tabindex="-1"
      class="menu-link"
      class:selecionado={selecionado === 0}
      onclick={(e) => e.preventDefault()}
    >
      <span class="seta">▶</span>
      <span>Jogar</span>
    </a>

    <a
      href="/sobre"
      tabindex="-1"
      class="menu-link"
      class:selecionado={selecionado === 1}
      onclick={(e) => e.preventDefault()}
    >
      <span class="seta">▶</span>
      <span>Sobre</span>
    </a>
  </div>

  <button
    type="button"
    tabindex="-1"
    class="sound-button"
    class:selecionado={selecionado === 2}
    class:mutado={!somAtivo}
    aria-label={somAtivo ? "Desativar Música" : "Ativar Música"}
    onclick={() => void alternarSomMenu()}
  >
    <img src={SoundBtn} id="sound-btn" alt="Botão de Som" />
    <span class="sound-cursor">▲</span>
  </button>
</div>