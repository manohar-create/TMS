import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHealth(): {
        status: string;
        service: string;
        version: string;
        timestamp: string;
    };
    getDetailedHealth(): {
        status: string;
        service: string;
        version: string;
        timestamp: string;
        environment: string;
        uptime: number;
        memory: NodeJS.MemoryUsage;
    };
}
