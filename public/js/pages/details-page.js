(async function () {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const id = urlParams.get("id");
  let data = await fetchDataById(parseInt(id));
  renderView("details-template", "details", data, true);
})();
