// Polygon lettering drawn for the roadside sign, on a 100-unit cap height.
// Each slash starts a counter. The sign meshes use y up and a 0.0001 unit scale.
const letters = {
  T: '0,5 5,0 84,0 86,25 55,28 58,98 29,100 27,28 1,28',
  A: '0,99 24,3 60,0 88,98 58,100 54,81 33,82 29,100 / 35,60 42,26 50,60',
  I: '0,2 49,0 49,19 38,21 40,79 51,79 51,99 1,100 0,81 12,79 11,22 0,22',
  L: '0,2 30,0 32,73 71,71 71,96 64,100 3,100',
  G: '2,20 22,2 67,0 84,16 70,33 57,24 36,25 29,32 30,70 37,77 55,76 56,61 43,61 43,44 83,43 84,84 65,99 21,100 0,79',
  E: '0,5 6,0 72,0 72,23 29,25 29,39 63,38 63,59 30,60 30,76 74,74 72,99 2,100',
  D: '0,3 54,0 78,13 87,31 85,75 66,96 45,100 3,100 / 30,25 45,24 56,34 55,67 46,76 31,77',
  N: '0,3 29,0 60,52 57,2 84,0 86,99 58,100 27,49 31,98 2,100',
  R: '0,3 59,0 78,11 83,30 79,49 62,62 87,95 55,100 35,68 30,68 31,99 2,100 / 29,22 47,22 55,29 54,40 46,46 29,47',
  H: '0,2 28,0 30,37 55,36 54,1 83,0 85,98 56,100 55,62 31,63 32,99 2,100',
  S: '0,84 15,65 31,76 51,77 56,72 55,65 15,54 3,41 2,19 21,2 59,0 80,13 66,32 49,23 33,24 29,30 33,36 69,45 82,59 83,80 65,98 23,100',
  P: '0,2 57,0 76,10 83,31 78,54 62,67 30,69 31,99 2,100 / 29,24 45,23 54,30 53,40 46,46 29,47',
  O: '0,23 19,3 62,0 82,15 88,36 85,79 68,97 25,100 4,83 / 29,31 36,24 50,24 58,31 57,68 50,76 38,77 31,69'
}
function contours(spec) {
  const loops = spec.split(' / ').map(line => line.split(' ').map(pair => pair.split(',').map(Number)))
  const center = Math.max(...loops[0].map(p => p[0])) / 2
  const result = {}
  for (const weight of [0, 19, 56]) {
    result[weight] = loops.map((loop, index) => {
      const k = 1 + weight * (index ? -0.004 : 0.0022)
      const cx = index ? loop.reduce((s,p) => s + p[0], 0) / loop.length : center
      const cy = index ? loop.reduce((s,p) => s + p[1], 0) / loop.length : 50
      const points = loop.map(([x,y]) => [
        Math.round(68 * (cx - center + (x - cx) * k)),
        Math.round(68 * (50 - cy - (y - cy) * k))
      ])
      const area = points.reduce((sum,[x,y],i) => {
        const [u,v] = points[(i+1) % points.length]
        return sum + x*v - y*u
      }, 0)
      return (area > 0) === (index === 0) ? points : points.reverse()
    })
  }
  return result
}
export default Object.fromEntries(Object.entries(letters).map(([ch, spec]) => [ch, contours(spec)]))
