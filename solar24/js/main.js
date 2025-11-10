const container = document.getElementById('wheel-container');
const cursor    = document.getElementById('cursor');
const leftArrow = document.querySelector('.left-arrow');
const rightArrow= document.querySelector('.right-arrow');

const names = [
  "立春","雨水","惊蛰","春分","清明","谷雨",
  "立夏","小满","芒种","夏至","小暑","大暑",
  "立秋","处暑","白露","秋分","寒露","霜降",
  "立冬","小雪","大雪","冬至","小寒","大寒"
];

const total = names.length;
const radius = 650;
let rotation = 0;
let baseRotation = 0;
let isDragging = false;
let pointerId = null;
let startX = 0;
let lastRotation = 0;
let dragDistance = 0;

const cards = [];

// === 创建卡片 ===
for (let i = 0; i < total; i++) {
  const card = document.createElement('div');
  card.className = 'card dim';
  const name = names[i];
  const imgPath = `./assets/images/${name}.jpeg`;
  card.innerHTML = `
    <div class="card-img" style="background-image:url('${imgPath}')">
      <div class="card-title">${name}</div>
    </div>`;
  container.appendChild(card);
  cards.push(card);
}

function getCenter(){ 
  return { x: window.innerWidth / 2, y: window.innerHeight }; 
}
function modIndex(n){ 
  return ((n % total) + total) % total; 
}

// === 渲染：位置 / 朝向 / 层级（按 cos 排） ===
function renderWheel(){
  const {x:cx, y:cy} = getCenter();
  const stepRad = 2*Math.PI/total;
  const stepDeg = 360/total;
  const rotRad  = rotation * Math.PI/180;
  const indexAtTop = modIndex(Math.round(-rotation / stepDeg));

  for (let i=0;i<total;i++){
    const card = cards[i];
    const angleRad = i*stepRad + rotRad;
    const angleDeg = angleRad * 180/Math.PI;

    // 定位
    const x = cx + radius*Math.sin(angleRad) - card.offsetWidth/2;
    const y = cy - radius*Math.cos(angleRad) - card.offsetHeight/2;
    card.style.left = `${Math.round(x)}px`;
    card.style.top  = `${Math.round(y)}px`;

    // 朝向：沿圆周旋转（时钟方向）
    card.style.transform = `rotate(${angleDeg}deg) ${card.classList.contains('top') ? 'scale(1.08)' : ''}`;

    // ---------- 关键：层级只随“高度”变化 ----------
    // 用 cos(angle) 作为主排序：顶(=1)→高层，底(=-1)→低层
    const c = Math.cos(angleRad);               // [-1,1]
    const s = Math.sin(angleRad);               // [-1,1] 作细微打散，避免相等
    let z = Math.round((c + 1) * 1000);         // 0..2000（底→顶）
    z += Math.round((s + 1) * 10);              // 0..20 细微偏移
    // 顶卡片绝对最高，相邻两张次高
    if (i === indexAtTop) {
      z += 5000;
    } else if (i === modIndex(indexAtTop - 1) || i === modIndex(indexAtTop + 1)) {
      z += 2500;
    }
    card.style.zIndex = z;
    // ---------- 关键结束 ----------

    if (i===indexAtTop){
      card.classList.add('top');
      card.classList.remove('dim');
      card.style.pointerEvents = 'auto';
    }else{
      card.classList.remove('top');
      card.classList.add('dim');
      card.style.pointerEvents = 'none';
    }
  }

  requestAnimationFrame(renderWheel);
}
requestAnimationFrame(renderWheel);

// === 自定义光标 ===
document.addEventListener('pointermove', e=>{
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';
});

// === 拖动 ===
container.addEventListener('pointerdown', e=>{
  if (e.target.classList.contains('arrow')) return;
  isDragging = true;
  pointerId = e.pointerId;
  container.setPointerCapture(pointerId);
  startX = e.clientX;
  lastRotation = rotation;
  dragDistance = 0;
  cursor.classList.add('active');
});

container.addEventListener('pointermove', e=>{
  if (!isDragging || e.pointerId !== pointerId) return;
  const dx = e.clientX - startX;
  dragDistance = Math.abs(dx);
  rotation = lastRotation + dx * 0.12;
});

function endDrag(){
  if (!isDragging) return;
  isDragging = false;
  cursor.classList.remove('active');
  if (pointerId !== null && container.hasPointerCapture(pointerId)) {
    container.releasePointerCapture(pointerId);
  }
  pointerId = null;

  // 吸附整格
  const step = 360/total;
  rotation = Math.round(rotation/step)*step;
  baseRotation = rotation;
}
container.addEventListener('pointerup', endDrag);
container.addEventListener('pointercancel', endDrag);
window.addEventListener('blur', endDrag);
window.addEventListener('mouseup', endDrag);
window.addEventListener('pointerup', endDrag);

// === 点击：仅小幅拖动才算点击 ===
container.addEventListener('click', e=>{
  if (dragDistance > 20) return;
  const topCard = document.querySelector('.card.top');
  if (!topCard) return;
  const rect = topCard.getBoundingClientRect();
  const within =
    e.clientX >= rect.left && e.clientX <= rect.right &&
    e.clientY >= rect.top  && e.clientY <= rect.bottom;
  if (within) {
    const name = topCard.querySelector('.card-title').textContent;
    window.location.href = `detail.html?solar=${encodeURIComponent(name)}`;
  }
});

// === 箭头 ===
leftArrow.addEventListener('click', e=>{
  e.stopPropagation();
  baseRotation += 360/total;  // 左：逆时针
  rotation = baseRotation;
});
rightArrow.addEventListener('click', e=>{
  e.stopPropagation();
  baseRotation -= 360/total;  // 右：顺时针
  rotation = baseRotation;
});

// === 音乐 ===
const musicBtn = document.getElementById('music-btn');
const music = document.getElementById('bg-music');
let playing = false;
musicBtn.addEventListener('click', e=>{
  e.stopPropagation();
  if (!music) return;
  playing ? music.pause() : music.play();
  playing = !playing;
});

document.addEventListener('dragstart', e => e.preventDefault());
