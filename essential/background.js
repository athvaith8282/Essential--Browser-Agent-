chrome.action.onClicked.addListener(async (tab) => {
	try {
		await chrome.sidePanel.open({ tabId: tab.id });
		await chrome.sidePanel.setOptions({ tabId: tab.id, path: 'popup.html', enabled: true });
	} catch (e) {
		// ignore
	}
});

chrome.runtime.onInstalled.addListener(async () => {
	try {
		// Enable side panel by default for all tabs
		const tabs = await chrome.tabs.query({});
		await Promise.all(
			tabs.map((t) => chrome.sidePanel.setOptions({ tabId: t.id, path: 'popup.html', enabled: true }))
		);
	} catch (e) {}
});

chrome.tabs.onCreated.addListener(async (tab) => {
	try {
		await chrome.sidePanel.setOptions({ tabId: tab.id, path: 'popup.html', enabled: true });
	} catch (e) {}
});
