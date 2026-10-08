(() => {
  const script = document.currentScript;

  const bot = script?.dataset.bot;

  if (
    !bot ||
    !/^[0-9a-f-]{36}$/i.test(bot) ||
    document.getElementById("askumo-widget")
  )
    return;

  const origin = new URL(script.src).origin;

  const root = document.createElement("div");
  root.id = "askumo-widget";

  const shadow = root.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `:host{position:fixed;
right:20px;
bottom:20px;
z-index:2147483000;
font-family:system-ui,sans-serif}button{width:56px;
height:56px;
border:0;
border-radius:18px;
background:#6d5dfc;
color:white;
box-shadow:0 6px 24px #0003;
cursor:pointer;
font-size:24px;
transition:transform .2s}button:hover{transform:translateY(-2px)}button:focus-visible{outline:3px solid #7c6eff;
outline-offset:4px}iframe{position:absolute;
right:0;
bottom:72px;
width:min(380px,calc(100vw - 40px));
height:min(560px,calc(100dvh - 112px));
border:1px solid #ddd;
border-radius:20px;
background:white;
box-shadow:0 16px 56px #0003}iframe[hidden]{display:none}@media(prefers-reduced-motion:reduce){button{transition:none}}`;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "✦";
  button.setAttribute("aria-label", "Open assistant");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "askumo-chat");

  const frame = document.createElement("iframe");
  frame.id = "askumo-chat";
  frame.title = "Askumo assistant";
  frame.allow = "microphone";
  frame.hidden = true;
  frame.src = `${origin}/widget/${bot}`;

  const toggle = () => {
    frame.hidden = !frame.hidden;
    button.setAttribute("aria-expanded", String(!frame.hidden));
    button.setAttribute(
      "aria-label",
      frame.hidden ? "Open assistant" : "Close assistant"
    );
    button.textContent = frame.hidden ? "✦" : "×";
  };

  button.addEventListener("click", toggle);
  shadow.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !frame.hidden) {
      toggle();
      button.focus();
    }
  });

  fetch(`${origin}/api/widget/${bot}`, { credentials: "omit" })
    .then((response) => {
      if (!response.ok) throw new Error("Unavailable");
      return response.json();
    })
    .then((profile) => {
      if (/^#[0-9a-f]{6}$/i.test(profile.theme_color))
        button.style.backgroundColor = profile.theme_color;
      shadow.append(style, frame, button);
      if (!document.getElementById("askumo-widget")) document.body.append(root);
    })
    .catch(() => {});
})();
