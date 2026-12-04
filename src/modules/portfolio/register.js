function searchPortfolio(add) {
  S.projects.forEach(project => add(project.name, 'portfolio-view', null, 'فضای پروژه'));
  ['وظیفه','وابستگی','مجوز پروژه','پیوست','پیشرفت پروژه'].forEach(title => add(title, 'portfolio-view', null, 'فضای پروژه'));
}

registerPeyvandModule('portfolio-view', {
  mount: renderPortfolioView,
  init() {
    q('#portfolio-view')?.addEventListener('change', event => {
      if (!event.target.matches('[data-portfolio-role]')) return;
      S.projectRole = event.target.value;
      renderPortfolioView();
    });
  },
  search: searchPortfolio,
  handleClick: handlePortfolioClick
});
