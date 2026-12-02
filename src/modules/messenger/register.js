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
    setActiveChat(PV_MODULE_META['messenger-view'].options?.thread || (PV_MODULE_META['messenger-view'].options?.dataSet === 'crm' ? 'crm' : 'tech'));
  },
  onOpen: scrollChatToBottom,
  search: searchMessenger,
  handleClick: handleMessengerClick
});
