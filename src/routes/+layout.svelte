<script lang="ts">
  import favicon from "#lib/assets/favicon.png";
  import PauseMenu from "#lib/components/PauseMenu.svelte";
  import "../app.css";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <title>Dia de demissão</title>
  <link rel="icon" href={favicon} />
</svelte:head>
<PauseMenu />
{@render children()}