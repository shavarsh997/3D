import type { OpeningType, WallKind } from "@/domain/scene/types";

export interface OpeningMetric { id: string; type: OpeningType; wallId: string; widthM: number; heightM: number; areaM2: number; bottomM: number }
export interface WallSurfaceMetric { wallId: string; finishLengthM: number; grossAreaM2: number; openingsAreaM2: number; netFinishAreaM2: number }
export interface RoomMetrics { roomId: string; roomName: string; grossFloorAreaM2: number; structuralFootprintAreaM2: number; netFloorFinishAreaM2: number; ceilingAreaM2: number; perimeterM: number; baseboardLengthM: number; wallGrossAreaM2: number; openingsAreaM2: number; wallNetFinishAreaM2: number; doorsCount: number; doorsAreaM2: number; windowsCount: number; windowsAreaM2: number; doors: OpeningMetric[]; windows: OpeningMetric[]; wallSurfaces: WallSurfaceMetric[] }
export interface WallStructuralMetrics { wallId: string; kind: WallKind; centerlineLengthM: number; grossVolumeM3: number; openingVolumeM3: number; netVolumeM3: number }
export interface ColumnMetrics { columnId: string; footprintAreaM2: number; volumeM3: number; perimeterM: number; verticalFinishAreaM2: number }
export interface BeamMetrics { beamId: string; lengthM: number; volumeM3: number; projectionAreaM2: number; soffitAreaM2: number; sideAreaM2: number }
export interface SlabMetrics { slabId: string; areaM2: number; volumeM3: number }
export interface ProjectMetrics { rooms: RoomMetrics[]; structuralWalls: WallStructuralMetrics[]; columns: ColumnMetrics[]; beams: BeamMetrics[]; slabs: SlabMetrics[]; totalFloorGrossAreaM2: number; totalFloorNetFinishAreaM2: number; totalWallGrossFinishAreaM2: number; totalWallNetFinishAreaM2: number; totalDoorCount: number; totalWindowCount: number; totalDoorAreaM2: number; totalWindowAreaM2: number; wallVolumeByKind: Record<string, number>; totalColumnVolumeM3: number; totalBeamVolumeM3: number; totalSlabVolumeM3: number }
