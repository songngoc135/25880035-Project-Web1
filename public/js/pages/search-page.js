(async function () {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const keyword = urlParams.get("keyword");
  let data = await fetchDataByKeyword(keyword);
  renderView("results-template", "results", data);
})();
