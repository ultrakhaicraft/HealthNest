export interface ViewHealthCheckupEventDTO {
    id: string;
    title: string;
    dateOccurred: string;       // ISO date string from JSON, parse with `new Date(...)` when needed
    dateSignupStart?: string | null;
    dateSignupEnd?: string | null;
    status: string;
}

export interface HealthCheckupEventDetailDTO extends ViewHealthCheckupEventDTO {
    createdBy: string;
    shortDescription: string;
    content: string;
}

export interface HealthCheckupEventCreateDTO {
    title: string;
    shortDescription: string;
    content: string;
    dateOccurred: string;       // ISO date string from JSON, parse with `new Date(...)` when needed
    dateSignupStart?: string | null;
    dateSignupEnd?: string | null;
}

export interface HealthCheckupEventUpdateDTO extends HealthCheckupEventCreateDTO {
    
    status?: string | null;

}

export interface HealthCheckupEventQueryParams {
    pageIndex: number;
    pageSize: number;
    sortByLatestDateOccured?: boolean;
    Status?: string | null;
}