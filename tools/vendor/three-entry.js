// The parts of three.js r170 that the game uses, exposed as the global THREE.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, HemisphereLight, DirectionalLight,
  Mesh, Group, Object3D, InstancedMesh, Points, Sprite,
  BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, IcosahedronGeometry, PlaneGeometry,
  CircleGeometry, RingGeometry, TorusGeometry, CapsuleGeometry, BufferGeometry, BufferAttribute,
  MeshLambertMaterial, MeshBasicMaterial, PointsMaterial, SpriteMaterial, CanvasTexture,
  Vector3, Clock, MathUtils, SRGBColorSpace, PCFSoftShadowMap,
  DoubleSide, AdditiveBlending, NormalBlending,
  MeshStandardMaterial, ACESFilmicToneMapping, NoToneMapping, RepeatWrapping, BackSide, Float32BufferAttribute,
  PMREMGenerator, Euler, Quaternion, Matrix4
} from 'three';

window.THREE = {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, HemisphereLight, DirectionalLight,
  Mesh, Group, Object3D, InstancedMesh, Points, Sprite,
  BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, IcosahedronGeometry, PlaneGeometry,
  CircleGeometry, RingGeometry, TorusGeometry, CapsuleGeometry, BufferGeometry, BufferAttribute,
  MeshLambertMaterial, MeshBasicMaterial, PointsMaterial, SpriteMaterial, CanvasTexture,
  Vector3, Clock, MathUtils, SRGBColorSpace, PCFSoftShadowMap,
  DoubleSide, AdditiveBlending, NormalBlending,
  MeshStandardMaterial, ACESFilmicToneMapping, NoToneMapping, RepeatWrapping, BackSide, Float32BufferAttribute,
  PMREMGenerator, Euler, Quaternion, Matrix4
};
