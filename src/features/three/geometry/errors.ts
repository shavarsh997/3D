export class SceneGeometryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SceneGeometryError";
  }
}
