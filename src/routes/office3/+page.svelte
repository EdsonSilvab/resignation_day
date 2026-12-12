<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import NolanSpriteImg from "../../lib/assets/personagens/nolanSprite.png";
  import CharlesSpriteImg from "../../lib/assets/personagens/charlesSprite.png";
  import MusicMenu from "../../lib/assets/music/music-menu.mp3";

  import {
    ativarMusica,
    pararMusica,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "../../lib/modules/musica.svelte";

  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import LifeBar from "../../lib/components/LifeBar.svelte";
  import ImgDicas from "../../lib/assets/Dicas01.png";

  import {
    Funcionario,
    Player,
    charles,
  } from "../../lib/modules/personagens.svelte";

  import {
    colisaoObj,
  } from "../../lib/modules/colisoes.svelte";

  import { estado } from "../../lib/modules/interacoes.svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  const SPRITE_W = 72;
  const SPRITE_H = 96;

  // Ponto central na frente da mesa do Charles (de baixo para o meio)
  const ALVO_X = 364;
  const ALVO_Y = 352;
  const POS_INICIAL_Y = 480;

  // Ritmo da cutscene (mais lento e dramático)
  const ESPERA_INICIAL_MS = 1400; // espera parado quando a cena abre
  const PAUSA_CHEGADA_MS = 650;  // respiro ao parar na frente do Charles antes do diálogo
  const VELOCIDADE_CUTSCENE = 0.85; // px por frame (bem mais lento que antes)
  const TEMPO_PASSO_MS = 260; // intervalo entre quadros da caminhada

  let playerDiv: HTMLDivElement;
  let funcionarioDiv: HTMLDivElement;

  let playerHitbox: HTMLDivElement;
  let funcionarioHitbox: HTMLDivElement;
  let cenario: HTMLDivElement;

  let player: Player = new Player();
  let funcionario: Funcionario = charles;

  // 0 = baixo, 1 = esquerda, 2 = direita, 3 = cima
  type DirecaoSprite = 0 | 1 | 2 | 3;
  let playerDir: DirecaoSprite = $state(3);
  let playerFrame: number = $state(0);
  let ultimoPassoPlayer = 0;

  // Charles começa de costas (3) e vira de frente (0) ao iniciar a conversa
  let funcDir: DirecaoSprite = $state(3);
  let funcFrame: number = $state(0);
  let charlesVirouParaConversa = false;

  // estados da cutscene
  let horaInicioCena = 0;
  let cutsceneAtiva = true;
  let chegandoNoAlvo = false;
  let ativarDialogo = $state(false);
  let dialogoIniciado = false;

  // animacoes
  let animationFramePlayer: number;
  let animationFrameFuncionario: number;

  // dialogo
  let dialogos = [
    {
      personagem: "NOLAN",
      texto: "COM LICENÇA, SENHOR CHARLES.",
    },
    {
      personagem: "CHARLES",
      texto: "NOLAN?! O QUE FOI?",
    },
    {
      personagem: "NOLAN",
      texto: "PRECISO CONVERSAR SOBRE UMA QUESTÃO IMPORTANTE.",
    },
    {
      personagem: "CHARLES",
      texto: "PODE FALAR. SEJA BREVE.",
    },
    {
      personagem: "NOLAN",
      texto: "EU DECIDI QUE VOU DEIXAR A EMPRESA.",
    },
    {
      personagem: "CHARLES",
      texto: "...",
    },
    {
      personagem: "CHARLES",
      texto: "COMO É?",
    },
    {
      personagem: "NOLAN",
      texto: "EU VIM FORMALIZAR MEU PEDIDO DE DEMISSÃO.",
    },
    {
      personagem: "CHARLES",
      texto: "DEMISSÃO? E POSSO SABER DE ONDE SURGIU ESSA IDEIA?",
    },
    {
      personagem: "NOLAN",
      texto: "EU PRECISO DE MAIS TEMPO PARA MINHA FAMÍLIA.",
    },
    {
      personagem: "CHARLES",
      texto: "SUA FAMÍLIA?",
    },
    {
      personagem: "CHARLES",
      texto:
        "NOLAN, VOCÊ TEM UM EMPREGO ESTÁVEL, UM BOM SALÁRIO E UMA POSIÇÃO QUE MUITOS GOSTARIAM DE TER.",
    },
    {
      personagem: "NOLAN",
      texto: "EU SEI. MAS NÃO É MAIS ISSO QUE IMPORTA PARA MIM.",
    },
    {
      personagem: "CHARLES",
      texto:
        "VOCÊ ESTÁ JOGANDO FORA SEIS ANOS DE TRABALHO POR CAUSA DE TEMPO COM SUA FAMÍLIA?",
    },
    {
      personagem: "NOLAN",
      texto:
        "NÃO ESTOU JOGANDO NADA FORA. ESTOU TENTANDO RECUPERAR O QUE PERDI.",
    },
    {
      personagem: "CHARLES",
      texto:
        "ESCUTE, GAROTO. ESTA EMPRESA NÃO FUNCIONA COM BASE NOS SEUS PROBLEMAS PESSOAIS.",
    },
    {
      personagem: "NOLAN",
      texto: "EU NUNCA PEDI QUE FUNCIONASSE.",
    },
    {
      personagem: "CHARLES",
      texto: "ENTÃO DEVERIA TER PENSADO MELHOR ANTES DE ACEITAR ESSE EMPREGO.",
    },
    {
      personagem: "NOLAN",
      texto:
        "EU ACEITEI UM EMPREGO. NÃO UMA VIDA INTEIRA DENTRO DESTA EMPRESA.",
    },
    {
      personagem: "CHARLES",
      texto: "VOCÊ TEM IDEIA DE QUANTO A EMPRESA INVESTIU EM VOCÊ?",
    },
    {
      personagem: "NOLAN",
      texto:
        "E VOCÊ TEM IDEIA DE QUANTO TEMPO EU DEIXEI DE INVESTIR NA MINHA FAMÍLIA?",
    },
    {
      personagem: "CHARLES",
      texto: "CHEGA. NÃO VOU PERDER TEMPO COM ESSE TIPO DE CONVERSA.",
    },
    {
      personagem: "NOLAN",
      texto: "ÓTIMO. ENTÃO PODEMOS RESOLVER MINHA DEMISSÃO.",
    },
    {
      personagem: "CHARLES",
      texto: "VOCÊ NÃO VAI A LUGAR NENHUM.",
    },
    {
      personagem: "NOLAN",
      texto: "COMO É?",
    },
    {
      personagem: "CHARLES",
      texto:
        "VOCÊ OUVIU. A EMPRESA PRECISA DE VOCÊ, E EU NÃO PRETENDO AUTORIZAR SUA SAÍDA.",
    },
    {
      personagem: "NOLAN",
      texto:
        "EU NÃO PRECISO DA SUA AUTORIZAÇÃO PARA DECIDIR O QUE FAZER DA MINHA VIDA.",
    },
    {
      personagem: "CHARLES",
      texto: "...",
    },
    {
      personagem: "CHARLES",
      texto: "VOCÊ VAI SE ARREPENDER DESSA DECISÃO.",
    },
  ];

  let personagem = $state("");
  let continuarDialogo = false;
  let textoVisivel = $state("");
  let enter = $state("");

  function atualizarFramePlayer(andou: boolean, agora: number) {
    if (!andou) {
      if (playerFrame !== 0) playerFrame = 0;
      return;
    }
    if (agora - ultimoPassoPlayer >= TEMPO_PASSO_MS) {
      playerFrame = (playerFrame + 1) % 4;
      ultimoPassoPlayer = agora;
    }
  }

  function atualizarZIndex(
    elemento: HTMLDivElement | undefined,
    posY: number,
  ) {
    if (!elemento) return;
    const zIndex = (Math.floor((posY + SPRITE_H) / 8) * 8 + 100).toString();
    if (elemento.style.zIndex !== zIndex) {
      elemento.style.zIndex = zIndex;
    }
  }

  async function iniciarCutsceneDialogo() {
    if (dialogoIniciado) return;
    dialogoIniciado = true;
    await intervalo(PAUSA_CHEGADA_MS);

    // Vira o Charles de frente para o Nolan assim que começa a falar
    charlesVirouParaConversa = true;
    funcDir = 0;
    funcFrame = 0;

    ativarDialogo = true;
    iniciarDialogos();
  }

  // Caminhada lenta do Nolan de baixo para o meio até o Charles
  function animarNolanAteCharles(): void {
    if (!playerDiv || !funcionarioDiv || !cenario) {
      animationFramePlayer = requestAnimationFrame(animarNolanAteCharles);
      return;
    }

    const agora = performance.now();
    let andou = false;

    if (cutsceneAtiva && !chegandoNoAlvo && !dialogoIniciado) {
      player.positionX = ALVO_X;
      playerDir = 3;

      // Espera o tempo inicial antes de começar a andar
      if (agora - horaInicioCena >= ESPERA_INICIAL_MS) {
        const dy = ALVO_Y - player.positionY;

        if (Math.abs(dy) > VELOCIDADE_CUTSCENE) {
          player.positionY += Math.sign(dy) * VELOCIDADE_CUTSCENE;
          const novaDir: DirecaoSprite = dy > 0 ? 0 : 3;
          if (playerDir !== novaDir) playerDir = novaDir;
          andou = true;
        } else {
          // Chegou na frente do Charles (ele ainda fica de costas até o diálogo começar)
          player.positionY = ALVO_Y;
          cutsceneAtiva = false;
          chegandoNoAlvo = true;
          andou = false;

          playerDir = 3;
          funcFrame = 0;

          iniciarCutsceneDialogo();
        }
      }
    }

    atualizarFramePlayer(andou, agora);
    atualizarZIndex(playerDiv, player.positionY);

    playerDiv.style.left = Math.round(player.positionX) + "px";
    playerDiv.style.top = Math.round(player.positionY) + "px";

    animationFramePlayer = requestAnimationFrame(animarNolanAteCharles);
  }

  // Charles fica de costas na cutscene e vira de frente ao falar com o Nolan
  function manterCharlesNaMesa(): void {
    if (!funcionarioDiv) {
      animationFrameFuncionario = requestAnimationFrame(manterCharlesNaMesa);
      return;
    }

    funcDir = charlesVirouParaConversa || ativarDialogo ? 0 : 3;
    funcFrame = 0;
    atualizarZIndex(funcionarioDiv, funcionario.positionY);

    funcionarioDiv.style.left = Math.round(funcionario.positionX) + "px";
    funcionarioDiv.style.top = Math.round(funcionario.positionY) + "px";

    animationFrameFuncionario = requestAnimationFrame(manterCharlesNaMesa);
  }

  // dialogo
  async function iniciarDialogos() {
    for (let i = 0; i < dialogos.length; i++) {
      textoVisivel = "";
      personagem = dialogos[i].personagem;

      iniciarSomDialogo();

      for (let j = 0; j < dialogos[i].texto.length; j++) {
        textoVisivel += dialogos[i].texto[j];
        await intervalo(50);
      }

      await intervalo(100);
      pausarSomDialogo();

      await intervalo(500);
      enter = "ENTER";

      continuarDialogo = false;

      while (!continuarDialogo) {
        await intervalo(20);
      }

      enter = "";
    }

    ativarDialogo = false;
    dialogoIniciado = false;
    charlesVirouParaConversa = false;
    await intervalo(300);
    pararMusica();
    await goto("luta_3");
  }

  let removerListeners: (() => void) | undefined;

  onMount(() => {
    void ativarMusica(MusicMenu, true, 0.35);

    horaInicioCena = performance.now();
    charlesVirouParaConversa = false;

    player.positionX = ALVO_X;
    player.positionY = POS_INICIAL_Y;
    playerDir = 3;

    funcionario.positionX = ALVO_X;
    funcionario.positionY = 280;
    funcDir = 3;

    if (playerDiv) {
      playerDiv.style.left = Math.round(player.positionX) + "px";
      playerDiv.style.top = Math.round(player.positionY) + "px";
    }
    if (funcionarioDiv) {
      funcionarioDiv.style.left = Math.round(funcionario.positionX) + "px";
      funcionarioDiv.style.top = Math.round(funcionario.positionY) + "px";
    }

    async function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && enter === "ENTER") {
        await intervalo(700);
        continuarDialogo = true;
      }
    }

    window.addEventListener("keydown", pressionarEnter);
    animationFramePlayer = requestAnimationFrame(animarNolanAteCharles);
    animationFrameFuncionario = requestAnimationFrame(manterCharlesNaMesa);

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
      cancelAnimationFrame(animationFramePlayer);
      cancelAnimationFrame(animationFrameFuncionario);
    };
  });

  onDestroy(() => {
    pararMusica();
    removerListeners?.();
  });
