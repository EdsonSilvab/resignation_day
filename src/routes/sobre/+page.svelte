<script lang="ts">
  import "./style.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import logoIfpe from "../../lib/assets/icons/ifpe.png";

  const sobre: string =
    "Nolan é um homem dedicado ao trabalho, mas sua rotina está se tornando cada vez mais sufocante. Preso em um ciclo interminável de horas extras e dias exaustivos no escritório, ele mal consegue passar tempo com as pessoas que mais ama: sua esposa e sua filha. A cada dia, o trabalho exige mais dele, enquanto sua vida pessoal fica cada vez mais distante. Cansado de viver assim, Nolan começa a considerar uma decisão que pode mudar tudo: pedir demissão e finalmente recuperar o tempo que perdeu com sua família. Mas tomar essa decisão não é tão simples quanto parece. Entre a pressão do trabalho, as responsabilidades e os acontecimentos que podem surgir pelo caminho, Nolan precisará enfrentar as consequências de suas escolhas.";

  onMount(() => {
    function aoPressionarTecla(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        goto("/");
      }
    }

    window.addEventListener("keydown", aoPressionarTecla);

    return () => {
      window.removeEventListener("keydown", aoPressionarTecla);
    };
  });
</script>

<section class="background-sobre" aria-label="Sobre o jogo">
  <div class="sobre-painel">
    <header class="sobre-cabecalho">
      <span class="sobre-tag">DIA DE DEMISSÃO</span>
      <h1 class="sobre-titulo">Sobre</h1>
    </header>

    <div class="sobre-conteudo">
      <p id="text-sobre">{sobre}</p>
    </div>

    <div class="sobre-dicas" aria-label="Comandos disponíveis">
      <div class="dica-item">
        <span class="dica-tecla">ESC</span>
        <span class="dica-acao">VOLTAR AO MENU</span>
      </div>
    </div>

    <footer class="sobre-creditos">
      <h3>Criadores</h3>
      <p>Edson, Danilo e Priscila</p>
      <div class="sobre-instituicao">
        <img src={logoIfpe} alt="Logo do IFPE" class="logo-ifpe" />
      </div>
    </footer>
  </div>
</section>