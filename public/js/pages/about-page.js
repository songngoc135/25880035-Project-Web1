(async function () {
  const [allData, testimonials] = await Promise.all([
    fetchDataByTypes(["aboutus", "visions", "team"]),
    fetchTestimonials(),
  ]);
  let aboutus = allData.filter((d) => d.type == "aboutus");
  let visions = allData.filter((d) => d.type == "visions");
  let team = allData.filter((d) => d.type == "team");

  renderView("aboutus-template", "aboutus", aboutus);
  renderView("visions-template", "visions", visions);
  renderView("testimonials-template", "testimonials", testimonials);
  renderView("team-template", "team", team);
})();
