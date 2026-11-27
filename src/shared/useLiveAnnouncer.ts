import { onBeforeUnmount, ref } from 'vue';

export function useLiveAnnouncer(clearDelayMs = 1200) {
	const announcement = ref('');
	let timer: number | undefined;

	function announce(message: string) {
		announcement.value = '';
		window.clearTimeout(timer);
		window.requestAnimationFrame(() => {
			announcement.value = message;
		});
		timer = window.setTimeout(() => {
			announcement.value = '';
		}, clearDelayMs);
	}

	onBeforeUnmount(() => {
		window.clearTimeout(timer);
	});

	return { announcement, announce };
}
