// Enhance the static archive. Keep URL fragments reserved for year and citation links.
const filters = document.getElementById("paper-filters");
const search = document.getElementById("bibsearch");
const topic = document.getElementById("paper-topic");
const clear = document.getElementById("paper-clear");
const years = document.querySelector(".paper-years");
const normalize = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const topics = new Map(Array.from(topic.options, (option) => [option.value, option.text + " " + (option.dataset.keywords || "")]));
const groups = Array.from(document.querySelectorAll("#paper-list h2.bibliography"), (heading) => {
  const list = heading.nextElementSibling;
  const link = years.querySelector('a[href="#' + heading.id + '"]');
  const papers = Array.from(list.children, (row) => {
    const entry = row.querySelector("[data-topics]");
    const tags = entry.dataset.topics.trim().split(/\s+/).filter(Boolean);
    const fields = Array.from(row.querySelectorAll(".title,.author,.periodical,.links a,.links button"), (el) =>
      [el.querySelector("img")?.alt, el.textContent].join(" ")
    );
    const urls = Array.from(row.querySelectorAll(".links a[href]"), (el) => el.getAttribute("href").replace(/^https?:\/\//, ""));
    const text = normalize([heading.textContent, ...tags.map((tag) => topics.get(tag)), ...fields, ...urls].join(" "));
    return { row, tags, text };
  });
  return { heading, list, link, papers };
});
const total = groups.reduce((sum, group) => sum + group.papers.length, 0);

function filterPapers() {
  const query = normalize(search.value);
  const words = query ? query.split(" ") : [];
  let count = 0;
  for (const group of groups) {
    const before = count;
    for (const { row, tags, text } of group.papers) {
      const matches = words.every((word) => {
        // A paper's file name, DOI or cited venue may contain unrelated years.
        if (/^(19|20)\d{2}$/.test(word)) return group.heading.textContent.trim() === word;
        if (word.length === 2) return text.split(" ").includes(word);
        return text.includes(word);
      });
      row.hidden = !matches || (topic.value !== "" && !tags.includes(topic.value));
      if (!row.hidden) count++;
    }
    group.link.hidden = group.list.hidden = group.heading.hidden = before === count;
  }
  years.hidden = count === 0;
  clear.disabled = !topic.value && !search.value;
  document.getElementById("paper-count").textContent = count
    ? count === total
      ? total + " publications"
      : "Showing " + count + " of " + total + " publications"
    : "No matching publications. Try another keyword or clear the filters.";
  document.getElementById("paper-benchmark").hidden = !/\b(graph ?500|frontier)\b/.test(query);
}

function resetPapers() {
  search.value = topic.value = "";
  filterPapers();
}

search.addEventListener("input", filterPapers);
topic.addEventListener("change", filterPapers);
clear.addEventListener("click", () => {
  resetPapers();
  search.focus();
});
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.closest("#paper-list") && target.closest("[hidden]")) {
    resetPapers();
    target.scrollIntoView();
  }
});
filters.hidden = false;
years.querySelector(".return-filters").hidden = false;
filterPapers();
