export declare class AppService {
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
