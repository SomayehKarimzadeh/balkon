import { downloadResidentsTemplate } from "@/services/server/resident-template.service";

export async function GET() {
  return downloadResidentsTemplate();
}
