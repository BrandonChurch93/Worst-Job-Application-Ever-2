cd /tmp/lamp || exit 1
grep -q TESTLINE src/arena/index.ts && exit 0
sed -n 175p src/arena/index.ts | grep -q "lava.pose(light" || exit 1
cat > /tmp/gridline.txt <<'EOL'
      { const w = root as unknown as { zzGrid?: THREE.Group[] }; if (!w.zzGrid) { const mk = (x0: number, y0: number, st: number, nx: number, ny: number, r: number): THREE.Group => { const g = new THREE.Group(); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const big = i % 3 === 0 && j % 3 === 0; const m = new THREE.Mesh(new THREE.SphereGeometry((big ? 1.8 : 1) * (i + j === 0 ? 2 : 1) * r, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? 0 : 1, j % 2 ? 0 : 1, i % 2 && j % 2 ? 1 : i % 2 || j % 2 ? 1 : 1), toneMapped: false, depthTest: false, fog: false })); m.position.set(x0 + i * st - 960, 540 - (y0 + j * st), 3); m.renderOrder = 999; g.add(m) } root.add(g); return g }; w.zzGrid = [mk(40, 200, 40, 12, 10, 2.2), mk(40, 200, 80, 18, 9, 5)] } const ff = filmFrameNow(); w.zzGrid[0]!.visible = ff !== null && ff >= 8252; w.zzGrid[1]!.visible = ff !== null && ff < 8252 } // TESTLINE
EOL
sed -i '175r /tmp/gridline.txt' src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) lamp GRID on: $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/smk.state
