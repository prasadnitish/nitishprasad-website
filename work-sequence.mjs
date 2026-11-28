// The film supplies the clock. Keep the complete, sourced list available in
// HTML when video, scripting or animation is unavailable.
export function initWorkSequences() {
  if (!("IntersectionObserver" in window)) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const sequence of document.querySelectorAll(".work-sequence")) {
    const slide = sequence.closest(".slide");
    const claims = [...sequence.querySelectorAll(".claim-list li")];
    const video = sequence.querySelector("video");
    const overlay = sequence.querySelector(".claim-overlay");
    const number = overlay.querySelector("strong");
    const meter = overlay.querySelector(".claim-meter");
    const button = sequence.querySelector(".sequence-control");
    let beat = -1, frame = 0, visible = false, userPaused = false, flight;
    const format = (value, unit) => unit === "USD" ? "$" + value.toLocaleString("en-US") : value.toLocaleString("en-US") + (unit ? " " + unit : "");

    function dock(index) {
      if (index < 0 || reduced.matches || !visible) return;
      const target = claims[index].querySelector("strong");
      const start = number.getBoundingClientRect(), end = target.getBoundingClientRect();
      if (!end.width || !end.height) return;
      flight?.cancel();
      flight = target.animate([
        {transformOrigin:"top left",transform:`translate(${start.x-end.x}px,${start.y-end.y}px) scale(${start.height/end.height})`},
        {transformOrigin:"top left",transform:"none"}
      ], {duration:540,easing:"cubic-bezier(.2,.7,.2,1)"});
    }

    function paint() {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const length = video.duration / claims.length;
      const i = Math.min(claims.length-1, Math.floor(video.currentTime/length));
      const claim = claims[i];
      if (i !== beat) {
        dock(beat);
        beat = i;
        claims.forEach((row,n) => row.dataset.state = n < i ? "docked" : n === i ? "active" : "upcoming");
        overlay.querySelector(".label").textContent = claim.querySelector(".label").textContent;
        overlay.querySelector("p").textContent = claim.querySelector("p").textContent;
        number.textContent = claim.querySelector("strong").textContent;
        meter.hidden = !claim.hasAttribute("data-before") || Number(claim.dataset.after) >= Number(claim.dataset.before);
      }
      if (claim.hasAttribute("data-before")) {
        const from = Number(claim.dataset.before), to = Number(claim.dataset.after);
        const t = Math.min(1, Math.max(0, (video.currentTime - i*length - 0.2)/1.45));
        const progress = t*t*(3-2*t);
        const value = from + (to-from)*progress;
        const label = format(Math.round(value),claim.dataset.unit);
        if (number.textContent !== label) number.textContent = label;
        if (!meter.hidden) meter.firstElementChild.style.transform = `scaleX(${value/from})`;
      }
      if (!video.paused) frame = requestAnimationFrame(paint);
    }

    function restore() {
      video.pause();
      cancelAnimationFrame(frame);
      flight?.cancel();
      sequence.removeAttribute("data-playing-story");
      sequence.removeAttribute("data-finished");
      overlay.hidden = true;
      button.hidden = true;
      beat = -1;
      claims.forEach(row => delete row.dataset.state);
    }
    function start() {
      if (!visible || !slide.hasAttribute("data-selected") || reduced.matches || document.hidden || userPaused || video.ended) return;
      if (!video.hasAttribute("src")) video.src = video.dataset.film;
      button.hidden = false;
      video.play().catch(() => { if (video.paused) button.textContent = "Play sequence"; });
    }
    video.addEventListener("playing", () => {
      sequence.setAttribute("data-playing-story","");
      sequence.removeAttribute("data-finished");
      overlay.hidden = false;
      button.textContent = "Pause sequence";
      cancelAnimationFrame(frame);
      paint();
    });
    video.addEventListener("pause", () => {cancelAnimationFrame(frame);button.textContent = "Resume sequence";});
    video.addEventListener("ended", () => {
      dock(beat);
      sequence.setAttribute("data-finished","");
      claims.forEach(row => row.dataset.state = "docked");
      overlay.hidden = true;
      button.textContent = "Replay sequence";
    });
    video.addEventListener("error",restore);
    button.addEventListener("click", () => {
      if (!video.paused) {userPaused=true;video.pause();return;}
      userPaused=false;
      if (video.ended) {video.currentTime=0;beat=-1;}
      start();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .3;
      if (visible) start(); else video.pause();
    }, {threshold:[0,.3]});
    observer.observe(sequence);
    const selection = new MutationObserver(() => {
      if (slide.hasAttribute("data-selected")) start(); else video.pause();
    });
    selection.observe(slide, {attributes:true, attributeFilter:["data-selected"]});
    reduced.addEventListener("change", () => { if (reduced.matches) restore(); else start(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) video.pause(); else start(); });
  }
}
