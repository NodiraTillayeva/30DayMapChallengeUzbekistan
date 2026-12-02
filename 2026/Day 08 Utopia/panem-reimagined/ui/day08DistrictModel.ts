import * as THREE from 'three'
import adm1Raw from '../data/uzbekistan-adm1.geojson?raw'
import {
  buildDistrictSurfaces,
  type Adm1Collection,
  type DistrictSurface,
} from './day08DistrictGeometry'
import { DISTRICT_TEXTURES } from './day08DistrictTextures'

export const DAY08_EXTRUSION_DEPTH = 0.34
const BORDER_HEIGHT = DAY08_EXTRUSION_DEPTH + 0.008
const adm1Data = JSON.parse(adm1Raw) as Adm1Collection

export type DistrictNode = {
  group: THREE.Group
  hoverOutline: THREE.Group
  material: THREE.MeshStandardMaterial
  originalColor: THREE.Color
  originalEmissive: THREE.Color
  originalEmissiveIntensity: number
  originalEmissiveMap: THREE.Texture | null
  originalOpacity: number
  originalPosition: THREE.Vector3
  originalTransparent: boolean
  size: number
}

const configureSurfaceTexture = (
  texture: THREE.Texture,
  surface: DistrictSurface,
  anisotropy: number,
) => {
  const bounds = new THREE.Box2().setFromPoints(surface.rings.flat())
  const center = bounds.getCenter(new THREE.Vector2())
  const size = bounds.getSize(new THREE.Vector2())
  const coverSize = Math.max(size.x, size.y)

  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = anisotropy
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.matrixAutoUpdate = false
  texture.matrix.setUvTransform(
    0.5 - center.x / coverSize,
    0.5 - center.y / coverSize,
    1 / coverSize,
    1 / coverSize,
    0,
    0,
    0,
  )
}

const createNumberTexture = (number: string) => {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = 'rgba(242, 236, 221, 0.82)'
    context.font = '700 76px Arial, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(number, canvas.width * 0.5, canvas.height * 0.52)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  return texture
}

