import { createProjectSchema } from "@/server/validators/project";
import { ProjectService } from "@/server/services/project-service";
import { apiError } from "@/server/http";

const projects = new ProjectService();

export async function GET() {
  try {
    return Response.json(await projects.listProjects());
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = createProjectSchema.parse(await request.json());
    return Response.json(await projects.createProject(input), { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
