function handleMessengerClick(e) {
  const chatContact = e.target.closest('#chat-sidebar .chat-contact');
  if (chatContact && chatContact.dataset.thread) {
    if (isMobile()) {
      const sb = q('#chat-sidebar');
      const expanded = sb?.classList.contains('expanded');
      const sameActive = chatContact.classList.contains('active');
      if (!expanded) setChatSidebar(true);
      else if (sameActive) setChatSidebar(false);
    }
    setActiveChat(chatContact.dataset.thread);
    return true;
  }
  const chatMainClick = e.target.closest('#messenger-view .chat-main');
  if (chatMainClick && isMobile()) setChatSidebar(false);
  const newChatBtn = e.target.closest('[data-new-chat-btn]');
  if (newChatBtn) {
    e.stopPropagation();
    const popEl = pop.openCentered('شروع گفت‌وگوی جدید',STAFF_CONTACTS.map(([n,em])=>`<button class="ui-menu-row" type="button" data-new-chat-name="${esc(n)}" data-new-chat-email="${esc(em)}"><span class="ui-menu-row-title">${esc(n)}</span><span class="ui-menu-row-sub">${esc(em)}</span></button>`).join(''),180);
    popEl?.querySelectorAll('[data-new-chat-name]').forEach(btn => btn.addEventListener('click', ev => { ev.stopPropagation(); addNewChatThread(btn.dataset.newChatName,btn.dataset.newChatEmail); pop.close(); }));
    return true;
  }
  const groupChatBtn = e.target.closest('[data-group-chat-btn]');
  if (groupChatBtn) {
    e.stopPropagation();
    openGroupChatDialog(groupChatBtn);
    return true;
  }
  const chatSearchBtn = e.target.closest('[data-chat-search-btn]');
  if (chatSearchBtn) {
    e.stopPropagation();
    openChatSearch(chatSearchBtn);
    return true;
  }
return false;
}
