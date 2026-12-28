(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const emailLink = document.querySelector("[data-contact-email]");
  const emailHint = document.querySelector("[data-contact-hint]");
  const linkedinLink = document.querySelector('[data-social="linkedin"]');
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".navigation");

  if (config.email && emailLink) {
    emailLink.href = `mailto:${config.email}`;
    if (emailHint) emailHint.hidden = true;
  } else if (emailLink) {
    emailLink.setAttribute("aria-disabled", "true");
    emailLink.addEventListener("click", (event) => event.preventDefault());
  }

  if (config.linkedin && linkedinLink) {
    linkedinLink.href = config.linkedin;
    linkedinLink.target = "_blank";
    linkedinLink.rel = "noopener noreferrer";
    linkedinLink.removeAttribute("aria-disabled");
  } else if (linkedinLink) {
    linkedinLink.addEventListener("click", (event) => event.preventDefault());
  }

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.querySelector(".sr-only").textContent = isOpen ? "Open navigation" : "Close navigation";
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.querySelector(".sr-only").textContent = "Open navigation";
        navigation.classList.remove("is-open");
      });
    });
  }

  const chartViews = {
    distribution: {
      title: "Reading a distribution",
      insight: "A distribution helps describe how values are spread.",
      description: "Illustrative sample values shown as a distribution, not actual research findings.",
      marks: [0.2, 0.39, 0.68, 0.92, 0.78, 0.54, 0.3, 0.13]
    },
    relationship: {
      title: "Exploring a relationship",
      insight: "A scatter plot can help inspect whether two measures move together.",
      description: "Illustrative paired values show a possible association and do not represent actual research findings.",
      marks: [[0.08, 0.18], [0.19, 0.26], [0.31, 0.3], [0.38, 0.46], [0.52, 0.51], [0.61, 0.67], [0.73, 0.65], [0.84, 0.82], [0.93, 0.9]]
    },
    trend: {
      title: "Inspecting a trend",
      insight: "A time series makes changes across ordered time periods visible.",
      description: "Illustrative time-series values are shown over sample periods and are not actual research findings.",
      marks: [0.22, 0.29, 0.25, 0.43, 0.39, 0.58, 0.49, 0.7, 0.66, 0.85]
    }
  };
  const chartMarks = document.querySelector("#chart-marks");
  const chartTitle = document.querySelector("#chart-title");
  const chartDescription = document.querySelector("#chart-description");
  const chartInsight = document.querySelector("#chart-insight");
  const chartSource = document.querySelector(".chart-source");
  const chartButtons = document.querySelectorAll(".chart-tab");
  const svgNS = "http://www.w3.org/2000/svg";

  function makeSvgElement(name, attributes) {
    const element = document.createElementNS(svgNS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function renderChart(viewName) {
    const view = chartViews[viewName];
    if (!view || !chartMarks) return;
    chartMarks.replaceChildren();
    chartTitle.textContent = view.title;
    chartDescription.textContent = view.description;
    chartInsight.textContent = view.insight;
    chartSource.textContent = `DEMO / ${String(Object.keys(chartViews).indexOf(viewName) + 1).padStart(2, "0")}`;

    if (viewName === "distribution") {
      const max = Math.max(...view.marks);
      view.marks.forEach((value, index) => {
        const height = (value / max) * 142;
        const x = 68 + index * 64;
        chartMarks.appendChild(makeSvgElement("rect", {
          x, y: 238 - height, width: 42, height,
          rx: 5, class: index === 3 || index === 4 ? "chart-bar chart-bar-highlight" : "chart-bar"
        }));
      });
    } else if (viewName === "relationship") {
      view.marks.forEach(([x, y]) => {
        chartMarks.appendChild(makeSvgElement("circle", {
          cx: 54 + x * 530, cy: 228 - y * 170, r: 6, class: "chart-point"
        }));
      });
      chartMarks.appendChild(makeSvgElement("path", {
        d: "M80 208L552 64", class: "chart-trendline"
      }));
    } else {
      const points = view.marks.map((value, index) => `${58 + index * 59},${226 - value * 170}`).join(" ");
      chartMarks.appendChild(makeSvgElement("polyline", { points, class: "chart-line" }));
      view.marks.forEach((value, index) => {
        chartMarks.appendChild(makeSvgElement("circle", {
          cx: 58 + index * 59, cy: 226 - value * 170, r: 4.5, class: "chart-point chart-point-trend"
        }));
      });
    }
  }

  chartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      chartButtons.forEach((tab) => {
        const selected = tab === button;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-pressed", String(selected));
      });
      renderChart(button.dataset.chart);
    });
  });
  renderChart("distribution");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".section-heading, .skill-group, .project-card, .service-item, .resume-entry");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => {
      item.classList.add("reveal");
      observer.observe(item);
    });
  }
})();
