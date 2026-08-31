import { ProjectService } from "@/server/services/project-service";
import { apiError } from "@/server/http";

const projects = new ProjectService();
type Context = { params: Promise<{ id: string; revisionId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id, revisionId } = await params;
    return Response.json(await projects.getRevision(id, revisionId));
  } catch (error) {
    return apiError(error);
  }
}
