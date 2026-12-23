<script lang="ts">
	// The pressure section on device and pen pages: IAF and max pressure side
	// by side, then Seven's note on how far to trust the numbers.
	import PressureRange from './PressureRange.svelte';
	import type { Catalog, Pen } from './catalog';

	let { pen, tiers }: { pen: Pen; tiers: Catalog['pressureTiers'] } = $props();
</script>

<div class="pair">
	<PressureRange metric="IAF" data={pen.pressureIaf} bands={tiers.IAF} />
	<PressureRange metric="MAX" data={pen.pressureMax} bands={tiers.MAX} />
</div>
<aside class="caveat">
	<strong>About these numbers.</strong>
	These are my own measurements of the pens I've bought. I'm consistent, but I'm not the best measurer in the world,
	especially for IAF, so take those with a grain of salt. Maximum pressure I measure much more reliably. Each dot is
	one pen I tested, so you can see how much pens of the same model vary. The only way to know how a pen really feels to you is to try it.
	<span class="sig">Seven</span>
</aside>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr));
		gap: 1.5rem 3rem;
	}
	.caveat {
		margin-top: 1.5rem;
		max-width: 62rem;
		padding: 0.9rem 1.1rem;
		border-left: 4px solid var(--tip);
		background: var(--tip-wash);
		color: var(--text-2);
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.sig {
		display: block;
		margin-top: 0.3rem;
		font-style: italic;
		color: var(--text-3);
	}
</style>
