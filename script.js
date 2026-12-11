
// =====================================
// THE OG LAKSHAYDEEP - NEON RACER 3D
// =====================================

const container = document.getElementById("game-container");

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050d);
scene.fog = new THREE.Fog(0x03050d, 25, 110);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 7, 12);
camera.lookAt(0, 0, -5);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.AmbientLight(0x8090c0, 0.65));

const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
mainLight.position.set(-5, 12, 8);
scene.add(mainLight);

// ROAD LIGHT
const roadLight = new THREE.PointLight(0x00bfff, 2, 35);
roadLight.position.set(0, 5, 0);
scene.add(roadLight);

// MATERIAL HELPER
function material(color, metalness = 0.2, roughness = 0.5) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness
  });
}

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  material(0x080b16)
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 200),
  material(0x202438, 0.2, 0.8)
);

road.rotation.x = -Math.PI / 2;
road.position.z = -40;
scene.add(road);

// BOX HELPER
function makeBox(w, h, d, color, x, y, z, glow = false) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    glow
      ? new THREE.MeshBasicMaterial({ color })
      : material(color)
  );

  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

// NEON ROAD EDGES
makeBox(0.13, 0.13, 200, 0x00dfff, -6, 0.05, -40, true);
makeBox(0.13, 0.13, 200, 0x00dfff, 6, 0.05, -40, true);

// ROAD LINES
const roadLines = [];

for (let i = 0; i < 22; i++) {
  for (let lane of [-1, 1]) {
    const line = makeBox(
      0.12, 0.035, 3,
      0xdcecff,
      lane * 2,
      0.03,
      -i * 8,
      true
    );

    roadLines.push(line);
  }
}

// CAR CREATION

function createCar(color) {
  const car = new THREE.Group();

  const paint = material(color, 0.85, 0.2);
  const dark = material(0x080d18, 0.75, 0.25);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x071b32,
    metalness: 0.8,
    roughness: 0.12
  });

  function part(w, h, d, mat, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      mat
    );
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  }

  // LOW SPORTS CAR BODY
  part(1.85, 0.55, 3.35, paint, 0, 0.62, 0);
  part(1.65, 0.25, 1.0, paint, 0, 0.88, -1.05);
  part(1.7, 0.2, 0.8, dark, 0, 0.52, 1.65);

  // PREMIUM CABIN
  part(1.3, 0.65, 1.55, glassMat, 0, 1.17, -0.15);
  part(1.38, 0.09, 1.65, paint, 0, 1.48, -0.15);

  // FRONT WINDSCREEN
  part(1.15, 0.42, 0.06, glassMat, 0, 1.22, -0.96);

  // SIDE WINDOWS
  for (let x of [-0.67, 0.67]) {
    part(0.06, 0.38, 1.05, glassMat, x, 1.2, -0.15);
  }

  // SPORT SPOILER
  part(1.7, 0.09, 0.3, dark, 0, 1.22, 1.35);
  part(0.12, 0.28, 0.12, dark, -0.58, 1.08, 1.35);
  part(0.12, 0.28, 0.12, dark, 0.58, 1.08, 1.35);

  // FRONT AND REAR LIGHTS
  for (let x of [-0.62, 0.62]) {
    part(0.4, 0.13, 0.07,
      new THREE.MeshBasicMaterial({ color: 0x8ffaff }),
      x, 0.72, -1.7
    );

    part(0.38, 0.12, 0.07,
      new THREE.MeshBasicMaterial({ color: 0xff174f }),
      x, 0.72, 1.7
    );
  }

  // SIDE SKIRTS
  for (let x of [-0.91, 0.91]) {
    part(0.12, 0.18, 2.3, dark, x, 0.42, 0);
  }

  // WHEELS WITH ALLOY HUBS
  for (let x of [-0.96, 0.96]) {
    for (let z of [-1.05, 1.05]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.37, 0.37, 0.24, 24),
        dark
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.38, z);
      car.add(wheel);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.255, 16),
        material(0x9bb7ca, 0.9, 0.18)
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x * 1.01, 0.38, z);
      car.add(hub);
    }
  }

  // FRONT GRILLE
  part(0.75, 0.18, 0.06, dark, 0, 0.48, -1.72);

  // NEON UNDERGLOW
  const glow = new THREE.PointLight(color, 2.5, 6);
  glow.position.set(0, 0.12, 0);
  car.add(glow);

  return car;
}


