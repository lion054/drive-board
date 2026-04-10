import * as THREE from "three";

const GROUND_SIZE = 900;
const CAR_W = 2.4, CAR_H = 0.8, CAR_L = 4.4;

const CAR_COLORS_3D = {
  "car-red": 0xe74c3c,
  "car-blue": 0x3498db,
  "car-ai": 0x9b59b6,
  dark: 0x34495e,
  orange: 0xe67e22,
  teal: 0x1abc9c,
  white: 0xecf0f1,
  gray: 0x95a5a6,
  green: 0x27ae60,
};

export default class ThreeDView {
  constructor(state) {
    this.state = state;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.animId = null;
    this.carMeshes = new Map();
    this.bgCarMeshes = [];
    this.signMeshes = [];
    this.groundMesh = null;
    this.container = null;
  }

  init(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 500, 1200);

    // Camera
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 1, 2000);
    this.camera.position.set(450, 300, -200);
    this.camera.lookAt(450, 0, 300);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(450, 400, -100);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    // Ground plane (road)
    const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE, 600);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x5d6d7e });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(450, -0.1, 300);
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    // Road surface (darker)
    const roadGeo = new THREE.PlaneGeometry(GROUND_SIZE, 200);
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(450, 0, 300);
    this.scene.add(roadMesh);

    // Resize handler
    this._onResize = () => {
      this.camera.aspect = container.clientWidth / container.clientHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", this._onResize);

    this._animate();
  }

  _animate() {
    this.animId = requestAnimationFrame(() => this._animate());
    this._updateScene();
    this.renderer.render(this.scene, this.camera);
  }

  _updateScene() {
    const state = this.state;

    // Update camera to follow red car
    const redCar = state.paths.find((p) => p.tool === "car-red");
    if (redCar) {
      const angleRad = ((redCar.angle - 90) * Math.PI) / 180;
      const targetX = redCar.x;
      const targetZ = redCar.y;
      const camX = targetX - Math.cos(angleRad) * 120;
      const camZ = targetZ - Math.sin(angleRad) * 120;

      this.camera.position.lerp(new THREE.Vector3(camX, 80, camZ), 0.05);
      const lookTarget = new THREE.Vector3(targetX, 5, targetZ);
      const currentLook = new THREE.Vector3();
      this.camera.getWorldDirection(currentLook);
      this.camera.lookAt(lookTarget);
    }

    // Clear old dynamic meshes
    for (const m of this.bgCarMeshes) this.scene.remove(m);
    for (const m of this.signMeshes) this.scene.remove(m);
    this.bgCarMeshes = [];
    this.signMeshes = [];

    // User-placed cars
    for (const item of state.paths) {
      if (item.tool && item.tool.startsWith("car")) {
        let mesh = this.carMeshes.get(item);
        if (!mesh) {
          const color = CAR_COLORS_3D[item.tool] || 0x95a5a6;
          const geo = new THREE.BoxGeometry(CAR_W, CAR_H, CAR_L);
          const mat = new THREE.MeshLambertMaterial({ color });
          mesh = new THREE.Mesh(geo, mat);
          mesh.castShadow = true;

          // Windshield
          const windGeo = new THREE.BoxGeometry(CAR_W * 0.8, CAR_H * 0.6, CAR_L * 0.3);
          const windMat = new THREE.MeshLambertMaterial({ color: 0xecf0f1, transparent: true, opacity: 0.7 });
          const windshield = new THREE.Mesh(windGeo, windMat);
          windshield.position.y = CAR_H * 0.5;
          windshield.position.z = -CAR_L * 0.15;
          mesh.add(windshield);

          this.scene.add(mesh);
          this.carMeshes.set(item, mesh);
        }
        mesh.position.set(item.x, CAR_H / 2, item.y);
        mesh.rotation.y = -((item.angle - 90) * Math.PI) / 180;
      } else if (item.tool === "stop-sign") {
        this._addSign(item, 0xc0392b);
      } else if (item.tool === "give-way") {
        this._addSign(item, 0xffffff);
      } else if (item.tool && item.tool.startsWith("traffic-light")) {
        this._addTrafficLight3D(item);
      } else if (item.tool === "pedestrian") {
        this._addPedestrian3D(item);
      }
    }

    // Background AI cars
    for (const car of state.bgCars) {
      const color = CAR_COLORS_3D[car.type] || 0x95a5a6;
      const geo = new THREE.BoxGeometry(CAR_W, CAR_H, CAR_L);
      const mat = new THREE.MeshLambertMaterial({ color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.position.set(car.x, CAR_H / 2, car.y);
      mesh.rotation.y = -(car.drawAngle || 0);
      this.scene.add(mesh);
      this.bgCarMeshes.push(mesh);
    }

    // Clean up removed car meshes
    for (const [item, mesh] of this.carMeshes) {
      if (!state.paths.includes(item)) {
        this.scene.remove(mesh);
        this.carMeshes.delete(item);
      }
    }
  }

  _addSign(item, color) {
    const geo = new THREE.BoxGeometry(1.5, 8, 0.3);
    const mat = new THREE.MeshLambertMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(item.x, 4, item.y);
    this.scene.add(mesh);
    this.signMeshes.push(mesh);

    // Pole
    const poleGeo = new THREE.CylinderGeometry(0.2, 0.2, 8);
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x7f8c8d });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(item.x, 4, item.y);
    this.scene.add(pole);
    this.signMeshes.push(pole);
  }

  _addTrafficLight3D(item) {
    // Post
    const postGeo = new THREE.CylinderGeometry(0.3, 0.3, 12);
    const postMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(item.x, 6, item.y);
    this.scene.add(post);
    this.signMeshes.push(post);

    // Housing
    const housingGeo = new THREE.BoxGeometry(1.5, 4, 1.5);
    const housingMat = new THREE.MeshLambertMaterial({ color: 0x17202a });
    const housing = new THREE.Mesh(housingGeo, housingMat);
    housing.position.set(item.x, 10, item.y);
    this.scene.add(housing);
    this.signMeshes.push(housing);

    // Lights
    const colors = [0xff4d4d, 0xf1c40f, 0x2ecc71];
    const offsets = [1.2, 0, -1.2];
    colors.forEach((c, i) => {
      const lightGeo = new THREE.SphereGeometry(0.4);
      const lightMat = new THREE.MeshBasicMaterial({ color: c });
      const light = new THREE.Mesh(lightGeo, lightMat);
      light.position.set(item.x, 10 + offsets[i], item.y + 0.8);
      this.scene.add(light);
      this.signMeshes.push(light);
    });
  }

  _addPedestrian3D(item) {
    // Simple capsule
    const bodyGeo = new THREE.CapsuleGeometry(0.5, 2, 4, 8);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x3498db });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(item.x, 1.5, item.y);
    this.scene.add(body);
    this.signMeshes.push(body);

    // Head
    const headGeo = new THREE.SphereGeometry(0.5);
    const headMat = new THREE.MeshLambertMaterial({ color: 0xf1c27d });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(item.x, 3, item.y);
    this.scene.add(head);
    this.signMeshes.push(head);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this._onResize) window.removeEventListener("resize", this._onResize);
    for (const mesh of this.carMeshes.values()) this.scene.remove(mesh);
    for (const m of this.bgCarMeshes) this.scene.remove(m);
    for (const m of this.signMeshes) this.scene.remove(m);
    if (this.renderer) {
      this.renderer.dispose();
      if (this.container && this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
