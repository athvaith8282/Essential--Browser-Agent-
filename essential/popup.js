(function () {
	const form = document.getElementById('chat-form');
	const input = document.getElementById('task-input');
	const messages = document.getElementById('messages');
	const statusEl = document.getElementById('status');
	const tabCtxEl = document.getElementById('tab-context');

	let currentTab = null;

	function scrollMessagesToBottom() {
		messages.scrollTop = messages.scrollHeight;
	}

	function appendMessage(text, role) {
		const el = document.createElement('div');
		el.className = `message ${role}`;
		el.textContent = text;
		messages.appendChild(el);
		scrollMessagesToBottom();
	}

	function setLoading(isLoading) {
		statusEl.classList.toggle('hidden', !isLoading);
		statusEl.setAttribute('aria-hidden', String(!isLoading));
	}

	function autoGrowTextarea(el) {
		el.style.height = 'auto';
		const wrap = el.parentElement;
		const rect = wrap.getBoundingClientRect();
		const padding = 16; // bottom padding/margin allowance
		const available = Math.max(60, Math.floor(window.innerHeight - rect.top - padding));
		el.style.height = Math.min(el.scrollHeight, available) + 'px';
	}

	input.addEventListener('input', () => autoGrowTextarea(input));
	window.addEventListener('resize', () => autoGrowTextarea(input));
	setTimeout(() => autoGrowTextarea(input), 0);

	function getDomainFromUrl(url) {
		try {
			const { hostname } = new URL(url);
			const parts = hostname.split('.');
			if (parts.length > 2) return parts.slice(-2).join('.');
			return hostname;
		} catch {
			return '';
		}
	}

	function getSiteName(hostname) {
		const base = hostname.replace(/^www\./, '');
		if (base.includes('amazon')) return 'amazon';
		if (base.includes('blinkit')) return 'blinkit';
		if (base.includes('flipkart')) return 'flipkart';
		return base || 'site';
	}

	function composePrefixedTask(task, tab) {
		const hostname = getDomainFromUrl(tab?.url || '') || 'unknown';
		const site = getSiteName(hostname);
		return `Perform the task below in ${site} with task\n${task}`;
	}

	async function hydrateTabContext() {
		try {
			const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
			if (tab) {
				currentTab = { id: tab.id, url: tab.url || '', title: tab.title || '' };
				const hostname = getDomainFromUrl(currentTab.url);
				const site = getSiteName(hostname);
				tabCtxEl.textContent = site;
				await chrome.storage?.local?.set?.({ lastTabContext: currentTab });
			} else {
				const saved = (await chrome.storage?.local?.get?.('lastTabContext'))?.lastTabContext;
				if (saved) {
					currentTab = saved;
					tabCtxEl.textContent = getSiteName(getDomainFromUrl(currentTab.url));
				}
			}
		} catch (e) {
			// ignore context errors gracefully
		}
	}

	async function runTask(task) {
		const url = `http://localhost:8000/run-task?task=${encodeURIComponent(task)}`;
		// Long timeout (5 minutes) and silence abort errors
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
		try {
			const res = await fetch(url, { method: 'GET', signal: controller.signal, cache: 'no-store' });
			const contentType = res.headers.get('content-type') || '';
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			if (contentType.includes('application/json')) {
				const data = await res.json();
				return typeof data === 'string' ? data : (data.result || data.message || JSON.stringify(data));
			} else {
				return await res.text();
			}
		} catch (err) {
			// Do not show abort/timeout errors for long-running tasks
			return '';
		} finally {
			clearTimeout(timeout);
		}
	}

	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const userTask = (input.value || '').trim();
		if (!userTask) return;
		appendMessage(userTask, 'user');
		input.value = '';
		autoGrowTextarea(input);
		const prefixed = composePrefixedTask(userTask, currentTab);
		setLoading(true);
		const reply = await runTask(prefixed);
		setLoading(false);
		if (reply) appendMessage(reply, 'bot');
	});

	hydrateTabContext();
})();