// PLAYER CAR
const player = createCar(0x00cbdc);
player.position.set(0, 0, 5);
scene.add(player);

// =====================================
// NITRO FLAMES
// =====================================

const nitroFlames = [];

for (let x of [-0.48, 0.48]) {
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 1.3, 16),
    new THREE.MeshBasicMaterial({
      color: 0x00cfff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    })
  );

  flame.rotation.x = Math.PI / 2;
  flame.position.set(x, 0.48, 2);
  flame.visible = false;

  player.add(flame);
  nitroFlames.push(flame);
}

// NITRO LIGHT
const nitroLight = new THREE.PointLight(
  0x00cfff, 0, 8
);

nitroLight.position.set(0, 0.6, 2.2);
player.add(nitroLight);

// EXHAUST PARTICLES
const particles = [];

function createParticle() {
  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshBasicMaterial({
      color: 0x00dfff,
      transparent: true,
      opacity: 0.9
    })
  );

  scene.add(particle);
  particles.push({
    mesh: particle,
    life: 0
  });
}

for (let i = 0; i < 30; i++) {
  createParticle();
}

function updateParticles(boostOn) {
  particles.forEach((p) => {
    if (boostOn && Math.random() > 0.65) {
      p.mesh.visible = true;
      p.mesh.position.set(
        player.position.x + (Math.random() - 0.5) * 0.9,
        0.5 + Math.random() * 0.4,
        player.position.z + 2 + Math.random()
      );

      p.life = 1;
    }

    if (p.life > 0) {
      p.life -= 0.035;
      p.mesh.position.z += 0.13;
      p.mesh.position.y += 0.01;
      p.mesh.scale.setScalar(Math.max(0.1, p.life));
      p.mesh.material.opacity = p.life;
    } else {
      p.mesh.visible = false;
    }
  });
}

// =====================================
// TRAFFIC
// =====================================

const traffic = [];

function createTraffic() {
  const colors = [0xff245d, 0xffc247, 0x8c65ff];

  const car = createCar(
    colors[Math.floor(Math.random() * colors.length)]
  );

  car.position.set(
    [-4, 0, 4][Math.floor(Math.random() * 3)],
    0,
    -80
  );

  scene.add(car);
  traffic.push(car);
}

for (let i = 0; i < 5; i++) {
  createTraffic();
  traffic[i].position.z = -25 - i * 18;
}

// =====================================
// GAME VARIABLES
// =====================================

let speed = 0;
let score = 0;
let nitro = 100;
let running = false;
let gameEnded = false;

const keys = {};

document.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;

  if (e.code === "Space") {
    e.preventDefault();
    keys.space = true;
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;

  if (e.code === "Space") {
    keys.space = false;
  }
});

// =====================================
// MENU
// =====================================

const menu = document.getElementById("menu");
const startButton = document.getElementById("start");
const message = document.getElementById("message");

startButton.addEventListener("click", startGame);

function startGame() {
  speed = 0;
  score = 0;
  nitro = 100;
  running = true;
  gameEnded = false;

  player.position.set(0, 0, 5);

  traffic.forEach((car, i) => {
    car.position.x = [-4, 0, 4][i % 3];
    car.position.z = -25 - i * 18;
  });

  message.innerText = "NEON RACER";
  startButton.innerText = "START RACE";
  menu.style.display = "none";

  document.getElementById("boost-label").classList.remove("active");
}

// COLLISION
function checkCollision(a, b) {
  return (
    Math.abs(a.position.x - b.position.x) < 1.35 &&
    Math.abs(a.position.z - b.position.z) < 2.6
  );
}

