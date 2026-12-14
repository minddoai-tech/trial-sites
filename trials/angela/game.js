const categories = [
  { id: "top", label: "上衣", type: "top", items: [
    ["荧光绿短袖", "#b7f042", "safe", "top-lime"], ["柠檬黄泡泡袖", "#f4d34f", "safe", "top-puff"],
    ["橘子条纹衫", "#f39a46", "safe", "top-stripe"], ["紫藤背心", "#9176d7", "safe", "top-tank"],
    ["薄荷短外套", "#94dfb2", "safe", "top-puff"], ["白色蕾丝衫", "#ffffff", "danger", "top-puff"],
    ["粉色甜心衫", "#f49bb4", "danger", "top-puff"], ["蓝色海浪衫", "#72b8e8", "danger", "top-stripe"],
    ["番茄红夹克", "#e86150", "safe", "top-puff"], ["黑色星星衫", "#2d3440", "safe", "top-stripe"]
  ]},
  { id: "bottom", label: "裤子", type: "bottom", items: [
    ["绿色短裤", "#9ee733", "safe", "bottom-shorts"], ["阳光黄短裤", "#f3d14a", "safe", "bottom-shorts"],
    ["橘色宽腿裤", "#ed9a48", "safe", "bottom-wide"], ["葡萄紫短裤", "#8b71d0", "safe", "bottom-shorts"],
    ["薄荷运动裤", "#92dcac", "safe", "bottom-wide"], ["白色小短裤", "#ffffff", "danger", "bottom-shorts"],
    ["粉色软绵裤", "#f49bb4", "danger", "bottom-wide"], ["蓝色牛仔裤", "#68a8dd", "danger", "bottom-wide"],
    ["红色灯笼裤", "#df574b", "safe", "bottom-wide"], ["黑色百褶裤", "#2e3541", "safe", "bottom-shorts"]
  ]},
  { id: "skirt", label: "裙子", type: "skirt", items: [
    ["柠檬伞裙", "#f4d34f", "safe", "skirt"], ["薄荷百褶裙", "#95e0af", "safe", "skirt-pleated"],
    ["橘子蛋糕裙", "#f09a45", "safe", "skirt-tutu"], ["紫藤短裙", "#9274d2", "safe", "skirt"],
    ["红莓舞会裙", "#df6156", "safe", "skirt-pleated"], ["白雪公主裙", "#ffffff", "danger", "skirt"],
    ["粉色蝴蝶裙", "#f49bb4", "danger", "skirt-tutu"], ["蓝色水手裙", "#70b7e7", "danger", "skirt-pleated"],
    ["黑夜蓬蓬裙", "#2e3541", "safe", "skirt-tutu"], ["彩虹小裙子", "#d89a54", "safe", "skirt-pleated"]
  ]},
  { id: "hair", label: "头发", type: "hair", items: [
    ["绿色长发", "#7fe02b", "safe", "hair-green"], ["柠檬短发", "#e4d34c", "safe", "hair-short"],
    ["橘色波波头", "#e88d3c", "safe", "hair-bob"], ["紫色卷发", "#9069ce", "safe", "hair-curly"],
    ["薄荷双马尾", "#87d7a4", "safe", "hair-pigtails"], ["白色长发", "#ffffff", "danger", "hair-green"],
    ["粉色公主发", "#f49bb4", "danger", "hair-ponytail"], ["蓝色瀑布发", "#70b7e7", "danger", "hair-green"],
    ["红色高马尾", "#df574b", "safe", "hair-ponytail"], ["黑色闪闪发", "#283440", "safe", "hair-sparkle"]
  ]},
  { id: "eyes", label: "眼睛", type: "eyes", items: [
    ["深色圆眼", "#273236", "safe", "eye-dark"], ["绿色亮眼", "#55a92c", "safe", "eye-green"],
    ["金色猫眼", "#d5981e", "safe", "eye-gold"], ["紫色星眼", "#7046b1", "safe", "eye-purple"],
    ["眨眨眼", "#273236", "safe", "eye-wink"], ["白色空眼", "#ffffff", "danger", "eye-white"],
    ["粉色爱心眼", "#d34f4d", "danger", "eye-heart"], ["蓝色水汪眼", "#5ba9df", "danger", "eye-blue"],
    ["红色酷眼", "#cf5048", "safe", "eye-red"], ["黑色神秘眼", "#131b20", "safe", "eye-dark"]
  ]},
  { id: "socks", label: "袜子", type: "socks", items: [
    ["绿色短袜", "#92dd35", "safe", "sock"], ["黄色条纹袜", "#efd04d", "safe", "sock-striped"],
    ["橘色中筒袜", "#ed9947", "safe", "sock"], ["紫色长袜", "#9275d0", "safe", "sock"],
    ["薄荷花边袜", "#95deb1", "safe", "sock-striped"], ["白色蕾丝袜", "#ffffff", "danger", "sock"],
    ["粉色爱心袜", "#f49bb4", "danger", "sock-striped"], ["蓝色水手袜", "#6fb7e4", "danger", "sock"],
    ["红色小袜子", "#df574b", "safe", "sock"], ["黑色棋盘袜", "#293540", "safe", "sock-striped"]
  ]},
  { id: "shoes", label: "鞋子", type: "shoes", items: [
    ["绿色拖鞋", "#7fdd31", "safe", "shoe-green"], ["黄色雨靴", "#e8cb44", "safe", "shoe-boot"],
    ["橘色凉鞋", "#ed9646", "safe", "shoe-sandal"], ["紫色厚底鞋", "#8f70cd", "safe", "shoe-platform"],
    ["薄荷球鞋", "#8ed9ae", "safe", "shoe-green"], ["白色芭蕾鞋", "#ffffff", "danger", "shoe-sandal"],
    ["粉色高跟鞋", "#f49bb4", "danger", "shoe-platform"], ["蓝色雨鞋", "#69afe0", "danger", "shoe-boot"],
    ["红色短靴", "#df574b", "safe", "shoe-boot"], ["黑色尖头鞋", "#293540", "safe", "shoe-platform"]
  ]}
];

