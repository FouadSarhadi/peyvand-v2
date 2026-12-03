function searchMessenger(add) {
  qq('#chat-sidebar .chat-contact').forEach(el => add(el.querySelector('.chat-contact-name')?.textContent?.trim() || '', 'messenger-view', el, 'پیام‌رسان'));
}

registerPeyvandModule('messenger-view', {
  mount() {
    q('#chat-send-btn')?.addEventListener('click', sendChatMsg);
    q('#chat-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); sendChatMsg(); }
    });
    configureChatVariant();
    initChatAvatars();
    const options = PV_MODULE_META['messenger-view'].options || {};
    const fallbackThread = options.dataSet === 'crm' ? 'crm' : options.dataSet === 'meeting' ? 'agenda' : options.dataSet === 'hr' ? 'hr' : 'tech';
    setActiveChat(options.thread || fallbackThread);
  },
  onOpen: scrollChatToBottom,
  search: searchMessenger,
  handleClick: handleMessengerClick
});
