<script lang="ts">
  import "./style.css";
  import Retrato1 from "../../lib/assets/retrato-inicio1.png";
  import Retrato2 from "../../lib/assets/retrato-inicio2.png";

  import {
    iniciarSomDialogo,
    pausarSomDialogo,
    iniciarSom,
    pausarSom,
  } from "../../lib/modules/musica.svelte";
  import ChamadaTelefone from "../../lib/assets/music/chamada-telefone.mp3";

  import { onMount } from "svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  let backgroundCena: string = $state(Retrato1);

  let dialogos = [
    { personagem: "NOLAN", texto: "SÓ MAIS UM POUCO... PROMETO." },
    { personagem: "CELULAR", texto: "BRRR... BRRR... BRRR..." },
    { personagem: "NOLAN", texto: "EITA... A SOPHIE." },
    { personagem: "NOLAN", texto: "OI, MEU AMOR." },
    { personagem: "SOPHIE", texto: "NOSSA, ATÉ QUE ENFIM." },
    { personagem: "NOLAN", texto: "EU SEI, DESCULPA. TAVA TERMINANDO UMAS COISAS AQUI." },
    { personagem: "SOPHIE", texto: "VOCÊ SEMPRE TÁ TERMINANDO UMAS COISAS AÍ." },
    { personagem: "NOLAN", texto: "EU SEI..." },
    { personagem: "SOPHIE", texto: "NÃO, VOCÊ NÃO SABE. A SUA FILHA PERGUNTOU POR VOCÊ HOJE." },
    { personagem: "NOLAN", texto: "É MESMO? O QUE ELA FALOU?" },
    { personagem: "SOPHIE", texto: "PERGUNTOU SE VOCÊ IA CHEGAR ANTES DELA DORMIR." },
    { personagem: "NOLAN", texto: "POXA..." },
    { personagem: "SOPHIE", texto: "ELA FICOU ESPERANDO SEGURANDO AQUELE DESENHO QUE FEZ PRA VOCÊ." },
    { personagem: "NOLAN", texto: "EU QUERIA MUITO TER CHEGADO." },
    { personagem: "SOPHIE", texto: "EU SEI QUE QUERIA. MAS QUERER NÃO É A MESMA COISA QUE ESTAR AQUI." },
    { personagem: "NOLAN", texto: "EU TÔ TENTANDO RESOLVER ISSO. SÓ PRECISO TERMINAR ESSE PROJETO E..." },
    { personagem: "SOPHIE", texto: "VOCÊ FALOU ISSO SEMANA PASSADA." },
    { personagem: "NOLAN", texto: "EU SEI, AMOR. MAS, SE EU PARAR, TUDO FICA PRA AMANHÃ." },
    { personagem: "SOPHIE", texto: "E EU FAÇO O QUÊ COM A SAUDADE ATÉ AMANHÃ?" },
    { personagem: "NOLAN", texto: "...EU TAMBÉM TÔ COM SAUDADE." },
    { personagem: "SOPHIE", texto: "EU NÃO QUERO FICAR BRIGANDO COM VOCÊ. SÓ QUERIA MEU MARIDO EM CASA." },
    { personagem: "NOLAN", texto: "EU VOU VOLTAR ASSIM QUE PUDER. TÁ?" },
    { personagem: "SOPHIE", texto: "VOCÊ PROMETE?" },
    { personagem: "NOLAN", texto: "PROMETO." },
  ];

  let continuarDialogo: boolean = false;
  let textoVisivel: string = $state("");
  let enter: string = $state("");
  let personagem: string = $state("");
  let somCelular: HTMLAudioElement | null = null;

  const intervalo = (ms: number, sinalAtivo: () => boolean) =>
    new Promise<void>((resolve) => {
      const timer = setTimeout(() => resolve(), ms);
      // Se a cena for encerrada, limpa o timeout rapidamente
      const check = setInterval(() => {
        if (!sinalAtivo()) {
          clearTimeout(timer);
          clearInterval(check);
          resolve();
        }
      }, 25);
    });

  function limparAudiosCena() {
    pausarSomDialogo();
    if (somCelular) {
      pausarSom(somCelular);
      somCelular.currentTime = 0;
      somCelular = null;
    }
  }

  onMount(() => {
    let cenaAtiva = true;
    const estaAtiva = () => cenaAtiva;

    async function pressionarEnter(e: KeyboardEvent) {
      if (!cenaAtiva) return;
      if (e.key === "Enter" && enter === "ENTER") {
        await intervalo(700, estaAtiva);
        if (cenaAtiva) {
          continuarDialogo = true;
        }
      }
    }

    window.addEventListener("keydown", pressionarEnter);

    (async () => {
      for (let i = 0; i < dialogos.length; i++) {
        if (!cenaAtiva) break;

        textoVisivel = "";
        personagem = dialogos[i].personagem;

        if (i === 1) {
          pausarSomDialogo();
          somCelular = iniciarSom(ChamadaTelefone, true);
        } else if (i === 3) {
          if (somCelular) {
            backgroundCena = Retrato2;
            pausarSom(somCelular);
            somCelular = null;
          }
        }

        if (i !== 1 && cenaAtiva) {
          await iniciarSomDialogo();
        }

        for (let j = 0; j < dialogos[i].texto.length; j++) {
          if (!cenaAtiva) break;
          textoVisivel += dialogos[i].texto[j];
          await intervalo(50, estaAtiva);
        }

        if (!cenaAtiva) break;

        await intervalo(400, estaAtiva);
        pausarSomDialogo();

        if (!cenaAtiva) break;

        enter = "ENTER";
        continuarDialogo = false;

        while (!continuarDialogo && cenaAtiva) {
          await intervalo(20, estaAtiva);
        }

        enter = "";
      }

      limparAudiosCena();
    })();

    // Executado automaticamente quando o componente é destruído (ex.: ao pular para /office)
    return () => {
      cenaAtiva = false;
      continuarDialogo = true; // destrava o while imediatamente
      window.removeEventListener("keydown", pressionarEnter);
      limparAudiosCena();
    };
  });
</script>

<SkipDialog rota="/office" />

<div
  class="background-ini"
  style={`background-image: url('${backgroundCena}')`}
>
  <div class="dialog-box">
    <p id="dialog-text"><strong id="personagem-name">{personagem}:</strong> {textoVisivel}</p>
    <p id="enter-btn"><strong>{enter}</strong></p>
  </div>
</div>