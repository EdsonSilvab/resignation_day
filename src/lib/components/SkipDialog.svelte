<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import "./skipDialog.css";
  import { pausarSom, pausarSomDialogo } from "../modules/musica.svelte";

  interface Props {
    rota?: string;
    aoPular?: (rota: string) => void;
    texto?: string;
    teclaLabel?: string;
    duracaoTransicao?: number;
  }

  let {
    rota = "",
    aoPular,
    texto = "PULAR",
    teclaLabel = "ESPAÇO",
    duracaoTransicao = 350,
  }: Props = $props();

  let pressionado: boolean = $state(false);
  let timeoutVolta: ReturnType<typeof setTimeout> | undefined;

  function dispararTransicao() {
    pressionado = true;
    clearTimeout(timeoutVolta);

    timeoutVolta = setTimeout(() => {
      pressionado = false;
    }, duracaoTransicao);
  }

  async function executarPulo() {
    dispararTransicao();
    pausarSomDialogo();
    pausarSom();
    aoPular?.(rota);

    if (rota) {
      await goto(rota);
    }
  }

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) {
          executarPulo();
        }
      }
    };
   

    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(timeoutVolta);
      window.removeEventListener("keydown", onKeyDown);
    };
  });
</script>

<div class="skipDialogBody" aria-hidden="true">
  <div class="skipBox" data-pressionado={pressionado ? "" : undefined}>
    <span class="skipSeta">▶</span>
    <span class="skipTexto">{texto}</span>
    <span class="skipTecla">{teclaLabel}</span>
  </div>
</div>