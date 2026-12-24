const PROJECT_LINKS = {
  paper: document.querySelector(".read-paper").href,
  code: document.querySelector('#resources [data-resource="code"]').href,
  data: "https://huggingface.co/datasets/SpaceNeXt-SI/SpaceNeXt-17K",
  models: "https://huggingface.co/SpaceNeXt-SI/SpaceNeXt-4B",
  demo: "",
};

for (const link of document.querySelectorAll("[data-resource]")) {
  const url = PROJECT_LINKS[link.dataset.resource]?.trim();
  if (!url) continue;
  link.href = url;
  if (link.dataset.page && !link.hash) {
    link.hash = `page=${link.dataset.page}`;
  }
  link.hidden = false;
  link.removeAttribute("role");
  link.removeAttribute("aria-disabled");
}

function setupHeader() {
  const toggle = document.querySelector("#menu");
  const nav = document.querySelector("#nav");
  const credits = document.querySelector("#credits");
  const mobile = window.matchMedia("(max-width: 760px)");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const setOpen = (open) => toggle.setAttribute("aria-expanded", String(open));
  toggle.hidden = false;
  toggle.addEventListener("click", () => setOpen(!isOpen()));
  nav.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => {
    setOpen(false);
    if (!mobile.matches) credits.open = true;
  });
}

function bindChoice(group, key, update) {
  const buttons = group.querySelectorAll("button");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      update(button.dataset[key]);
    });
  }
  group.hidden = false;
}

const captions = { picture: "Picture", sink: "Sink", fan: "Fan", couch: "Couch", tv: "TV" };
const examples = {
  direction: {
    views: { picture: ["03"], sink: ["40"], fan: ["15"] },
    description: "Facing away from the sink at the picture, the fan is 79° to the left.",
  },
  size: {
    views: { couch: ["04", "44", "51"] },
    description: "A dimension line spans the longest side of the reconstructed couch: 169 cm.",
  },
  distance: {
    views: { tv: ["24", "28"], picture: ["03", "59"] },
    description: "The two closest points on the TV and the wall picture are 3.14 m apart.",
  },
};

function setupScene() {
  const views = document.querySelector(".views");
  const key = document.querySelector(".instance-key");
  const template = views.firstElementChild.cloneNode(true);
  const cloud = document.querySelector("#cloud");
  const swap = document.querySelector("#swap");
  let task = "direction";
  let layer = "boxes";
  let angle = "ax";

  function frameLink(instance, number) {
    const name = captions[instance];
    const link = template.cloneNode(true);
    link.dataset.instance = instance;
    const image = link.querySelector("img");
    link.href = image.src = `assets/scene/${layer}-${number}.webp`;
    image.alt = `${name}, view ${number}, ${layer}`;
    const index = link.querySelector("b");
    index.textContent = number;
    link.querySelector("span").replaceChildren(index, ` ${name}`);
    return link;
  }

  function showFrames() {
    const mentions = document.querySelectorAll(`[data-case="${task}"] [data-instance]`);
    const order = Array.from(mentions, (word) => word.dataset.instance);
    const links = order.flatMap((id) => examples[task].views[id].map((n) => frameLink(id, n)));
    const dots = order.map((id) => {
      const dot = document.createElement("b");
      dot.dataset.instance = id;
      return dot;
    });
    views.replaceChildren(...links);
    key.replaceChildren(...dots);
  }

  function showRoom() {
    cloud.closest("a").href = cloud.src = `assets/scene/${task}-${angle}.webp`;
    cloud.alt = `${angle === "ax" ? "Oblique" : "Overhead"} view. ${examples[task].description}`;
  }

  bindChoice(document.querySelector(".tasks"), "task", (next) => {
    task = next;
    for (const article of document.querySelectorAll("[data-case]")) {
      article.hidden = article.dataset.case !== task;
    }
    showRoom();
    showFrames();
  });
  bindChoice(document.querySelector(".layers"), "layer", (next) => {
    layer = next;
    showFrames();
  });
  bindChoice(document.querySelector(".angles"), "angle", (next) => {
    angle = next;
    showRoom();
  });

  const points = {
    tv: [0.295925, -1.280191, 1.119357],
    picture: [1.875735, 1.434464, 1.019574],
  };
  const first = document.querySelector("#first");
  const second = document.querySelector("#second");
  swap.addEventListener("click", () => {
    [first.textContent, second.textContent] = [second.textContent, first.textContent];
    [first.dataset.instance, second.dataset.instance] = [second.dataset.instance, first.dataset.instance];
    swap.setAttribute("aria-pressed", String(first.dataset.instance === "picture"));
    const from = points[first.dataset.instance];
    const to = points[second.dataset.instance];
    const gap = Math.hypot(...from.map((value, i) => value - to[i]));
    document.querySelector("#measurement").textContent = `${gap.toFixed(2)} m`;
    showFrames();
  });

  const demoLink = document.querySelector("#try-swap");
  function followDistanceLink() {
    if (location.hash === demoLink.hash) document.querySelector("#distance").click();
  }
  demoLink.addEventListener("click", followDistanceLink);
  window.addEventListener("hashchange", followDistanceLink);
  demoLink.hidden = false;
  followDistanceLink();
}

function setupCitation() {
  const button = document.querySelector("#copy");
  const citation = document.querySelector("#bibtex");
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      button.textContent = "Copied";
    } catch {
      citation.closest("details").open = true;
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Copy manually";
    }
    window.setTimeout(() => { button.textContent = "Copy BibTeX"; }, 2400);
  });
}

setupHeader();
setupScene();
setupCitation();