const selected = Object.fromEntries(categories.map(category => [category.id, 0]));
const dislikedColors = new Set(["danger"]);
let activeCategory = categories[0].id;
let lowerMode = "bottom";

const startScreen = document.querySelector("#start-screen");
const dressScreen = document.querySelector("#dress-screen");
const endingScreen = document.querySelector("#ending-screen");
const panicOverlay = document.querySelector("#panic-overlay");
const panicDoll = document.querySelector("#panic-doll");
const panicEyeCluster = document.querySelector("#panic-eye-cluster");
const itemGrid = document.querySelector("#item-grid");
const categoryTabs = document.querySelector("#category-tabs");
const selectionCount = document.querySelector("#selection-count");
let failureTimer = null;

const previewParts = {
  hair: document.querySelector("#preview-hair"), top: document.querySelector("#preview-top"),
  bottom: document.querySelector("#preview-bottom"), skirt: document.querySelector("#preview-skirt"),
  eyeLeft: document.querySelector("#preview-eye-left"), eyeRight: document.querySelector("#preview-eye-right"),
  sockLeft: document.querySelector("#preview-sock-left"), sockRight: document.querySelector("#preview-sock-right"),
  shoeLeft: document.querySelector("#preview-shoe-left"), shoeRight: document.querySelector("#preview-shoe-right")
};

function isDangerous() {
  return categories.some(category => category.items[selected[category.id]][2] && dislikedColors.has(category.items[selected[category.id]][2]));
}

function renderTabs() {
  categoryTabs.innerHTML = categories.map(category => `
    <button class="category-tab ${category.id === activeCategory ? "active" : ""}" data-category="${category.id}" role="tab" aria-selected="${category.id === activeCategory}">
      ${category.label}
    </button>
  `).join("");
  categoryTabs.querySelectorAll(".category-tab").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderTabs();
      renderItems();
    });
  });
}

function miniVisual(category, item) {
  const [, color, , shape] = item;
  const style = `--mini-color:${color}`;
  if (category.type === "hair") return `<span class="mini-hair ${shape}" style="${style}"></span>`;
  if (category.type === "eyes") return `<span class="mini-eye ${shape}" style="${style}"></span>`;
  if (category.type === "socks") return `<span class="mini-sock ${shape}" style="${style}"></span>`;
  if (category.type === "shoes") return `<span class="mini-shoe ${shape}" style="${style}"></span>`;
  if (category.type === "skirt") return `<span class="mini-skirt ${shape}" style="${style}"></span>`;
  return `<span class="mini-doll" style="${style}"></span>`;
}

