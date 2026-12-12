<script lang="ts">
  import { player } from "../modules/personagens.svelte";
  import "./lifebar.css"
  
</script>

<div class="bar">
  <div
    class="lifebar"
    style="width: {player.vida}%; height: 100%; background-color: green"
  >
    <p>{player.vida}%</p>
  </div>
</div>
