import * as THREE from 'three'

type Position = [number, number]
type PolygonCoordinates = Position[][]

type Adm1Feature = {
  geometry: {
    coordinates: PolygonCoordinates | PolygonCoordinates[]
    type: 'Polygon' | 'MultiPolygon'
  }
  properties: {
    shapeISO: string
  }
  type: 'Feature'
}

export type Adm1Collection = {
  features: Adm1Feature[]
  type: 'FeatureCollection'
}

export type DistrictSurface = {
  id: string
  isCapitol: boolean
  labelPoint: THREE.Vector2
  rings: THREE.Vector2[][]
  shapes: THREE.Shape[]
}

type ProjectedPolygon = THREE.Vector2[][]

const polygonParts = (feature: Adm1Feature): PolygonCoordinates[] => (
  feature.geometry.type === 'Polygon'
    ? [feature.geometry.coordinates as PolygonCoordinates]
    : feature.geometry.coordinates as PolygonCoordinates[]
)

const pointInsideRing = (point: THREE.Vector2, ring: THREE.Vector2[]) => {
  let inside = false
  for (let current = 0, previous = ring.length - 1; current < ring.length; previous = current++) {
    const currentPoint = ring[current]
    const previousPoint = ring[previous]
    const crosses = (currentPoint.y > point.y) !== (previousPoint.y > point.y)
      && point.x < (previousPoint.x - currentPoint.x)
        * (point.y - currentPoint.y)
        / (previousPoint.y - currentPoint.y)
        + currentPoint.x
    if (crosses) inside = !inside
  }
  return inside
}

const pointInsidePolygon = (point: THREE.Vector2, [outerRing, ...holes]: ProjectedPolygon) => (
  pointInsideRing(point, outerRing) && !holes.some((hole) => pointInsideRing(point, hole))
)

const distanceToSegment = (
  point: THREE.Vector2,
  start: THREE.Vector2,
  end: THREE.Vector2,
) => {
  const segment = end.clone().sub(start)
  const segmentLengthSquared = segment.lengthSq()
  if (!segmentLengthSquared) return point.distanceTo(start)
  const offset = point.clone().sub(start)
  const amount = THREE.MathUtils.clamp(offset.dot(segment) / segmentLengthSquared, 0, 1)
  return point.distanceTo(start.clone().addScaledVector(segment, amount))
}

const distanceToEdges = (point: THREE.Vector2, polygon: ProjectedPolygon) => Math.min(
  ...polygon.flatMap((ring) => ring.map((start, index) => (
    distanceToSegment(point, start, ring[(index + 1) % ring.length])
  ))),
)

const findLabelPoint = (polygons: ProjectedPolygon[]) => {
  const polygon = polygons.reduce((largest, candidate) => (
    Math.abs(THREE.ShapeUtils.area(candidate[0])) > Math.abs(THREE.ShapeUtils.area(largest[0]))
      ? candidate
      : largest
  ))
  const bounds = new THREE.Box2().setFromPoints(polygon[0])
  const size = bounds.getSize(new THREE.Vector2())
  const candidate = new THREE.Vector2()
  const best = bounds.getCenter(new THREE.Vector2())
  let bestDistance = pointInsidePolygon(best, polygon) ? distanceToEdges(best, polygon) : -1
  const steps = 30

  for (let y = 0; y < steps; y += 1) {
    for (let x = 0; x < steps; x += 1) {
      candidate.set(
        bounds.min.x + size.x * ((x + 0.5) / steps),
        bounds.min.y + size.y * ((y + 0.5) / steps),
      )
      if (!pointInsidePolygon(candidate, polygon)) continue
      const distance = distanceToEdges(candidate, polygon)
      if (distance > bestDistance) {
        best.copy(candidate)
        bestDistance = distance
      }
    }
  }

  return best
}

export function buildDistrictSurfaces(collection: Adm1Collection) {
  const positions = collection.features.flatMap((feature) => (
    polygonParts(feature).flatMap((polygon) => polygon.flat())
  ))
  const longitudeBounds = positions.reduce(
    ([minimum, maximum], [longitude]) => [
      Math.min(minimum, longitude),
      Math.max(maximum, longitude),
    ],
    [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY],
  )
  const latitudeBounds = positions.reduce(
    ([minimum, maximum], [, latitude]) => [
      Math.min(minimum, latitude),
      Math.max(maximum, latitude),
    ],
    [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY],
  )
  const centerLongitude = (longitudeBounds[0] + longitudeBounds[1]) * 0.5
  const centerLatitude = (latitudeBounds[0] + latitudeBounds[1]) * 0.5
  const longitudeScale = Math.cos(THREE.MathUtils.degToRad(centerLatitude))

  const project = ([longitude, latitude]: Position) => new THREE.Vector2(
    (longitude - centerLongitude) * longitudeScale,
    latitude - centerLatitude,
  )

  const surfaces: DistrictSurface[] = collection.features.map((feature) => {
    const projectedPolygons = polygonParts(feature).map((polygon) => polygon.map((ring) => (
      ring.slice(0, -1).map(project)
    )))
    const rings = projectedPolygons.flat()
    const shapes = projectedPolygons.map(([outerRing, ...holes]) => {
      const shape = new THREE.Shape(outerRing)
      shape.holes = holes.map((hole) => new THREE.Path(hole))
      return shape
    })

    return {
      id: feature.properties.shapeISO,
      isCapitol: feature.properties.shapeISO === 'UZ-TK',
      labelPoint: findLabelPoint(projectedPolygons),
      rings,
      shapes,
    }
  })

  return {
    height: latitudeBounds[1] - latitudeBounds[0],
    surfaces,
    width: (longitudeBounds[1] - longitudeBounds[0]) * longitudeScale,
  }
}
