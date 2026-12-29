// PART EDITOR — SELECTION & TRANSFORMS

(function(){

  const button = document.getElementById("partsBtn");

  let active = false;
  let selected = null;
  let originalControls = {};

  const watched = new WeakSet();
  const watchedDocs = new WeakSet();
  const partValues = new WeakMap();

  const selector = `
    body *:not(:has(*))
    :not(script)
  `;

  const partSelector =
    "body *:not(:has(*)):not(script):not(style):not(link):not(meta):not(br):not(svg *)";

  const controls = {
    previewScale: ["scale",100],
    rotX: ["rx",0],
    rotY: ["ry",0],
    orbit: ["rz",0],
    artX: ["x",0],
    artY: ["y",0],
    artW: ["w",0],
    artH: ["h",0]
  };

  function getValues(el){

    if(!partValues.has(el)){

      partValues.set(el,{
        x:0,
        y:0,
        rx:0,
        ry:0,
        rz:0,
        scale:100,
        w:0,
        h:0,
        baseTransform:
          el.ownerDocument.defaultView
          .getComputedStyle(el).transform
      });

    }

    return partValues.get(el);

  }

  function selectPart(el){

    if(selected){
      selected.removeAttribute("data-part-selected");
    }

    selected = el;

    selected.setAttribute("data-part-selected","");

    const values = getValues(el);

    Object.entries(controls).forEach(([id,config])=>{

      const input = document.getElementById(id);

      if(input){
        input.value = values[config[0]];
      }

    });

  }

  function applyPart(){

    if(!selected) return;

    const v = getValues(selected);

    const base = v.baseTransform === "none"
      ? ""
      : v.baseTransform;

    selected.style.setProperty(
      "transform",
      `translate(${v.x}px,${v.y}px)
       rotateX(${v.rx}deg)
       rotateY(${v.ry}deg)
       rotateZ(${v.rz}deg)
       scale(${v.scale / 100})
       ${base}`,
      "important"
    );

    if(v.w > 0){
      selected.style.width = v.w + "px";
    }

    if(v.h > 0){
      selected.style.height = v.h + "px";
    }

  }

  function updateFrame(frame){

    if(!watched.has(frame)){

      watched.add(frame);

      frame.addEventListener("load",()=>{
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

    if(!watchedDocs.has(doc)){

      watchedDocs.add(doc);

doc.addEventListener("pointerdown",event=>{

        if(!active) return;

const el = doc.elementFromPoint(
  event.clientX,
  event.clientY
);

if(!el) return;

        if(!el.matches(partSelector)) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        selectPart(el);

      },true);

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

        ${partSelector}{

          outline:1px solid #a4adb9 !important;
          outline-offset:6px !important;
          cursor:pointer !important;

        }

        [data-part-selected]{

          outline:2px solid #ffff00 !important;
          outline-offset:6px !important;

        }

      `;

      doc.head.appendChild(style);

    }

  }

  document.addEventListener("input",event=>{

    if(!active) return;

    const id = event.target.id;

    if(id === "thick" || id === "thick2"){

      event.stopImmediatePropagation();

      return;

    }

    if(!controls[id]) return;

    event.stopImmediatePropagation();

    if(!selected || !selected.isConnected) return;

    const key = controls[id][0];

    getValues(selected)[key] =
      parseFloat(event.target.value) || 0;

    applyPart();

  },true);

  button.addEventListener("click",()=>{

    active = !active;

    button.classList.toggle("active",active);

    if(active){

      originalControls = {};

      Object.keys(controls).forEach(id=>{

        const input = document.getElementById(id);

        if(input){
          originalControls[id] = input.value;
        }

      });

    }else{

      if(selected){
        selected.removeAttribute("data-part-selected");
      }

      selected = null;

      Object.entries(originalControls).forEach(([id,value])=>{

        const input = document.getElementById(id);

        if(input) input.value = value;

      });

    }

    const frame = document.getElementById("pv");

    if(frame) updateFrame(frame);

  });

})();
