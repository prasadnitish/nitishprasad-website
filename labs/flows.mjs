// Native diagrams remain in their complete state until a visible flow plays.
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
for (const flow of document.querySelectorAll(".lab-flow")) {
  if (!("IntersectionObserver" in window)) break;
  const button = flow.querySelector("[data-flow-control]");
  let visible = false, started = false, paused = false, finished = false;

  function sync() {
    button.hidden = !motion.matches;
    if (!motion.matches) {
      flow.removeAttribute("data-run");
      started = paused = finished = false;
      return;
    }
    if (visible && !document.hidden && !started) {
      started = true;
      flow.setAttribute("data-run","");
    }
    flow.toggleAttribute("data-paused",paused || !visible || document.hidden);
    button.textContent = finished ? "Replay flow" : paused ? "Resume flow" : "Pause flow";
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    sync();
  }, {threshold:[0,.35]});
  observer.observe(flow);
  button.addEventListener("click", () => {
    if (finished) {
      flow.removeAttribute("data-run");
      void flow.offsetWidth;
      finished = started = paused = false;
    } else paused = !paused;
    sync();
  });
  flow.querySelector("[data-flow-result]").addEventListener("animationend", () => {finished = true;sync();});
  motion.addEventListener("change",sync);
  document.addEventListener("visibilitychange",sync);
}
