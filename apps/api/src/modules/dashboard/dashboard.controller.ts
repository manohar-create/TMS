import { Controller, Get } from "@nestjs/common";

@Controller("dashboard")
export class DashboardController {
  @Get("summary")
  summary() {
    return {
      cards: {
        totalProjects: 42,
        activeProjects: 26,
        delayedProjects: 4,
        completedProjects: 12,
        totalTasks: 1298,
        pendingTasks: 281,
        overdueTasks: 33,
        todayTasks: 48,
        highPriorityTasks: 77,
        teamPerformance: 84,
        personalPerformance: 88
      },
      charts: {
        projectProgress: [65, 70, 72, 75, 82],
        employeeProductivity: [74, 81, 79, 86, 88],
        taskCompletion: [54, 60, 68, 71, 78],
        priorityDistribution: {
          critical: 8,
          high: 22,
          medium: 44,
          low: 26
        },
        monthlyPerformance: [62, 66, 70, 74, 82, 89],
        countryWiseProjects: [
          { country: "Singapore", count: 7 },
          { country: "India", count: 12 },
          { country: "Australia", count: 4 }
        ]
      },
      widgets: {
        recentActivities: true,
        notifications: true,
        calendar: true,
        upcomingDeadlines: true
      }
    };
  }
}
