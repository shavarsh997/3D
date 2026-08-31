import { ProjectService } from "@/server/services/project-service";
import { updateProjectSchema } from "@/server/validators/project";
import { apiError } from "@/server/http";

const projects = new ProjectService();
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    return Response.json(await projects.getProject((await params).id));
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const input = updateProjectSchema.parse(await request.json());
    return Response.json(
      await projects.updateProject((await params).id, input),
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await projects.deleteProject((await params).id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