</script>

{#if estado.dicas}
  <div class="dicas"><img id="dica-img" src={ImgDicas} alt="Dicas" /></div>
{/if}

<LifeBar />

{#if ativarDialogo}
  <SkipDialog rota="/luta_3" />
  <div class="background-dialog">
    <div class="dialog-box">
      <p id="dialog-text">
        <strong id="personagem-name">{personagem}:</strong>
        {textoVisivel}
      </p>
      <p id="enter-btn"><strong>{enter}</strong></p>
    </div>
  </div>
{/if}

<div class="scene" bind:this={cenario}>
  <div
    class="player sprite-personagem"
    bind:this={playerDiv}
    style:background-image={`url("${NolanSpriteImg}")`}
    style:background-position={`${-playerFrame * 72}px ${-playerDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={playerDir === 0}
      class:esquerda={playerDir === 1}
      class:direita={playerDir === 2}
      class:cima={playerDir === 3}
      bind:this={playerHitbox}
    ></div>
  </div>

  <div
    class="funcionarios sprite-personagem"
    bind:this={funcionarioDiv}
    style:background-image={`url("${CharlesSpriteImg}")`}
    style:background-position={`${-funcFrame * 72}px ${-funcDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={funcDir === 0}
      class:esquerda={funcDir === 1}
      class:direita={funcDir === 2}
      class:cima={funcDir === 3}
      bind:this={funcionarioHitbox}
    ></div>
  </div>

  <!-- Parede -->
  <div class="parede">
    <div class="colisao" bind:this={colisaoObj[0]}></div>
  </div>

  <!-- decoracao 1 -->
  <div id="planta-fundo-esq">
    <div class="colisao" bind:this={colisaoObj[1]}></div>
  </div>
  <div id="armario-alto-esq">
    <div class="colisao" bind:this={colisaoObj[2]}></div>
  </div>
  <div id="estante-livros1">
    <div class="colisao" bind:this={colisaoObj[3]}></div>
  </div>
  <div id="estante-livros2">
    <div class="colisao" bind:this={colisaoObj[4]}></div>
  </div>
  <div id="estante-livros3">
    <div class="colisao" bind:this={colisaoObj[5]}></div>
  </div>
  <div id="armario-alto-dir">
    <div class="colisao" bind:this={colisaoObj[6]}></div>
  </div>
  <div id="cabideiro">
    <div class="colisao" bind:this={colisaoObj[7]}></div>
  </div>
  <div id="planta-fundo-dir">
    <div class="colisao" bind:this={colisaoObj[8]}></div>
  </div>

  <!-- cadeira e mesado chefe -->
  <div id="cadeira-chefe">
    <div class="colisao" bind:this={colisaoObj[9]}></div>
  </div>
  <div id="mesa-chefe-l">
    <div class="colisao" bind:this={colisaoObj[10]}></div>
  </div>

  <!-- decoracao 2 -->
  <div id="armario-madeira-esq">
    <div class="colisao" bind:this={colisaoObj[11]}></div>
  </div>
  <div id="armario-madeira-dir">
    <div class="colisao" bind:this={colisaoObj[12]}></div>
  </div>
  <div id="planta-frente-esq">
    <div class="colisao" bind:this={colisaoObj[13]}></div>
  </div>
  <div id="planta-frente-dir">
    <div class="colisao" bind:this={colisaoObj[14]}></div>
  </div>
</div>