function searchMeeting(add) {
  S.meetings.forEach(meeting => add(meeting.subject, 'meeting-view', null, 'فضای جلسه'));
  ['دستور جلسه','مدعوین','صورتجلسه','تاییدیه','مصوبه'].forEach(title => add(title, 'meeting-view', null, 'فضای جلسه'));
}

registerPeyvandModule('meeting-view', {
  mount: renderMeetingView,
  init() {
    q('#meeting-view')?.addEventListener('change', event => {
      if (!event.target.matches('[data-meeting-attendance]')) return;
      const participant = selectedMeeting().participants.find(item => item.name === event.target.dataset.meetingAttendance);
      if (!participant) return;
      participant.attendance = event.target.value;
      meetingHistory(selectedMeeting(), `تغییر وضعیت حضور ${participant.name}`);
      renderMeetingView();
    });
  },
  search: searchMeeting,
  handleClick: handleMeetingClick
});