export function createDay08DistrictModel(
  renderer: THREE.WebGLRenderer,
  onTextureLoad: () => void,
) {
  const districtGroup = new THREE.Group()
  const sideMaterial = new THREE.MeshStandardMaterial({
    color: '#111211',
    metalness: 0.02,
    roughness: 1,
  })
  const borderMaterial = new THREE.LineBasicMaterial({
    color: '#77746c',
    transparent: true,
    opacity: 0.88,
  })
  const hoverBorderMaterial = new THREE.LineBasicMaterial({
    color: '#d5cec0',
    depthTest: true,
    transparent: true,
    opacity: 0.9,
  })
  const { height, surfaces, width } = buildDistrictSurfaces(adm1Data)
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = [sideMaterial, borderMaterial, hoverBorderMaterial]
  const textures: THREE.Texture[] = []
  const clickTargets: THREE.Object3D[] = []
  const districtNodes = new Map<string, DistrictNode>()
  const textureLoader = new THREE.TextureLoader()
  const anisotropy = renderer.capabilities.getMaxAnisotropy()

  surfaces.forEach((surface) => {
    const { id, isCapitol, labelPoint, rings, shapes } = surface
    const textureDefinition = DISTRICT_TEXTURES[id]
    const texture = textureLoader.load(textureDefinition.url, onTextureLoad)
    configureSurfaceTexture(texture, surface, anisotropy)
    textures.push(texture)

    const surfaceMaterial = new THREE.MeshStandardMaterial({
      color: isCapitol ? '#ffffff' : '#a7a39a',
      emissive: isCapitol ? '#172422' : '#000000',
      emissiveIntensity: isCapitol ? 0.24 : 0,
      map: texture,
      metalness: isCapitol ? 0.01 : 0.025,
      roughness: isCapitol ? 0.74 : 0.94,
    })
    materials.push(surfaceMaterial)

    const surfaceBounds = new THREE.Box2().setFromPoints(rings.flat())
    const surfaceCenter = surfaceBounds.getCenter(new THREE.Vector2())
    const surfaceSize = surfaceBounds.getSize(new THREE.Vector2())
    const districtNode = new THREE.Group()
    const hoverOutline = new THREE.Group()
    hoverOutline.visible = false
    districtNode.position.set(surfaceCenter.x, surfaceCenter.y, 0)
    districtNode.add(hoverOutline)
    districtGroup.add(districtNode)

    const geometry = new THREE.ExtrudeGeometry(shapes, {
      bevelEnabled: false,
      curveSegments: 1,
      depth: DAY08_EXTRUSION_DEPTH,
      steps: 1,
    })
    geometry.computeVertexNormals()
    geometry.translate(-surfaceCenter.x, -surfaceCenter.y, 0)
    geometries.push(geometry)

    const district = new THREE.Mesh(geometry, [surfaceMaterial, sideMaterial])
    district.userData.districtId = id
    district.userData.topMaterialIndex = 0
    districtNode.add(district)
    clickTargets.push(district)

    rings.forEach((ring) => {
      const points = ring.map(({ x, y }) => new THREE.Vector3(
        x - surfaceCenter.x,
        y - surfaceCenter.y,
        BORDER_HEIGHT,
      ))
      if (points.length > 1) points.push(points[0].clone())
      const borderGeometry = new THREE.BufferGeometry().setFromPoints(points)
      const hoverGeometry = borderGeometry.clone()
      geometries.push(borderGeometry, hoverGeometry)
      districtNode.add(new THREE.Line(borderGeometry, borderMaterial))
      const hoverLine = new THREE.Line(hoverGeometry, hoverBorderMaterial)
      hoverLine.position.z = 0.006
      hoverOutline.add(hoverLine)
    })

    if (textureDefinition.number) {
      const labelWidth = THREE.MathUtils.clamp(
        Math.min(surfaceSize.x, surfaceSize.y) * 0.72,
        0.23,
        0.52,
      )
      const labelGeometry = new THREE.PlaneGeometry(labelWidth, labelWidth * 0.5)
      const labelTexture = createNumberTexture(textureDefinition.number)
      const labelMaterial = new THREE.MeshBasicMaterial({
        depthWrite: false,
        map: labelTexture,
        opacity: 0.64,
        side: THREE.DoubleSide,
        transparent: true,
      })
      const label = new THREE.Mesh(labelGeometry, labelMaterial)
      label.position.set(
        labelPoint.x - surfaceCenter.x,
        labelPoint.y - surfaceCenter.y,
        BORDER_HEIGHT + 0.012,
      )
      label.renderOrder = 2
      geometries.push(labelGeometry)
      textures.push(labelTexture)
      materials.push(labelMaterial)
      districtNode.add(label)
    }

    if (isCapitol) {
      const hitRadius = Math.max(Math.max(surfaceSize.x, surfaceSize.y) * 0.72, 0.08)
      const hitGeometry = new THREE.CircleGeometry(hitRadius, 24)
      const hitMaterial = new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        transparent: true,
      })
      const hitArea = new THREE.Mesh(hitGeometry, hitMaterial)
      hitArea.position.z = BORDER_HEIGHT + 0.018
      hitArea.userData.districtId = id
      geometries.push(hitGeometry)
      materials.push(hitMaterial)
      clickTargets.push(hitArea)
      districtNode.add(hitArea)
    }

    districtNodes.set(id, {
      group: districtNode,
      hoverOutline,
      material: surfaceMaterial,
      originalColor: surfaceMaterial.color.clone(),
      originalEmissive: surfaceMaterial.emissive.clone(),
      originalEmissiveIntensity: surfaceMaterial.emissiveIntensity,
      originalEmissiveMap: surfaceMaterial.emissiveMap,
      originalOpacity: surfaceMaterial.opacity,
      originalPosition: districtNode.position.clone(),
      originalTransparent: surfaceMaterial.transparent,
      size: Math.max(surfaceSize.x, surfaceSize.y),
    })
  })

  return {
    clickTargets,
    districtGroup,
    districtNodes,
    height,
    width,
    dispose() {
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
    },
  }
}
