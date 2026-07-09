import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthController } from "./modules/auth/auth.controller";
import { DashboardController } from "./modules/dashboard/dashboard.controller";
import { IntegrationsController } from "./modules/integrations/integrations.controller";
import { ProjectsController } from "./modules/projects/projects.controller";
import { TasksController } from "./modules/tasks/tasks.controller";
import { TeamsController } from "./modules/teams/teams.controller";
import { UsersController } from "./modules/users/users.controller";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [
    AuthController,
    UsersController,
    ProjectsController,
    TasksController,
    TeamsController,
    IntegrationsController,
    DashboardController
  ]
})
export class AppModule {}
