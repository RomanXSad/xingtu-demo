/* Holds the boot splash until Flutter has actually painted.
 *
 * Two signals, because the event name is not contractual: the documented
 * `flutter-first-frame` event, plus a poll for the engine's own DOM node. The
 * splash never blocks the app: if neither fires we still open the door, so a
 * broken signal degrades into a visible app instead of a frozen screen.
 */
(function () {
  "use strict";

  var boot = document.getElementById("boot");
  if (!boot) return;

  var hidden = false;
  var startedAt = Date.now();

  function reveal(why) {
    if (hidden) return;
    hidden = true;
    boot.classList.add("done");
    // Keep it in the DOM for the fade, then drop it so it cannot swallow taps.
    setTimeout(function () {
      if (boot.parentNode) boot.parentNode.removeChild(boot);
    }, 600);
    try {
      console.info("[boot] ready after " + (Date.now() - startedAt) + "ms (" + why + ")");
    } catch (e) {}
  }

  window.addEventListener("flutter-first-frame", function () {
    reveal("first frame");
  });

  // The engine trees-shakes the event name when it changes; the glass pane is
  // the element Flutter paints into, so its arrival is the durable signal.
  var poll = setInterval(function () {
    var pane = document.querySelector("flt-glass-pane, flutter-view");
    if (pane) {
      clearInterval(poll);
      setTimeout(function () {
        reveal("engine mounted");
      }, 250);
    }
  }, 200);

  // Slow network: say so instead of hanging on an animated spinner forever.
  setTimeout(function () {
    var caption = boot.querySelector(".boot-caption");
    if (caption && !hidden) {
      caption.textContent = "Still loading — the first visit fetches the engine";
    }
  }, 12000);

  // Absolute backstop. A stuck loader is worse than an unstyled app.
  setTimeout(function () {
    clearInterval(poll);
    reveal("timeout");
  }, 45000);

  window.addEventListener("error", function () {
    setTimeout(function () {
      reveal("error");
    }, 1500);
  });
})();