// GAME OVER
function endGame() {
  if (gameEnded) return;

  gameEnded = true;
  running = false;

  message.innerText = "RACE OVER!";
  startButton.innerText = "RACE AGAIN";
  menu.style.display = "block";

  document.getElementById("boost-label").classList.remove("active");
}

// =====================================
// HUD UPDATE
// =====================================

function updateHUD() {
  document.getElementById("speed").innerText =
    Math.round(speed * 8);

  document.getElementById("score").innerText =
    Math.floor(score);

  document.getElementById("nitro").innerText =
    Math.floor(nitro);

  document.getElementById("nitro-fill").style.width =
    nitro + "%";
}

// =====================================
// MAIN GAME LOOP
// =====================================

function animate() {
  requestAnimationFrame(animate);

  const boostOn = running && keys.space && nitro > 0;

  if (running) {

    // ACCELERATION
    if (keys.arrowup || keys.w) {
      speed += 0.13;
    } else {
      speed -= 0.025;
    }

    // BRAKE
    if (keys.arrowdown || keys.s) {
      speed -= 0.18;
    }

    // NITRO
    if (boostOn) {
      speed += 0.24;
      nitro -= 0.65;
    } else {
      nitro += 0.09;
    }

    speed = Math.max(0, Math.min(speed, 30));
    nitro = Math.max(0, Math.min(nitro, 100));

    // STEERING
    if (keys.arrowleft || keys.a) {
      player.position.x -= 0.25;
    }

    if (keys.arrowright || keys.d) {
      player.position.x += 0.25;
    }

    player.position.x = Math.max(
      -4.5,
      Math.min(4.5, player.position.x)
    );

    // CAR LEAN
    const targetRotation =
      keys.arrowleft || keys.a ? 0.08 :
      keys.arrowright || keys.d ? -0.08 : 0;

    player.rotation.z +=
      (targetRotation - player.rotation.z) * 0.12;

    // ROAD MOVEMENT
    roadLines.forEach((line) => {
      line.position.z += speed * 0.075;

      if (line.position.z > 10) {
        line.position.z -= 176;
      }
    });

    // TRAFFIC MOVEMENT
    traffic.forEach((car) => {
      car.position.z += speed * 0.085;

      if (checkCollision(player, car)) {
        endGame();
        return;
      }

      if (car.position.z > 12) {
        car.position.z = -100 - Math.random() * 45;

        car.position.x = [-4, 0, 4][
          Math.floor(Math.random() * 3)
        ];

        score += 100;
      }
    });

    // SCORE
    score += speed * 0.025;

    // NITRO VISUALS
    nitroFlames.forEach((flame) => {
      flame.visible = boostOn;

      if (boostOn) {
        flame.scale.set(
          0.85 + Math.random() * 0.25,
          0.7 + Math.random() * 0.7,
          0.85 + Math.random() * 0.25
        );
      }
    });

    nitroLight.intensity = boostOn ? 5 : 0;

    updateParticles(boostOn);

    document.getElementById("boost-label")
      .classList.toggle("active", boostOn);

    // HUD
    updateHUD();
  }

  renderer.render(scene, camera);
}

animate();

// =====================================
// SCREEN RESIZE
// =====================================

