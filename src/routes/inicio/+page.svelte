<script lang="ts">
  import "./style.css";
  import Retrato1 from "../../lib/assets/retrato-inicio1.png";
  import Retrato2 from "../../lib/assets/retrato-inicio2.png";
  import { goto } from "$app/navigation";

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
    { personagem: "SOPHIE", texto: "ATÉ QUE ENFIM VOCÊ ATENDEU." },
    {
      personagem: "SOPHIE",
      texto: "TROUXE A PEQUENA PRA RESOLVER UMAS COISAS.",
    },
    {
      personagem: "SOPHIE",
      texto: "ELA PERGUNTOU SE IA VER VOCÊ ANTES DO TRABALHO.",
    },
    { personagem: "NOLAN", texto: "E O QUE VOCÊ DISSE?" },
    { personagem: "SOPHIE", texto: "QUE VOCÊ JÁ ESTAVA SE ARRUMANDO." },
    { personagem: "NOLAN", texto: "POXA..." },
    { personagem: "SOPHIE", texto: "ELA QUERIA TE DAR O DESENHO QUE FEZ." },
    { personagem: "NOLAN", texto: "EU QUERIA TER VISTO ELA." },
    { personagem: "SOPHIE", texto: "EU SEI. MAS ISSO TEM ACONTECIDO MUITO." },
    { personagem: "NOLAN", texto: "ESSE PROJETO TÁ ME CONSUMINDO." },
    { personagem: "SOPHIE", texto: "VOCÊ DISSE ISSO SEMANA PASSADA." },
    { personagem: "NOLAN", texto: "EU SEI... MAS TÁ QUASE ACABANDO." },
    { personagem: "SOPHIE", texto: "ESPERO QUE DESSA VEZ SEJA VERDADE." },
    { personagem: "NOLAN", texto: "...EU TAMBÉM TÔ COM SAUDADE." },
    { personagem: "SOPHIE", texto: "EU SÓ QUERO MEU MARIDO MAIS PRESENTE." },
    { personagem: "NOLAN", texto: "EU TAMBÉM QUERO..." },
    { personagem: "NOLAN", texto: "AMOR, PRECISO IR. VOU ME ATRASAR." },
    { personagem: "NOLAN", texto: "EU VOU MUDAR ISSO. EU PROMETO." },
    { personagem: "SOPHIE", texto: "PROMETE MESMO?" },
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
      if (cenaAtiva) {
        goto("/office");
      }
    })();

    // destruído ao ir /ofice
    return () => {
      cenaAtiva = false;
      continuarDialogo = true;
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
    <p id="dialog-text">
      <strong id="personagem-name">{personagem}:</strong>
      {textoVisivel}
    </p>
    <p id="enter-btn"><strong>{enter}</strong></p>
  </div>
</div>
