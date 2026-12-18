/**
 * Background service worker for Smarty Group Contact Manager.
 * Opens the side panel directly on toolbar icon click and binds it to the active tab.
 * Holds zero contact data so service worker suspension cannot lose session state.
 */
chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.id !== undefined) {
    void chrome.sidePanel.open({ tabId: tab.id });
  }
});