window.addEventListener("resize", () => {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

/* =====================================
   NEON-AURA MUSIC PLAYER
===================================== */

const musicTracks = [
  { name: "CEO - Cheema Y", file: "CEO - Cheema Y.mp3" },
  { name: "Chaar Botal Vodka", file: "Chaar Botal Vodka - Yo Yo Honey Singh.mp3" },
  { name: "Legend - Sidhu Moose Wala", file: "Legend - Sidhu Moose Wala.mp3" },
  { name: "Trump", file: "Trump.mp3" },
  { name: "Tutor - Cheema Y", file: "Tutor - Cheema Y.mp3" }
];

const musicAudio = new Audio();
musicAudio.preload = "none";
musicAudio.volume = 0.4;

let currentTrack = 0;

const songTitle = document.getElementById("songTitle");
const playPauseBtn = document.getElementById("playPause");
const nextSongBtn = document.getElementById("nextSong");
const prevSongBtn = document.getElementById("prevSong");
const musicVolume = document.getElementById("musicVolume");
const muteMusicBtn = document.getElementById("muteMusic");

function playTrack(index) {
  currentTrack = (index + musicTracks.length) % musicTracks.length;

  const track = musicTracks[currentTrack];

  musicAudio.src = encodeURI(track.file);
  songTitle.textContent = track.name;
  playPauseBtn.textContent = "⏳";

  musicAudio.play()
    .then(() => {
      playPauseBtn.textContent = "⏸";
    })
    .catch(() => {
      playPauseBtn.textContent = "▶";
      songTitle.textContent = "TAP PLAY TO RETRY";
    });
}

playPauseBtn.addEventListener("click", () => {
  if (musicAudio.paused) {
    if (!musicAudio.src) {
      playTrack(currentTrack);
    } else {
      musicAudio.play()
        .then(() => {
          playPauseBtn.textContent = "⏸";
        })
        .catch(() => {
          songTitle.textContent = "TAP PLAY TO RETRY";
        });
    }
  } else {
    musicAudio.pause();
    playPauseBtn.textContent = "▶";
  }
});

nextSongBtn.addEventListener("click", () => {
  playTrack(currentTrack + 1);
});

prevSongBtn.addEventListener("click", () => {
  playTrack(currentTrack - 1);
});

musicAudio.addEventListener("ended", () => {
  playTrack(currentTrack + 1);
});

musicAudio.addEventListener("error", () => {
  playPauseBtn.textContent = "▶";
  songTitle.textContent = "AUDIO COULD NOT PLAY";
});

musicVolume.addEventListener("input", () => {
  musicAudio.volume = Number(musicVolume.value);
});

muteMusicBtn.addEventListener("click", () => {
  musicAudio.muted = !musicAudio.muted;
  muteMusicBtn.textContent = musicAudio.muted ? "🔇" : "🔊";
});

/* =================================
   MOBILE TOUCH CONTROL SYSTEM
================================= */

const mobileControls = document.getElementById("mobileControls");
const driveControls = mobileControls.querySelector(".drive-controls");
const touchModeBtn = document.getElementById("touchMode");
const keyboardModeBtn = document.getElementById("keyboardMode");

let selectedControlMode = "touch";

function setControlMode(mode) {
  selectedControlMode = mode;

  driveControls.style.display =
    mode === "touch" ? "flex" : "none";

  touchModeBtn.style.background =
    mode === "touch" ? "#007caa" : "rgba(3, 12, 28, 0.88)";

  keyboardModeBtn.style.background =
    mode === "keyboard" ? "#007caa" : "rgba(3, 12, 28, 0.88)";

  // Release all held controls when switching modes
  ["arrowleft", "arrowright", "arrowup", "arrowdown", "space"]
    .forEach(key => keys[key] = false);
}

touchModeBtn.addEventListener("click", () => {
  setControlMode("touch");
});

keyboardModeBtn.addEventListener("click", () => {
  setControlMode("keyboard");
});

// Hold buttons to drive
document.querySelectorAll("#mobileControls .drive-btn")
  .forEach(button => {
    const key = button.dataset.key;

    button.addEventListener("pointerdown", event => {
      if (selectedControlMode !== "touch") return;

      event.preventDefault();
      keys[key] = true;

      try {
        button.setPointerCapture(event.pointerId);
      } catch (error) {}
    });

    function releaseButton(event) {
      event.preventDefault();
      keys[key] = false;
    }

    button.addEventListener("pointerup", releaseButton);
    button.addEventListener("pointercancel", releaseButton);
    button.addEventListener("lostpointercapture", () => {
      keys[key] = false;
    });
    button.addEventListener("contextmenu", event => {
      event.preventDefault();
    });
  });

// Touch mode by default on phones
if (window.matchMedia("(max-width: 900px)").matches) {
  setControlMode("touch");
} else {
  setControlMode("keyboard");
}
