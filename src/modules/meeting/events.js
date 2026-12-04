function handleMeetingClick(e) {
  const select = e.target.closest('[data-meeting-select]');
  if (select) { e.stopPropagation(); S.selectedMeetingId = select.dataset.meetingSelect; renderMeetingView(); return true; }
  const notify = e.target.closest('[data-meeting-notify]');
  if (notify) { e.stopPropagation(); openMeetingNotification(notify); return true; }
  const repeat = e.target.closest('[data-meeting-repeat]');
  if (repeat) { e.stopPropagation(); createNextMeetingOccurrence(repeat); return true; }
  const cancel = e.target.closest('[data-meeting-cancel]');
  if (cancel && !cancel.disabled) { e.stopPropagation(); cancelSelectedMeeting(); return true; }
  const editMinutes = e.target.closest('[data-meeting-edit-minutes]');
  if (editMinutes && !editMinutes.disabled) { e.stopPropagation(); openMinutesEditor(editMinutes); return true; }
  const approve = e.target.closest('[data-meeting-approve]');
  if (approve && !approve.disabled) { e.stopPropagation(); approveMeetingMinutes(); return true; }
  const finalize = e.target.closest('[data-meeting-finalize]');
  if (finalize && !finalize.disabled) { e.stopPropagation(); finalizeMeetingMinutes(finalize); return true; }
  const addDecision = e.target.closest('[data-meeting-add-decision]');
  if (addDecision) { e.stopPropagation(); openMeetingDecision(addDecision); return true; }
  const toggle = e.target.closest('[data-meeting-toggle-assignee]');
  if (toggle) {
    e.stopPropagation();
    const decision = selectedMeeting().decisions.find(item => item.id === toggle.dataset.meetingToggleAssignee);
    const assignee = decision?.assignees.find(item => item.name === toggle.dataset.meetingPerson);
    if (assignee) { assignee.done = !assignee.done; meetingHistory(selectedMeeting(), `${assignee.done ? 'تکمیل' : 'بازکردن'} اقدام توسط ${assignee.name}`); renderMeetingView(); }
    return true;
  }
  const exportButton = e.target.closest('[data-meeting-export]');
  if (exportButton) { e.stopPropagation(); exportMeetingReport(); return true; }
  return false;
}