function renderItems() {
  const category = categories.find(item => item.id === activeCategory);
  itemGrid.innerHTML = category.items.map((item, index) => {
    const [name, color] = item;
    return `<button class="item-card ${selected[category.id] === index ? "selected" : ""}" data-index="${index}" type="button" aria-label="${name}">
      <span class="item-visual">${miniVisual(category, item)}<span class="item-color-dot" style="background:${color}"></span></span>
      <span class="item-name">${name}</span>
    </button>`;
  }).join("");
  itemGrid.querySelectorAll(".item-card").forEach(card => {
    card.addEventListener("click", () => {
      selected[category.id] = Number(card.dataset.index);
      if (category.type === "bottom" || category.type === "skirt") lowerMode = category.type;
      applySelections();
      renderItems();
    });
  });
}

function selectedItem(categoryId) {
  const category = categories.find(item => item.id === categoryId);
  return category.items[selected[categoryId]];
}

function applySelections() {
  const hair = selectedItem("hair");
  const top = selectedItem("top");
  const bottom = selectedItem("bottom");
  const skirt = selectedItem("skirt");
  const eyes = selectedItem("eyes");
  const socks = selectedItem("socks");
  const shoes = selectedItem("shoes");

  previewParts.hair.className = `doll-hair ${hair[3]}`;
  previewParts.hair.style.setProperty("--hair-color", hair[1]);
  previewParts.top.className = `doll-top ${top[3]}`;
  previewParts.top.style.setProperty("--top-color", top[1]);
  previewParts.bottom.className = `doll-bottom ${bottom[3]}`;
  previewParts.bottom.style.setProperty("--bottom-color", bottom[1]);
  previewParts.bottom.style.display = lowerMode === "bottom" ? "block" : "none";
  previewParts.skirt.className = `doll-skirt ${skirt[3]}`;
  previewParts.skirt.style.setProperty("--skirt-color", skirt[1]);
  previewParts.skirt.style.display = lowerMode === "skirt" ? "block" : "none";

  [previewParts.eyeLeft, previewParts.eyeRight].forEach(eye => {
    const eyeSide = eye === previewParts.eyeLeft ? "eye-left" : "eye-right";
    eye.className = `doll-eye ${eyes[3]} ${eyeSide}`;
    eye.style.setProperty("--eye-color", eyes[1]);
    if (eyes[3] === "eye-blue") eye.style.background = eyes[1];
  });

  [previewParts.sockLeft, previewParts.sockRight].forEach(sock => {
    sock.className = `doll-sock ${socks[3]} ${sock.classList.contains("sock-left") ? "sock-left" : "sock-right"}`;
    sock.style.setProperty("--sock-color", socks[1]);
  });
  [previewParts.shoeLeft, previewParts.shoeRight].forEach(shoe => {
    shoe.className = `doll-shoe ${shoes[3]} ${shoe.classList.contains("shoe-left") ? "shoe-left" : "shoe-right"}`;
    shoe.style.setProperty("--shoe-color", shoes[1]);
  });

  const picked = categories.filter(category => selected[category.id] !== 0).length;
  selectionCount.textContent = `已选择 ${picked} / 7`;
}

function resetSelections() {
  categories.forEach(category => { selected[category.id] = 0; });
  activeCategory = categories[0].id;
  lowerMode = "bottom";
  if (failureTimer) window.clearTimeout(failureTimer);
  failureTimer = null;
  panicDoll.classList.remove("rush");
  panicOverlay.classList.add("hidden");
  panicOverlay.classList.remove("active");
  panicOverlay.setAttribute("aria-hidden", "true");
  applySelections();
  renderTabs();
  renderItems();
}

function copyPart(sourceEl, targetEl) {
  targetEl.className = sourceEl.className;
  targetEl.removeAttribute("style");
  if (sourceEl.style.display) targetEl.style.display = sourceEl.style.display;
  for (const property of ["--hair-color", "--top-color", "--bottom-color", "--skirt-color", "--sock-color", "--shoe-color"]) {
    const value = sourceEl.style.getPropertyValue(property);
    if (value) targetEl.style.setProperty(property, value);
  }
}

