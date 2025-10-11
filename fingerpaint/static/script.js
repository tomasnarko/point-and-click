const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const ctx = canvasElement.getContext('2d');

let currentColor = '#ff4757';
let drawing = false;
let erasing = false;
let lastX = 0, lastY = 0;

function resizeCanvas() {
  const wrapper = document.querySelector('.canvas-wrapper');
  canvasElement.width = wrapper.offsetWidth;
  canvasElement.height = wrapper.offsetHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

document.querySelectorAll('.color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentColor = btn.dataset.color;
    erasing = false;
    document.getElementById('modeBtn').textContent = '✏️';

    anime({
      targets: btn,
      scale: [1, 1.4, 1],
      duration: 400,
      easing: 'easeInOutSine'
    });
  });
});

document.getElementById('modeBtn').addEventListener('click', () => {
  erasing = !erasing;
  const btn = document.getElementById('modeBtn');
  btn.textContent = erasing ? '🩹' : '✏️';

  anime({
    targets: btn,
    rotate: [0, 360],
    scale: [1, 1.3, 1],
    duration: 600,
    easing: 'easeOutElastic(1, .6)'
  });
});

document.getElementById('clearBtn').addEventListener('click', () => {
  ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  anime({
    targets: '#clearBtn',
    backgroundColor: ['#333', '#ff6b6b', '#333'],
    duration: 500,
    easing: 'easeInOutQuad'
  });
});

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults(onResults);

const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({ image: videoElement });
  },
  width: 640,
  height: 480
});
camera.start();

function onResults(results) {
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    drawing = false;
    return;
  }

  const landmarks = results.multiHandLandmarks[0];
  const indexTip = landmarks[8];
  const x = (1 - indexTip.x) * canvasElement.width;
  const y = indexTip.y * canvasElement.height;

  if (!drawing) {
    lastX = x;
    lastY = y;
    drawing = true;
    return;
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = erasing ? 40 : 5;

  if (erasing) {
    ctx.globalCompositeOperation = 'destination-out'; // erase pixels
  } else {
    ctx.globalCompositeOperation = 'source-over'; // normal drawing
    ctx.strokeStyle = currentColor;
  }

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(x, y);
  ctx.stroke();

  lastX = x;
  lastY = y;
}

anime.timeline({ easing: 'easeOutExpo' })
  .add({
    targets: '.page-title',
    opacity: [0, 1],
    translateY: [-30, 0],
    duration: 800
  })
  .add({
    targets: '.canvas-container',
    opacity: [0, 1],
    duration: 800
  }, '-=400')
  .add({
    targets: '.sidebar',
    translateX: [-50, 0],
    duration: 600
  }, '-=500');
