<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import ScreenAlert from "#lib/components/ScreenAlert.svelte";
  import PauseMenu from "#lib/components/PauseMenu.svelte";
  import "../app.css";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<!-- <ScreenAlert /> -->
<PauseMenu />
{@render children()}