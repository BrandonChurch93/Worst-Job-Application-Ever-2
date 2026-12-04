const THREE = await import('/home/user/workspace/wjae/node_modules/three/build/three.module.js')
const c = new THREE.PerspectiveCamera(40, 16 / 9, 1, 100000)
c.position.set(-154, -4006, -134); c.up.set(0, 0, 1); c.lookAt(125, -3888, -240); c.updateMatrixWorld(); c.updateProjectionMatrix()
for (const [X, Y] of [[220, 400], [300, 390], [460, 380], [560, 370], [600, 350], [640,330]]) {
  const p = new THREE.Vector3(X / 960 - 1, 1 - Y / 540, 0.5).unproject(c); const d = p.sub(c.position).normalize()
  const t = (-288 - c.position.z) / d.z; const w = c.position.clone().addScaledVector(d, t)
  console.log(X, Y, 'page', (w.x + 960).toFixed(0), (540 - w.y).toFixed(0), 'balls', ((w.x + 960) / 96).toFixed(2), ((540 - w.y) / 96).toFixed(2))
}
