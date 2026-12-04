exec(open('/tmp/k1/p30.py').read())
S8='s8-bars-046-055'
rep(S8, lambda l: "id: 'FI-06'" in l, [
"{ id: 'FI-06', out: ['pillar.3'], from: '51.1', until: '51.3', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0 } }",
"{ id: 'FI-06', out: ['pillar.3'], from: '51.3', until: '52.1', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0, over: [0, 0.5], ease: [0, 1] }, b: { on: 'arena', at: [730, 655], az: -105, el: 18, lift: 120, tall: 430, fov: 36, open: 0 } }"])
rep(S8, lambda l: "id: 'FI-07'" in l, [
"{ id: 'FI-07', "+K+"from: '52.1', until: '52.4', "+H5+"a: { on: 'arena', at: [1290, 585], az: -60, el: 35, lift: 110, tall: 680, fov: 45, open: 0 } }",
"{ id: 'FI-07', "+K+"from: '52.4', until: '53.1', "+H5+"a: { on: 'arena', at: [1130, 575], az: -110, el: 25, lift: 130, tall: 820, fov: 30, open: 0 } }"])
rep(S8, lambda l: "id: 'FI-08'" in l, [
"{ id: 'FI-08', "+K+"from: '53.1', until: '53.2', "+H5+"a: { on: 'arena', at: [1755, 490], az: -90, el: 82, lift: 157, tall: 340, fov: 45, open: 0 } }",
"{ id: 'FI-08', "+K+"from: '53.2', until: '53.3', "+H5+"a: { on: 'arena', at: [1780, 485], az: -45, el: 32, lift: 157, tall: 420, fov: 45, open: 0 } }",
"{ id: 'FI-08', "+K+"from: '53.3', until: '54.2', "+H5+"a: { on: 'arena', at: [1500, 520], az: -35, el: 20, lift: 200, tall: 700, fov: 40, open: 0 } }"])
E2="{ on: 'arena', at: [900, 610], az: -118, el: 18, lift: 190, tall: 560, fov: 50, open: 0 }"
rep(S8, lambda l: "id: 'FI-09'" in l or "id: 'FI-10'" in l, [
"{ id: 'FI-09', "+K+"from: '54.2', until: '55.4+', he: [[515, 650, 150], [534, 679, 178]], a: "+E2+" }",
"{ id: 'FI-10', from: '55.4+', until: '56.1', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 }, pose: FIXED_LENS }"])
