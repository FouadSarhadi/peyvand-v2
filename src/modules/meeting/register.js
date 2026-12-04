function searchMeeting(add) {
  S.meetings.forEach(meeting => add(meeting.subject, 'meeting-view', null, 'فضای جلسه'));
  ['دستور جلسه','مدعوین','صورتجلسه','تاییدیه','مصوبه'].forEach(title => add(title, 'meeting-view', null, 'فضای جلسه'));
}

registerPeyvandModule('meeting-view', {
  mount: renderMeetingView,
  init() {
    q('#meeting-view')?.addEventListener('change', event => {
      if (event.target.matches('[data-meeting-attendance]')) {
        const participant = selectedMeeting().participants.find(item => item.name === event.target.dataset.meetingAttendance);
        if (!participant) return;
        participant.attendance = event.target.value;
        meetingHistory(selectedMeeting(), `تغییر وضعیت حضور ${participant.name}`);
        renderMeetingView();
      } else if (event.target.matches('[data-meeting-decision-state]')) {
        const decision = selectedMeeting().decisions.find(item => item.id === event.target.dataset.meetingDecisionState);
        if (!decision) return;
        decision.state = event.target.value;
        meetingHistory(selectedMeeting(), `تغییر وضعیت تصمیم به ${decision.state}`);
        renderMeetingView();
      }
    });
  },
  search: searchMeeting,
  handleClick: handleMeetingClick
});
