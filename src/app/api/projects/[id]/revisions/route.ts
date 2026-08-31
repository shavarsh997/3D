import { ProjectService } from "@/server/services/project-service";
import { createRevisionSchema } from "@/server/validators/project";
import { apiError } from "@/server/http";

const projects = new ProjectService();
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    return Response.json(await projects.getRevisionHistory((await params).id));
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const input = createRevisionSchema.parse(await request.json());
    return Response.json(
      await projects.createProjectRevision((await params).id, input.scene),
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