function copyPreviewTo(targets, includeEyes = true) {
  const mapping = { hair: "hair", top: "top", bottom: "bottom", skirt: "skirt", sockLeft: "sockLeft", sockRight: "sockRight", shoeLeft: "shoeLeft", shoeRight: "shoeRight" };
  Object.entries(mapping).forEach(([source, target]) => copyPart(previewParts[source], targets[target]));
  if (includeEyes) {
    targets.eyeLeft.className = previewParts.eyeLeft.className;
    targets.eyeRight.className = previewParts.eyeRight.className;
  }
}

function copyPreviewToEnding() {
  copyPreviewTo({
    hair: document.querySelector("#ending-hair"), top: document.querySelector("#ending-top"),
    bottom: document.querySelector("#ending-bottom"), skirt: document.querySelector("#ending-skirt"),
    sockLeft: document.querySelector("#ending-sock-left"), sockRight: document.querySelector("#ending-sock-right"),
    shoeLeft: document.querySelector("#ending-shoe-left"), shoeRight: document.querySelector("#ending-shoe-right"),
    eyeLeft: document.querySelector("#ending-eye-left"), eyeRight: document.querySelector("#ending-eye-right")
  });
}

function copyPreviewToPanic() {
  copyPreviewTo({
    hair: document.querySelector("#panic-hair"), top: document.querySelector("#panic-top"),
    bottom: document.querySelector("#panic-bottom"), skirt: document.querySelector("#panic-skirt"),
    sockLeft: document.querySelector("#panic-sock-left"), sockRight: document.querySelector("#panic-sock-right"),
    shoeLeft: document.querySelector("#panic-shoe-left"), shoeRight: document.querySelector("#panic-shoe-right"),
    eyeLeft: document.querySelector("#panic-eye-left"), eyeRight: document.querySelector("#panic-eye-right")
  }, false);
}

function buildPanicEyes() {
  panicEyeCluster.innerHTML = "";
  for (let index = 0; index < 34; index += 1) {
    const eye = document.createElement("span");
    eye.className = "tiny-eye";
    eye.style.left = `${(index * 37) % 113}px`;
    eye.style.top = `${(index * 53) % 171}px`;
    eye.style.transform = `rotate(${(index % 5 - 2) * 7}deg) scale(${0.72 + (index % 4) * 0.12})`;
    eye.style.animationDelay = `${(index % 7) * 80}ms`;
    panicEyeCluster.appendChild(eye);
  }
}

function showPanicSequence() {
  window.scrollTo(0, 0);
  copyPreviewToPanic();
  panicDoll.classList.remove("rush");
  void panicDoll.offsetWidth;
  panicDoll.classList.add("rush");
  panicOverlay.classList.remove("hidden");
  panicOverlay.classList.add("active");
  panicOverlay.setAttribute("aria-hidden", "false");
  failureTimer = window.setTimeout(() => {
    failureTimer = null;
    showEnding();
  }, 2650);
}

function showScreen(screen) {
  [startScreen, dressScreen, endingScreen].forEach(item => item.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function showEnding() {
  copyPreviewToEnding();
  const eaten = isDangerous();
  const blood = document.querySelector("#ending-blood");
  endingScreen.classList.toggle("eaten", eaten);
  blood.classList.toggle("active", eaten);
  document.querySelector("#ending-kicker").textContent = eaten ? "BAD ENDING / 墓地" : "GOOD ENDING / 完成";
  document.querySelector("#ending-title").textContent = eaten ? "佳宁把你吃掉了！" : "佳宁满意这套造型！";
  document.querySelector("#ending-message").textContent = eaten
    ? "我不喜欢！"
    : "你成功完成了她的换装。";
  document.querySelector("#ending-mouth").className = `doll-mouth ${eaten ? "monster-mouth" : "smile-mouth"}`;
  panicOverlay.classList.add("hidden");
  panicOverlay.classList.remove("active");
  panicOverlay.setAttribute("aria-hidden", "true");
  showScreen(endingScreen);
}

document.querySelector("#start-button").addEventListener("click", () => {
  resetSelections();
  showScreen(dressScreen);
});

document.querySelector("#back-button").addEventListener("click", () => showScreen(startScreen));
document.querySelector("#confirm-button").addEventListener("click", () => {
  if (isDangerous()) showPanicSequence();
  else showEnding();
});
document.querySelector("#restart-button").addEventListener("click", () => {
  endingScreen.classList.remove("eaten");
  document.querySelector("#ending-blood").classList.remove("active");
  resetSelections();
  showScreen(startScreen);
});

renderTabs();
renderItems();
applySelections();
buildPanicEyes();
