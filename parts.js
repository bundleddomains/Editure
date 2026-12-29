
// PART EDITOR — VISUAL BOUNDARIES

(function(){

  const button = document.getElementById("partsBtn");

  let active = false;

  const watched = new WeakSet();

  function updateFrame(frame){

    if(!watched.has(frame)){

      watched.add(frame);

      frame.addEventListener("load", () => {
        updateFrame(frame);
      });

    }

    let doc;

    try{
      doc = frame.contentDocument;
    }catch{
      return;
    }

    if(!doc || !doc.body) return;

    const nested = doc.querySelectorAll("iframe");

    if(nested.length){

      nested.forEach(updateFrame);

      return;

    }

    let style = doc.getElementById("parts-outline-style");

    if(!active){

      if(style) style.remove();

      return;

    }

    if(!style){

      style = doc.createElement("style");

      style.id = "parts-outline-style";

      style.textContent = `

        body *:not(:has(*)):not(script):not(style):not(link):not(meta):not(br):not(svg *){

          outline:1px solid #a4adb9 !important;

          outline-offset:6px !important;

        }

      `;

      doc.head.appendChild(style);

    }

  }

  button.addEventListener("click", () => {

    active = !active;

    button.classList.toggle("active", active);

    const frame = document.getElementById("pv");

    if(frame) updateFrame(frame);

  });

})();
